    /**
     * ============================================================================
     * STEP-BY-STEP LESSONS
     * A lesson is written as a list of steps. Each step names the tool used
     * (compass: needle point and radius; ruler: the two points it is laid on),
     * adds what that tool draws, and marks and letters the points it finds.
     * relesson(id, fn) gives an existing plate a lesson of any length.
     * Units are mm from the centre, y down. Angles in radians.
     * ============================================================================
     */
    {
      const P = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
      const ang = (p, c) => Math.atan2(p[1] - c[1], p[0] - c[0]);
      const dist2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
      const mm = v => formatMMCM(v);

      function lessonKit(R) {
        const g = { guides: [], primary: [], polygons: [], dualLines: [], vertices: [] };
        const steps = [];
        let st = -1;
        const put = (o, prim) => {
          if (o && o.faint) prim.faint = true;
          if (o && o.hide != null) prim.hideAfter = o.hide === true ? st : o.hide;
          (o && o.guide ? g.guides : g.primary).push(prim);
        };
        const L = {
          g, R,
          get stepIndex() { return st; },
          // tools: { compass: [centre, radius, startPoint?], ruler: [p, q] }
          step(title, desc, tools) {
            st += 1;
            const s = { title: `${st + 1}. ${title}`, desc, compass: null, ruler: null };
            if (tools && tools.compass) {
              const [c, r, from, sweep] = tools.compass;
              s.compass = { cx: c[0] / R, cy: c[1] / R, r: r / R };
              if (from) s.compass.from = ang(from, c);
              if (sweep != null) s.compass.sweep = sweep;
            }
            if (tools && tools.ruler) {
              const [p, q] = tools.ruler;
              s.ruler = { x1: p[0] / R, y1: p[1] / R, x2: q[0] / R, y2: q[1] / R };
            }
            steps.push(s);
            return L;
          },
          line(a, b, o) { put(o, { step: st, type: 'line', x1: a[0], y1: a[1], x2: b[0], y2: b[1] }); return L; },
          circle(c, r, o) { put(o, { step: st, type: 'circle', cx: c[0], cy: c[1], r }); return L; },
          arc(c, r, a0, a1, o) { while (a1 < a0) a1 += TAU; put(o, { step: st, type: 'arc', cx: c[0], cy: c[1], r, start: a0, end: a1 }); return L; },
          // a short arc of circle (c, r) centred on the direction of point t: a compass "tick" that marks t
          // the shorter arc of circle (c, r) between points p and q
          arcBetween(c, r, p, q, o) {
            let a = ang(p, c), b = ang(q, c), d = ((b - a) % TAU + TAU) % TAU;
            if (d > Math.PI) { const t = a; a = b; b = t; d = TAU - d; }
            return L.arc(c, r, a, a + d, Object.assign({ guide: true }, o || {}));
          },
          tick(c, r, t, half, o) { const a = ang(t, c), h = half || 0.22; return L.arc(c, r, a - h, a + h, Object.assign({ guide: true }, o || {})); },
          path(pts, closed, o) { for (let i = 0; i + 1 < pts.length; i++) L.line(pts[i], pts[i + 1], o); if (closed && pts.length > 2) L.line(pts[pts.length - 1], pts[0], o); return L; },
          point(p, label, o) {
            const prim = { step: st, type: 'point', x: p[0], y: p[1] };
            if (label) prim.label = label;
            if (o && o.dir != null) prim.dir = o.dir;
            if (o && o.hide != null) prim.hideAfter = o.hide === true ? st : o.hide;
            g.guides.push(prim);
            g.vertices.push({ x: p[0], y: p[1] });
            return L;
          },
          fill(pts, role) { if (pts.length > 2) g.polygons.push({ role: role || 'primary', points: pts.map(p => ({ x: p[0], y: p[1] })) }); return L; },
          v(...ps) { ps.forEach(p => g.vertices.push({ x: p[0], y: p[1] })); return L; },
          dual(a, b) { g.dualLines.push({ x1: a[0], y1: a[1], x2: b[0], y2: b[1] }); return L; },
          finish() {
            if (!g.vertices.length) g.vertices.push({ x: 0, y: 0 });
            g.fillStep = Math.max(0, steps.length - 1); // colour only on the last step
            return { g, steps };
          }
        };
        return L;
      }

      function relesson(id, fn) {
        const pat = PATTERNS.find(p => p.id === id);
        if (!pat) return;
        pat._lessonSteps = null;
        Object.defineProperty(pat, 'steps', {
          configurable: true,
          get() {
            if (!this._lessonSteps) {
              try { this.build(typeof state !== 'undefined' && state.baseRadiusMM ? state.baseRadiusMM : 45, typeof state !== 'undefined' ? state.variationIndex || 0 : 0, this.defaultFold); } catch (e) { console.error(e); }
            }
            return this._lessonSteps || [{ title: '1.', desc: '', compass: null }];
          }
        });
        pat.build = function (R, varIdx, fold) {
          const L = lessonKit(R);
          const v = Math.max(0, Math.min(this.variations.length - 1, varIdx || 0));
          const extra = fn(L, R, v, fold || this.defaultFold) || {};
          const out = L.finish();
          this._lessonSteps = out.steps;
          if (extra.ratio) this.ratioText = extra.ratio;
          if (extra.angle) this.angleText = extra.angle;
          return out.g;
        };
      }

      /* ------------------------------------------------------------------
         CONSTRUCTION ROUTINES shared by the lessons. Each adds its own steps.
         ------------------------------------------------------------------ */
      const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mul = (a, k) => [a[0] * k, a[1] * k];
      const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      const deg = a => Math.round(a / DEG * 100) / 100;
      const f1 = v => (Math.round(v * 10) / 10).toFixed(1);
      const f2 = v => v.toFixed(2);
      // the two crossings of circles (c1, r1) and (c2, r2): [left of c1→c2, right of c1→c2]
      function crossings(c1, r1, c2, r2) {
        const d = dist2(c1, c2) || 1e-9, a = (r1 * r1 - r2 * r2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
        const u = mul(sub(c2, c1), 1 / d), base = add(c1, mul(u, a));
        return [add(base, [u[1] * h, -u[0] * h]), add(base, [-u[1] * h, u[0] * h])];
      }
      // where the line p→q crosses the circle (c, r), on the far side from p beyond q direction
      function lineCircle(p, q, c, r) {
        const d = sub(q, p), f = sub(p, c), A = d[0] * d[0] + d[1] * d[1], B = 2 * (f[0] * d[0] + f[1] * d[1]), C = f[0] * f[0] + f[1] * f[1] - r * r;
        const disc = Math.max(0, B * B - 4 * A * C), t1 = (-B - Math.sqrt(disc)) / (2 * A), t2 = (-B + Math.sqrt(disc)) / (2 * A);
        return [add(p, mul(d, t1)), add(p, mul(d, t2))];
      }
      const meetLines = (p, q, r, s) => { const d1 = sub(q, p), d2 = sub(s, r), den = d1[0] * d2[1] - d1[1] * d2[0]; if (Math.abs(den) < 1e-12) return null; const t = ((r[0] - p[0]) * d2[1] - (r[1] - p[1]) * d2[0]) / den; return add(p, mul(d1, t)); };
      // extend segment p→q by k of its length at both ends
      const longLine = (p, q, k) => { const d = sub(q, p); return [sub(p, mul(d, k)), add(q, mul(d, k))]; };

      const PROC = {
        // A light line through two points (or a given direction), drawn with the ruler
        rulerLine(L, title, desc, p, q, o) {
          const [a, b] = longLine(p, q, (o && o.ext) != null ? o.ext : 0.15);
          L.step(title, desc, { ruler: [p, q] }).line(a, b, Object.assign({ guide: true }, o && o.lineOpts || {}));
          return [a, b];
        },
        // Perpendicular bisector of PQ in two steps: crossing arcs, then the ruler. Returns {M, X, Y}
        bisect(L, P_, Q, names, o) {
          o = o || {};
          const n = Object.assign({ P: 'P', Q: 'Q', X: 'X', Y: 'Y', M: 'M' }, names || {});
          const d = dist2(P_, Q), r = o.r || d * 0.75;
          const [X, Y] = crossings(P_, r, Q, r);
          const hide = o.keep ? null : L.stepIndex + 2;
          L.step(o.title1 || `Arcs from ${n.P} and ${n.Q}`, o.desc1 || `Open the compass wider than half of ${n.P}${n.Q} (here ${mm(r)}). Needle on ${n.P}: draw a short arc above and below the line. Without changing the compass, needle on ${n.Q}: draw two arcs that cross the first ones. Mark the crossings ${n.X} and ${n.Y}.`, { compass: [Q, r, X, 0.5] });
          [P_, Q].forEach(c => { L.tick(c, r, X, 0.3, { hide }); L.tick(c, r, Y, 0.3, { hide }); });
          L.point(X, n.X, { hide }).point(Y, n.Y, { hide });
          const M = lerp(P_, Q, 0.5);
          const ext = o.lineTo ? null : 0.25;
          L.step(o.title2 || `Rule Through ${n.X} and ${n.Y}`, o.desc2 || `Lay the ruler on ${n.X} and ${n.Y} and draw the line. It cuts ${n.P}${n.Q} exactly in half at ${n.M}, at a right angle.`, { ruler: [X, Y] });
          if (o.lineTo) L.line(o.lineTo[0], o.lineTo[1], { guide: true });
          else { const [a, b] = longLine(X, Y, ext); L.line(a, b, { guide: true }); }
          if (!o.noM) L.point(M, n.M, o.mDir != null ? { dir: o.mDir } : null);
          return { M, X, Y };
        },
        // Bisect the angle A-O-B (A, B at equal distance from O). Returns the crossing X and the point where O→X meets circle (O, rr)
        bisectAngle(L, O, A, B, names, o) {
          o = o || {};
          const n = Object.assign({ O: 'O', A: 'A', B: 'B', X: 'X' }, names || {});
          const r = o.r || dist2(A, B) * 0.8;
          const cr = crossings(A, r, B, r), X = dist2(cr[0], O) > dist2(cr[1], O) ? cr[0] : cr[1];
          const hide = o.keep ? null : L.stepIndex + 2;
          L.step(o.title1 || `Halve the Angle ${n.A}${n.O}${n.B}`, o.desc1 || `Needle on ${n.A}, any radius more than half ${n.A}${n.B} (here ${mm(r)}): draw an arc beyond the gap between ${n.A} and ${n.B}. Same radius, needle on ${n.B}: an arc that crosses it at ${n.X}.`, { compass: [B, r, X, 0.5] });
          L.tick(A, r, X, 0.3, { hide }).tick(B, r, X, 0.3, { hide }).point(X, n.X, { hide });
          return { X };
        },
        // Step the radius round a circle: the six points of the hexagon, from `start`. One step.
        stepRadius(L, O, r, start, labels, o) {
          o = o || {};
          const a0 = ang(start, O), pts = [0, 1, 2, 3, 4, 5].map(i => add(O, P(r, a0 + i * Math.PI / 3)));
          L.step(o.title || 'Step the Radius Round', o.desc || `Keep the compass at the radius (${mm(r)}). Needle on ${labels[0]}: make a small mark where the pencil crosses the circle, ${labels[1]}. Move the needle to ${labels[1]} and mark ${labels[2]}, and so on round the circle. The sixth step lands back on ${labels[0]}: the radius fits round its circle exactly six times, 60° each.`, { compass: [pts[0], r, O, Math.PI / 3] });
          pts.forEach((p, i) => { if (i) L.tick(pts[i - 1], r, p, 0.22); });
          L.tick(pts[5], r, pts[0], 0.22);
          pts.forEach((p, i) => { if (i || !o.skipFirst) L.point(p, labels[i]); });
          return pts;
        },
        /* Divide circle (O, r) into n equal parts starting from the top (angle a0, default -90°).
           Draws the construction for n = 3, 4, 5, 6, 8, 10, 12, 16, 20, 24; for other n it explains
           why no exact construction exists and shows the chord to step. Returns the n points. */
        divide(L, O, r, n, o) {
          o = o || {};
          const a0 = o.a0 != null ? o.a0 : -Math.PI / 2;
          const pts = Array.from({ length: n }, (_, i) => add(O, P(r, a0 + i * TAU / n)));
          const lab = o.labels || (i => String(i + 1));
          const T = add(O, P(r, a0)), Bt = add(O, P(r, a0 + Math.PI));
          const hasAxis = !!o.haveAxis;
          const markAll = (title, desc, tools, which) => {
            L.step(title, desc, tools);
            (which || pts.map((_, i) => i)).forEach(i => L.point(pts[i], lab(i)));
          };
          const chord = 2 * r * Math.sin(Math.PI / n);
          if (!hasAxis) {
            PROC.rulerLine(L, 'A Line Through the Centre', `Lay the ruler on the paper and draw a long, light line${a0 === -Math.PI / 2 ? ', upright' : ''}. Mark the centre ${o.Oname || 'O'} on it.`, sub(T, mul(sub(T, O), 0.3)), add(Bt, mul(sub(Bt, O), 0.3)), { ext: 0 });
            if (!o.noO) L.point(O, o.Oname || 'O', { dir: a0 + Math.PI * 0.75 });
          }
          if (!o.haveCircle) {
            L.step(o.circleTitle || 'The Circle', o.circleDesc || `Open the compass to ${mm(r)}. Needle on ${o.Oname || 'O'}: draw the circle. Mark ${lab(0)} where it crosses the line${a0 === -Math.PI / 2 ? ' at the top' : ''}.`, { compass: [O, r, T] });
            L.circle(O, r, o.circleOpts || null);
            L.point(T, lab(0));
          } else if (!o.haveT) L.point(T, lab(0));
          const sixFrom = start => [0, 1, 2, 3, 4, 5].map(i => add(O, P(r, ang(start, O) + i * Math.PI / 3)));
          const doPerp = () => {
            const res = PROC.bisect(L, T, Bt, { P: lab(0), Q: 'the bottom point', X: 'X', Y: 'Y', M: o.Oname || 'O' },
              { r: r * 1.5, noM: true, title1: 'The Cross Line: Arcs', desc1: `To draw the line at right angles, open the compass to ${mm(r * 1.5)}, more than the radius. Needle on the top point, then on the bottom point: swing arcs left and right that cross at X and Y.`, title2: 'The Cross Line: Rule It', desc2: `Lay the ruler on X and Y and draw the line. It passes through ${o.Oname || 'O'} at exactly 90° and cuts the circle at the two side points.`, lineTo: longLine(add(O, P(r, a0 + Math.PI / 2)), add(O, P(r, a0 - Math.PI / 2)), 0.15) });
            return res;
          };
          const bisectAll = (have, k) => {
            // have: indices already marked, every k-th; add the halfway ones
            const firstA = pts[0], firstB = pts[k], mid = pts[k / 2];
            const { X } = PROC.bisectAngle(L, O, firstA, firstB, { O: o.Oname || 'O', A: lab(0), B: lab(k), X: 'X' });
            const others = pts.map((_, i) => i).filter(i => i % k === k / 2);
            L.step(`Rule Through ${o.Oname || 'O'} and X`, `Lay the ruler on ${o.Oname || 'O'} and X and draw the line right across the circle: it marks ${lab(k / 2)} halfway between ${lab(0)} and ${lab(k)}, and the point opposite. Halve every other gap the same way (the faint lines) to mark all ${others.length} new points: ${n} points now, ${f2(360 / n)}° apart.`, { ruler: [O, X] });
            const seen = new Set();
            others.forEach(i => { const key = Math.min(i, (i + n / 2) % n); if (seen.has(key)) return; seen.add(key); const [a, b] = longLine(pts[i], pts[(i + n / 2) % n], 0.08); L.line(a, b, { guide: true, faint: true }); });
            others.forEach(i => L.point(pts[i], lab(i)));
            void have; void mid;
          };
          if (n === 6 || n === 3 || n === 12 || n === 24) {
            L.step('Step the Radius Round', `Keep the compass at the radius, ${mm(r)}. Needle on ${lab(0)}: mark where the pencil crosses the circle. Move the needle to that mark and repeat round the circle. The radius fits exactly six times, 60° apart${n === 3 ? '; every second mark gives the three points of the triangle' : ''}.`, { compass: [T, r, O, Math.PI / 3] });
            const six = sixFrom(T);
            six.forEach((p, i) => L.tick(p, r, six[(i + 1) % 6], 0.2));
            if (n === 3) [0, 1, 2].forEach(i => L.point(pts[i], lab(i)));
            else if (n === 6) pts.forEach((p, i) => L.point(p, lab(i)));
            else {
              const step6 = n / 6; six.forEach((p, i) => L.point(p, lab(i * step6)));
              if (n >= 12) {
                doPerp();
                const side = add(O, P(r, a0 + Math.PI / 2));
                L.point(side, lab(n / 4));
                L.step('Step Round Again', `Needle on ${lab(n / 4)}, where the cross line meets the circle; same radius. Step round the circle as before: six more points, each halfway between two of the first six. ${n === 12 ? `Twelve points, 30° apart.` : ''}`, { compass: [side, r, O, Math.PI / 3] });
                const six2 = sixFrom(side); six2.forEach((p, i) => L.tick(p, r, six2[(i + 1) % 6], 0.2));
                six2.forEach((p, i) => L.point(p, lab((n / 4 + i * step6) % n)));
                if (n === 24) bisectAll(null, 2);
              }
            }
          } else if (n === 4 || n === 8 || n === 16) {
            doPerp();
            [1, 2, 3].forEach(i => L.point(pts[i * n / 4], lab(i * n / 4)));
            if (n >= 8) {
              const k = n / 4;
              const { X } = PROC.bisectAngle(L, O, pts[0], pts[k], { O: o.Oname || 'O', A: lab(0), B: lab(k), X: 'X' });
              L.step(`Rule Through ${o.Oname || 'O'} and X`, `Lay the ruler on ${o.Oname || 'O'} and X and draw the line across the circle: it marks ${lab(k / 2)} (45°) and the point opposite. Do the same in the next quarter for the other diagonal. Eight points, 45° apart.`, { ruler: [O, X] });
              [k / 2, k / 2 + k].forEach(i => { const [a, b] = longLine(pts[i], pts[(i + n / 2) % n], 0.08); L.line(a, b, { guide: true, faint: true }); });
              [0, 1, 2, 3].forEach(q => L.point(pts[k / 2 + q * k], lab(k / 2 + q * k)));
              if (n === 16) bisectAll(null, 2);
            }
          } else if (n === 5 || n === 10 || n === 20) {
            // the pentagon from the radius (Ptolemy / Richmond)
            const side = add(O, P(r, a0 + Math.PI / 2));
            if (!hasAxis || true) {
              doPerp();
              L.point(side, 'S');
            }
            const res = PROC.bisect(L, O, side, { P: o.Oname || 'O', Q: 'S', X: 'U', Y: 'V', M: 'M' }, { title1: `Halve ${o.Oname || 'O'}S: Arcs`, title2: `Halve ${o.Oname || 'O'}S: Rule`, desc2: `Lay the ruler on U and V: the line cuts ${o.Oname || 'O'}S at its midpoint M, ${mm(r / 2)} from the centre.` });
            const M = res.M, rM = dist2(M, T), N = add(M, mul(sub(O, side), rM / r));
            const s5 = dist2(T, N), s10 = dist2(O, N);
            L.step('Swing from M', `Needle on M, pencil on the top point ${lab(0)} (radius ${mm(rM)}). Swing down to the cross line and mark N. ${lab(0)}N = ${mm(s5)} is the side of the pentagon; ${o.Oname || 'O'}N = ${mm(s10)} is the side of the decagon.`, { compass: [M, rM, T, -0.9] });
            L.arcBetween(M, rM, T, N, { guide: true, hide: L.stepIndex + 2 });
            L.point(N, 'N');
            if (n === 5) {
              L.step('Step the Pentagon Side', `Set the compass to ${lab(0)}N (${mm(s5)}). Needle on ${lab(0)}: mark the circle; move the needle to the mark and repeat. Five steps of 72° close exactly on ${lab(0)}.`, { compass: [T, s5, pts[1], 0.4] });
              pts.forEach((p, i) => L.tick(p, s5, pts[(i + 1) % 5], 0.2));
              pts.forEach((p, i) => L.point(p, lab(i)));
            } else {
              L.step('Step the Decagon Side', `Set the compass to ${o.Oname || 'O'}N (${mm(s10)}). Needle on ${lab(0)}: mark the circle; move the needle and repeat. Ten steps of 36° close exactly.`, { compass: [T, s10, pts[n / 10], 0.4] });
              const ten = Array.from({ length: 10 }, (_, i) => pts[i * n / 10]);
              ten.forEach((p, i) => L.tick(p, s10, ten[(i + 1) % 10], 0.2));
              ten.forEach((p, i) => L.point(p, lab(i * n / 10)));
              if (n === 20) bisectAll(null, 2);
            }
          } else {
            const exact = { 15: true, 17: true };
            L.step(`Divide into ${n}`, `${exact[n] ? `A ${n}-gon can be drawn exactly, but the construction is long.` : `No construction with compass and straightedge divides a circle exactly into ${n} (Gauss–Wantzel: ${n} is not a product of a power of 2 and distinct Fermat primes).`} Craftsmen use a protractor, marking every ${f2(360 / n)}° from ${lab(0)}, or set the compass to the chord ${mm(chord)} and step it round, adjusting the opening until the ${n}th step lands back on ${lab(0)}.`, { compass: [T, chord, pts[1], 0.4] });
            pts.forEach((p, i) => L.tick(p, chord, pts[(i + 1) % n], 0.16));
            pts.forEach((p, i) => L.point(p, lab(i)));
          }
          void markAll;
          return pts;
        },
        /* The golden circle: radius r/φ round O, by Ptolemy's construction. Needs circle (O, r) with top point T.
           Draws the cross line, halves O–S, swings from M. Returns {rg, N, S}. */
        golden(L, O, r, T, o) {
          o = o || {};
          const on = o.Oname || 'O', a0 = ang(T, O), S = add(O, P(r, a0 + Math.PI / 2)), Bt = add(O, P(r, a0 + Math.PI));
          if (!o.haveCross) {
            PROC.bisect(L, T, Bt, { P: o.Tname || 'the top point', Q: 'the bottom point' }, { r: r * 1.5, noM: true, title1: 'The Cross Line: Arcs', desc1: `To draw a line at right angles through ${on}, open the compass to ${mm(r * 1.5)}. Needle on ${o.Tname || 'the top point'}, then on the point opposite it: swing arcs to each side that cross at X and Y.`, title2: 'The Cross Line: Rule It', desc2: `Lay the ruler on X and Y and draw the line. It passes through ${on} at 90° and cuts the circle at S on one side.`, lineTo: longLine(S, add(O, P(r, a0 - Math.PI / 2)), 0.12) });
          }
          L.point(S, 'S');
          const { M } = PROC.bisect(L, O, S, { P: on, Q: 'S', X: 'U', Y: 'V', M: 'M' }, { title1: `Halve ${on}S: Arcs`, title2: `Halve ${on}S: Rule`, desc2: `Lay the ruler on U and V: the line cuts ${on}S at its midpoint M, ${mm(r / 2)} from ${on}.`, lineTo: longLine(add(lerp(O, S, 0.5), P(r * 0.35, a0)), sub(lerp(O, S, 0.5), P(r * 0.35, a0)), 0) });
          const rM = dist2(M, T), N = add(M, mul(sub(O, S), rM / r)), rg = dist2(O, N);
          L.step('Swing from M', `Needle on M, pencil on ${o.Tname || 'the top point'} (radius ${mm(rM)}). Swing across to the cross line on the far side of ${on} and mark N. ${on}N = ${mm(rg)}: the radius divided by φ (1.618…), the golden section.`, { compass: [M, rM, T, -0.9] });
          L.arcBetween(M, rM, T, N, { hide: L.stepIndex + 1 }).point(N, 'N', { dir: a0 });
          L.step(o.circleTitle || 'The Golden Circle', o.circleDesc || `Needle on ${on}, pencil on N: draw the circle of radius ${mm(rg)}. Where it crosses a line from the centre, that point divides the radius in the golden ratio.`, { compass: [O, rg, N] });
          L.circle(O, rg, { guide: true });
          return { rg, N, S, M };
        },
        // the 7-circle Seed of Life on (O, r), one circle per step; `ink` = primary or guide
        seed(L, O, r, o) {
          o = o || {};
          const guide = !!o.guide, names = o.names || ['A', 'B', 'C', 'D', 'E', 'F'];
          const pts = [0, 1, 2, 3, 4, 5].map(i => add(O, P(r, -Math.PI / 2 + i * Math.PI / 3)));
          const opt = guide ? { guide: true } : null;
          L.step(o.firstTitle || 'The Centre Circle', o.firstDesc || `Open the compass to ${mm(r)}. Needle on ${o.Oname || 'O'}: draw the circle. It crosses the line at ${names[0]} (top). Keep this setting.`, { compass: [O, r, pts[0]] })
            .circle(O, r, opt).point(pts[0], names[0], { dir: -Math.PI * 0.7 });
          L.step(`Needle on ${names[0]}`, `Needle on ${names[0]}: draw the circle through ${o.Oname || 'O'}. It crosses the centre circle at ${names[1]} and ${names[5]}.`, { compass: [pts[0], r, O] })
            .circle(pts[0], r, opt).point(pts[1], names[1]).point(pts[5], names[5]);
          for (let i = 1; i < 6; i++) {
            L.step(`Needle on ${names[i]}`, i < 5 ? `Needle on ${names[i]}: draw the circle. ${i < 4 ? `Mark ${names[i + 1]} where it crosses the centre circle again.` : `It passes through ${names[5]}.`}` : `Needle on ${names[5]}: the last circle closes the ring through ${names[0]}. Seven circles: the Seed of Life.`, { compass: [pts[i], r, O] });
            L.circle(pts[i], r, opt);
            if (i < 4) L.point(pts[i + 1], names[i + 1]);
          }
          return pts;
        }
      };
      void deg; void f1; void meetLines; void lineCircle;

      /* ------------------------------------------------------------------
         PLATE I: Vesica Piscis & Seed of Life
         ------------------------------------------------------------------ */
      relesson('vesica-seed', (L, R, v) => {
        const O = [0, 0];
        // the six points on the first circle, clockwise from the top: A (top), B, C, D (bottom), E, F
        const pt = i => P(R, -Math.PI / 2 + i * Math.PI / 3);
        const [A, B, C, D, E, F] = [0, 1, 2, 3, 4, 5].map(pt);
        const names = ['A', 'B', 'C', 'D', 'E', 'F'];
        const top = [0, -2 * R];

        L.step('Draw a Straight Line', `Lay the ruler on the paper and draw a long, light vertical line. Mark a point O near its middle: the centre of the whole figure. Everything is drawn with one compass setting, ${mm(R)}.`, { ruler: [[0, -1.7 * R], [0, 1.7 * R]] })
          .line([0, -1.7 * R], [0, 1.7 * R], { guide: true })
          .point(O, 'O', { dir: Math.PI * 0.75 });

        L.step('The First Circle', `Open the compass to ${mm(R)}. Put the needle on O and draw a full circle. It crosses the line at A (top) and D (bottom). Keep this compass setting for the whole lesson.`, { compass: [O, R, A] })
          .circle(O, R).point(A, 'A', { dir: -Math.PI * 0.75 }).point(D, 'D', { dir: Math.PI * 0.75 });

        L.step('The Vesica Piscis', `Without changing the compass, put the needle on A and draw a second circle. It passes through O and crosses the first circle at B and F. The almond shape where the two circles overlap is the vesica piscis: ${mm(R)} wide and ${mm(R * SQRT3)} long (√3 times its width).`, { compass: [A, R, O] })
          .circle(A, R).point(B, 'B').point(F, 'F');

        if (v === 1) {
          L.step('The √3 Chord', `Lay the ruler on B and F and draw the line between them. BF = ${mm(R * SQRT3)} = √3 × ${mm(R)}. It crosses OA exactly halfway, so the line OA and the chord BF cut each other at right angles.`, { ruler: [F, B] })
            .line(F, B, { guide: true }).point([0, -R / 2], 'M', { dir: Math.PI * 0.8 });
        }

        L.step('Step to the Next Point', 'Put the needle on B and draw a circle (it also passes through O and A). Where it crosses the first circle again, below B, mark C. Each step moves the needle 60° round the first circle: the radius fits round a circle exactly six times.', { compass: [B, R, O] })
          .circle(B, R).point(C, 'C');
        L.step('Keep Stepping', 'Needle on C: draw the circle. It should cross the first circle exactly at D, on the vertical line. If it misses, the compass has slipped: check the setting against OA.', { compass: [C, R, O] })
          .circle(C, R);
        L.step('Needle on D', 'Needle on D: draw the circle. Mark E where it crosses the first circle on the left.', { compass: [D, R, O] })
          .circle(D, R).point(E, 'E');
        L.step('Needle on E', 'Needle on E: draw the circle. It runs through F, the point found in step 3.', { compass: [E, R, O] })
          .circle(E, R);
        L.step('Close the Seed of Life', 'Needle on F: draw the last circle. It passes through A and closes the ring. Seven equal circles: the Seed of Life. Their crossings around O make six petals, and the petal tips are the six points A to F.', { compass: [F, R, O] })
          .circle(F, R);

        if (v === 2) {
          const mids = [0, 1, 2, 3, 4, 5].map(i => P(R, -Math.PI / 3 + i * Math.PI / 3));
          const far = [0, 1, 2, 3, 4, 5].map(i => P(R * SQRT3, -Math.PI / 3 + i * Math.PI / 3));
          L.step('Find the Halfway Points', `Circles A and B cross again outside the first circle, ${mm(R * SQRT3)} from O. Lay the ruler on O and that crossing: the line cuts the first circle at G, exactly halfway between A and B (30° from each). Do the same between each pair of neighbours to get G, H, I, J, K and L.`, { ruler: [O, far[0]] });
          mids.forEach((m, i) => { L.line(O, far[i], { guide: true, faint: true, hide: true }).point(m, 'GHIJKL'[i]); });
          L.step('Six More Circles', 'Needle on each of G to L in turn, same setting, and draw six more circles. With the first six they make 12 petals round the centre: the 12-petal genesis lens.', { compass: [mids[0], R, O] });
          mids.forEach(m => L.circle(m, R));
        }

        L.step('The Outer Boundary', `Circle A crosses the vertical line again at P, ${mm(2 * R)} above O. Open the compass from O to P (${mm(2 * R)}) and draw the large circle round the whole figure: every circle touches it.`, { compass: [O, 2 * R, top] })
          .point(top, 'P', { dir: -Math.PI / 2 }).circle(O, 2 * R, { guide: true });

        L.step('The Hexagon', 'Lay the ruler on A and B and draw the line between them. Do the same for B–C, C–D, D–E, E–F and F–A. The six lines make a regular hexagon; each side equals the radius.', { ruler: [A, B] });
        [A, B, C, D, E, F].forEach((p, i, arr) => L.line(p, arr[(i + 1) % 6], { guide: true }));

        L.step('Colour the Petals', 'Shade the six petals around O, alternating two colours (Illumination). Hide the guides with the Construction Guide Opacity slider to see the finished figure.', null);
        const angles = [0, 1, 2, 3, 4, 5].map(i => -Math.PI / 2 + i * Math.PI / 3);
        for (let i = 0; i < 6; i++) {
          const c = pt(i), m1 = P(R * 0.52, angles[i] + Math.PI / 6), m2 = P(R * 0.52, angles[i] - Math.PI / 6);
          L.fill([O, m2, c, m1], i % 2 === 0 ? 'primary' : 'secondary');
          L.dual(O, c);
        }
        void names; void dist2;
        return {};
      });

      /* ------------------------------------------------------------------
         PLATE II: Egg of Life
         ------------------------------------------------------------------ */
      relesson('egg-of-life', (L, R, v) => {
        const O = [0, 0], r = R * 0.52;
        const pts = [0, 1, 2, 3, 4, 5].map(i => P(r, -Math.PI / 2 + i * Math.PI / 3));
        const N = ['A', 'B', 'C', 'D', 'E', 'F'];
        PROC.rulerLine(L, 'A Straight Line', `Draw a long, light vertical line with the ruler and mark the centre O on it. The whole figure uses one compass setting, ${mm(r)}, plus its double for the frame.`, [0, -2.3 * r], [0, 2.3 * r], { ext: 0 });
        L.point(O, 'O', { dir: Math.PI * 0.75 });
        PROC.seed(L, O, r, { guide: true, firstTitle: 'Light Seed of Life: Centre', firstDesc: `First draw a light Seed of Life to find the centres. Open the compass to ${mm(r)}, needle on O, and draw a faint circle. It crosses the line at A.` });
        L.step('Ink the Centre Sphere', `Same radius, needle on O: go over the centre circle in ink. This is the first of the seven spheres.`, { compass: [O, r, pts[0]] }).circle(O, r);
        [0, 2, 4].forEach(i => {
          L.step(`Ink the Sphere at ${N[i]}`, `Needle on ${N[i]}, same radius: ink the circle. ${i === 0 ? 'A, C and E are every second point: they make the upward triangle of spheres.' : ''}`, { compass: [pts[i], r, O] }).circle(pts[i], r);
        });
        [1, 3, 5].forEach(i => {
          L.step(`Ink the Sphere at ${N[i]}`, `Needle on ${N[i]}: ink the circle.${i === 5 ? ' Seven spheres, each touching the centre and two neighbours: in three dimensions the Egg of Life adds an eighth sphere behind the centre, making the first cell division.' : ''}`, { compass: [pts[i], r, O] }).circle(pts[i], r);
        });
        L.step('Join the Centres', 'Lay the ruler on A and B and draw the line; then B–C, C–D, D–E, E–F and F–A. The six lines make a regular hexagon whose sides equal the radius.', { ruler: [pts[0], pts[1]] });
        pts.forEach((p, i) => L.line(p, pts[(i + 1) % 6]));
        if (v >= 1) {
          L.step('The Cube Inside', 'Lay the ruler on O and A and draw OA; then OC and OE. The hexagon now reads as a cube seen corner-on: three faces meeting at O.', { ruler: [O, pts[0]] });
          [0, 2, 4].forEach(i => L.line(O, pts[i]));
        }
        if (v === 2) {
          L.step('Two Triangles', 'Lay the ruler on A and C, then C–E and E–A: the upward triangle. Then B–D, D–F and F–B: the downward one. Together they make the star of two tetrahedra.', { ruler: [pts[0], pts[2]] });
          [0, 1].forEach(s => { for (let k = 0; k < 3; k++) L.line(pts[s + 2 * k], pts[(s + 2 * k + 2) % 6], { guide: true }); });
        }
        const top = [0, -2 * r];
        L.step('The Containing Circle', `The circle at A crosses the vertical line at P, ${mm(2 * r)} above O. Open the compass from O to P and draw the outer circle: it touches the six outer spheres.`, { compass: [O, 2 * r, top] })
          .point(top, 'P', { dir: -Math.PI / 2 }).circle(O, 2 * r);
        L.step('Colour', 'Shade the two triangles of sphere centres, A–C–E and B–D–F, in two colours (Illumination).', null);
        L.fill([pts[0], pts[2], pts[4]], 'primary').fill([pts[1], pts[3], pts[5]], 'secondary');
        pts.forEach((p, i) => L.dual(p, pts[(i + 2) % 6]));
        return {};
      });

      /* ------------------------------------------------------------------
         PLATE III: Flower of Life
         ------------------------------------------------------------------ */
      relesson('flower-of-life', (L, R, v) => {
        const O = [0, 0], r = R * 0.48;
        const ring1 = [0, 1, 2, 3, 4, 5].map(i => P(r, -Math.PI / 2 + i * Math.PI / 3));
        const ring2 = [0, 1, 2, 3, 4, 5].map(i => P(r * SQRT3, -Math.PI / 3 + i * Math.PI / 3));
        const ring3 = [0, 1, 2, 3, 4, 5].map(i => P(2 * r, -Math.PI / 2 + i * Math.PI / 3));
        PROC.rulerLine(L, 'A Straight Line', `Draw a long vertical line with the ruler and mark O. All the circles have the same radius, ${mm(r)}.`, [0, -3.3 * r], [0, 3.3 * r], { ext: 0 });
        L.point(O, 'O', { dir: Math.PI * 0.75 });
        PROC.seed(L, O, r, {});
        L.step('The Second Ring: First Circle', `Circles A and B cross again outside the centre circle at G, ${mm(r * SQRT3)} from O. Needle on G, same radius: draw the circle. It passes through A, B and the centre circle's neighbours.`, { compass: [ring2[0], r, ring1[0]] })
          .point(ring2[0], 'G').circle(ring2[0], r);
        L.step('The Second Ring: Five More', 'Find the other outer crossings in the same way: B and C cross at H, C and D at I, D and E at J, E and F at K, F and A at L. Needle on each in turn and draw the circle. Thirteen circles now.', { compass: [ring2[1], r, ring1[1]] });
        ring2.forEach((p, i) => { if (i) { L.point(p, 'GHIJKL'[i]); L.circle(p, r); } });
        L.step('The Third Ring: First Circle', `The circle at A crosses the vertical line again at P, ${mm(2 * r)} above O. Needle on P: draw the circle.`, { compass: [ring3[0], r, ring1[0]] })
          .point(ring3[0], 'P', { dir: -Math.PI / 2 }).circle(ring3[0], r);
        L.step('The Third Ring: Five More', `Lay the ruler on O and each of B, C, D, E, F and extend the line: each meets its own circle again ${mm(2 * r)} from O (points Q, S, T, U, V). Needle on each and draw the circle. Nineteen circles: the Flower of Life.`, { ruler: [O, ring1[1]] });
        ring3.forEach((p, i) => { if (i) { const [a, b] = longLine(O, p, 0.08); L.line(O, b, { guide: true, faint: true, hide: true }); void a; L.point(p, 'PQSTUV'[i]); L.circle(p, r); } });
        if (v === 1) {
          const far3 = [0, 1, 2, 3, 4, 5].map(i => P(3 * r, -Math.PI / 2 + i * Math.PI / 3));
          const s7 = []; for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + i * Math.PI / 3; s7.push(P(r * Math.sqrt(7), a + Math.atan(SQRT3 / 5)), P(r * Math.sqrt(7), a + Math.PI / 3 - Math.atan(SQRT3 / 5))); }
          L.step('A Fourth Ring: the Tips', `Extend each line OP a further ${mm(r)}: the circle at P crosses it at ${mm(3 * r)} from O. Needle there and draw the circle; repeat for all six directions.`, { compass: [far3[0], r, ring3[0]] });
          far3.forEach(p => L.circle(p, r));
          L.step('A Fourth Ring: Between the Tips', `Between two tips, the circles already drawn cross at two points ${mm(r * Math.sqrt(7))} from O. Needle on each of these twelve crossings and draw the circle. Thirty-seven circles.`, { compass: [s7[0], r, ring3[0]] });
          s7.forEach(p => L.circle(p, r));
        } else {
          L.step('The Hexagon Frame', 'Lay the ruler on P and Q and draw the line; then Q–S, S–T, T–U, U–V and V–P. The large hexagon frames the flower.', { ruler: [ring3[0], ring3[1]] });
          ring3.forEach((p, i) => L.line(p, ring3[(i + 1) % 6], { guide: true }));
        }
        const bR = v === 1 ? 4 * r : 3 * r;
        L.step('The Double Boundary', `Open the compass from O to the top of the circle at ${v === 1 ? 'the outermost tip' : 'P'} (${mm(bR)}) and draw the boundary circle. Open a little wider (${mm(bR * 1.06)}) for the second ring.`, { compass: [O, bR, [0, -bR]] })
          .circle(O, bR).circle(O, bR * 1.06);
        L.step('Colour', 'Shade the six petals that point outward from the centre (Illumination).', null);
        for (let i = 0; i < 6; i++) {
          const a = -Math.PI / 2 + i * Math.PI / 3;
          L.fill([ring1[i], P(r * 1.4, a - 18 * DEG), ring3[i], P(r * 1.4, a + 18 * DEG)], 'primary').dual(O, ring3[i]);
        }
        return {};
      });

      /* ------------------------------------------------------------------
         PLATE IV: Fruit of Life & Metatron's Cube
         ------------------------------------------------------------------ */
      relesson('metatrons-cube', (L, R, v) => {
        const O = [0, 0], r = R * 0.33;
        const inner = [0, 1, 2, 3, 4, 5].map(i => P(2 * r, -Math.PI / 2 + i * Math.PI / 3));
        const outer = [0, 1, 2, 3, 4, 5].map(i => P(4 * r, -Math.PI / 2 + i * Math.PI / 3));
        const ni = ['A', 'B', 'C', 'D', 'E', 'F'], no = ['G', 'H', 'I', 'J', 'K', 'L'];
        PROC.rulerLine(L, 'A Straight Line', `Draw a long vertical line and mark O. The circles have radius ${mm(r)}; their centres lie ${mm(2 * r)} and ${mm(4 * r)} from O.`, [0, -5 * r], [0, 5 * r], { ext: 0 });
        L.point(O, 'O', { dir: Math.PI * 0.75 });
        L.step('The Centre Circle', `Open the compass to ${mm(r)}. Needle on O: draw the circle. It crosses the line at T.`, { compass: [O, r, [0, -r]] })
          .circle(O, r).point([0, -r], 'T', { dir: Math.PI * 0.8 });
        L.step('Double the Distance', `Needle on T, same radius: mark the line again at A, ${mm(2 * r)} above O. Circles placed ${mm(2 * r)} apart just touch.`, { compass: [[0, -r], r, O, Math.PI] })
          .tick([0, -r], r, inner[0], 0.3).point(inner[0], 'A', { dir: -Math.PI * 0.75 });
        L.step('The Ring of Centres', `Open the compass from O to A (${mm(2 * r)}) and draw a light circle: the inner centres lie on it.`, { compass: [O, 2 * r, inner[0]] })
          .circle(O, 2 * r, { guide: true, faint: true });
        L.step('Step Round the Ring', `Keep the compass at ${mm(2 * r)} (the ring's own radius). Needle on A: mark B on the ring; needle on B: mark C; and so on round to F. Six centres, 60° apart.`, { compass: [inner[0], 2 * r, O, Math.PI / 3] });
        inner.forEach((p, i) => { L.tick(p, 2 * r, inner[(i + 1) % 6], 0.18); if (i) L.point(p, ni[i]); });
        L.step('The Outer Centres', `Lay the ruler on O and A and extend the line: open the compass to ${mm(4 * r)} (twice OA) and mark G on it. Do the same along OB, OC, OD, OE and OF for H, I, J, K and L.`, { ruler: [O, inner[0]] });
        outer.forEach((p, i) => { L.line(O, p, { guide: true, faint: true }); L.point(p, no[i]); });
        L.step('Six Inner Circles', `Compass back to ${mm(r)}. Needle on each of A to F in turn: draw the six circles round the centre. Each touches the centre circle and its two neighbours.`, { compass: [inner[0], r, O] });
        inner.forEach(p => L.circle(p, r));
        L.step('Six Outer Circles', 'Needle on each of G to L: six more circles, each touching the inner one in front of it. Thirteen circles: the Fruit of Life.', { compass: [outer[0], r, inner[0]] });
        outer.forEach(p => L.circle(p, r));
        L.step('The Outer Hexagon', 'Lay the ruler on G and H and draw the line; continue round H–I, I–J, J–K, K–L and L–G.', { ruler: [outer[0], outer[1]] });
        outer.forEach((p, i) => L.line(p, outer[(i + 1) % 6]));
        L.step('Two Large Triangles', 'Ruler on G and I: draw the line; then I–K and K–G. Then H–J, J–L and L–H. The two triangles make a six-point star.', { ruler: [outer[0], outer[2]] });
        outer.forEach((p, i) => L.line(p, outer[(i + 2) % 6]));
        L.step('The Inner Hexagon', 'Ruler on A and B, then round B–C … F–A.', { ruler: [inner[0], inner[1]] });
        inner.forEach((p, i) => L.line(p, inner[(i + 1) % 6]));
        const centres = [O].concat(inner, outer);
        const all = [];
        for (let i = 0; i < 13; i++) for (let j = i + 1; j < 13; j++) {
          if (v === 1 && i > 0 && j > 0 && dist2(centres[i], centres[j]) > r * 4.1) continue;
          all.push([centres[i], centres[j]]);
        }
        L.step(v === 1 ? 'The Star Tetrahedron Lines' : 'Join Every Centre', v === 1 ? 'Join each centre to its near neighbours only (centres no more than two circles apart): the outline of the star tetrahedron (Merkaba) stands out.' : `Join every centre to every other with the ruler: 13 × 12 ÷ 2 = 78 lines, for example O to G, A to H, B to L. Flat outlines of the cube, octahedron and star tetrahedron can be traced in the result. The popular claim that all five Platonic solids appear is modern folklore: the icosahedron and dodecahedron need golden-ratio points the figure does not contain.`, { ruler: [inner[0], outer[1]] });
        all.forEach(([a, b]) => L.line(a, b));
        L.step('Colour', 'Shade the two large triangles in two colours.', null);
        L.fill([outer[0], outer[2], outer[4]], 'primary').fill([outer[1], outer[3], outer[5]], 'secondary');
        inner.forEach((p, i) => L.dual(p, outer[(i + 1) % 6]));
        return {};
      });

      /* ------------------------------------------------------------------
         PLATE V: Tetrahedron & Star Tetrahedron
         ------------------------------------------------------------------ */
      relesson('platonic-tetrahedron', (L, R, v) => {
        const O = [0, 0], Rt = R * 1.15;
        const pts = PROC.divide(L, O, Rt, 6, { labels: i => 'ABCDEF'[i] });
        const [A, B, C, D, E, F] = pts;
        const inner = [0, 1, 2, 3, 4, 5].map(i => P(Rt / SQRT3, i * Math.PI / 3));
        L.step('The Upward Triangle', 'Lay the ruler on A and C and draw the line; then C–E and E–A. This is a tetrahedron seen from above one corner: its outline is an equilateral triangle.', { ruler: [A, C] });
        L.path([A, C, E], true);
        L.step('Edges to the Top Corner', 'Ruler on O and A: draw OA; then OC and OE. O is the fourth corner of the tetrahedron, pointing straight at you; the three lines are the edges that rise to it.', { ruler: [O, A] });
        [A, C, E].forEach(p => L.line(O, p));
        if (v !== 1) {
          L.step('The Downward Triangle', 'Ruler on B and D, then D–F and F–B: the second tetrahedron, turned 60°. The two together are the star tetrahedron (stella octangula, or Merkaba).', { ruler: [B, D] });
          L.path([B, D, F], true);
          L.step('Its Edges to the Centre', 'Ruler on O and B, O and D, O and F: the edges of the second tetrahedron.', { ruler: [O, D] });
          [B, D, F].forEach(p => L.line(O, p));
          L.step('The Hexagon Outline', 'Ruler on A and B, B–C, and so on round: the hexagon is the outline of the star seen along its axis (the outline of a cube in the same view).', { ruler: [A, B] });
          pts.forEach((p, i) => L.line(p, pts[(i + 1) % 6]));
          L.step('The Inner Hexagon', `The edges of the two triangles cross at six points, ${mm(Rt / SQRT3)} from O (mark them G to L). Join them with the ruler: the small hexagon is the outline of the octahedron where the two tetrahedra overlap.`, { ruler: [inner[0], inner[1]] });
          inner.forEach((p, i) => { L.point(p, 'GHIJKL'[i]); L.line(p, inner[(i + 1) % 6]); });
          if (v === 2) {
            L.step('The Octahedron Inside', 'Ruler on G and I, I–K, K–G; then H–J, J–L, L–H. The two small triangles are the front and back faces of the octahedron the two tetrahedra share.', { ruler: [inner[0], inner[2]] });
            inner.forEach((p, i) => L.line(p, inner[(i + 2) % 6]));
          }
        }
        L.step('Colour', v === 1 ? 'Shade the three faces in turn (Illumination).' : 'Shade the two triangles in two colours (Illumination).', null);
        if (v === 1) { L.fill([O, A, C], 'primary').fill([O, C, E], 'secondary').fill([O, E, A], 'accent'); }
        else L.fill([A, C, E], 'primary').fill([B, D, F], 'secondary');
        pts.forEach((p, i) => L.dual(p, inner[i]));
        return {};
      });

      /* ------------------------------------------------------------------
         PLATE VI: Cube & Octahedron (a true corner-on view)
         ------------------------------------------------------------------ */
      relesson('platonic-cube-octa', (L, R, v) => {
        const O = [0, 0], Rt = R * 1.15;
        const H = PROC.divide(L, O, Rt, 6, { labels: i => 'ABCDEF'[i], circleOpts: { guide: true } });
        const [A, B, C, D, E, F] = H;
        L.step('The Cube Outline', 'Lay the ruler on A and B and draw the edge; continue B–C, C–D, D–E, E–F and F–A. A cube seen straight along its long diagonal shows a regular hexagon.', { ruler: [A, B] });
        H.forEach((p, i) => L.line(p, H[(i + 1) % 6]));
        L.step('The Three Front Edges', 'Ruler on O and A: draw OA; then OC and OE. O is the corner pointing at you; the three edges divide the hexagon into three equal rhombi, the three faces you can see.', { ruler: [O, A] });
        [A, C, E].forEach(p => L.line(O, p));
        L.step('The Three Hidden Edges', `Ruler on O and B, O and D, O and F: draw them as light dashed lines. They run to the hidden back corner, which lies right behind O.${v === 1 ? ' Drawn solid, the figure flips between two readings: the Necker cube.' : ''}`, { ruler: [O, D] });
        [B, D, F].forEach(p => L.line(O, p, v === 1 ? null : { guide: true }));
        if (v === 0) {
          const m = H.map(p => lerp(O, p, 0.5));
          L.step('Halve the Six Edges from O', `Halve OA, OB, OC, OD, OE and OF by compass bisection (or measure ${mm(Rt / 2)} from O). Mark the halfway points G to L. The ones on OB, OD and OF are the centres of the three front faces; the others are the centres of the three back faces.`, { compass: [O, Rt / 2, m[0]] });
          L.circle(O, Rt / 2, { guide: true, faint: true });
          m.forEach((p, i) => L.point(p, 'GHIJKL'[i]));
          L.step('The Octahedron Outline', 'Join G–H–I–J–K–L–G with the ruler: the outline of the octahedron whose six corners sit at the centres of the cube\'s six faces. The cube and octahedron are duals.', { ruler: [m[0], m[1]] });
          m.forEach((p, i) => L.line(p, m[(i + 1) % 6]));
          L.step('Its Front and Back Faces', 'Ruler on H, J and L (the front face centres): draw that triangle solid; it is the octahedron\'s front face. Triangle G–I–K is its back face: draw it dashed.', { ruler: [m[1], m[3]] });
          [1, 3, 5].forEach(i => L.line(m[i], m[(i + 2) % 6]));
          [0, 2, 4].forEach(i => L.line(m[i], m[(i + 2) % 6], { guide: true }));
          L.step('Colour', 'Shade the three visible faces of the cube in three tones (Illumination).', null);
          L.fill([O, A, B, C], 'primary').fill([O, C, D, E], 'secondary').fill([O, E, F, A], 'accent');
        } else if (v === 1) {
          L.step('Colour', 'Shade the three faces around O; then look again: the shading makes O stand out or sink in.', null);
          L.fill([O, A, B, C], 'primary').fill([O, C, D, E], 'secondary').fill([O, E, F, A], 'accent');
        } else {
          const m = H.map(p => lerp(O, p, 0.5)), s = H.map((p, i) => lerp(p, H[(i + 1) % 6], 0.5));
          L.step('Halve Every Edge', `The cuboctahedron's corners sit at the midpoints of the cube's twelve edges. Bisect the six hexagon sides (marks G to L, ${mm(Rt * SQRT3 / 2)} from O) and the six edges from O (marks M to R, ${mm(Rt / 2)} from O).`, { compass: [O, Rt / 2, m[0]] });
          s.forEach((p, i) => L.point(p, 'GHIJKL'[i]));
          m.forEach((p, i) => L.point(p, 'MNPQRT'[i]));
          L.step('The Outer Hexagon', 'Join G to L round with the ruler: the cuboctahedron\'s outline, a hexagon turned 30° from the cube\'s.', { ruler: [s[0], s[1]] });
          s.forEach((p, i) => L.line(p, s[(i + 1) % 6]));
          L.step('The Front Triangle and Its Squares', 'Ruler on M, P and R (the midpoints of the front edges OA, OC and OE): join them into the front triangle. Then join each to the two outline marks beside it (M to L and G, P to H and I, R to J and K). These are the faces you can see.', { ruler: [m[0], m[2]] });
          [0, 2, 4].forEach(i => { L.line(m[i], m[(i + 2) % 6]); L.line(m[i], s[i]); L.line(m[i], s[(i + 5) % 6]); });
          L.step('The Hidden Edges', 'Do the same from the marks on OB, OD and OF, but dashed: the back triangle and its links to the outline. Twelve corners, all the same distance from the centre: the "vector equilibrium".', { ruler: [m[1], m[3]] });
          [1, 3, 5].forEach(i => { L.line(m[i], m[(i + 2) % 6], { guide: true }); L.line(m[i], s[i], { guide: true }); L.line(m[i], s[(i + 5) % 6], { guide: true }); });
          L.step('Colour', 'Shade the front triangle and the square faces round it (Illumination).', null);
          L.fill([m[0], m[2], m[4]], 'primary');
          [0, 2, 4].forEach(i => L.fill([m[i], s[i], s[(i + 1) % 6], m[(i + 2) % 6]], 'secondary'));
        }
        H.forEach((p, i) => L.dual(p, lerp(O, H[(i + 1) % 6], 0.5)));
        return {};
      });

      /* ------------------------------------------------------------------
         PLATE VII: Dodecahedron (a true face-on view)
         ------------------------------------------------------------------ */
      relesson('platonic-dodecahedron', (L, R, v) => {
        const O = [0, 0], Rt = v === 2 ? R * 0.68 : R * 1.15;
        const D10 = PROC.divide(L, O, Rt, 10, { labels: i => String(i + 1), circleOpts: { guide: true } });
        const rg = Rt / PHI;
        const front = [0, 2, 4, 6, 8].map(i => add(O, P(rg, -Math.PI / 2 + i * Math.PI / 5)));
        const back = [1, 3, 5, 7, 9].map(i => add(O, P(rg, -Math.PI / 2 + i * Math.PI / 5)));
        L.step('The Golden Circle', `Needle on O, pencil on N: the radius ON (${mm(rg)}) is the decagon side, and also the big radius divided by φ. Draw this circle.`, { compass: [O, rg, [-rg, 0]] });
        L.circle(O, rg, { guide: true });
        L.step('Ten Spokes', 'Lay the ruler on O and each of the ten marks and draw light lines from the centre. Mark where they cross the golden circle: a to e on the spokes to 1, 3, 5, 7, 9; f to j on the others.', { ruler: [O, D10[0]] });
        D10.forEach(p => L.line(O, p, { guide: true, faint: true }));
        front.forEach((p, i) => L.point(p, 'abcde'[i]));
        back.forEach((p, i) => L.point(p, 'fghij'[i]));
        L.step('The Outline', 'Ruler on 1 and 2: draw the edge; continue round all ten marks. A dodecahedron seen face-on has a regular decagon for its outline.', { ruler: [D10[0], D10[1]] });
        D10.forEach((p, i) => L.line(p, D10[(i + 1) % 10]));
        L.step('The Front Face', 'Ruler on a and b, then b–c, c–d, d–e, e–a: the pentagon facing you.', { ruler: [front[0], front[1]] });
        front.forEach((p, i) => L.line(p, front[(i + 1) % 5]));
        L.step('Five Edges Outward', 'Ruler on a and 1: draw the edge from the front face to the outline; then b–3, c–5, d–7, e–9. The front pentagon is now ringed by five more pentagons: six faces visible.', { ruler: [front[0], D10[0]] });
        front.forEach((p, i) => L.line(p, D10[2 * i]));
        if (v !== 1) {
          L.step('The Hidden Back', 'The back face is a pentagon f–g–h–i–j turned 36°, and its corners join to marks 2, 4, 6, 8 and 10. Draw these ten edges as light dashed lines: twenty corners, thirty edges, twelve faces.', { ruler: [back[0], back[1]] });
          back.forEach((p, i) => { L.line(p, back[(i + 1) % 5], { guide: true }); L.line(p, D10[2 * i + 1], { guide: true }); });
        }
        if (v === 2) {
          const tips = front.map((p, i) => meetLines(front[(i + 4) % 5], p, front[(i + 1) % 5], front[(i + 2) % 5]));
          L.step('Extend the Front Face', `Lay the ruler along each side of the front pentagon and extend it until it meets the extension of the next-but-one side. The five meeting points lie ${mm(rg * PHI * PHI)} from O, φ² times the front corners. The pentagram they make is the front face of the small stellated dodecahedron.`, { ruler: [front[0], front[1]] });
          front.forEach((p, i) => { L.line(p, tips[i]); L.line(front[(i + 1) % 5], tips[i]); L.point(tips[i], 'PQSTU'[i]); });
          L.step('Colour', 'Shade the star points and the front pentagon (Illumination).', null);
          front.forEach((p, i) => L.fill([p, tips[i], front[(i + 1) % 5]], 'primary'));
          L.fill(front, 'secondary');
        } else {
          L.step('Colour', 'Shade the front face and the five faces round it (Illumination).', null);
          L.fill(front, 'primary');
          front.forEach((p, i) => L.fill([p, D10[2 * i], D10[2 * i + 1], D10[(2 * i + 2) % 10], front[(i + 1) % 5]], i % 2 ? 'secondary' : 'accent'));
        }
        front.forEach((p, i) => L.dual(p, back[i]));
        return {};
      });

      /* ------------------------------------------------------------------
         PLATE VIII: Icosahedron (a true view along a 3-fold axis)
         ------------------------------------------------------------------ */
      relesson('platonic-icosahedron', (L, R, v) => {
        const O = [0, 0], Rt = R * 1.15;
        const H = PROC.divide(L, O, Rt, 6, { labels: i => 'ABCDEF'[i], circleOpts: { guide: true } });
        const { rg } = PROC.golden(L, O, Rt, H[0], { Tname: 'A' });
        const I = H.map((p, i) => add(O, P(rg, -Math.PI / 2 + i * Math.PI / 3)));
        L.step('Six Spokes', 'Lay the ruler on O and each of A to F and draw light spokes. Mark where they cross the golden circle: G on OA, H on OB, and so on to L.', { ruler: [O, H[0]] });
        H.forEach((p, i) => { L.line(O, p, { guide: true, faint: true }); L.point(I[i], 'GHIJKL'[i]); });
        L.step('The Outline', 'Ruler on A and B; continue round to F and back to A. Seen along a line through the middle of two opposite faces, the icosahedron\'s outline is a regular hexagon.', { ruler: [H[0], H[1]] });
        H.forEach((p, i) => L.line(p, H[(i + 1) % 6]));
        L.step('The Front Face', 'Ruler on G and I, I and K, K and G: the triangle facing you.', { ruler: [I[0], I[2]] });
        [0, 2, 4].forEach(i => L.line(I[i], I[(i + 2) % 6]));
        L.step('Edges to the Outline', 'From each corner of the front triangle draw three edges to the outline: G to F, A and B; I to B, C and D; K to D, E and F. Nine edges, ten faces in view.', { ruler: [I[0], H[1]] });
        [0, 2, 4].forEach(i => [5, 0, 1].forEach(k => L.line(I[i], H[(i + k) % 6])));
        L.step('The Hidden Half', `The back face is triangle H–J–L. Draw it and its nine edges to the outline (H to A, B, C; J to C, D, E; L to E, F, A) as ${v === 1 ? 'solid lines: the two triangles counter-rotate.' : 'light dashed lines. Twelve corners, thirty edges, twenty faces.'}`, { ruler: [I[1], I[3]] });
        [1, 3, 5].forEach(i => { L.line(I[i], I[(i + 2) % 6], v === 1 ? null : { guide: true }); [5, 0, 1].forEach(k => L.line(I[i], H[(i + k) % 6], v === 1 ? { faint: true } : { guide: true })); });
        if (v === 2) {
          const faces = [];
          [0, 2, 4].forEach(i => { faces.push([I[i], I[(i + 2) % 6], H[(i + 1) % 6]]); faces.push([I[i], H[(i + 5) % 6], H[i]]); faces.push([I[i], H[i], H[(i + 1) % 6]]); });
          faces.push([I[0], I[2], I[4]]);
          L.step('Geodesic Division', 'Halve every visible edge (bisect each with the compass, or measure). Join the three midpoints of each face: every triangle becomes four. Pushed out onto the sphere, this is a two-frequency geodesic dome.', { ruler: [lerp(I[0], I[2], 0.5), lerp(I[2], I[4], 0.5)] });
          faces.forEach(f => { const m = [lerp(f[0], f[1], 0.5), lerp(f[1], f[2], 0.5), lerp(f[2], f[0], 0.5)]; L.path(m, true, { faint: true }); });
        }
        L.step('Colour', 'Shade the front face and the three faces that share its edges (Illumination).', null);
        L.fill([I[0], I[2], I[4]], 'primary');
        [0, 2, 4].forEach(i => L.fill([I[i], I[(i + 2) % 6], H[(i + 1) % 6]], 'secondary'));
        H.forEach((p, i) => L.dual(I[i], p));
        return {};
      });

      /* ------------------------------------------------------------------
         PLATE IX: Sri Yantra (schematic proportions, measured on the axis)
         ------------------------------------------------------------------ */
      relesson('sri-yantra', (L, R, v) => {
        const O = [0, 0], rc = R * 0.82;
        const up = [[-0.96, 0.28, 0.78], [-0.66, 0.56, 0.84], [-0.34, 0.80, 0.64], [-0.14, 0.96, 0.42]];
        const dn = [[0.96, -0.30, 0.82], [0.68, -0.58, 0.80], [0.42, -0.82, 0.62], [0.18, -0.14, 0.34], [0.84, 0.08, 0.52]];
        const where = y => y < 0 ? `${mm(-y * rc)} above O` : y > 0 ? `${mm(y * rc)} below O` : 'on O';
        PROC.rulerLine(L, 'The Vertical Axis', 'Draw a long upright line with the ruler and mark the bindu (centre point) O on it. Every triangle is measured along this line.', [0, -rc * 1.2], [0, rc * 1.2], { ext: 0 });
        L.point(O, 'O', { dir: Math.PI * 0.8 }).circle(O, 2.2);
        L.step('The Enclosing Circle', `Open the compass to ${mm(rc)}. Needle on O: draw the circle. It crosses the axis at T (top) and U (bottom).`, { compass: [O, rc, [0, -rc]] })
          .circle(O, rc, { guide: true }).point([0, -rc], 'T', { dir: -Math.PI / 2 }).point([0, rc], 'U', { dir: Math.PI / 2 });
        PROC.bisect(L, [0, -rc], [0, rc], { P: 'T', Q: 'U' }, { r: rc * 1.4, noM: true, title1: 'The Cross Axis: Arcs', desc1: `Open the compass to ${mm(rc * 1.4)}. Needle on T, then on U: swing arcs left and right that cross at X and Y.`, title2: 'The Cross Axis: Rule It', desc2: 'Lay the ruler on X and Y and draw the horizontal axis through O. Every triangle base is drawn parallel to it.', lineTo: [[-rc * 1.2, 0], [rc * 1.2, 0]] });
        L.step('A Note on Accuracy', 'The nine triangles below use measured heights. In a true Sri Yantra the heights are solved so that three lines meet exactly at each of the 18 marma points; small errors leave little gaps. Measure carefully from O along the axis, and mark lightly before you ink.', null);
        const tri = (apexY, baseY, hw, n, kind, k) => {
          const a = [0, apexY * rc], b1 = [-hw * rc, baseY * rc], b2 = [hw * rc, baseY * rc];
          L.step(`${kind === 'up' ? 'Upward' : 'Downward'} Triangle ${k}`, `${kind === 'up' ? 'Shiva (upward)' : 'Shakti (downward)'} triangle ${k}. Base: measure ${where(baseY)} on the axis and draw a line parallel to the cross axis, ${mm(hw * rc)} each side of the axis (ends ${n}1 and ${n}2). Apex: measure ${where(apexY)} and mark ${n}. Lay the ruler on ${n}1 and ${n}, then ${n}2 and ${n}.`, { ruler: [b1, a] });
          L.path([a, b1, b2], true).point(a, n, { dir: kind === 'up' ? -Math.PI / 2 : Math.PI / 2, hide: true });
          return [a, b1, b2];
        };
        const U = up.map((t, i) => tri(t[0], t[1], t[2], 'abcd'[i], 'up', i + 1));
        const D = dn.map((t, i) => tri(t[0], t[1], t[2], 'efghi'[i], 'down', i + 1));
        L.step('Count the Triangles', 'Check the figure: the nine large triangles interlock into 43 small ones, in rings round the bindu. A small triangle that is badly out of shape shows a line to re-measure.', null);
        if (v !== 1) {
          const r1 = rc * 1.02, r2 = rc * 1.22, r3 = rc * 1.40;
          L.step('The First Lotus Ring', `Needle on O, radius ${mm(r1)}: draw the circle. It crosses the two axes at the four petal bases on the axes.`, { compass: [O, r1, [r1, 0]] }).circle(O, r1);
          const { X } = PROC.bisectAngle(L, O, [r1, 0], [0, -r1], { X: 'Z' }, { r: r1, title1: 'Halve the Right Angle', desc1: `Needle where the ring meets the right-hand axis, radius ${mm(r1)}: draw an arc out to the upper right. Same radius, needle where the ring meets the upright axis: an arc that crosses it at Z.` });
          L.step('The Diagonals', 'Lay the ruler on O and Z and draw the line right across; draw the other diagonal the same way. The ring now has eight points, 45° apart: the bases of the eight petals.', { ruler: [O, X] });
          [Math.PI / 4, -Math.PI / 4].forEach(a => L.line(P(r3, a), P(r3, a + Math.PI), { guide: true, faint: true }));
          L.step('The Second Ring', `Needle on O, radius ${mm(r2)}: draw the circle for the petal tips.`, { compass: [O, r2, [r2, 0]] }).circle(O, r2);
          const h1 = PROC.bisectAngle(L, O, P(r2, 0), P(r2, -Math.PI / 4), { X: 'W' }, { r: r2 * 0.6, title1: 'Halve 45° Again', desc1: `Needle where the second ring meets the right-hand axis, radius ${mm(r2 * 0.6)}: an arc outward. Same radius, needle where it meets the diagonal: an arc crossing it at W.` });
          L.step('Lines at 22½°', 'Ruler on O and W: draw the line across. Halve the other 45° gaps the same way: eight lines, 22½° from the axes and diagonals. They meet the second ring at the eight petal tips.', { ruler: [O, h1.X] });
          for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4 + Math.PI / 8; L.line(P(r3, a), P(r3, a + Math.PI), { guide: true, faint: true }); }
          L.step('Eight Petals', 'For each petal, lay the ruler from a base point on the first ring to the tip on the second ring, then from the tip to the next base. Eight petals.', { ruler: [P(r1, 0), P(r2, Math.PI / 8)] });
          for (let i = 0; i < 8; i++) { const a1 = i * Math.PI / 4, am = a1 + Math.PI / 8, a2 = a1 + Math.PI / 4; L.line(P(r1, a1), P(r2, am)).line(P(r2, am), P(r1, a2)); L.fill([P(r1, a1), P(r2, am), P(r1, a2)], 'accent'); }
          L.step('The Third Ring', `Needle on O, radius ${mm(r3)}: draw the outer circle of the lotus.`, { compass: [O, r3, [r3, 0]] }).circle(O, r3);
          const h2 = PROC.bisectAngle(L, O, P(r3, 0), P(r3, -Math.PI / 8), { X: 'Q' }, { r: r3 * 0.35, title1: 'Halve 22½°', desc1: `Needle where the third ring meets the right-hand axis, radius ${mm(r3 * 0.35)}: an arc outward. Same radius, needle where it meets the 22½° line: an arc crossing it at Q.` });
          L.step('Lines at 11¼°', 'Ruler on O and Q: draw the line; halve every other gap the same way. Sixteen directions, 22½° apart, mark the tips of the sixteen outer petals on the third ring.', { ruler: [O, h2.X] });
          for (let i = 0; i < 8; i++) { const a = i * Math.PI / 8 + Math.PI / 16; L.line(P(r3 * 1.04, a), P(r3 * 1.04, a + Math.PI), { guide: true, faint: true }); }
          L.step('Sixteen Petals', 'From each base on the second ring (every 22½°) rule up to the tip on the third ring and down to the next base. Sixteen petals.', { ruler: [P(r2, 0), P(r3, Math.PI / 16)] });
          for (let i = 0; i < 16; i++) { const a1 = i * Math.PI / 8, am = a1 + Math.PI / 16, a2 = a1 + Math.PI / 8; L.line(P(r2, a1), P(r3, am)).line(P(r3, am), P(r2, a2)); }
        }
        if (v === 0) {
          const B = rc * 1.54, gw = B * 0.22, gd = B * 0.12, K = B * SQRT2;
          L.step('The Square: Corners', `The bhupura square's corners lie on the diagonals. Needle on O, radius ${mm(K)} (half-side ${mm(B)} × √2): mark the four diagonals at the corners J, K, M, N.`, { compass: [O, K, P(K, -Math.PI / 4)] });
          [-3, -1, 1, 3].forEach((q, i) => { L.tick(O, K, P(K, q * Math.PI / 4), 0.08); L.point(P(K, q * Math.PI / 4), 'JKNM'[i], { dir: q * Math.PI / 4 }); });
          L.line(P(K * 1.02, -Math.PI / 4), P(K * 1.02, 3 * Math.PI / 4), { guide: true, faint: true }).line(P(K * 1.02, Math.PI / 4), P(K * 1.02, -3 * Math.PI / 4), { guide: true, faint: true });
          L.step('The Four Gates', `On each side, measure ${mm(gw)} either side of the axis for the gate opening, and ${mm(gd)} outward for its depth.`, { compass: [[0, -B], gw, [gw, -B]] });
          [[0, -B], [B, 0], [0, B], [-B, 0]].forEach(c => { L.tick(c, gw, [c[0] + (c[1] ? gw : 0), c[1] + (c[0] ? gw : 0)], 0.3); });
          const pts = [[-B, -B], [-gw, -B], [-gw, -B - gd], [gw, -B - gd], [gw, -B], [B, -B], [B, -gw], [B + gd, -gw], [B + gd, gw], [B, gw], [B, B], [gw, B], [gw, B + gd], [-gw, B + gd], [-gw, B], [-B, B], [-B, gw], [-B - gd, gw], [-B - gd, -gw], [-B, -gw]];
          L.step('The Bhupura', 'With the ruler, draw the square from corner to corner, stepping out round each gate: the earth enclosure with its four T-shaped gates.', { ruler: [pts[0], pts[1]] });
          L.path(pts, true);
        }
        L.step('Colour', 'Shade the outer upward and downward triangles in two colours (Illumination).', null);
        L.fill(U[0], 'primary').fill(D[0], 'secondary');
        for (let i = 0; i < 8; i++) L.dual(O, P(rc * 1.2, i * Math.PI / 4));
        return {};
      });

      /* ------------------------------------------------------------------
         PLATE X: Golden Rectangle & Spiral
         ------------------------------------------------------------------ */
      relesson('golden-spiral', (L, R, v) => {
        const Hh = R * 1.45, W = Hh * PHI, x0 = -W / 2, y0 = -Hh / 2;
        const A = [x0, y0 + Hh], B = [x0 + Hh, y0 + Hh], C = [x0 + Hh, y0], D = [x0, y0], E = [x0 + W, y0 + Hh], F = [x0 + W, y0];
        PROC.rulerLine(L, 'The Base Line', `Draw a long horizontal line near the bottom of the sheet. Mark A on it, and with the compass at ${mm(Hh)} (the side of the square) mark B to its right.`, [x0 - Hh * 0.1, A[1]], [x0 + W * 1.05, A[1]], { ext: 0 });
        L.point(A, 'A', { dir: Math.PI * 0.75 }).point(B, 'B', { dir: Math.PI / 2 }).tick(A, Hh, B, 0.06);
        const p1 = [A[0] - Hh * 0.3, A[1]], p2 = [A[0] + Hh * 0.3, A[1]];
        L.step('Upright at A: Marks', `Needle on A, any small radius (${mm(Hh * 0.3)}): mark the line either side at P and Q. (Extend the base to the left of A if needed.) Open the compass wider, needle on P then on Q: swing arcs above A that cross at Z.`, { compass: [A, Hh * 0.3, p2, Math.PI] });
        const Z = [A[0], A[1] - Hh * 0.45];
        L.tick(A, Hh * 0.3, p1, 0.15, { hide: L.stepIndex + 1 }).tick(A, Hh * 0.3, p2, 0.15, { hide: L.stepIndex + 1 }).tick(p1, dist2(p1, Z), Z, 0.15, { hide: L.stepIndex + 1 }).tick(p2, dist2(p2, Z), Z, 0.15, { hide: L.stepIndex + 1 });
        L.point(p1, 'P', { hide: L.stepIndex + 1 }).point(p2, 'Q', { hide: L.stepIndex + 1 }).point(Z, 'Z', { hide: L.stepIndex + 1 });
        L.step('Upright at A: Rule', 'Lay the ruler on A and Z and draw the upright line: it stands at 90° to the base.', { ruler: [A, Z] }).line(A, [x0, y0 - Hh * 0.1], { guide: true });
        L.step('Corner D', `Compass at ${mm(Hh)} again. Needle on A: mark the upright at D.`, { compass: [A, Hh, D, 0.3] }).tick(A, Hh, D, 0.1).point(D, 'D', { dir: -Math.PI * 0.75 });
        L.step('Corner C', `Same radius. Needle on D: an arc to the right; needle on B: an arc upward. They cross at C, the fourth corner of the square.`, { compass: [B, Hh, C, 0.3] }).tick(D, Hh, C, 0.12).tick(B, Hh, C, 0.12).point(C, 'C', { dir: -Math.PI / 2 });
        L.step('The Square', 'Ruler on A and D, D and C, C and B: the square ABCD.', { ruler: [D, C] }).path([A, D, C, B]);
        const { M } = PROC.bisect(L, A, B, { P: 'A', Q: 'B', X: 'U', Y: 'V', M: 'M' }, { r: Hh * 0.7, desc2: 'Lay the ruler on U and V: it cuts AB at its midpoint M.', lineTo: [[x0 + Hh / 2, A[1] - Hh * 0.25], [x0 + Hh / 2, A[1] + Hh * 0.08]] });
        const rM = dist2(M, C);
        L.step('Swing the Diagonal', `Needle on M, pencil on C (radius ${mm(rM)} = half the side × √5). Swing down to the base line and mark E. AE is φ times AB: ${mm(W)} against ${mm(Hh)}.`, { compass: [M, rM, C, ang(E, M) - ang(C, M)] });
        L.line(M, C, { guide: true, faint: true }).arc(M, rM, ang(C, M), 0, { guide: true }).point(E, 'E', { dir: Math.PI * 0.3 });
        L.step('Corner F', `Needle on E, radius ${mm(Hh)}: an arc upward. Needle on C, radius BE (${mm(W - Hh)}): an arc to the right. They cross at F.`, { compass: [E, Hh, F, -0.3] }).tick(E, Hh, F, 0.1).tick(C, W - Hh, F, 0.15).point(F, 'F', { dir: -Math.PI / 4 });
        L.step('The Golden Rectangle', 'Ruler on C and F, then F and E: the rectangle AEFD. Its sides are in the ratio φ : 1, and so is the small rectangle BEFC left over beside the square.', { ruler: [C, F] }).line(C, F).line(F, E).line(B, E);
        let rx = x0, ry = y0, rw = W, rh = Hh;
        const arcs = [], sq = [];
        const dirs = ['left', 'top', 'right', 'bottom'];
        for (let i = 0; i < 8; i++) {
          const dir = dirs[i % 4];
          let s, cx, cy, a0, a1, pts, needle, mark, line;
          if (dir === 'left') { s = rh; cx = rx + s; cy = ry + s; a0 = Math.PI; a1 = Math.PI * 1.5; pts = [[rx, ry], [rx + s, ry], [rx + s, ry + s], [rx, ry + s]]; needle = [rx, ry]; mark = [rx + s, ry]; line = [[rx + s, ry], [rx + s, ry + s]]; rx += s; rw -= s; }
          else if (dir === 'top') { s = rw; cx = rx; cy = ry + s; a0 = Math.PI * 1.5; a1 = TAU; pts = [[rx, ry], [rx + s, ry], [rx + s, ry + s], [rx, ry + s]]; needle = [rx + s, ry]; mark = [rx + s, ry + s]; line = [[rx, ry + s], [rx + s, ry + s]]; ry += s; rh -= s; }
          else if (dir === 'right') { s = rh; cx = rx + rw - s; cy = ry; a0 = 0; a1 = Math.PI * 0.5; pts = [[cx, ry], [cx + s, ry], [cx + s, ry + s], [cx, ry + s]]; needle = [rx + rw, ry + rh]; mark = [cx, ry + rh]; line = [[cx, ry], [cx, ry + s]]; rw -= s; }
          else { s = rw; cx = rx + s; cy = ry + rh - s; a0 = Math.PI * 0.5; a1 = Math.PI; pts = [[rx, cy], [rx + s, cy], [rx + s, cy + s], [rx, cy + s]]; needle = [rx, ry + rh]; mark = [rx, cy]; line = [[rx, cy], [rx + s, cy]]; rh -= s; }
          arcs.push([cx, cy, s, a0, a1]); sq.push({ pts, needle, mark, line, s });
        }
        const sqName = ['BEFC', 'the next', 'the next', 'the next'];
        for (let i = 1; i <= 4; i++) {
          const q = sq[i];
          L.step(`Square ${i + 1}`, `The rectangle left over (${i === 1 ? 'BEFC' : 'the last one'}) is again golden. Set the compass to its short side (${mm(q.s)}). Needle on its corner as shown: mark the long side. Lay the ruler on the mark and square across to cut off square ${i + 1}.`, { compass: [q.needle, q.s, q.mark, 0.3], ruler: q.line });
          L.tick(q.needle, q.s, q.mark, 0.12).line(q.line[0], q.line[1]);
        }
        void sqName;
        L.step('Three Smaller Squares', `Keep going round the same way, each square smaller by φ: ${mm(sq[5].s)}, ${mm(sq[6].s)}, ${mm(sq[7].s)}. The squares wind in towards one point.`, { compass: [sq[5].needle, sq[5].s, sq[5].mark, 0.3], ruler: sq[5].line });
        [5, 6, 7].forEach(i => L.line(sq[i].line[0], sq[i].line[1]));
        L.step('The First Quarter Arc', `Needle on B, radius ${mm(Hh)} (the side of the first square): swing a quarter circle from A up to C.`, { compass: [B, Hh, A, Math.PI / 2] });
        L.arc([arcs[0][0], arcs[0][1]], arcs[0][2], arcs[0][3], arcs[0][4], { thick: true });
        const a1c = [arcs[1][0], arcs[1][1]];
        L.step('The Spiral', `Square 2: needle on its corner on BC, radius ${mm(arcs[1][2])}: a quarter turn from C to F's side. Carry on in each smaller square: needle on the corner where it meets the next square, radius its side, a quarter turn each. The arcs join smoothly into the spiral.`, { compass: [a1c, arcs[1][2], C, Math.PI / 2] });
        arcs.slice(1).forEach(a => L.arc([a[0], a[1]], a[2], a[3], a[4], { thick: true }));
        const eye = meetLines(D, E, B, F);
        L.step('The Eye', 'Lay the ruler on D and E: draw the diagonal of the whole rectangle. Then lay it on B and F: the diagonal of the leftover rectangle BEFC. The two diagonals cross at right angles at the eye, the point the squares and the spiral wind into.', { ruler: [B, F] });
        L.line(D, E, { guide: true }).line(B, F, { guide: true }).point(eye, 'Ω', { dir: -Math.PI / 4 });
        if (v === 1) {
          const ga = 137.507764 * DEG;
          L.step('The Golden Angle', `For the seed head, the turn between seeds is 360° ÷ φ² ≈ 137.5°. This angle cannot be drawn exactly with compass and ruler; set a protractor to 137.5°. Mark seed 1 near O; each next seed turns 137.5° further and moves out so its distance from O grows as √n.`, { compass: [[0, 0], Hh * 0.46 * Math.sqrt(8 / 55), P(Hh * 0.46 * Math.sqrt(8 / 55), 8 * ga)] });
          for (let n = 1; n <= 8; n++) { const p = P(Math.sqrt(n / 55) * Hh * 0.46, n * ga); L.circle(p, 2.2); }
          L.step('Fifty-Five Seeds', 'Carry on to seed 55. Two families of spirals appear, winding opposite ways: count them, and you get neighbouring Fibonacci numbers.', null);
          for (let n = 9; n <= 55; n++) { const p = P(Math.sqrt(n / 55) * Hh * 0.46, n * ga); L.circle(p, 2.2); }
        } else if (v === 2) {
          const r0 = Hh * 0.48;
          L.step('The First Circle', `Needle on the centre of the rectangle, radius ${mm(r0)}: draw a circle.`, { compass: [[0, 0], r0, [0, -r0]] }).circle([0, 0], r0);
          L.step('Shrink by φ', `Divide the radius in the golden ratio (as in Plate VIII: needle on the midpoint of the half-radius, swing through the top) to get ${mm(r0 / PHI)}, and draw the next circle. Repeat for each smaller circle: ${[2, 3, 4].map(k => mm(r0 / Math.pow(PHI, k))).join(', ')}.`, { compass: [[0, 0], r0 / PHI, [0, -r0 / PHI]] });
          for (let k = 1; k < 5; k++) L.circle([0, 0], r0 / Math.pow(PHI, k));
        }
        L.step('Colour', 'Shade the squares in two alternating colours (Illumination).', null);
        sq.slice(0, 5).forEach((q, i) => L.fill(q.pts, i % 2 ? 'secondary' : 'primary'));
        L.dual(D, E).dual(B, F);
        return {};
      });

      /* ------------------------------------------------------------------
         PLATE XI: Silver Ratio & the Sacred Cut
         ------------------------------------------------------------------ */
      relesson('silver-ratio-sacred-cut', (L, R, v) => {
        const O = [0, 0], S = R * 1.1, K = S * SQRT2, cut = K - S;
        const Q = PROC.divide(L, O, K, 4, { a0: -3 * Math.PI / 4, labels: i => 'ABCD'[i], circleOpts: { guide: true, faint: true },
          circleTitle: 'The Corner Circle', circleDesc: `The line is a diagonal of the square to come. Open the compass to ${mm(K)} (half the diagonal). Needle on O: draw the circle and mark A where it meets the diagonal at upper left.` });
        const [A, B, C, D] = Q;
        L.step('The Square', 'Lay the ruler on A and B and draw the side; then B–C, C–D and D–A. The two lines through O are the square\'s diagonals.', { ruler: [A, B] });
        L.path(Q, true);
        const E = [-cut, -S], F = [cut, -S], G = [S, -cut], H = [S, cut], I = [cut, S], J = [-cut, S], Kp = [-S, cut], Lp = [-S, -cut];
        const corner = (c, name, hits, nm, txt) => {
          L.step(`The Arc from ${name}`, txt, { compass: [c, K, hits[0], ang(hits[1], c) - ang(hits[0], c)] });
          L.arcBetween(c, K, hits[0], hits[1]);
          hits.forEach((h, i) => L.point(h, nm[i]));
        };
        corner(A, 'A', [F, Kp], ['F', 'K'], `Keep the compass at ${mm(K)}: needle on A, pencil on O. Swing the arc through O until it cuts side AB at F and side AD at K. This is the "sacred cut": AF = half the diagonal.`);
        corner(B, 'B', [E, H], ['E', 'H'], 'Needle on B, pencil on O: swing the arc to cut AB at E and BC at H.');
        corner(C, 'C', [G, J], ['G', 'J'], 'Needle on C, pencil on O: cut BC at G and CD at J.');
        corner(D, 'D', [I, Lp], ['I', 'L'], 'Needle on D, pencil on O: cut CD at I and DA at L. Each side now has two marks.');
        L.step('The Cut Grid', `Lay the ruler on E and J and draw the line; then F–I, L–G and K–H. The square is divided 1 : √2 : 1 each way; the middle band is ${mm(2 * cut)} wide, the outer ones ${mm(S - cut)}.`, { ruler: [E, J] });
        L.line(E, J).line(F, I).line(Lp, G).line(Kp, H);
        L.step('The Octagon', 'Ruler on E and F, F and G, G and H … round to L and back to E. All eight sides are equal: an exact regular octagon.', { ruler: [F, G] });
        const oct = [E, F, G, H, I, J, Kp, Lp];
        L.path(oct, true);
        const ax = PROC.bisect(L, E, F, { P: 'E', Q: 'F', X: 'U', Y: 'V', M: 'M' }, { r: dist2(E, F) * 0.9, noM: true, title1: 'The Upright Axis: Arcs', title2: 'The Upright Axis: Rule', desc2: 'Lay the ruler on U and V: the line through O cuts EF and IJ in half. Draw the cross axis the same way from G and H.', lineTo: [[0, -S * 1.1], [0, S * 1.1]] });
        void ax;
        L.line([-S * 1.1, 0], [S * 1.1, 0], { guide: true });
        L.step('The Cloister Circle', `The upright axis crosses the cut line L–G at P. Needle on O, pencil on P (${mm(cut)}): draw the circle. It touches all four cut lines.`, { compass: [O, cut, [0, -cut]] });
        L.point([0, -cut], 'P', { dir: -Math.PI * 0.3 }).circle(O, cut);
        if (v === 1) {
          const mids = [[0, -S], [S, 0], [0, S], [-S, 0]];
          L.step('Ad Quadratum', 'The axes meet the sides at their midpoints. Lay the ruler on the top and right midpoints and draw the line; go round all four: a square turned 45°, with exactly half the area of the first.', { ruler: [mids[0], mids[1]] });
          L.path(mids, true);
          const inner = [[-S / 2, -S / 2], [S / 2, -S / 2], [S / 2, S / 2], [-S / 2, S / 2]];
          L.step('The Next Square', 'The turned square crosses the diagonals at four points. Join them: a third square, upright again, half the area of the second. Each square is √2 smaller than the last.', { ruler: [inner[0], inner[1]] });
          L.path(inner, true);
        } else if (v === 2) {
          L.step('The Eight-Point Star', 'From E, lay the ruler on the octagon corner three places on (H) and draw the line; then F to I, G to J, and so on round. The star {8/3} frames the cloister garth.', { ruler: [E, H] });
          oct.forEach((p, i) => L.line(p, oct[(i + 3) % 8]));
        }
        L.step('Colour', 'Shade the octagon (Illumination).', null);
        L.fill(oct, 'primary');
        L.dual([-cut, -cut], [cut, cut]).dual([cut, -cut], [-cut, cut]);
        return {};
      });

      /* ------------------------------------------------------------------
         PLATE XII: Torus
         ------------------------------------------------------------------ */
      relesson('torus-vortex', (L, R, v, fold) => {
        const O = [0, 0], rO = R * 0.72, rS = R * 0.48;
        const N = v === 1 ? 36 : (v === 2 ? 12 : (fold ? fold * 2 : 24));
        const pts = PROC.divide(L, O, rO, N, { labels: i => (N <= 24 || i % 3 === 0) ? String(i + 1) : '', circleOpts: { guide: true },
          circleTitle: 'The Track Circle', circleDesc: `Open the compass to ${mm(rO)}. Needle on O: draw the light track circle on which every circle's centre will sit. Mark 1 at the top.` });
        L.step('The First Circle', `Open the compass to ${mm(rS)}. Needle on 1: draw the circle. All ${N} circles have this same radius.`, { compass: [pts[0], rS, O] }).circle(pts[0], rS);
        const quarter = N % 4 === 0 ? [N / 4, N / 2, 3 * N / 4] : [];
        if (quarter.length) {
          L.step('The Cross of Four', `Same radius: needle on the marks a quarter turn round (${quarter.map(i => i + 1).join(', ')}) and draw three more circles.`, { compass: [pts[N / 4], rS, O] });
          quarter.forEach(i => L.circle(pts[i], rS));
        }
        const rest = pts.map((_, i) => i).filter(i => i && !quarter.includes(i));
        const even = rest.filter(i => i % 2 === 0), odd = rest.filter(i => i % 2 === 1);
        if (even.length) { L.step('Every Second Mark', `Needle on every second mark in turn: ${even.length} more circles.`, { compass: [pts[even[0]], rS, O] }); even.forEach(i => L.circle(pts[i], rS)); }
        if (odd.length) { L.step('The Marks Between', `Needle on each remaining mark: the last ${odd.length} circles weave between the others.`, { compass: [pts[odd[0]], rS, O] }); odd.forEach(i => L.circle(pts[i], rS)); }
        L.step('Throat and Rim', `Needle on O: draw the inner circle, radius ${mm(rO - rS)} (track minus circle radius), and the outer one, ${mm(rO + rS)}. Every circle touches both: a torus seen from above.`, { compass: [O, rO + rS, [0, -(rO + rS)]] });
        L.circle(O, rO - rS).circle(O, rO + rS);
        L.step('Colour', 'Shade the diamond cells between alternate circles (Illumination).', null);
        for (let i = 0; i + 2 <= N; i += 2) {
          const a = i * TAU / N - Math.PI / 2;
          L.fill([P(rO - rS, a), P(rO + rS, a + TAU / N), P(rO - rS, a + 2 * TAU / N)], (i / 2) % 2 ? 'secondary' : 'primary');
          L.dual(pts[i], pts[(i + 2) % N]);
        }
        return { angle: `${f2(360 / N)}° steps` };
      });

      /* ------------------------------------------------------------------
         PLATE XIII: Tree of Life (from four circles)
         ------------------------------------------------------------------ */
      relesson('tree-of-life', (L, R, v) => {
        const r = R * 0.36, dx = r * SQRT3 / 2;
        const nodes = [[0, -2 * r], [dx, -1.5 * r], [-dx, -1.5 * r], [dx, -0.5 * r], [-dx, -0.5 * r], [0, 0], [dx, 0.5 * r], [-dx, 0.5 * r], [0, r], [0, 2 * r]];
        const names = ['Keter', 'Chokmah', 'Binah', 'Chesed', 'Geburah', 'Tiferet', 'Netzach', 'Hod', 'Yesod', 'Malkuth'];
        const Da = [0, -r];
        const ok = v === 2 ? null : { guide: true };
        PROC.rulerLine(L, 'The Middle Pillar', `Draw a long upright line with the ruler. Mark Keter, the crown, near the top. All the circles have radius ${mm(r)}.`, [0, -2.6 * r], [0, 2.4 * r], { ext: 0 });
        L.point(nodes[0], '1', { dir: -Math.PI / 2 });
        L.step('Circle on Keter', `Open the compass to ${mm(r)}. Needle on Keter (1): draw the circle. It crosses the line below at Da'at (D).`, { compass: [nodes[0], r, Da] }).circle(nodes[0], r, ok).point(Da, 'D', { dir: Math.PI * 0.8 });
        L.step('Circle on Da\'at', 'Needle on D: draw the circle. It crosses the first circle at Chokmah (2, right) and Binah (3, left), and the line at Tiferet (6).', { compass: [Da, r, nodes[5]] })
          .circle(Da, r, ok).point(nodes[1], '2').point(nodes[2], '3').point(nodes[5], '6', { dir: Math.PI * 0.8 });
        L.step('Circle on Tiferet', 'Needle on 6: draw the circle. It crosses the Da\'at circle at Chesed (4, right) and Geburah (5, left), and the line at Yesod (9).', { compass: [nodes[5], r, nodes[8]] })
          .circle(nodes[5], r, ok).point(nodes[3], '4').point(nodes[4], '5').point(nodes[8], '9', { dir: Math.PI * 0.8 });
        L.step('Circle on Yesod', 'Needle on 9: draw the circle. It crosses the Tiferet circle at Netzach (7, right) and Hod (8, left), and the line at Malkuth (10), the kingdom.', { compass: [nodes[8], r, nodes[9]] })
          .circle(nodes[8], r, ok).point(nodes[6], '7').point(nodes[7], '8').point(nodes[9], '10', { dir: Math.PI / 2 });
        L.step('The Side Pillars', 'Lay the ruler on 2 and 4 and draw a long light line: it passes through 7 too (the Pillar of Mercy). Do the same through 3, 5 and 8 (the Pillar of Severity).', { ruler: [nodes[1], nodes[6]] });
        [-dx, dx].forEach(x => L.line([x, -2.2 * r], [x, 1.2 * r], { guide: true }));
        const nr = r * 0.22;
        L.step('The Ten Spheres', `Open the compass to ${mm(nr)}. Needle on each of the ten points in turn: draw the small circles of the Sephiroth: ${names.map((n, i) => `${i + 1} ${n}`).join(', ')}.${v === 1 ? ' Draw Da\'at (D) as a dashed circle: the hidden sphere.' : ''}`, { compass: [nodes[0], nr, [0, -2 * r - nr]] });
        nodes.forEach(n => L.circle(n, nr));
        if (v === 1) L.circle(Da, nr, { guide: true });
        const straight = [[0, 5], [5, 8], [8, 9], [1, 3], [3, 6], [2, 4], [4, 7], [1, 2], [3, 4], [6, 7]];
        const diag = [[0, 1], [0, 2], [1, 5], [2, 5], [3, 5], [4, 5], [5, 6], [5, 7], [6, 8], [7, 8], [6, 9], [7, 9]];
        L.step('The Straight Paths', 'With the ruler join the spheres along the pillars (1–6–9–10, 2–4–7, 3–5–8) and across (3–2, 5–4, 8–7). Ten paths.', { ruler: [nodes[2], nodes[1]] });
        straight.forEach(([a, b]) => L.line(nodes[a], nodes[b]));
        L.step('The Slanting Paths', 'Now the twelve slanting paths: 1 to 2 and 3; 2 and 3 to 6; 4 and 5 to 6; 6 to 7 and 8; 7 and 8 to 9; 7 and 8 to 10. Twenty-two paths in all, one for each letter of the Hebrew alphabet.', { ruler: [nodes[0], nodes[1]] });
        diag.forEach(([a, b]) => L.line(nodes[a], nodes[b]));
        L.step('Colour', 'Shade the three triads: the upper (1, 2, 3 with 6), the middle (4, 5, 9 with 6) and the lower (7, 8, 10 with 6) (Illumination).', null);
        L.fill([nodes[0], nodes[1], nodes[5], nodes[2]], 'primary').fill([nodes[5], nodes[3], nodes[8], nodes[4]], 'secondary').fill([nodes[5], nodes[6], nodes[9], nodes[7]], 'accent');
        L.dual(nodes[2], nodes[6]).dual(nodes[1], nodes[7]);
        return {};
      });

      /* ------------------------------------------------------------------
         PLATE XIV: Squaring the Circle (by the classic approximations)
         ------------------------------------------------------------------ */
      relesson('squaring-the-circle', (L, R, v) => {
        const O = [0, 0], rc = R * 1.1;
        const area = v === 1, num = area ? 8 : 11, den = area ? 9 : 14;
        const hs = rc * num / den;
        const T = [0, -rc], U = [0, rc], Er = [rc, 0];
        PROC.rulerLine(L, 'The Upright Axis', 'Draw a long upright line and mark the centre O on it.', [0, -rc * 1.25], [0, rc * 1.25], { ext: 0 });
        L.point(O, 'O', { dir: Math.PI * 0.75 });
        L.step('The Circle', `Open the compass to ${mm(rc)}. Needle on O: draw the circle. It cuts the axis at T (top) and U (bottom).`, { compass: [O, rc, T] }).circle(O, rc).point(T, 'T', { dir: -Math.PI * 0.3 }).point(U, 'U', { dir: Math.PI * 0.3 });
        PROC.bisect(L, T, U, { P: 'T', Q: 'U' }, { r: rc * 1.4, noM: true, title1: 'The Cross Axis: Arcs', desc1: `Compass at ${mm(rc * 1.4)}. Needle on T, then on U: arcs to each side crossing at X and Y.`, title2: 'The Cross Axis: Rule It', desc2: 'Ruler on X and Y: the horizontal axis through O. It meets the circle at E on the right.', lineTo: [[-rc * 1.25, 0], [rc * 1.25, 0]] });
        L.point(Er, 'E', { dir: -Math.PI / 4 });
        L.step('Why an Approximation', area
          ? `A square with exactly the circle's area needs a side of r√π, and π cannot be constructed with compass and ruler (Lindemann, 1882). The Egyptian Rhind papyrus (c. 1550 BC) used a square whose side is 8/9 of the diameter: 0.3% too big. So we cut the radius into 9 equal parts and keep 8.`
          : `A square with exactly the circle's perimeter needs a half-side of πr/4, and π cannot be constructed with compass and ruler (Lindemann, 1882). Using π ≈ 22/7, the half-side is 11/14 of the radius, within 0.04%. So we cut the radius OE into 14 equal parts and keep 11.`, null);
        const dir = P(1, 0.6), u = rc * 0.9 / den, marks = Array.from({ length: den }, (_, k) => mul(dir, u * (k + 1)));
        L.step(`${den} Equal Steps`, `Draw a slanting line down from O. Set the compass to any small opening (here ${mm(u)}) and step it ${den} times along the slanting line from O, marking 1 to ${den}.`, { compass: [marks[0], u, marks[1], 0.5] });
        L.line(O, mul(dir, u * (den + 1)), { guide: true });
        marks.forEach((m, k) => { L.tick(marks[k - 1] || O, u, m, 0.25); if (k === den - 1 || k === num - 1) L.point(m, String(k + 1)); });
        L.step(`Join ${den} to E`, `Lay the ruler on mark ${den} and E and draw the line.`, { ruler: [marks[den - 1], Er] }).line(marks[den - 1], Er, { guide: true });
        const Hp = [hs, 0];
        L.step(`Parallel Through ${num}`, `Slide a set square along the ruler to draw a line through mark ${num} parallel to the last one. It cuts OE at H, exactly ${num}/${den} of the radius: OH = ${mm(hs)}. (By similar triangles, the parallels divide OE in the same proportion as the marks.)`, { ruler: [marks[num - 1], Hp] });
        L.line(marks[num - 1], Hp, { guide: true }).point(Hp, 'H', { dir: -Math.PI / 4 });
        const mids = [[0, -hs], [hs, 0], [0, hs], [-hs, 0]], sq = [[-hs, -hs], [hs, -hs], [hs, hs], [-hs, hs]];
        L.step('The Inner Circle', `Needle on O, pencil on H: draw the circle of radius ${mm(hs)}. It meets the axes at the midpoints of the square's four sides.`, { compass: [O, hs, Hp] }).circle(O, hs, v === 2 ? null : { guide: true });
        L.step('The Corners', `Keep the compass at ${mm(hs)}. Needle on the top midpoint, then on the right one: their arcs cross at the top-right corner (and at O). Do the same round the square for all four corners.`, { compass: [mids[0], hs, sq[1], 0.6] });
        sq.forEach((c, i) => { L.tick(mids[i], hs, c, 0.25).tick(mids[(i + 1) % 4], hs, c, 0.25); });
        L.step('The Square', `Ruler on the corners: the square of side ${mm(2 * hs)}. ${area ? `Its area is ${f1(4 * hs * hs / 100)} cm²; the circle's is ${f1(Math.PI * rc * rc / 100)} cm².` : `Its perimeter is ${mm(8 * hs)}; the circle's is ${mm(TAU * rc)}.`}`, { ruler: [sq[0], sq[1]] });
        L.path(sq, true);
        if (!area) {
          const apex = [0, hs - rc];
          L.step('The Pyramid', `Needle on the bottom midpoint, radius ${mm(rc)} (the circle's radius): mark the axis above it at Z. Rule from Z to the two bottom corners. A pyramid with this base and height has the slope of the Great Pyramid, about 51.8°: its base perimeter equals the circle whose radius is its height.`, { compass: [mids[2], rc, apex, 0.2] });
          L.tick(mids[2], rc, apex, 0.08).point(apex, 'Z', { dir: Math.PI }).line(sq[3], apex).line(sq[2], apex);
          L.fill([sq[3], apex, sq[2]], 'primary');
        }
        if (v === 2) {
          L.step('Earth and Moon', `Read the inner circle as the Earth. Needle on T, pencil on the top of the inner circle (radius ${mm(rc - hs)}): draw the Moon. Earth and Moon radii are in the ratio 11 : 3, close to the real 3.67 : 1.`, { compass: [T, rc - hs, [0, -hs]] });
          L.circle(T, rc - hs);
        }
        L.step('Colour', 'Shade the figure (Illumination).', null);
        if (area) L.fill(sq, 'primary');
        L.dual([-hs, 0], T).dual([hs, 0], T);
        return { ratio: area ? 'Side = 16/9 r (Rhind, π ≈ 3.16)' : 'Half-side = 11/14 r (π ≈ 22/7)' };
      });

      /* ------------------------------------------------------------------
         PLATE XV: Enneagram
         ------------------------------------------------------------------ */
      relesson('sacred-enneagram', (L, R, v) => {
        const O = [0, 0], r = R * 1.15;
        const pts = Array.from({ length: 9 }, (_, i) => P(r, -Math.PI / 2 + i * 40 * DEG));
        const lab = i => String(i === 0 ? 9 : i);
        PROC.rulerLine(L, 'The Upright Axis', 'Draw a long upright line and mark the centre O.', [0, -r * 1.2], [0, r * 1.2], { ext: 0 });
        L.point(O, 'O', { dir: Math.PI * 0.75 });
        L.step('The Circle', `Open the compass to ${mm(r)}. Needle on O: draw the circle. Mark 9 at the top.`, { compass: [O, r, pts[0]] }).circle(O, r).point(pts[0], '9', { dir: -Math.PI / 2 });
        const six = [0, 1, 2, 3, 4, 5].map(i => P(r, -Math.PI / 2 + i * Math.PI / 3));
        L.step('Step the Radius', 'Keep the compass at the radius. Needle on 9: mark the circle; move the needle to that mark and step round. Every second mark is a corner of the triangle: points 3 and 6, 120° from 9.', { compass: [pts[0], r, O, Math.PI / 3] });
        six.forEach((p, i) => L.tick(p, r, six[(i + 1) % 6], 0.15));
        L.point(pts[3], '3').point(pts[6], '6');
        L.step('The Law of Three', 'Lay the ruler on 9 and 3, 3 and 6, 6 and 9: the equilateral triangle.', { ruler: [pts[0], pts[3]] });
        L.path([pts[0], pts[3], pts[6]], true);
        const ch = 2 * r * Math.sin(20 * DEG);
        L.step('Thirds of 120°', `Each arc between the triangle's corners must be cut in three (40° each). Cutting an angle in three cannot be done exactly with compass and ruler (Wantzel, 1837), so a nonagon has no exact construction. Use a protractor and mark 40° and 80° from 9; or set the compass to the chord ${mm(ch)} and step it from 9 to 3, adjusting until three steps land exactly on 3. Mark 1 and 2.`, { compass: [pts[0], ch, pts[1], 0.4] });
        L.tick(pts[0], ch, pts[1], 0.15).tick(pts[1], ch, pts[2], 0.15).point(pts[1], '1').point(pts[2], '2');
        L.step('All Nine Points', 'Step the same chord on from 3 to 6 and from 6 back to 9: marks 4, 5, 7 and 8. Nine points, 40° apart.', { compass: [pts[3], ch, pts[4], 0.4] });
        [3, 4, 6, 7].forEach(i => L.tick(pts[i], ch, pts[i + 1], 0.15));
        [4, 5, 7, 8].forEach(i => L.point(pts[i], lab(i)));
        L.step('Nine Rays', 'Lay the ruler on O and each point and draw faint rays.', { ruler: [O, pts[1]] });
        pts.forEach(p => L.line(O, p, { guide: true, faint: true }));
        if (v === 1) {
          L.step('The Star {9/2}', 'Join each point to the one two places on: 9 to 2, 1 to 3, 2 to 4 … A nine-point star.', { ruler: [pts[0], pts[2]] });
          pts.forEach((p, i) => L.line(p, pts[(i + 2) % 9], { faint: true }));
          L.step('The Star {9/4}', 'Join each point to the one four places on: 9 to 4, 4 to 8, 8 to 3 … A sharper star that closes after nine lines.', { ruler: [pts[0], pts[4]] });
          pts.forEach((p, i) => L.line(p, pts[(i + 4) % 9]));
        } else {
          const seq = [1, 4, 2, 8, 5, 7];
          L.step('The Hexad', '1 ÷ 7 = 0.142857 142857 …: the digits repeat for ever. Follow them with the ruler: 1 to 4, 4 to 2, 2 to 8, 8 to 5, 5 to 7 and 7 back to 1.', { ruler: [pts[1], pts[4]] });
          seq.forEach((k, i) => L.line(pts[k], pts[seq[(i + 1) % 6]]));
          L.fill(seq.map(k => pts[k]), 'secondary');
          if (v === 2) {
            L.step('Nine Petal Centres', `Halve each ray (bisect it, or measure ${mm(r / 2)} from O). Needle on O, pencil on a halfway point: draw a light circle through all nine.`, { compass: [O, r / 2, mul(pts[0], 0.5)] });
            L.circle(O, r / 2, { guide: true, faint: true });
            pts.forEach(p => L.point(mul(p, 0.5), ''));
            L.step('Nine Petals', `Compass at ${mm(r / 2)}. Needle on each halfway point: draw the circle. Each passes through O and its own point on the rim; neighbours overlap into nine petals.`, { compass: [mul(pts[0], 0.5), r / 2, O] });
            pts.forEach(p => L.circle(mul(p, 0.5), r / 2, { faint: true }));
          }
        }
        L.step('The Nonagon', 'Join the nine points round the circle: 9 to 1, 1 to 2 … 8 to 9.', { ruler: [pts[0], pts[1]] });
        L.path(pts, true);
        L.step('Colour', 'Shade the triangle (Illumination).', null);
        L.fill([pts[0], pts[3], pts[6]], 'primary');
        pts.forEach((p, i) => L.dual(p, pts[(i + 2) % 9]));
        return {};
      });

      /* ------------------------------------------------------------------
         ISLAMIC PLATES: one lesson generator for every tiling.
         Build one tile with compass and ruler, then one of each other kind on a shared edge,
         repeat the field, halve an edge, construct the contact angle θ, draw the rays tile by tile.
         ------------------------------------------------------------------ */
      const POLY_NAME = { 3: 'triangle', 4: 'square', 5: 'pentagon', 6: 'hexagon', 7: 'heptagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon', 11: 'hendecagon', 12: 'dodecagon' };
      const polyName = n => POLY_NAME[n] || `${n}-gon`;
      const PolyName = n => { const w = polyName(n); return w[0].toUpperCase() + w.slice(1); };
      const cenOf = pts => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
      const unit = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
      const pkey = p => `${Math.round(p[0] * 200)},${Math.round(p[1] * 200)}`;
      const fmtDeg = t => `${Math.round(t * 100) / 100}°`;

      // Angles reachable from 0°, 60° and 90° by halving, with the halvings that make them
      const ANGLE_PLAN = (() => {
        // each angle keeps the cheapest pair of known angles that halve to it (fewest halvings; avoid 60° on ties)
        const m = new Map([[0, { pair: null, set: new Set(), u60: false }], [60, { pair: null, set: new Set(), u60: true }], [90, { pair: null, set: new Set(), u60: false }]]);
        for (let d = 0; d < 4; d++) {
          const ks = [...m.keys()];
          for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) {
            const t = (ks[i] + ks[j]) / 2, A = m.get(ks[i]), B = m.get(ks[j]);
            const set = new Set([...A.set, ...B.set, t]), u60 = A.u60 || B.u60;
            const old = m.get(t);
            if (!old || (old.pair && (set.size < old.set.size || (set.size === old.set.size && old.u60 && !u60)))) m.set(t, { pair: [Math.min(ks[i], ks[j]), Math.max(ks[i], ks[j])], set, u60 });
          }
        }
        const out = new Map(); m.forEach((v, k) => out.set(k, v.pair)); out.u60 = k => m.get(k).u60;
        return out;
      })();
      function anglePlan(th) {
        let key = null;
        ANGLE_PLAN.forEach((v, k) => { if (key == null && Math.abs(k - th) < 1e-6) key = k; });
        if (key == null) return null;
        const out = [], seen = new Set();
        const walk = k => { const p = ANGLE_PLAN.get(k); if (!p || seen.has(k)) return; walk(p[0]); walk(p[1]); seen.add(k); out.push([k, p[0], p[1]]); };
        walk(key);
        return { key, halvings: out, uses60: ANGLE_PLAN.u60(key) };
      }

      // A regular m-gon on edge AB, on the side away from point Q. Returns its corners (A, B, …).
      function polyOnEdge(L, A, B, m, Q, tag) {
        const ed = dist2(A, B), M = lerp(A, B, 0.5), u = unit(sub(B, A));
        let nOut = [-u[1], u[0]];
        if ((Q[0] - M[0]) * nOut[0] + (Q[1] - M[1]) * nOut[1] > 0) nOut = mul(nOut, -1);
        const C = add(M, mul(nOut, ed / (2 * Math.tan(Math.PI / m))));
        const sgn = Math.sign((A[0] - C[0]) * (B[1] - C[1]) - (A[1] - C[1]) * (B[0] - C[0])) || 1;
        const pts = Array.from({ length: m }, (_, k) => { const a = ang(A, C) + sgn * k * TAU / m, r = dist2(A, C); return add(C, P(r, a)); });
        const where = `on the Edge ${tag || ''}`.trim();
        const apexOut = add(M, mul(nOut, ed * SQRT3 / 2)), apexIn = sub(M, mul(nOut, ed * SQRT3 / 2));
        if (m === 3) {
          L.step(`A Triangle ${where}`, `Compass at the edge length, ${mm(ed)}. Needle on one end of the edge, then the other: two arcs that cross outside it. Lay the ruler from each end to the crossing: an equilateral triangle.`, { compass: [B, ed, pts[2], 0.5], ruler: [A, pts[2]] });
          L.tick(A, ed, pts[2], 0.25).tick(B, ed, pts[2], 0.25);
        } else if (m === 4) {
          const A2 = add(B, mul(u, ed)), Z = add(B, mul(nOut, ed * Math.sqrt(1.25)));
          L.step(`A Square ${where}: the Upright`, `Extend the edge past its end B with the ruler. Compass at ${mm(ed)}: needle on B, mark the extension at B′. Open the compass wider (${mm(ed * 1.5)}): needle on the far end, then on B′, two arcs that cross at Z. Rule B to Z: it stands at 90°.`, { compass: [A2, ed * 1.5, Z, 0.4], ruler: [B, Z] });
          L.line(B, A2, { guide: true }).tick(B, ed, A2, 0.2).tick(A, ed * 1.5, Z, 0.2).tick(A2, ed * 1.5, Z, 0.2).line(B, add(B, mul(nOut, ed * 1.25)), { guide: true });
          L.step(`A Square ${where}: the Corners`, `Compass back to ${mm(ed)}. Needle on B: mark the upright at the third corner. Needle there and on the first corner: arcs crossing at the fourth. Rule round the square.`, { compass: [pts[2], ed, pts[3], 0.5], ruler: [pts[2], pts[3]] });
          L.tick(B, ed, pts[2], 0.2).tick(pts[2], ed, pts[3], 0.2).tick(A, ed, pts[3], 0.2);
        } else if (m === 6) {
          L.step(`A Hexagon ${where}: its Centre`, `Compass at ${mm(ed)}. Needle on each end of the edge: arcs crossing outside it mark the hexagon's centre.`, { compass: [B, ed, C, 0.5] });
          L.tick(A, ed, C, 0.25).tick(B, ed, C, 0.25).point(C, '', { hide: true });
          L.step(`A Hexagon ${where}: Step Round`, 'Same radius. Needle on that centre: draw the circle through both ends; step the radius round it from the edge to mark the other four corners, and rule them.', { compass: [C, ed, A], ruler: [pts[2], pts[3]] });
          L.circle(C, ed, { guide: true, faint: true });
        } else if (m === 8) {
          const P1 = add(M, mul(nOut, ed / 2));
          PROC.bisect(L, A, B, { P: 'one end', Q: 'the other', X: 'X', Y: 'Y', M: '' }, { r: ed * 0.8, noM: true, title1: `An Octagon ${where}: Arcs`, desc1: `Compass at ${mm(ed * 0.8)}, more than half the edge. Needle on each end: arcs above and below crossing at X and Y.`, title2: `An Octagon ${where}: the Middle Line`, desc2: 'Lay the ruler on X and Y: the line through the middle of the edge at 90°. The octagon\'s centre lies on it.', lineTo: [sub(M, mul(nOut, ed * 0.4)), add(M, mul(nOut, ed * 1.6))] });
          L.step(`An Octagon ${where}: its Centre`, `Needle on the edge's midpoint, pencil on an end (${mm(ed / 2)}): mark the middle line at K. Needle on K, pencil on an end (${mm(ed / SQRT2)}): mark the middle line again further out. That second mark is the centre, ${mm(dist2(M, C))} from the edge.`, { compass: [P1, ed / SQRT2, C, 0.6] });
          L.tick(M, ed / 2, P1, 0.3).tick(P1, ed / SQRT2, C, 0.3).point(P1, 'K', { hide: true }).point(C, '', { hide: true });
          L.step(`An Octagon ${where}: Step Round`, `Needle on the centre, pencil on an end of the edge: draw the circle. Set the compass to the edge (${mm(ed)}) and step it round to mark the other six corners; rule them.`, { compass: [C, dist2(C, A), A], ruler: [pts[2], pts[3]] });
          L.circle(C, dist2(C, A), { guide: true, faint: true });
        } else if (m === 12) {
          L.step(`A Dodecagon ${where}: Two Arcs`, `Compass at ${mm(ed)}. Needle on each end of the edge: arcs crossing on both sides, at X outside and X′ inside. Rule X′ through X and on beyond.`, { compass: [B, ed, apexOut, 0.5], ruler: [apexIn, apexOut] });
          L.tick(A, ed, apexOut, 0.2).tick(B, ed, apexOut, 0.2).tick(A, ed, apexIn, 0.2).tick(B, ed, apexIn, 0.2).point(apexOut, 'X', { hide: true }).line(apexIn, add(C, mul(nOut, ed * 0.4)), { guide: true });
          L.step(`A Dodecagon ${where}: its Centre`, `Same radius, needle on X: mark the line one edge further out. That mark is the centre, ${mm(dist2(M, C))} from the edge (= edge × (1 + √3/2)).`, { compass: [apexOut, ed, C, 0.5] });
          L.tick(apexOut, ed, C, 0.25).point(C, '', { hide: true });
          L.step(`A Dodecagon ${where}: Step Round`, `Needle on the centre, pencil on an end of the edge: draw the circle. Step the edge length (${mm(ed)}) round it twelve times and rule the corners.`, { compass: [C, dist2(C, A), A], ruler: [pts[2], pts[3]] });
          L.circle(C, dist2(C, A), { guide: true, faint: true });
        } else {
          L.step(`A ${PolyName(m)} ${where}`, `Each corner of a regular ${polyName(m)} turns ${fmtDeg(180 - 360 / m)}. Set a protractor on the edge at its end, mark that angle, measure the edge length ${mm(ed)} along the new line, and repeat round.`, { ruler: [B, pts[2]] });
        }
        L.path(pts, true, { guide: true });
        return pts;
      }

      function islamicLesson(spec, eg, R, th, dl) {
        const L = lessonKit(R);
        const e = eg.info.edgeMM;
        const toA = p => [p.x, p.y];
        const tiles = (eg.tilesMM || []).map(t => ({ pts: t.pts.map(toA), cls: t.cls }));
        const near = t => Math.hypot(...cenOf(t.pts));
        const nearestOf = list => list.reduce((b, i) => (b == null || near(tiles[i]) < near(tiles[b]) ? i : b), null);
        const G = () => L.g.guides.length;
        const tmp = [], keep = [], angleR = [];
        const vset = t => new Set(t.pts.map(pkey));
        const sharedEdge = (t1, t2) => {
          const s2 = vset(t2);
          for (let i = 0; i < t1.pts.length; i++) { const a = t1.pts[i], b = t1.pts[(i + 1) % t1.pts.length]; if (s2.has(pkey(a)) && s2.has(pkey(b))) return [a, b]; }
          return null;
        };
        const engineGuides = (stepOf, test) => eg.guides.forEach(gd => { if (!test(gd)) return; const c = Object.assign({}, gd); c.step = stepOf; delete c.hideAfter; L.g.guides.push(c); });
        let t0 = null;
        const reps = [];   // [tile index, step that draws its rays]
        let fieldStep = -1, tilingFrom = G();

        // ---------- A. the tiling ----------
        const regularField = (tl, isParent) => {
          const maxN = Math.max(...tl.map(t => t.pts.length));
          const cand = tl.map((t, i) => i).filter(i => tl[i].pts.length === maxN);
          const i0 = cand.reduce((b, i) => (b == null || Math.hypot(...cenOf(tl[i].pts)) < Math.hypot(...cenOf(tl[b].pts)) ? i : b), null);
          const T = tl[i0], c = cenOf(T.pts), n = T.pts.length, r0 = dist2(c, T.pts[0]);
          let g0 = G();
          const dp = PROC.divide(L, c, r0, n, { a0: ang(T.pts[0], c), labels: i => String(i + 1), circleOpts: { guide: true },
            circleTitle: `The First ${PolyName(n)}: its Circle`, circleDesc: `Every edge of this tiling is e = ${mm(e)}. A regular ${polyName(n)} with that edge fits in a circle of radius ${mm(r0)}. Open the compass to it, needle on O, draw the circle and mark point 1 on the line.` });
          tmp.push([g0, G()]);
          g0 = G();
          L.step(`Join the ${n} Points`, `Lay the ruler on 1 and 2 and draw the edge; go round all ${n} points. This is the first ${polyName(n)}; check that each edge measures ${mm(e)}.`, { ruler: [dp[0], dp[1]] });
          L.path(T.pts, true, { guide: true });
          keep.push([g0, G()]);
          const built = [i0];
          const sizes = [...new Set(tl.map(t => t.pts.length))].filter(k => k !== maxN).sort((a, b) => b - a);
          sizes.forEach(m => {
            let best = null, edge = null, from = null;
            tl.forEach((t, i) => {
              if (t.pts.length !== m) return;
              built.forEach(bi => { const se = sharedEdge(tl[bi], t); if (se && (best == null || Math.hypot(...cenOf(t.pts)) < Math.hypot(...cenOf(tl[best].pts)))) { best = i; edge = se; from = bi; } });
            });
            if (best == null) return;
            const gA = G();
            polyOnEdge(L, edge[0], edge[1], m, cenOf(tl[from].pts), `of the ${PolyName(tl[from].pts.length)}`);
            tmp.push([gA, G()]);
            built.push(best);
            if (!isParent) reps.push([best, -1]);
          });
          const v0 = vset(T);
          const ring = tl.map((t, i) => i).filter(i => !built.includes(i) && tl[i].pts.some(p => v0.has(pkey(p))));
          if (ring.length) {
            g0 = G();
            L.step('The Next Ring of Tiles', `Every edge is ${mm(e)}. Build each tile round the first one on the edge it shares, in the same way, or carry each corner across with the compass set to ${mm(e)}. ${ring.length} tiles touch the first one.`, { compass: [T.pts[0], e, T.pts[1]] });
            ring.forEach(i => L.path(tl[i].pts, true, { guide: true }));
            keep.push([g0, G()]);
          }
          return { i0, c };
        };

        let O0 = [0, 0];
        if (spec.kind === 'periodic' && !spec.dual) {
          const r = regularField(tiles, false);
          t0 = r.i0; O0 = r.c;
          const ci = eg.info.cell;
          const g0 = G();
          L.step('The Whole Field', `Carry on outwards until the frame is filled. The pattern repeats: its repeat cell (the faint grid) is a parallelogram with sides ${mm(ci.a)} and ${mm(ci.b)} meeting at ${f1(ci.ang)}°, so you can also trace one cell and copy it.`, null);
          engineGuides(L.stepIndex, gd => gd.step === 0 || gd.step === 1);
          keep.push([g0, G()]);
          fieldStep = L.stepIndex;
        } else if (spec.kind === 'periodic' && spec.dual && eg.parentMM) {
          const parent = eg.parentMM.map(p => ({ pts: p.map(toA), cls: 0 }));
          const pFrom = G();
          const r = regularField(parent, true);
          O0 = r.c;
          L.step('The First Tiling, Everywhere', `Carry the first tiling out to the frame. It is only scaffolding: the pattern's own tiles come from it.`, null);
          parent.forEach(t => L.path(t.pts, true, { guide: true, faint: true }));
          const pc = parent.map(t => cenOf(t.pts));
          L.step('The Centre of Every Tile', 'Find the centre of each tile: in a regular polygon it is where the lines joining opposite corners cross (or where the perpendicular bisectors of two sides cross). Mark every centre.', { ruler: [parent[r.i0].pts[0], parent[r.i0].pts[Math.floor(parent[r.i0].pts.length / 2)]] });
          pc.forEach(p => L.point(p, ''));
          const pTo = G();
          L.step('Join the Centres', `Lay the ruler on the centres of every two tiles that share an edge and join them. These lines are the ${eg.info.tilingName}: the tiling this pattern is built on. Its tiles are all the same shape. Now erase the first tiling.`, { ruler: [pc[r.i0], cenOf(tiles[nearestOf(tiles.map((t, i) => i))].pts)] });
          const g0 = G();
          engineGuides(L.stepIndex, gd => gd.step === 1);
          keep.push([g0, G()]);
          for (let i = pFrom; i < pTo; i++) L.g.guides[i].hideAfter = L.stepIndex;
          fieldStep = L.stepIndex;
          t0 = nearestOf(tiles.map((t, i) => i));
        } else if (spec.kind === 'rosette') {
          const N = spec.N, a = e / (2 * Math.sin(Math.PI / N));
          let g0 = G();
          const lab = i => (N <= 16 || i % Math.ceil(N / 12) === 0) ? String(i + 1) : '';
          const dp = PROC.divide(L, [0, 0], a, N, { labels: lab, circleOpts: { guide: true }, circleTitle: 'The Inner Circle', circleDesc: `The rosette's edge is e = ${mm(e)}. A regular ${polyName(N)} with that edge fits a circle of radius ${mm(a)}. Open the compass to it, needle on O, draw the circle and mark 1 on the line at the top.` });
          tmp.push([g0, G()]);
          const V0 = tiles[0].pts;
          g0 = G();
          L.step(`Join the ${N} Points`, `Lay the ruler on 1 and 2 and draw the edge; go round all ${N} points: the central ${polyName(N)}.`, { ruler: [dp[0], dp[1]] });
          L.path(V0, true, { guide: true });
          keep.push([g0, G()]);
          const W = dp.map(p => mul(p, (a + e) / a)), rho = Math.hypot(...tiles[1].pts.reduce((b, p) => (Math.hypot(...p) > Math.hypot(...b) ? p : b), [0, 0]));
          const Ap = dp.map((p, i) => P(rho, ang(p, [0, 0]) + Math.PI / N));
          g0 = G();
          L.step('Spokes', 'Lay the ruler on O and each corner and draw a light line out past the corner.', { ruler: [[0, 0], dp[0]] });
          dp.forEach(p => L.line([0, 0], mul(p, (a + 1.5 * e) / a), { guide: true, faint: true }));
          L.step('One Edge Further Out', `Compass at the edge length, ${mm(e)}. Needle on each corner: mark its spoke one edge further out. These ${N} marks lie on a circle of radius ${mm(a + e)}.`, { compass: [dp[0], e, W[0], 0.3] });
          W.forEach((w, i) => L.tick(dp[i], e, w, 0.15).point(w, i ? '' : 'W'));
          L.step('The Pentagon Tips', `Same compass. Needle on two neighbouring marks in turn: their arcs cross outside, between the spokes. Each crossing is the tip of a pentagon, ${mm(rho)} from O.`, { compass: [W[1], e, Ap[0], 0.4] });
          W.forEach((w, i) => { L.tick(w, e, Ap[i], 0.15).tick(W[(i + 1) % N], e, Ap[i], 0.15); });
          tmp.push([g0, G()]);
          g0 = G();
          L.step(`The ${N} Pentagons`, 'Lay the ruler from each corner out to its mark, from the mark to the tip, and from the tip to the next mark. Every pentagon has five equal sides; its angles are not all equal.', { ruler: [W[0], Ap[0]] });
          tiles.slice(1).forEach(t => L.path(t.pts, true, { guide: true }));
          keep.push([g0, G()]);
          fieldStep = L.stepIndex;
          t0 = 0;
          if (tiles.length > 1) reps.push([1, -1]);
        } else if (spec.kind === 'penrose') {
          L.step('The Sun of Golden Triangles', `Start from a wheel of ten triangles, 36° each, round O (the faint spokes). 36° is a tenth of the circle: it comes from the decagon (Plate VII). These triangles have sides in the golden ratio φ ≈ 1.618.`, null);
          engineGuides(L.stepIndex, gd => gd.step === 0);
          tmp.push([0, G()]);
          L.step('Golden Cuts', `Cut each triangle into smaller golden triangles: set the compass to its short side and swing it from the apex onto a long side; rule from the mark to the opposite corner. Each cut shrinks the edge by φ. Repeat ${eg.info.depth} times.`, null);
          const g0 = G();
          L.step('The Tiles', `Pair the small triangles along their shared sides: ${eg.info.tileWords}. The tiling never repeats.`, null);
          engineGuides(L.stepIndex, gd => gd.step === 1);
          keep.push([g0, G()]);
          fieldStep = L.stepIndex;
          t0 = nearestOf(tiles.map((t, i) => i));
        } else {
          const s1 = eg.info.step1 || ['The Tiling', ''];
          L.step(s1[0], s1[1], null);
          engineGuides(L.stepIndex, gd => gd.step === 0);
          tmp.push([0, G()]);
          const g0 = G();
          L.step('The Tiles', `Draw the tiles: ${eg.info.tileWords}. The scale unit is e = ${mm(e)}.`, null);
          engineGuides(L.stepIndex, gd => gd.step === 1);
          keep.push([g0, G()]);
          fieldStep = L.stepIndex;
          t0 = nearestOf(tiles.map((t, i) => i));
        }
        void O0; void tilingFrom;

        // ---------- B. midpoints ----------
        const T0 = tiles[t0], n0 = T0.pts.length, c0 = cenOf(T0.pts);
        const a = T0.pts[0], b = T0.pts[1], edL = dist2(a, b), M = lerp(a, b, 0.5);
        const uE = unit(sub(b, a));
        let nIn = [-uE[1], uE[0]];
        if ((c0[0] - M[0]) * nIn[0] + (c0[1] - M[1]) * nIn[1] < 0) nIn = mul(nIn, -1);
        const rr = edL / 2, at = phi => add(M, add(mul(uE, rr * Math.cos(phi * DEG)), mul(nIn, rr * Math.sin(phi * DEG))));
        let g0 = G();
        PROC.bisect(L, a, b, { P: 'A', Q: 'B', X: 'X', Y: 'Y', M: 'M' }, { r: edL * 0.75, title1: 'Halve an Edge: Arcs', desc1: `Pick one edge of the ${spec.kind === 'rosette' ? 'central ' : 'first '}${polyName(n0)} and call its ends A and B. Compass at ${mm(edL * 0.75)} (more than half of AB): needle on A, then on B, arcs on both sides crossing at X and Y.`, title2: 'Halve an Edge: Rule', desc2: 'Lay the ruler on X and Y: the line crosses AB at its midpoint M, at exactly 90°. Keep this line: it is the 90° direction for the next steps.', lineTo: [sub(M, mul(nIn, edL * 0.45)), add(M, mul(nIn, edL * 0.75))] });
        L.g.guides.push({ step: L.stepIndex - 1, type: 'point', x: a[0], y: a[1], label: 'A', dir: ang(a, c0) }, { step: L.stepIndex - 1, type: 'point', x: b[0], y: b[1], label: 'B', dir: ang(b, c0) });
        angleR.push([g0, G()]);
        g0 = G();
        L.step('Every Midpoint', `Mark the midpoint of every edge in the same way, or set the compass to half an edge and step it from a corner. ${eg.info.midCount} midpoints fall inside the frame. Two strands of the pattern will cross at each.`, { compass: [a, rr, M, 0.4] });
        engineGuides(L.stepIndex, gd => gd.step === 2);
        keep.push([g0, G()]);
        const midStep = L.stepIndex;

        // ---------- C. the contact angle θ ----------
        const plan = anglePlan(th);
        g0 = G();
        const P90 = at(90);
        L.step('The Angle Arc', `Needle on M, pencil on B (radius ${mm(rr)}): draw an arc inside the ${polyName(n0)} from B round to the 90° line. Mark where it meets that line: the 90° mark. Every angle we need is a point on this arc.`, { compass: [M, rr, b, Math.PI / 2 * Math.sign((uE[0] * nIn[1] - uE[1] * nIn[0]) || 1)] });
        L.arcBetween(M, rr, b, P90).point(P90, '90°', { dir: ang(P90, M) });
        let target;
        if (plan) {
          if (plan.uses60) {
            L.step('The 60° Mark', `Same radius, needle on B: an arc that crosses the angle arc. M, B and the crossing make an equilateral triangle, so the crossing is the 60° mark.`, { compass: [b, rr, at(60), 0.4] });
            L.tick(b, rr, at(60), 0.25).point(at(60), '60°', { dir: ang(at(60), M) });
          }
          const nameOf = k => (k === 0 ? 'B' : `the ${fmtDeg(k)} mark`);
          plan.halvings.forEach(([t, lo, hi]) => {
            const U = at(lo), Vv = at(hi), ch = dist2(U, Vv), rb = Math.max(ch * 0.8, rr * 0.35);
            const cr = crossings(U, rb, Vv, rb), X = dist2(cr[0], M) > dist2(cr[1], M) ? cr[0] : cr[1];
            L.step(`Halve ${fmtDeg(lo)} and ${fmtDeg(hi)}`, `Compass at ${mm(rb)}. Needle on ${nameOf(lo)}, then on ${nameOf(hi)}: two arcs crossing beyond the angle arc. Lay the ruler on M and the crossing: it meets the angle arc at the ${fmtDeg(t)} mark, halfway between.`, { compass: [Vv, rb, X, 0.4], ruler: [M, X] });
            L.tick(U, rb, X, 0.2).tick(Vv, rb, X, 0.2).line(M, X, { guide: true, faint: true }).point(at(t), fmtDeg(t), { dir: ang(at(t), M) });
          });
          target = at(plan.key);
        } else {
          const pent = [36, 54, 72, 108, 18].some(k => Math.abs(k - th) < 1e-6);
          L.step(`Measure ${fmtDeg(th)}`, `${fmtDeg(th)} is not a halving of 60° or 90°. ${pent ? 'It belongs to the pentagon (72° = 360° ÷ 5) and can be drawn exactly from a pentagon construction (Plate VII), but a protractor is quicker. ' : 'Use a protractor. '}Centre the protractor on M with its base along AB and mark ${fmtDeg(th)} from B on the angle arc.`, null);
          target = at(th);
          L.point(target, fmtDeg(th), { dir: ang(target, M) });
        }
        // the two rays of this edge
        const myRays = eg.rays.map((r, i) => i).filter(i => eg.rays[i].tile === t0);
        const edgeRays = myRays.filter(i => { const r = eg.rays[i]; return dist2([r.s.x, r.s.y], M) < edL * 0.3 + 1e-6; });
        const dirB = i => { const r = eg.rays[i]; return (r.e.x - r.s.x) * uE[0] + (r.e.y - r.s.y) * uE[1]; };
        const rB = edgeRays.length ? edgeRays.reduce((x, i) => (dirB(i) > dirB(x) ? i : x)) : null;
        const rA = edgeRays.length > 1 ? edgeRays.reduce((x, i) => (dirB(i) < dirB(x) ? i : x)) : null;
        const rayLine = (i, o) => { const r = eg.rays[i]; L.line([r.s.x, r.s.y], [r.e.x, r.e.y], o); };
        L.step(`The First Ray at ${fmtDeg(th)}`, `Lay the ruler on M and the ${fmtDeg(th)} mark and draw the ray into the tile.${dl > 0 ? ` In this variation the rays start ${mm(dl * edL)} either side of M (offset δ = ${dl}): mark that point back towards A and draw the ray from it, parallel to the line through M (slide a set square along the ruler).` : ''} It stops where it meets a ray from the next edge, so draw it long and lightly for now.`, { ruler: [M, target] });
        if (rB != null) rayLine(rB);
        const mir = add(M, sub(mul(nIn, 2 * ((target[0] - M[0]) * nIn[0] + (target[1] - M[1]) * nIn[1])), sub(target, M)));
        L.step('The Mirror Ray', `The second ray leans the other way at the same angle. Needle on the 90° mark, pencil on the ${fmtDeg(th)} mark: swing across the 90° line and mark the mirror point. Rule from M through it.`, { compass: [P90, dist2(P90, target), mir, 0.5], ruler: [M, mir] });
        L.tick(P90, dist2(P90, target), mir, 0.2);
        if (rA != null) rayLine(rA);
        angleR.push([g0, G()]);
        const mirrorStep = L.stepIndex;

        // ---------- D. the rays ----------
        const stepOfRay = new Map();
        [rB, rA].forEach(i => { if (i != null) stepOfRay.set(i, L.stepIndex); });
        L.step(`Round the First ${PolyName(n0)}`, `Halve every edge of this ${polyName(n0)} and draw the same pair of rays from each midpoint, using the angle arc each time or copying the angle with the compass. Each ray stops where it meets the ray from the next edge: together they make a ${n0}-point star.`, null);
        myRays.forEach(i => { if (!stepOfRay.has(i)) { stepOfRay.set(i, L.stepIndex); rayLine(i); } });
        reps.forEach(rp => {
          const t = tiles[rp[0]];
          L.step(`Rays in a ${PolyName(t.pts.length)}`, `In the ${polyName(t.pts.length)}, draw the rays the same way: the same angle ${fmtDeg(th)} at every edge midpoint. ${t.pts.length < n0 ? 'Smaller tiles give smaller stars, or crosses where the rays meet sooner.' : ''}`, null);
          eg.rays.forEach((r, i) => { if (r.tile === rp[0] && !stepOfRay.has(i)) { stepOfRay.set(i, L.stepIndex); rayLine(i); } });
        });
        L.step('All the Rays', `Repeat in every tile of the field: ${eg.info.rayCount} rays in all.${eg.info.failedPairs > 0 ? ' At this angle some corners are too uneven for the two rays to meet inside the tile, so those rays run to the corner.' : ''}`, null);
        eg.rays.forEach((r, i) => { if (!stepOfRay.has(i)) { stepOfRay.set(i, L.stepIndex); rayLine(i); } });
        const allRays = L.stepIndex;
        L.step('Ink and Erase', 'Go over the rays in ink and erase the tiling and every construction line: only the pattern remains. To weave it, thicken the lines into bands and pass them over and under in turn at each crossing (Strapwork toggle).', null);
        L.step('Colour', 'Colour the stars and the shapes between them (Illumination).', null);

        // ---------- hiding ----------
        const setHide = (rs, after) => rs.forEach(([f, t]) => { for (let i = f; i < t; i++) { const gd = L.g.guides[i]; if (gd.hideAfter == null || gd.hideAfter > after) gd.hideAfter = after; } });
        setHide(tmp, fieldStep);
        setHide(angleR, mirrorStep + 1);
        setHide(keep, allRays);
        void midStep;

        // ---------- the pattern's own data ----------
        const og = L.finish().g;
        og.vertices = og.vertices.concat(eg.vertices);
        ['polygons', 'dualLines', 'rays', 'clip', 'bandMM', 'info'].forEach(k => { if (eg[k] != null) og[k] = eg[k]; });
        return { g: og, steps: L.finish().steps };
      }
      islamicLessonHook = islamicLesson;

      /* ---------- Khatam: the eight-point star ---------- */
      relesson('khatam', (L, R, v) => {
        const O = [0, 0];
        const starOf = (c, rr) => { const rin = rr * Math.cos(Math.PI / 4) / Math.cos(Math.PI / 8), out = [], inner = []; for (let i = 0; i < 8; i++) { const q = add(c, P(rin, -Math.PI / 2 + (i + 0.5) * TAU / 8)); out.push(add(c, P(rr, -Math.PI / 2 + i * TAU / 8)), q); inner.push(q); } return { star: out, inner, rin }; };
        if (v < 2) {
          const pts = PROC.divide(L, O, R, 8, { circleOpts: { guide: true } });
          L.step('The First Square', `Lay the ruler on 1 and 3 and draw the side; then 3 to 5, 5 to 7 and 7 back to 1. A square standing on its corner, side ${mm(R * SQRT2)}.`, { ruler: [pts[0], pts[2]] });
          L.path([pts[0], pts[2], pts[4], pts[6]], true, { guide: true });
          L.step('The Second Square', 'Rule 2 to 4, 4 to 6, 6 to 8 and 8 back to 2: the same square turned 45°.', { ruler: [pts[1], pts[3]] });
          L.path([pts[1], pts[3], pts[5], pts[7]], true, { guide: true });
          const { star, inner, rin } = starOf(O, R);
          L.step('Where the Squares Cross', `The sides of the two squares cross at eight points, the inner corners of the star. Mark them (a–h). They lie on a circle of radius ${mm(rin)}; check one with the compass from O.`, { compass: [O, rin, inner[0]] });
          inner.forEach((p, i) => L.point(p, 'abcdefgh'[i]));
          L.step('Ink the Star', 'Lay the ruler on each outer point and the inner corners either side of it: 1 to a, a to 2, 2 to b, and so on round. Ink only these sixteen short lines. This is the khatam, an eight-point star with right-angled tips.', { ruler: [pts[0], inner[0]] });
          L.path(star, true);
          L.step('The Central Octagon', `Rule a to b, b to c, … round the eight inner corners: a regular octagon of side ${mm(2 * rin * Math.sin(Math.PI / 8))} sits inside the star.`, { ruler: [inner[0], inner[1]] });
          L.path(inner, true, { guide: true });
          L.fill(star, 'secondary');
          if (v === 1) {
            L.step('The Inner {8/3} Star', 'Join every third corner of the octagon: a to d, d to g, g to b, and so on until you return to a. Eight lines make the {8/3} star, the seed of the eight-point rosettes of zellij.', { ruler: [inner[0], inner[3]] });
            for (let i = 0; i < 8; i++) L.line(inner[i], inner[(i + 3) % 8]);
            const r3 = rin * Math.cos(3 * Math.PI / 8) / Math.cos(2 * Math.PI / 8), s3 = [];
            for (let i = 0; i < 8; i++) s3.push(inner[i], P(r3, -Math.PI / 2 + (i + 1) * TAU / 8));
            L.fill(s3, 'primary');
          } else L.fill(inner, 'primary');
          L.step('Erase and Colour', 'Erase the circle, the squares and the construction lines. Shade the star and its centre.', null);
          pts.forEach(p => L.v(p));
          return { ratio: v === 1 ? '{8/2} with {8/3}' : '{8/2}', angle: '90° tips' };
        }
        // a field of khatams on a square grid
        const rr = 0.42 * R, sp = 2 * rr, cs = [];
        for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) cs.push([i * sp, j * sp]);
        const xs = [-sp, 0, sp];
        PROC.rulerLine(L, 'The Base Line', 'Draw a long horizontal line across the middle of the sheet and mark O near its middle.', [-1.6 * sp, 0], [1.6 * sp, 0], { ext: 0 });
        L.point(O, 'O', { dir: -Math.PI / 4 });
        L.step('Step Out the Centres', `Open the compass to ${mm(sp)}, the distance between star centres. Needle on O: mark the line on both sides. These are three centres in a row.`, { compass: [O, sp, [sp, 0], 0.3] });
        [-sp, sp].forEach(x => L.tick(O, sp, [x, 0], 0.15).point([x, 0], ''));
        PROC.bisect(L, [-sp, 0], [sp, 0], { P: 'the left mark', Q: 'the right mark', X: 'X', Y: 'Y', M: 'O' }, { r: sp * 1.5, noM: true, title1: 'The Upright: Arcs', desc1: `Compass at ${mm(sp * 1.5)}. Needle on the left mark, then the right one: arcs above and below crossing at X and Y.`, title2: 'The Upright: Rule', desc2: 'Rule through X and Y: an upright line through O at 90° to the base line.', lineTo: [[0, -1.6 * sp], [0, 1.6 * sp]] });
        L.step('The Square Grid', `Compass still at ${mm(sp)}: mark the upright above and below O. Then build the other grid lines the same way, or draw parallels through the marks: three rows and three columns, ${mm(sp)} apart.`, { compass: [O, sp, [0, -sp], 0.3] });
        xs.forEach(x => { if (x) { L.line([x, -1.6 * sp], [x, 1.6 * sp], { guide: true, faint: true }).line([-1.6 * sp, x], [1.6 * sp, x], { guide: true, faint: true }); } });
        cs.forEach(c => L.point(c, ''));
        L.step('A Circle Round Every Centre', `Open the compass to ${mm(rr)}, a little less than half the spacing. Needle on each grid crossing: draw a circle. Neighbouring circles almost touch.`, { compass: [O, rr, [0, -rr]] });
        cs.forEach(c => L.circle(c, rr, { guide: true }));
        L.step('The Diagonals', 'Lay the ruler on the grid crossings diagonally (O and a corner centre) and draw the 45° lines through every centre. They cut each circle at its four diagonal points.', { ruler: [[-sp, -sp], [sp, sp]] });
        cs.forEach(c => { const d = rr * 1.25; L.line(add(c, [-d, -d]), add(c, [d, d]), { guide: true, faint: true }).line(add(c, [-d, d]), add(c, [d, -d]), { guide: true, faint: true }); });
        const sq = (c, rot) => [0, 1, 2, 3].map(i => add(c, P(rr, rot + i * TAU / 4)));
        L.step('Two Squares in Each Circle', 'In each circle, rule the square through the four points on the grid lines, then the square through the four points on the diagonals.', { ruler: [sq(O, -Math.PI / 2)[0], sq(O, -Math.PI / 2)[1]] });
        cs.forEach(c => { L.path(sq(c, -Math.PI / 2), true, { guide: true }); L.path(sq(c, -Math.PI / 4), true, { guide: true }); });
        L.step('Ink the Stars', 'Ink only the outline of each pair of squares: the khatam stars. Neighbouring stars point tip to tip along the grid lines.', { ruler: [sq(O, -Math.PI / 2)[0], starOf(O, rr).inner[0]] });
        cs.forEach(c => { const { star } = starOf(c, rr); L.path(star, true).fill(star, 'secondary'); L.v(c); });
        L.step('Stars and Crosses', 'Erase the construction. The shapes left between four stars are cross-shaped: together they make the star-and-cross pattern on the 4.8.8 grid.', null);
        return { ratio: `stars ${mm(2 * rr)} apart`, angle: '90°' };
      });

      /* ---------- Sixteen divisions ---------- */
      relesson('sixteen-divisions', (L, R, v) => {
        const O = [0, 0], k = [5, 6, 7][v];
        const pts = PROC.divide(L, O, R, 16, { circleOpts: { guide: true } });
        const ordW = n => I18N.ordinal(n, n => ({ 5: 'fifth', 6: 'sixth', 7: 'seventh' })[n]);
        L.step('The Net of Chords', `Lay the ruler lightly from each point to the point five on (1 to 6), six on (1 to 7) and seven on (1 to 8), all the way round. These faint chords are the net that 8- and 16-fold zellij patterns are cut from. The points are ${mm(2 * R * Math.sin(Math.PI / 16))} apart.`, { ruler: [pts[0], pts[k]] });
        [5, 6, 7].forEach(kk => { for (let i = 0; i < 16; i++) L.line(pts[i], pts[(i + kk) % 16], { guide: true, faint: true }); });
        L.step(`The {16/${k}} Star`, `Ink the star: from 1 to ${1 + k}, from ${1 + k} to ${1 + 2 * k > 16 ? 1 + 2 * k - 16 : 1 + 2 * k}, and on, every ${ordW(k)} point, until the line closes on 1. Its tips are ${f1(180 - 360 * k / 16)}°.`, { ruler: [pts[0], pts[k]] });
        for (let i = 0; i < 16; i++) L.line(pts[i], pts[(i + k) % 16]);
        const rin = R * Math.cos(Math.PI * k / 16) / Math.cos(Math.PI * (k - 1) / 16), star = [];
        for (let i = 0; i < 16; i++) star.push(pts[i], P(rin, -Math.PI / 2 + (i + 0.5) * TAU / 16));
        L.fill(star, 'secondary');
        if (v === 1) {
          const r8 = R * Math.cos(6 * Math.PI / 16), Q = i => P(r8, -Math.PI / 2 + i * TAU / 8);
          L.step('Eight Points Inside', `Each of the eight diameters through the odd-numbered points (1, 3, 5 …) is crossed by two star lines, ${mm(r8)} from O. Mark those eight crossings.`, { compass: [O, r8, Q(0)] });
          for (let i = 0; i < 8; i++) L.point(Q(i), '');
          L.step('The {8/3} Star', 'Join every third of the eight new points: an {8/3} star inside the {16/6}.', { ruler: [Q(0), Q(3)] });
          for (let i = 0; i < 8; i++) L.line(Q(i), Q(i + 3));
          const r83 = r8 * Math.cos(3 * Math.PI / 8) / Math.cos(2 * Math.PI / 8), s8 = [];
          for (let i = 0; i < 8; i++) s8.push(Q(i), P(r83, -Math.PI / 2 + (i + 0.5) * TAU / 8));
          L.fill(s8, 'primary');
        }
        L.step('Erase and Colour', 'Erase the net and the construction lines and shade the star.', null);
        pts.forEach(p => L.v(p));
        return { ratio: `{16/${k}}`, angle: `${f1(180 - 360 * k / 16)}° tips` };
      });

      /* ================= CLASSICAL PLATES ================= */
      const gcdC = (a, b) => (b ? gcdC(b, a % b) : a);
      const ordinalC = k => I18N.ordinal(k, k => ({ 2: 'second', 3: 'third', 4: 'fourth', 5: 'fifth', 6: 'sixth', 7: 'seventh', 8: 'eighth', 9: 'ninth' })[k] || `${k}th`);

      /* ---------- XLIX Star polygons {n/k} ---------- */
      relesson('star-polygons', (L, R, v, fold) => {
        const O = [0, 0], n = Math.max(5, Math.round(fold || 7)), kmax = Math.floor((n - 1) / 2);
        const ks = v === 2 ? Array.from({ length: Math.max(1, kmax - 1) }, (_, i) => i + 2) : [Math.min(v + 2, kmax)];
        const k = ks[ks.length - 1];
        const pts = PROC.divide(L, O, R, n);
        const idx = i => ((i % n) + n) % n, lab = i => String(idx(i) + 1), Pt = i => pts[idx(i)];
        const chord = 2 * R * Math.sin(Math.PI / n);
        L.step(`The Regular ${PolyName(n)}`, `Lay the ruler on 1 and 2 and draw a light line; then 2 to 3, and on round to ${n} and back to 1. This is the regular ${polyName(n)}, written {${n}/1}; each side is ${mm(chord)}. Keep it faint: it is only a guide.`, { ruler: [pts[0], pts[1]] });
        L.path(pts, true, { guide: true, faint: true });
        const tipOf = kk => 180 - 360 * kk / n;
        const seq = (start, kk, count) => Array.from({ length: count }, (_, i) => lab(start + i * kk)).join(', ');
        if (v < 2) {
          const d = gcdC(n, k), cyc = n / d, kch = 2 * R * Math.sin(Math.PI * k / n);
          L.step('The First Line', `Count ${k} points on from 1: that is ${lab(k)}. Lay the ruler on 1 and ${lab(k)} and draw the line, a chord of ${mm(kch)}.`, { ruler: [Pt(0), Pt(k)] }).line(Pt(0), Pt(k));
          L.step('The Second Line', `From ${lab(k)} count ${k} more, to ${lab(2 * k)}. Lay the ruler on ${lab(k)} and ${lab(2 * k)} and draw. Every line has the same length; the angle between the two lines at ${lab(k)} is the tip of the star, ${f1(tipOf(k))}°.`, { ruler: [Pt(k), Pt(2 * k)] }).line(Pt(k), Pt(2 * k));
          L.step('On Round the Circle', d > 1
            ? `Keep going, ${k} points at a time: ${seq(0, k, cyc + 1)}. After ${cyc} lines you are back on 1, but only ${cyc} of the ${n} points have been used. ${n} and ${k} share the factor ${d}, so this star is made of ${d} separate figures.`
            : `Keep going, ${k} points at a time: ${seq(0, k, Math.min(n, 7))}${n > 6 ? ' …' : ''} back to 1. The line visits every point before it closes: ${n} lines in one unbroken stroke, because ${n} and ${k} share no factor.`, { ruler: [Pt(2 * k), Pt(3 * k)] });
          for (let i = 2; i < cyc; i++) L.line(Pt(i * k), Pt((i + 1) * k));
          if (d > 1) {
            L.step('Start Again at 2', `Move to point 2 and draw the same figure again, ${k} points at a time: ${seq(1, k, cyc + 1)}${d > 2 ? `. Then start at 3, and so on, until every point has two lines` : ''}. ${d} copies of {${n / d}/${k / d}} together make the compound star {${n}/${k}}.`, { ruler: [Pt(1), Pt(1 + k)] });
            for (let s = 1; s < d; s++) for (let i = 0; i < cyc; i++) L.line(Pt(s + i * k), Pt(s + (i + 1) * k));
          }
        } else {
          ks.forEach(kk => {
            const dd = gcdC(n, kk);
            L.step(`The Star {${n}/${kk}}`, `Join every ${ordinalC(kk)} point: lay the ruler on 1 and ${lab(kk)}, then ${lab(kk)} and ${lab(2 * kk)}, and on round${dd > 1 ? `; it closes early, so start again at 2${dd > 2 ? ', then 3,' : ''} until every point has two lines (${dd} × {${n / dd}/${kk / dd}})` : ' in one unbroken line'}. Chord ${mm(2 * R * Math.sin(Math.PI * kk / n))}; tips ${f1(tipOf(kk))}°.`, { ruler: [Pt(0), Pt(kk)] });
            for (let i = 0; i < n; i++) L.line(Pt(i), Pt(i + kk));
          });
          L.step('Why the Stars Stop', `There is a star {${n}/k} for every k from 2 to ${kmax}. Joining every ${ordinalC(kmax + 1)} point would only draw {${n}/${n - kmax - 1}} again, counted the other way round, so ${n} points give ${kmax - 1} different star${kmax > 2 ? 's' : ''}.`, null);
        }
        const rin = R * Math.cos(Math.PI * k / n) / Math.cos(Math.PI * (k - 1) / n), rc = R * Math.cos(Math.PI * k / n) / Math.cos(Math.PI / n);
        const inner = Array.from({ length: n }, (_, i) => P(rin, (i + 0.5) * TAU / n - Math.PI / 2));
        L.step('The Inner Corners', `Neighbouring lines of {${n}/${k}} cross at ${n} points: the inner corners of the star. They lie on one circle. Needle on O, compass at ${mm(rin)}: check that the circle passes through every crossing.`, { compass: [O, rin, inner[0]] });
        L.circle(O, rin, { guide: true, faint: true });
        inner.forEach(p => L.point(p, ''));
        if (k > 2) {
          const core = Array.from({ length: n }, (_, i) => P(rc, (i + (k + 1) / 2) * TAU / n - Math.PI / 2));
          L.step(`The Central ${PolyName(n)}`, `Further in, the lines cross again and again. The crossings nearest the centre outline a small regular ${polyName(n)}, ${mm(rc)} from O to each corner. Lay the ruler along any line of the star: it passes through ${k} of the rings of crossings on its way across.`, { compass: [O, rc, core[0]] });
          core.forEach(p => L.point(p, ''));
        }
        const star = [], core = [];
        for (let i = 0; i < n; i++) { star.push(P(R, i * TAU / n - Math.PI / 2), inner[i]); core.push(P(rc, (i + (k + 1) / 2) * TAU / n - Math.PI / 2)); }
        L.step('Ink and Colour', `Ink the outline of {${n}/${k}}: from each point to the inner corners on either side. Erase the guide ${polyName(n)} and the check circle. Shade the points and the centre.`, { ruler: [star[0], star[1]] });
        L.fill(star, 'secondary').fill(core, 'primary');
        pts.forEach(p => L.v(p));
        return { ratio: v === 2 ? `{${n}/2} … {${n}/${kmax}}` : `{${n}/${k}}`, angle: `${f2(360 / n)}° · tip ${f1(tipOf(k))}°` };
      });

      /* ---------- L Polygon constructions ---------- */
      relesson('polygon-constructions', (L, R, v) => {
        const O = [0, 0];
        if (v === 0) {
          const pts = PROC.divide(L, O, R, 5);
          L.step('The Pentagon', `Lay the ruler on 1 and 2 and draw; then 2 to 3, 3 to 4, 4 to 5 and 5 back to 1. A regular pentagon, side ${mm(2 * R * Math.sin(Math.PI / 5))}, inside angles 108°.`, { ruler: [pts[0], pts[1]] });
          L.path(pts, true);
          L.step('The Pentagram', 'Join every second point: 1 to 3, 3 to 5, 5 to 2, 2 to 4, 4 to 1. One unbroken line draws the five-point star.', { ruler: [pts[0], pts[2]] });
          for (let i = 0; i < 5; i++) L.line(pts[i], pts[(i + 2) % 5]);
          const rin = R * Math.cos(2 * Math.PI / 5) / Math.cos(Math.PI / 5), inner = [0, 1, 2, 3, 4].map(i => P(rin, -Math.PI / 2 + (i + 0.5) * TAU / 5));
          const d13 = dist2(pts[0], pts[2]), seg = dist2(pts[0], inner[0]);
          L.step('The Golden Ratio', `Each line of the star is cut twice. Set the compass to the whole line 1–3 (${mm(d13)}) and then to its longer part, from 1 to the first crossing (${mm(seg)}): the ratio is φ = 1.618… The longer part equals the pentagon's side, and the pentagram is full of φ.`, { compass: [pts[0], seg, inner[4]] });
          inner.forEach((p, i) => L.point(p, 'abcde'[i]));
          const star = []; for (let i = 0; i < 5; i++) star.push(pts[i], inner[i]);
          L.step('Colour', 'Ink the pentagon and the star; erase the cross line, the arcs and N. Shade the star and the inner pentagon.', null);
          L.fill(pts, 'secondary').fill(star, 'primary');
          return { ratio: `side = ${mm(2 * R * Math.sin(Math.PI / 5))} (φ in the pentagram)`, angle: '72° / 108°' };
        }
        // shared opening: vertical line, circle, cross line → T (top), A (right)
        const T = [0, -R], Bt = [0, R], A = [R, 0], A2 = [-R, 0];
        PROC.rulerLine(L, 'A Line Through the Centre', 'Lay the ruler on the paper and draw a long, light, upright line. Mark the centre O on it.', [0, -1.3 * R], [0, 1.3 * R], { ext: 0 });
        L.point(O, 'O', { dir: Math.PI * 0.75 });
        if (v === 1) {
          L.step('The Circle', `Open the compass to ${mm(R)}. Needle on O: draw the circle. Mark T where it crosses the line at the top.`, { compass: [O, R, T] }).circle(O, R).point(T, 'T');
          PROC.bisect(L, T, Bt, { P: 'T', Q: 'the bottom point' }, { r: 1.5 * R, noM: true, title1: 'The Cross Line: Arcs', desc1: `Open the compass to ${mm(1.5 * R)}. Needle on T, then on the bottom point: swing arcs left and right that cross at X and Y.`, title2: 'The Cross Line: Rule It', desc2: 'Lay the ruler on X and Y and draw the line across: it meets the circle at A on the right, at 90° to the first line.', lineTo: longLine(A2, A, 0.15) });
          L.point(A, 'A');
          const B = [R / 2, -R * SQRT3 / 2], C = [R / 2, R * SQRT3 / 2], M = [R / 2, 0], s = R * SQRT3 / 2, stp = 2 * Math.asin(s / (2 * R));
          L.step('Arc from A', `Keep the compass at the radius, ${mm(R)}. Needle on A: swing an arc through O that cuts the circle at B (above) and C (below). B and C are two corners of the hexagon in the circle.`, { compass: [A, R, B, 2.1] });
          L.arcBetween(A, R, B, C, { hide: L.stepIndex + 2 }).point(B, 'B').point(C, 'C');
          L.step('Rule BC', `Lay the ruler on B and C and draw the line. It crosses OA at M, halfway between O and A. BC (${mm(R * SQRT3)}) is the side of the triangle in the circle; Dürer (1525) took its half, BM = ${mm(s)}, as the side of the heptagon.`, { ruler: [B, C] });
          L.line(B, C, { guide: true }).point(M, 'M', { dir: Math.PI * 0.25 });
          const V = i => P(R, -Math.PI / 2 + i * stp), hept = Array.from({ length: 7 }, (_, i) => V(i)), trueS = 2 * R * Math.sin(Math.PI / 7);
          L.step('Step BM Round', `Needle on B, pencil on M: the compass now holds ${mm(s)}. Needle on T: mark the circle; move the needle to the mark and repeat, six times round.`, { compass: [T, s, V(1), 0.4] });
          for (let i = 0; i < 6; i++) L.tick(V(i), s, V(i + 1), 0.2);
          hept.forEach((p, i) => { if (i) L.point(p, String(i + 1)); });
          const gap = 360 - 6 * stp / DEG;
          L.step('The Gap', `The seventh step should land on T. It falls a little short: the true side is ${mm(trueS)}, so BM is ${f2(Math.abs(100 * (s / trueS - 1)))}% too short, and each step turns ${f2(stp / DEG)}° instead of ${f2(360 / 7)}°. The last side spans ${f2(gap)}°.`, { compass: [V(6), s, T, 0.3] });
          L.step('Join the Heptagon', 'Lay the ruler on T and 2, 2 and 3, and on round to 7 and back to T. No regular heptagon can be drawn exactly with compass and ruler (Gauss–Wantzel), so a close approximation is the craftsman\'s answer. The error is far smaller than a pencil line at this size.', { ruler: [hept[0], hept[1]] });
          L.path(hept, true);
          L.step('Colour', 'Erase the arcs and BC, then shade the heptagon.', null);
          L.fill(hept, 'primary');
          return { ratio: `side ≈ ${mm(s)} (true ${mm(trueS)})`, angle: `${f2(stp / DEG)}° per step` };
        }
        // v2: Richmond's heptadecagon (1893). Horizontal diameter first, A on the right, B at the top
        const Bp = [0, -R];
        L.step('The Circle', `Open the compass to ${mm(R)}. Needle on O: draw the circle. Mark B at the top, where it crosses the line.`, { compass: [O, R, Bp] }).circle(O, R).point(Bp, 'B');
        PROC.bisect(L, Bp, Bt, { P: 'B', Q: 'the bottom point' }, { r: 1.5 * R, noM: true, title1: 'The Cross Line: Arcs', desc1: `Open the compass to ${mm(1.5 * R)}. Needle on B, then on the bottom point: swing arcs left and right that cross at X and Y.`, title2: 'The Cross Line: Rule It', desc2: 'Lay the ruler on X and Y and draw the line. It meets the circle at A on the right. OA and OB are at right angles; A will be the first corner, P0.', lineTo: longLine(A2, A, 0.15) });
        L.point(A, 'A = P0');
        const H1 = [0, -R / 2], J = [0, -R / 4];
        PROC.bisect(L, O, Bp, { P: 'O', Q: 'B', X: 'U', Y: 'V', M: 'H' }, { r: 0.7 * R, title1: 'Halve OB: Arcs', title2: 'Halve OB: Rule', desc2: `Lay the ruler on U and V: the line cuts OB at H, ${mm(R / 2)} above O.`, mDir: Math.PI });
        PROC.bisect(L, O, H1, { P: 'O', Q: 'H', X: 'U', Y: 'V', M: 'J' }, { r: 0.4 * R, title1: 'Halve OH: Arcs', title2: 'Halve OH: Rule', desc2: `Lay the ruler on the new crossings: the line cuts OH at J. OJ = ${mm(R / 4)}, a quarter of the radius.`, mDir: Math.PI });
        L.step('Join JA', 'Lay the ruler on J and A and draw the line.', { ruler: [J, A] }).line(J, A, { guide: true });
        const th = Math.atan(4), r0 = 0.18 * R;
        const dirJ = a => add(J, P(r0, Math.PI / 2 - a)); // angle a measured from JO (straight down) towards A
        const U0 = dirJ(0), U1 = dirJ(th);
        L.step('An Arc at J', `Set the compass small, ${mm(r0)}. Needle on J: swing an arc that cuts JO at c and JA at d. The angle OJA is ${f2(th / DEG)}°; it is to be split into quarters.`, { compass: [J, r0, U0, th] });
        L.arcBetween(J, r0, U0, U1, { hide: L.stepIndex + 6 }).point(U0, 'c', { hide: L.stepIndex + 6 }).point(U1, 'd', { hide: L.stepIndex + 6 });
        const b1 = PROC.bisectAngle(L, J, U0, U1, { O: 'J', A: 'c', B: 'd', X: 'X' }, { r: r0 * 0.9 });
        const U2 = dirJ(th / 2);
        L.step('Rule J to X', `Lay the ruler on J and X and draw a short line: it halves angle OJA (${f2(th / 2 / DEG)}° each side) and cuts the arc at e.`, { ruler: [J, b1.X] });
        L.line(J, add(J, mul(sub(U2, J), 1.6)), { guide: true, hide: L.stepIndex + 3 }).point(U2, 'e', { hide: L.stepIndex + 4 });
        const b2 = PROC.bisectAngle(L, J, U0, U2, { O: 'J', A: 'c', B: 'e', X: 'X' }, { r: r0 * 0.6 });
        const E = [R / 4 * Math.tan(th / 4), 0];
        L.step('Rule J to E', `Lay the ruler on J and the new X and draw on to the cross line. Mark E where it meets OA. Angle OJE is a quarter of OJA, ${f2(th / 4 / DEG)}°; OE = ${mm(E[0])}.`, { ruler: [J, b2.X] });
        L.line(J, E, { guide: true }).point(E, 'E', { dir: Math.PI / 2 });
        // 45° on the far side: perpendicular to JE at J, then halve
        const uJE = mul(sub(E, J), 1 / dist2(E, J)), W1 = add(J, mul(uJE, r0)), W2 = sub(J, mul(uJE, r0));
        L.step('Extend EJ', `Lay the ruler on E and J and draw on past J. Needle on J, compass at ${mm(r0)}: mark f on JE and g on the extension beyond J.`, { compass: [J, r0, W2, 0.3] });
        L.line(J, add(J, mul(uJE, -2.2 * r0)), { guide: true, hide: L.stepIndex + 4 }).tick(J, r0, W1, 0.2, { hide: L.stepIndex + 4 }).tick(J, r0, W2, 0.2, { hide: L.stepIndex + 4 }).point(W1, 'f', { hide: L.stepIndex + 4 }).point(W2, 'g', { hide: L.stepIndex + 4 });
        const nrm = [uJE[1], -uJE[0]], side = nrm[0] < 0 ? nrm : mul(nrm, -1), Z = add(J, mul(side, r0));
        const pj = PROC.bisect(L, W1, W2, { P: 'f', Q: 'g', X: 'X', Y: 'Y', M: 'J' }, { r: r0 * 1.3, noM: true, title1: 'Right Angle at J: Arcs', title2: 'Right Angle at J: Rule', desc2: 'Lay the ruler on the two crossings: the line passes through J at 90° to JE. Mark h on it, the same small distance from J, on the left.', lineTo: [J, add(J, mul(side, 2.2 * r0))] });
        void pj;
        L.point(Z, 'h', { hide: L.stepIndex + 2 });
        const b3 = PROC.bisectAngle(L, J, W1, Z, { O: 'J', A: 'f', B: 'h', X: 'X' }, { r: r0 * 1.1 });
        const F = meetLines(J, b3.X, [-R, 0], [R, 0]) || [-(R / 4) * Math.tan(Math.PI / 4 - th / 4), 0];
        L.step('Rule J to F', `Lay the ruler on J and X and draw down to the cross line. Mark F where it meets it, left of O. Angle EJF is half a right angle, 45°; OF = ${mm(-F[0])}.`, { ruler: [J, b3.X] });
        L.line(J, F, { guide: true }).point(F, 'F', { dir: Math.PI / 2 });
        const cAF = [(R + F[0]) / 2, 0], rAF = (R - F[0]) / 2, Kp = [0, -Math.sqrt(R * -F[0])];
        PROC.bisect(L, F, A, { P: 'F', Q: 'A', X: 'U', Y: 'V', M: 'G' }, { r: rAF * 1.2, title1: 'Halve FA: Arcs', title2: 'Halve FA: Rule', desc2: `Lay the ruler on U and V: the line cuts FA at its middle, G, ${mm(cAF[0])} right of O.`, mDir: Math.PI / 2 });
        L.step('The Circle on FA', `Needle on G, pencil on A (radius ${mm(rAF)}): draw the circle. It passes through F too, and cuts OB at K, ${mm(-Kp[1])} above O.`, { compass: [cAF, rAF, A] });
        L.circle(cAF, rAF, { guide: true, faint: true, hide: L.stepIndex + 1 }).point(Kp, 'K', { dir: Math.PI });
        const rE = dist2(Kp, E), N3 = [E[0] + rE, 0], N5 = [E[0] - rE, 0];
        const P3 = [N3[0], -Math.sqrt(R * R - N3[0] * N3[0])], P5 = [N5[0], -Math.sqrt(R * R - N5[0] * N5[0])];
        L.step('The Circle about E', `Needle on E, pencil on K (radius ${mm(rE)}): draw the circle. Mark N3 and N5 where it crosses the cross line, ${mm(N3[0])} right and ${mm(-N5[0])} left of O.`, { compass: [E, rE, Kp] });
        L.circle(E, rE, { guide: true, faint: true, hide: L.stepIndex + 2 }).point(N3, 'N3', { dir: Math.PI / 2 }).point(N5, 'N5', { dir: Math.PI / 2 });
        const ee = 0.15 * R;
        L.step('Uprights at N3 and N5: Arcs', `Needle on N3, compass at ${mm(ee)}: mark the cross line either side. From each mark, with a wider opening, swing arcs above N3 that cross. Do the same at N5.`, { compass: [N3, ee, add(N3, [ee, 0]), 0.3] });
        [N3, N5].forEach(N => { L.tick(N, ee, add(N, [ee, 0]), 0.25, { hide: L.stepIndex + 1 }).tick(N, ee, sub(N, [ee, 0]), 0.25, { hide: L.stepIndex + 1 }); const q = add(N, [0, -1.4 * ee]); L.tick(add(N, [ee, 0]), dist2(q, add(N, [ee, 0])), q, 0.3, { hide: L.stepIndex + 1 }).tick(sub(N, [ee, 0]), dist2(q, add(N, [ee, 0])), q, 0.3, { hide: L.stepIndex + 1 }); });
        L.step('Uprights at N3 and N5: Rule', 'Lay the ruler on N3 and the crossing above it and draw up to the circle: mark P3. Do the same at N5 for P5. These are the 3rd and 5th corners of the 17-gon.', { ruler: [N3, P3] });
        L.line(N3, P3, { guide: true }).line(N5, P5, { guide: true }).point(P3, 'P3').point(P5, 'P5');
        const bb = PROC.bisectAngle(L, O, P3, P5, { O: 'O', A: 'P3', B: 'P5', X: 'X' }, { r: dist2(P3, P5) * 0.8, title1: 'Halve the Arc P3P5' });
        const V = i => P(R, -i * TAU / 17), side17 = 2 * R * Math.sin(Math.PI / 17), poly = Array.from({ length: 17 }, (_, i) => V(i));
        L.step('Rule O to X', 'Lay the ruler on O and X: the line cuts the circle at P4, halfway between P3 and P5.', { ruler: [O, bb.X] });
        L.line(O, V(4), { guide: true, faint: true }).point(V(4), 'P4');
        L.step('Step the Side Round', `Needle on P3, pencil on P4: the compass holds the side, ${mm(side17)}. Needle on A: step it round the circle. Seventeen steps of ${f2(360 / 17)}° close exactly on A.`, { compass: [A, side17, V(1), 0.4] });
        poly.forEach((p, i) => L.tick(p, side17, V(i + 1), 0.16));
        poly.forEach((p, i) => { if (![0, 3, 4, 5].includes(i)) L.point(p, ''); });
        L.step('Join the 17-gon', 'Lay the ruler on each pair of neighbouring marks and draw the seventeen sides.', { ruler: [poly[0], poly[1]] });
        L.path(poly, true);
        L.step('Colour', 'Erase the construction and shade the 17-gon. Gauss showed in 1796 that it can be drawn exactly because 17 is a Fermat prime, 2⁴ + 1; Richmond found this short route in 1893.', null);
        L.fill(poly, 'primary');
        return { ratio: `side = ${mm(side17)}`, angle: `${f2(360 / 17)}°` };
      });

      const modTC = a => ((a % TAU) + TAU) % TAU;
      // the arc of circle (c, r) from p to q that passes through t (or the shorter one); returns [start, end]
      function arcThru(L, c, r, p, q, t, o) {
        const a = ang(p, c), b = ang(q, c), d = modTC(b - a);
        const ok = t ? modTC(ang(t, c) - a) <= d : d <= Math.PI;
        const sp = ok ? [a, a + d] : [b, b + modTC(a - b)];
        L.arc(c, r, sp[0], sp[1], o);
        return sp;
      }
      const sampleArcC = (c, r, a0, a1, n) => { const out = []; for (let i = 0; i <= n; i++) out.push(add(c, P(r, a0 + (a1 - a0) * i / n))); return out; };
      const joinPtsC = (a, b) => (dist2(a[a.length - 1], b[0]) <= dist2(a[a.length - 1], b[b.length - 1]) ? a.concat(b) : a.concat(b.slice().reverse()));

      /* ---------- LI Gothic arches & tracery ---------- */
      relesson('gothic-arches', (L, R, v) => {
        const s = 0.45 * R, base = 1.3 * R;
        if (v < 2) {
          const w = 1.5 * R, t = 0.1 * R, xl = -w / 2, xr = w / 2, SL = [xl, s], SR = [xr, s];
          const apexOf = r => [0, s - Math.sqrt(r * r - (r - w / 2) ** 2)];
          // the two arcs of a pointed arch of radius r on span SL–SR
          const archArcs = (r, o) => { const A = apexOf(r), cl = [xl + r, s], cr = [xr - r, s]; L.arcBetween(cl, r, SL, A, Object.assign({ guide: false }, o || {})).arcBetween(cr, r, A, SR, Object.assign({ guide: false }, o || {})); return { A, cl, cr }; };
          const archPts = r => { const A = apexOf(r), cl = [xl + r, s], cr = [xr - r, s]; return [[xl, base]].concat(sampleArcC(cl, r, ang(SL, cl), ang(SL, cl) + modTC(ang(A, cl) - ang(SL, cl)), 24), sampleArcC(cr, r, ang(A, cr), ang(A, cr) + modTC(ang(SR, cr) - ang(A, cr)), 24), [[xr, base]]); };
          PROC.rulerLine(L, 'The Springing Line', `Lay the ruler across the sheet and draw a long, light line: the springing line, where the arch will start to curve. The sill will be ${mm(base - s)} below it.`, [-w, s], [w, s], { ext: 0 });
          L.step('The Span', `Mark the left springer on the line. Open the compass to the span of the opening, ${mm(w)}. Needle on the left springer: mark the line to the right for the right springer.`, { compass: [SL, w, SR, 0.3] });
          L.point(SL, 'SL', { dir: Math.PI * 0.75 }).tick(SL, w, SR, 0.15).point(SR, 'SR', { dir: Math.PI * 0.25 });
          L.step('The Jambs', 'At each springer raise a line at right angles down to the sill: needle on the springer, mark the line a little either side, then swing two wider arcs below that cross, and rule through the crossing. These are the sides of the opening (the jambs); draw the sill line across their feet.', { ruler: [SL, [xl, base]] });
          L.line(SL, [xl, base]).line(SR, [xr, base]).line([-w, base], [w, base], { guide: true });
          if (v === 0) {
            L.step('The Wall', `Open the compass to the thickness of the arch ring, ${mm(t)}. Needle on each springer: mark the line just outside it, and rule a second jamb through each mark.`, { compass: [SR, t, [xr + t, s], 0.4] });
            L.line([xl - t, s], [xl - t, base]).line([xr + t, s], [xr + t, base]);
            const A = apexOf(w);
            L.step('The Left Arc', `Needle on SR, pencil on SL: the compass holds the span, ${mm(w)}. Swing up from SL in a long arc.`, { compass: [SR, w, SL, 0.6] });
            L.arcBetween(SR, w, SL, A, { guide: false });
            L.step('The Right Arc', `Needle on SL, pencil on SR: swing up from SR. The two arcs meet at the apex, ${mm(s - A[1])} above the springing line. SL, SR and the apex make an equilateral triangle: this is the equilateral arch, with its 60° point.`, { compass: [SL, w, SR, -0.6] });
            L.arcBetween(SL, w, A, SR, { guide: false }).point(A, 'apex');
            L.step('The Arch Ring', `Open the compass to ${mm(w + t)}, the span plus the ring. Needle on SR: swing from the outer left jamb up; needle on SL: swing from the outer right jamb up to meet it.`, { compass: [SR, w + t, [xl - t, s], 0.6] });
            const r2 = w + t, A2 = [0, s - Math.sqrt(r2 * r2 - (r2 - (w + 2 * t) / 2) ** 2)];
            L.arcBetween(SR, r2, [xl - t, s], A2, { guide: false }).arcBetween(SL, r2, A2, [xr + t, s], { guide: false });
            const Y = [0, s + w * SQRT3 / 2], M = [0, s];
            L.step('The Mullion: Arcs', `Keep the compass at the span, ${mm(w)}. Needle on SL, then on SR: swing two arcs below the springing line that cross at Y.`, { compass: [SL, w, Y, 0.3] });
            L.tick(SL, w, Y, 0.12, { hide: L.stepIndex + 1 }).tick(SR, w, Y, 0.12, { hide: L.stepIndex + 1 }).point(Y, 'Y', { hide: L.stepIndex + 1 });
            L.step('The Mullion: Rule', 'Lay the ruler on the apex and Y. Draw the upright from the springing line to the sill: the mullion, a slender post that splits the window. It meets the springing line at M, the middle of the span.', { ruler: [A, Y] });
            L.line(M, [0, base]).line(A, M, { guide: true, faint: true }).point(M, 'M', { dir: Math.PI / 2 });
            L.step('Two Small Arches', `Open the compass to half the span, ${mm(w / 2)}. Needle on M: swing up from SL and from SR. Needle on SL: swing up from M; needle on SR: swing up from M. Two equilateral arches of half the size stand on the mullion.`, { compass: [M, w / 2, SL, 0.7] });
            L.arcBetween(M, w / 2, SL, [-w / 4, s - w / 2 * SQRT3 / 2], { guide: false }).arcBetween(SL, w / 2, [-w / 4, s - w / 2 * SQRT3 / 2], M, { guide: false });
            L.arcBetween(SR, w / 2, M, [w / 4, s - w / 2 * SQRT3 / 2], { guide: false }).arcBetween(M, w / 2, [w / 4, s - w / 2 * SQRT3 / 2], SR, { guide: false });
            const { M: Q } = PROC.bisect(L, M, SR, { P: 'M', Q: 'SR', X: 'U', Y: 'V', M: 'Q' }, { r: w * 0.4, title1: 'Halve M–SR: Arcs', title2: 'Halve M–SR: Rule', desc2: `Lay the ruler on U and V: the line cuts M–SR at Q, a quarter of the span (${mm(w / 4)}) from SR.`, mDir: Math.PI / 2 });
            const oc = [0, s - w * Math.sqrt(5) / 4];
            L.step('The Centre of the Circle', `Needle on SL, pencil on Q: the compass holds three quarters of the span, ${mm(3 * w / 4)}. Swing up to the mullion line and mark C, ${mm(s - oc[1])} above M.`, { compass: [SL, 3 * w / 4, oc, 0.3] });
            L.tick(SL, 3 * w / 4, oc, 0.12).point(oc, 'C', { dir: 0 });
            L.step('The Circle in the Head', `Needle on Q, pencil on SR: the compass holds a quarter of the span, ${mm(w / 4)}. Needle on C: draw the circle. It touches the great arch and both small arches exactly: that is why C sits at three quarters of the span from each springer.`, { compass: [oc, w / 4, add(oc, [0, -w / 4])] });
            L.circle(oc, w / 4);
            L.step('Ink and Colour', 'Erase the construction lines and colour the glass: the great arch, the two lights and the circle (an oculus).', null);
            L.fill(archPts(w), 'accent').fill([[xl, base]].concat(sampleArcC(M, w / 2, Math.PI, Math.PI * 4 / 3, 16), sampleArcC(SL, w / 2, -Math.PI / 3, 0, 16), [[0, base]]), 'secondary');
            L.fill([[0, base]].concat(sampleArcC(SR, w / 2, Math.PI, Math.PI * 4 / 3, 16), sampleArcC(M, w / 2, -Math.PI / 3, 0, 16), [[xr, base]]), 'secondary');
            L.fill(sampleArcC(oc, w / 4, 0, TAU, 48), 'primary');
            L.v(A, SL, SR, oc, M);
            return { ratio: `span ${mm(w)} = radius`, angle: '60° apex' };
          }
          const rise = r => s - apexOf(r)[1];
          const { M } = PROC.bisect(L, SL, SR, { P: 'SL', Q: 'SR', X: 'X', Y: 'Y', M: 'M' }, { r: w * 0.7, title1: 'The Middle: Arcs', title2: 'The Middle: Rule', desc2: `Lay the ruler on X and Y and draw the upright through the middle of the span. It cuts the springing line at M, ${mm(w / 2)} from each springer.`, mDir: Math.PI / 2 });
          L.step('The Round Arch', `Needle on M, pencil on SL (radius ${mm(w / 2)}): swing a half circle over to SR. A round (Roman) arch rises half the span, ${mm(w / 2)}.`, { compass: [M, w / 2, SL, Math.PI] });
          L.arc(M, w / 2, Math.PI, TAU);
          const fam = [['Drop', 0.7], ['Equilateral', 1], ['Lancet', 1.4]];
          fam.forEach(([nm, f]) => {
            const r = f * w, cl = [xl + r, s], cr = [xr - r, s];
            if (f !== 1) {
              L.step(`The ${nm} Arch: Centres`, `Open the compass to ${f} × the span, ${mm(r)}. Needle on SL: mark the springing line ${f < 1 ? 'inside the span' : 'beyond SR'}; needle on SR: mark it ${f < 1 ? 'inside the span' : 'beyond SL'}. These two marks are the centres.`, { compass: [SL, r, cl, 0.3] });
              L.tick(SL, r, cl, 0.12).tick(SR, r, cr, 0.12).point(cl, '').point(cr, '');
            }
            const ab = archArcs(r);
            L.step(f === 1 ? 'The Equilateral Arch' : `The ${nm} Arch: Arcs`, f === 1
              ? `Compass at the span, ${mm(w)}. Needle on SR: swing up from SL; needle on SL: swing up from SR. The centres sit on the springers, and the arch rises ${mm(rise(r))}.`
              : `Needle on the ${f < 1 ? 'right' : 'far right'} centre: swing up from SL. Needle on the other centre: swing up from SR to meet it. The ${nm.toLowerCase()} arch rises ${mm(rise(r))}.`, { compass: [ab.cl, r, SL, 0.5] });
            void ab;
          });
          L.step('Compare Them', `All four arches share one span, ${mm(w)}. The larger the radius, the higher and sharper the point: round ${mm(w / 2)} high, drop ${mm(rise(0.7 * w))}, equilateral ${mm(rise(w))}, lancet ${mm(rise(1.4 * w))}. Shade the arches from the tallest down.`, null);
          L.fill(archPts(1.4 * w), 'accent').fill(archPts(w), 'secondary').fill(archPts(0.7 * w), 'primary');
          L.v(SL, SR, M);
          return { ratio: 'radius ÷ span: ½, 0.7, 1, 1.4', angle: 'apex 180°, 88.9°, 60°, 41.8°' };
        }
        // ---- rose window ----
        const O = [0, 0], rim = 0.9 * R;
        const foils = (n, rho, c0, rot) => {
          const sn = Math.sin(Math.PI / n), kk = 1.12, d = rho / (1 + kk * sn), r = kk * d * sn;
          const Cs = [], cusp = [];
          for (let i = 0; i < n; i++) Cs.push(add(c0, P(d, rot + i * TAU / n)));
          const rc = d * Math.cos(Math.PI / n) + Math.sqrt(r * r - (d * sn) ** 2);
          for (let i = 0; i < n; i++) cusp.push(add(c0, P(rc, rot + (i + 0.5) * TAU / n)));
          return { Cs, cusp, r, d, rot, c0, n };
        };
        const inkFoils = F => { let outline = []; for (let i = 0; i < F.n; i++) { const sp = arcThru(L, F.Cs[i], F.r, F.cusp[(i + F.n - 1) % F.n], F.cusp[i], add(F.Cs[i], P(F.r, F.rot + i * TAU / F.n))); outline = outline.concat(sampleArcC(F.Cs[i], F.r, sp[0], sp[1], 16)); } return outline; };
        const pts = PROC.divide(L, O, rim, 12, { circleTitle: 'The Rim', circleDesc: `Open the compass to ${mm(rim)}. Needle on O: draw the rim of the tracery. Mark 1 where it crosses the line at the top.` });
        L.step('The Frame', `Open the compass to ${mm(R)}. Needle on O: draw the outer circle of the window, round the rim.`, { compass: [O, R, [0, -R]] }).circle(O, R);
        L.step('Twelve Radii', 'Lay the ruler on O and each point in turn and draw light lines to the rim: twelve spokes, 30° apart.', { ruler: [O, pts[0]] });
        pts.forEach(p => L.line(O, p, { guide: true, faint: true }));
        const hex = foils(6, rim, O, -Math.PI / 2);
        L.step('Six Foil Centres', `Open the compass to ${mm(hex.d)}. Needle on O: mark the spokes through 1, 3, 5, 7, 9 and 11. These are the centres of six foils.`, { compass: [O, hex.d, hex.Cs[0], 0.4] });
        hex.Cs.forEach(c => L.tick(O, hex.d, c, 0.1).point(c, ''));
        L.step('Six Foils', `Open the compass to ${mm(hex.r)}, a little more than needed for neighbouring foils to touch, so they cross and leave sharp points (cusps) between them. Needle on each centre: draw a light circle. Each just reaches the rim.`, { compass: [hex.Cs[0], hex.r, add(hex.Cs[0], [0, -hex.r])] });
        hex.Cs.forEach(c => L.circle(c, hex.r, { guide: true, faint: true, hide: L.stepIndex + 1 }));
        L.step('Ink the Foils', 'Ink only the outer part of each foil circle, from cusp to cusp: six lobes round the rim.', { compass: [hex.Cs[0], hex.r, hex.cusp[5], Math.PI * 1.2] });
        const hexOut = inkFoils(hex);
        hex.cusp.forEach(p => L.v(p));
        const inner = hex.d - hex.r;
        L.step('The Centre Circle', `The circle that fits inside the six foils has radius ${mm(inner)}: needle on O, pencil just touching the inside of the foils. Draw it.`, { compass: [O, inner, [0, -inner]] });
        L.circle(O, inner * 0.98);
        const b = PROC.bisectAngle(L, O, pts[0], pts[3], { O: 'O', A: '1', B: '4', X: 'X' }, { r: rim * 1.05, title1: 'Halve the Angle 1–O–4' });
        const quad = foils(4, inner * 0.86, O, -Math.PI / 4);
        L.step('The Diagonals', 'Lay the ruler on O and X and draw the 45° line right across the centre circle, then the line at right angles to it (through the halfway point of 4 and 7, found the same way).', { ruler: [O, b.X] });
        [0, 1].forEach(i => { const u = P(inner, -Math.PI / 4 + i * Math.PI / 2); L.line(mul(u, -1), u, { guide: true, faint: true }); });
        L.step('A Quatrefoil', `On the diagonals, ${mm(quad.d)} from O, put four foil circles of radius ${mm(quad.r)}. Ink their outer parts: a four-lobed quatrefoil in the centre.`, { compass: [quad.Cs[0], quad.r, add(quad.Cs[0], P(quad.r, -Math.PI / 4))] });
        quad.Cs.forEach(c => L.circle(c, quad.r, { guide: true, faint: true, hide: L.stepIndex }));
        const quadOut = inkFoils(quad);
        const tre = hex.Cs.map((c, i) => foils(3, hex.r * 0.78, c, -Math.PI / 2 + i * TAU / 6));
        L.step('A Trefoil in the Top Foil', `Inside the top foil, draw a small circle of ${mm(hex.r * 0.78)} round its centre and divide it into three, one point facing out. On each third put a foil of radius ${mm(tre[0].r)} and ink the outer arcs: a trefoil.`, { compass: [tre[0].Cs[0], tre[0].r, add(tre[0].Cs[0], [0, -tre[0].r])] });
        const treOut = [inkFoils(tre[0])];
        L.step('Trefoils All Round', 'Repeat the trefoil in the other five foils, each pointing outward along its spoke.', { compass: [tre[1].Cs[0], tre[1].r, add(tre[1].Cs[0], P(tre[1].r, tre[1].rot))] });
        for (let i = 1; i < 6; i++) treOut.push(inkFoils(tre[i]));
        L.step('Colour the Glass', 'Erase the spokes and the construction circles. Colour the glass: the six foils, the quatrefoil and the trefoils.', null);
        L.fill(hexOut, 'accent').fill(quadOut, 'primary'); treOut.forEach(t => L.fill(t, 'secondary'));
        return { ratio: 'six foils, a quatrefoil, six trefoils', angle: '60° / 90° / 120°' };
      });

      /* ---------- LII The classical labyrinth ---------- */
      relesson('classical-labyrinth', (L, R, v) => {
        const g = v + 1, lab = GP_TILES.classicalLabyrinth(g, 99), nW = 4 * g;
        const flat = lab.walls.concat(lab.seed).flat();
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        flat.forEach(p => { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, -p[1]); y1 = Math.max(y1, -p[1]); });
        const k = 2 * R * 0.95 / Math.max(x1 - x0, y1 - y0), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, T = p => [(p[0] - cx) * k, (-p[1] - cy) * k];
        L.step('The Seed Grid', `Mark a square grid of ${2 * g + 1} × ${2 * g + 1} points, ${mm(k)} apart (a ruler and light pencil lines help). The labyrinth grows from a small "seed" drawn on these points.`, { ruler: [T([-g, g]), T([g, g])] });
        for (let x = -g; x <= g; x++) for (let y = -g; y <= g; y++) L.point(T([x, y]), '', { hide: L.stepIndex + 2 + g });
        L.step('The Cross', 'Lay the ruler on the middle column of points and draw the upright of the cross, top to bottom; then the middle row for the cross bar.', { ruler: [T(lab.seed[0][0]), T(lab.seed[0][1])] });
        L.path(lab.seed[0].map(T)).path(lab.seed[1].map(T));
        if (g > 1) {
          L.step(g > 2 ? 'The Nested Corners' : 'The Corners', `In each quarter of the cross draw ${g - 1 > 1 ? `${g - 1} right angles, one inside the other,` : 'a right angle'}, its corner on the diagonal and its arms running out to the edge of the grid.`, { ruler: [T(lab.seed[2][0]), T(lab.seed[2][1])] });
          lab.seed.slice(2).forEach(l => L.path(l.map(T)));
        }
        L.step('The Dots', `Put a dot in each corner of the grid. The seed is complete: it has ${2 * nW} loose ends, ${nW} on the left half and ${nW} on the right. Number them on each side, starting next to the top of the cross and working round.`, null);
        lab.dots.forEach(p => L.circle(T(p), Math.max(0.6, k * 0.08)).v(T(p)));
        lab.walls.forEach((w, i) => {
          const a = T(w[0]), bb = T(w[w.length - 1]), n = i + 1;
          L.step(n === 1 ? 'The First Wall' : n === nW ? 'The Last Wall' : `Wall ${n}`, n === 1
            ? 'Join the top of the cross to the first end on its right (the top of the right-hand corner) with a small arch over the top. This is the innermost wall.'
            : n === nW
              ? `Join the last two free ends with the widest arch of all, sweeping round the outside. ${nW} walls make ${nW - 1} circuits, and the gap at the bottom is the way in.`
              : `Join left end ${n} to right end ${n} with an arch over the top that clears the last one by one grid space all the way round.${n === 2 ? ' Each new wall wraps the one before.' : ''}`, null);
          L.path(w.map(T)); L.v(a, bb);
        });
        L.step('Walk It', `Trace the path with a finger: in at the gap at the bottom, round every one of the ${nW - 1} circuits in turn, into the centre. There is one path and no choice. (This is the classical, or Cretan, labyrinth; the eleven-circuit medieval pattern of Chartres is built differently.)`, null);
        return { ratio: `${nW - 1} circuits`, angle: `${nW} walls` };
      });

      /* ---------- LIII Triquetra, triskele & Borromean rings ---------- */
      relesson('knots-trinities', (L, R, v) => {
        const O = [0, 0];
        const opening = (c, a0, what) => {
          PROC.rulerLine(L, 'A Line Through the Centre', 'Lay the ruler on the paper and draw a long, light, upright line. Mark the centre O on it.', [0, -1.1 * R], [0, 1.1 * R], { ext: 0 });
          L.point(O, 'O', { dir: Math.PI * 0.75 });
          const six = [0, 1, 2, 3, 4, 5].map(i => P(c, a0 + i * Math.PI / 3)), Cs = [0, 2, 4].map(i => six[i]);
          L.step('The Small Circle', `Open the compass to ${mm(c)}. Needle on O: draw a light circle. Mark 1 where it crosses the line ${a0 > 0 ? 'below' : 'above'} O.`, { compass: [O, c, six[0]] });
          L.circle(O, c, { guide: true, faint: true }).point(Cs[0], '1');
          L.step('Three Points, 120° Apart', `Keep the compass at ${mm(c)}. Needle on 1: mark the circle; step on round, six marks in all. Every second mark, 1, 2 and 3, is a ${what}, 120° apart.`, { compass: [six[0], c, O, Math.PI / 3] });
          six.forEach((p, i) => L.tick(p, c, six[(i + 1) % 6], 0.2, { hide: L.stepIndex + 1 }));
          L.point(Cs[1], '2').point(Cs[2], '3');
          return Cs;
        };
        if (v === 0) {
          const c = 0.5 * R, rho = c * SQRT3, Cs = opening(c, Math.PI / 2, 'centre');
          Cs.forEach((C, i) => {
            const nx = Cs[(i + 1) % 3];
            L.step(`Circle ${i + 1}`, `Needle on ${i + 1}, pencil on ${(i + 1) % 3 + 1}: the compass opens to ${mm(rho)} (${mm(c)} × √3). Draw the circle; it passes through the other two points.`, { compass: [C, rho, nx] });
            L.circle(C, rho, { guide: true, faint: true, hide: 5 + 3 });
          });
          const lenses = [];
          for (let m = 0; m < 3; m++) {
            const i = (m + 1) % 3, j = (m + 2) % 3, Ck = Cs[m], Pij = mul(Ck, -2);
            L.step(`Lens ${m + 1}`, `Circles ${i + 1} and ${j + 1} overlap in a lens (a vesica piscis) from point ${m + 1} out to a tip ${mm(2 * c)} beyond O. Ink both of its arcs.`, { compass: [Cs[i], rho, Ck, 0.8] });
            const a = arcThru(L, Cs[i], rho, Ck, Pij, add(Cs[i], mul(sub(Cs[j], Cs[i]), rho / dist2(Cs[j], Cs[i]))));
            const b2 = arcThru(L, Cs[j], rho, Pij, Ck, add(Cs[j], mul(sub(Cs[i], Cs[j]), rho / dist2(Cs[j], Cs[i]))));
            L.v(Pij);
            lenses.push(joinPtsC(sampleArcC(Cs[i], rho, a[0], a[1], 30), sampleArcC(Cs[j], rho, b2[0], b2[1], 30)));
          }
          const rc = 0.7 * R;
          L.step('The Binding Circle', `Needle on O, compass at ${mm(rc)}: draw the circle that runs through all three lenses. The three lenses are one unbroken line, the trefoil knot.`, { compass: [O, rc, [0, -rc]] });
          L.circle(O, rc);
          L.step('Colour', 'Erase the construction circles. Shade the lenses and the circle; for a woven look, let each line pass over, then under, at the crossings in turn.', null);
          L.fill(sampleArcC(O, rc, 0, TAU, 72), 'accent'); lenses.forEach(l => L.fill(l, 'primary'));
          return { ratio: `radius ${mm(rho)} = ${mm(c)} × √3`, angle: '120°' };
        }
        if (v === 1) {
          const c = 0.5 * R, e = 0.08 * R, Ss = opening(c, -Math.PI / 2, 'spiral eye');
          const arm = (S, o, show) => {
            const u = mul(S, 1 / dist2(S, O)), a = ang(S, O), A1 = sub(S, mul(u, e)), segs = [];
            for (let kq = 0; kq < 4; kq++) { const C = kq % 2 ? A1 : S, r = (kq + 1) * e, st = kq % 2 ? a : a + Math.PI; segs.push({ C, r, st }); }
            if (show) show(A1, segs);
            else segs.forEach(sg => L.arc(sg.C, sg.r, sg.st, sg.st + Math.PI, o));
            const end = sub(S, mul(u, 5 * e));
            return { end, A1, segs };
          };
          L.step('Second Centres', `Open the compass to ${mm(e)}. Needle on each point: mark the line towards O. Each eye now has a pair of centres, ${mm(e)} apart, for drawing its spiral with half circles.`, { compass: [Ss[0], e, sub(Ss[0], mul(Ss[0], e / c)), 0.4] });
          Ss.forEach(S => { const A1 = sub(S, mul(S, e / c)); L.line(S, A1, { guide: true, faint: true }).point(A1, ''); });
          const first = arm(Ss[0], null, (A1, segs) => {
            const words = ['Needle on 1', 'Needle on the second centre', 'Needle on 1 again', 'Needle on the second centre again'];
            segs.forEach((sg, kq) => {
              L.step(`Spiral 1: Half Circle ${kq + 1}`, `${words[kq]}, compass at ${mm(sg.r)}: draw a half circle${kq ? ' that carries on from the end of the last one' : ' from the second centre round'}. ${kq === 3 ? 'Four half circles, each one wider by ' + mm(e) + ': a spiral of two turns.' : 'Each half circle is ' + mm(e) + ' wider than the last.'}`, { compass: [sg.C, sg.r, add(sg.C, P(sg.r, sg.st)), Math.PI] });
              L.arc(sg.C, sg.r, sg.st, sg.st + Math.PI);
            });
          });
          L.step('Spirals 2 and 3', 'Draw the same four half circles round eyes 2 and 3, alternating the needle between each pair of centres. All three spirals turn the same way.', { compass: [Ss[1], e, add(Ss[1], P(e, ang(Ss[1], O) + Math.PI)), Math.PI] });
          const others = [1, 2].map(i => arm(Ss[i], null));
          L.step('Join at the Centre', 'Each spiral ends near O. Lay the ruler on the end of each spiral and O and join them: the three arms meet in the middle, turning like legs or running water.', { ruler: [first.end, O] });
          [first].concat(others).forEach(a => L.line(a.end, O).v(a.end));
          const fr = 0.98 * R;
          L.step('The Frame', `Needle on O, compass at ${mm(fr)}: draw the frame round the triskele.`, { compass: [O, fr, [0, -fr]] });
          L.circle(O, fr);
          L.step('Ink', 'Erase the small circle and the marks. The triskele turns with threefold symmetry: turning it a third of a turn leaves it unchanged.', null);
          return { ratio: `spirals of ${mm(e)} half-circle steps`, angle: '120°' };
        }
        const c = 0.36 * R, rho = 0.56 * R, w = 0.1 * R, Cs = opening(c, -Math.PI / 2, 'ring centre');
        const gaps = [[], [], []], Xs = [];
        for (let i = 0; i < 3; i++) {
          const j = (i + 1) % 3, d = dist2(Cs[j], Cs[i]), hgt = Math.sqrt(rho * rho - d * d / 4), mid = mul(add(Cs[i], Cs[j]), 0.5), u = mul(sub(Cs[j], Cs[i]), 1 / d), nrm = [-u[1], u[0]];
          const cosb = (2 * rho * rho - d * d) / (2 * rho * rho), sinb = Math.sqrt(Math.max(0, 1 - cosb * cosb));
          [1, -1].forEach(sg => { const X = add(mid, mul(nrm, sg * hgt)); gaps[j].push({ a: ang(X, Cs[j]), h: (w / 2 + 0.05 * R) / (rho * Math.max(0.3, sinb)) }); Xs.push(X); });
        }
        const ring = i => [rho - w / 2, rho + w / 2].forEach(r => {
          const gs = gaps[i].slice().sort((p, q) => p.a - q.a), n = gs.length;
          for (let m = 0; m < n; m++) { const p = gs[m], q = gs[(m + 1) % n]; const a0 = p.a + p.h * rho / r; let a1 = q.a - q.h * rho / r; if (m === n - 1) a1 += TAU; L.arc(Cs[i], r, a0, a1); }
        });
        Cs.forEach((C, i) => {
          L.step(`Ring ${i + 1}`, `Open the compass to ${mm(rho)}. Needle on ${i + 1}: draw a light circle.${i === 2 ? ' Every pair of circles crosses twice.' : ''}`, { compass: [C, rho, add(C, [0, -rho])] });
          L.circle(C, rho, { guide: true, faint: true, hide: 5 + 3 + 1 });
        });
        L.step('Give Them Width', `Turn each circle into a band ${mm(w)} wide: needle on each centre, draw light circles of ${mm(rho - w / 2)} and ${mm(rho + w / 2)}.`, { compass: [Cs[0], rho + w / 2, add(Cs[0], [0, -rho - w / 2])] });
        Cs.forEach(C => L.circle(C, rho - w / 2, { guide: true, faint: true, hide: L.stepIndex + 3 }).circle(C, rho + w / 2, { guide: true, faint: true, hide: L.stepIndex + 3 }));
        Xs.forEach(X => L.v(X));
        L.step('Ink Ring 1', 'Ink ring 1, but break it where ring 3 crosses: there ring 1 passes under. Where it meets ring 2 it stays whole and passes over.', { compass: [Cs[0], rho, add(Cs[0], [0, -rho]), 0.8] });
        ring(0);
        L.step('Ink Ring 2', 'Ink ring 2, breaking it at both crossings with ring 1 (it passes under ring 1) and keeping it whole over ring 3. Rings 1 and 2 alone are not linked: lift ring 1 and ring 2 would fall away.', { compass: [Cs[1], rho, add(Cs[1], P(rho, 0)), 0.8] });
        ring(1);
        L.step('Ink Ring 3', 'Ink ring 3, passing under ring 2 and over ring 1. Now ring 1 over 2, 2 over 3 and 3 over 1: no two rings are linked, yet the three cannot be pulled apart.', { compass: [Cs[2], rho, add(Cs[2], P(rho, Math.PI)), 0.8] });
        ring(2);
        L.step('The Borromean Rings', 'Cut any one ring and the other two fall free. Erase the light circles and shade the bands if you wish. The figure is named after the Borromeo family of Italy, who used it in their arms.', null);
        return { ratio: `rings ${mm(2 * rho)} across`, angle: '120°' };
      });

      const f3C = x => x.toFixed(3);
      const faceWordsC = H => { const c = {}; H.faces.forEach(f => { c[f.idx.length] = (c[f.idx.length] || 0) + 1; }); const nm = { 3: 'triangles', 4: 'squares', 5: 'pentagons', 6: 'hexagons', 8: 'octagons', 10: 'decagons' }; return Object.keys(c).map(s => `${c[s]} ${nm[s] || s + '-gons'}`).join(' and '); };
      const area2C = pts => { let s = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; s += p[0] * q[1] - q[0] * p[1]; }); return s / 2; };
      // A square standing on a horizontal baseline, left foot S0, side a: four steps. Returns its corners.
      function squareC(L, S0, a, nm, o) {
        o = o || {};
        const S1 = add(S0, [a, 0]), C = add(S1, [0, -a]), D = add(S0, [0, -a]), d = 0.3 * a, h = 1.118 * d;
        L.step(o.title1 || 'The Side of the Square', `Mark ${nm[0]} on the baseline. Open the compass to ${o.sideText || mm(a)}. Needle on ${nm[0]}: mark the baseline to the right: ${nm[1]}.`, { compass: [S0, a, S1, 0.3] });
        L.tick(S0, a, S1, 0.12).point(S0, nm[0], { dir: Math.PI * 0.75 }).point(S1, nm[1], { dir: Math.PI * 0.25 });
        const hide = L.stepIndex + 3;
        L.step(`Right Angles at ${nm[0]} and ${nm[1]}`, `Needle on ${nm[0]}, compass at ${mm(d)}: mark the baseline on both sides. Open the compass to ${mm(1.5 * d)}; needle on each mark in turn: swing two arcs above that cross. Do the same at ${nm[1]}.`, { compass: [S0, d, add(S0, [d, 0]), -Math.PI] });
        [S0, S1].forEach(p => { const U = add(p, [0, -h]); [-1, 1].forEach(sg => { const m = add(p, [sg * d, 0]); L.tick(p, d, m, 0.25, { hide }).tick(m, 1.5 * d, U, 0.14, { hide }); }); L.point(U, '', { hide }); });
        L.step('Rule the Uprights', `Lay the ruler on ${nm[0]} and the crossing above it, and draw a long upright. Do the same at ${nm[1]}. Both stand at right angles to the baseline.`, { ruler: [S0, add(S0, [0, -h])] });
        L.line(S0, add(S0, [0, -1.12 * a]), { guide: true }).line(S1, add(S1, [0, -1.12 * a]), { guide: true });
        L.step(o.title4 || 'Close the Square', `Keep the compass at ${o.sideText || mm(a)}. Needle on ${nm[0]}: mark the upright above it at ${nm[3]}; needle on ${nm[1]}: mark ${nm[2]}. Rule ${nm[3]}${nm[2]}: the square is complete.`, { compass: [S0, a, D, 0.3] });
        L.tick(S0, a, D, 0.1).tick(S1, a, C, 0.1).path([S0, S1, C, D], true, o.pathOpts).point(C, nm[2], { dir: -Math.PI / 4 }).point(D, nm[3], { dir: -Math.PI * 0.75 });
        return { S1, C, D };
      }
      // Divide AB into n equal parts with a slanting line (Thales); returns the point k/n of the way. Three steps.
      function thalesC(L, A, B, n, k, o) {
        o = o || {};
        const t = o.title || `Divide into ${n}`, len = dist2(A, B), s = len / n * (o.scale || 0.8), th = ang(B, A) + (o.tilt != null ? o.tilt : -0.3);
        const m = i => add(A, P(s * i, th)), Pk = lerp(A, B, k / n), an = o.A || 'A', bn = o.B || 'B';
        const hide = L.stepIndex + 4;
        L.step(`${t}: A Slanting Line`, `From ${an} draw a light line at a slant, any angle, a little longer than ${mm(s * n)}.`, { ruler: [A, m(n)] });
        L.line(A, add(A, P(s * n * 1.08, th)), { guide: true, faint: true, hide });
        L.step(`${t}: Step ${n} Equal Lengths`, `Open the compass to any small length (here ${mm(s)}). Needle on ${an}: mark the slanting line; move the needle to the mark and repeat, ${n} marks in all. Number them 1 to ${n}.`, { compass: [A, s, m(1), 0.4] });
        for (let i = 1; i <= n; i++) { L.tick(m(i - 1), s, m(i), 0.15, { hide }); if (n <= 4 || i === k || i === n) L.point(m(i), String(i), { hide }); }
        L.step(`${t}: Join and Slide`, `Lay the ruler on mark ${n} and ${bn} and draw the line. Slide a set square along the ruler (or copy the angle with the compass) to draw a parallel line through mark ${k}: it cuts ${an}${bn} exactly ${k}/${n} of the way along${o.name ? `, at ${o.name}` : ''}.`, { ruler: [m(n), B] });
        L.line(m(n), B, { guide: true, faint: true, hide }).line(m(k), Pk, { guide: true, faint: true, hide });
        L.point(Pk, o.name || '', { dir: Math.PI / 2 });
        return Pk;
      }
      // a solid in projection, drawn with the lesson kit: which = 'hidden' | 'front' | 'all'
      function solidC(L, name, rc, yaw, pitch, which, o, fills) {
        const K = { line(s, a, b, oo) { if (which !== 'none' && (which === 'all' || (which === 'hidden') === (s === 0))) L.line(a, b, Object.assign({}, oo || {}, o || {})); return K; }, fill(pts, role) { if (fills) L.fill(pts, role); return K; }, v(...ps) { L.v(...ps); return K; } };
        return drawSolid(K, name, rc, yaw, pitch, 0, 1, fills);
      }

      /* ---------- LIV Root rectangles ---------- */
      relesson('root-rectangles', (L, R, v) => {
        if (v < 2) {
          const a = v === 0 ? 0.9 * R : R, x0 = v === 0 ? -1.2 * R : -0.809 * R, yb = v === 0 ? 0.55 * R : 0.5 * R, yt = yb - a, X = n => x0 + a * Math.sqrt(n);
          const right = v === 0 ? X(5) + 0.1 * R : x0 + a * PHI + 0.15 * R;
          PROC.rulerLine(L, 'The Baseline', 'Lay the ruler across the sheet and draw a long, light baseline. Everything stands on it.', [x0 - 0.05 * R, yb], [right, yb], { ext: 0 });
          const S0 = [x0, yb], sq = squareC(L, S0, a, ['A', 'B', 'C', 'D']);
          if (v === 0) {
            const nm = ['1', '√2', '√3', '2', '√5'], val = [1, Math.SQRT2, SQRT3, 2, Math.sqrt(5)];
            for (let n = 1; n <= 4; n++) {
              const corner = [X(n), yt], r = a * Math.sqrt(n + 1), foot = [X(n + 1), yb];
              L.step(`The Diagonal of the 1 : ${nm[n - 1]}`, `Lay the ruler on A and the top right corner of the ${n === 1 ? 'square' : `1 : ${nm[n - 1]} rectangle`} and draw its diagonal, ${mm(r)} long.`, { ruler: [S0, corner] });
              L.line(S0, corner, { guide: true, faint: true });
              L.step('Swing It Down', `Needle on A, pencil on that corner: the compass holds the diagonal. Swing it down to the baseline and mark the new corner, ${mm(r)} from A: ${f2(val[n])} times the side.`, { compass: [S0, r, corner, Math.atan2(a, a * Math.sqrt(n))] });
              L.arc(S0, r, -Math.atan2(a, a * Math.sqrt(n)), 0, { guide: true }).point(foot, '');
              L.step(`The 1 : ${nm[n]} Rectangle`, `Raise an upright at the new corner (as at A and B) and mark it ${mm(a)} high; extend the top edge across to meet it. The rectangle is ${mm(a)} by ${mm(r)}: 1 : ${nm[n]}.`, { ruler: [foot, [X(n + 1), yt]] });
              L.line(corner, [X(n + 1), yt]).line(foot, [X(n + 1), yt]).line(sq.S1, foot);
            }
            L.step('Colour', 'Each new strip is the difference between two root rectangles. Jay Hambidge (1920) called designs built on these rectangles “dynamic symmetry”. Shade the strips in turn.', null);
            const roles = ['primary', 'secondary', 'accent', 'secondary', 'accent'];
            for (let n = 0; n < 5; n++) L.fill([[n ? X(n) : x0, yb], [X(n + 1), yb], [X(n + 1), yt], [n ? X(n) : x0, yt]], roles[n]);
            return { ratio: '1 : √2 : √3 : 2 : √5', angle: '90°' };
          }
          const { M } = PROC.bisect(L, S0, sq.S1, { P: 'A', Q: 'B', X: 'X', Y: 'Y', M: 'M' }, { r: 0.7 * a, title1: 'Halve the Base: Arcs', title2: 'Halve the Base: Rule', desc2: `Lay the ruler on X and Y: the line cuts AB at its middle, M, ${mm(a / 2)} from each corner.`, mDir: Math.PI / 2 });
          const rr = a * Math.sqrt(5) / 2, xg = x0 + a * PHI, G = [xg, yb];
          L.step('Swing from M', `Needle on M, pencil on C, the far top corner: the compass opens to ${mm(rr)} (half the side × √5). Swing down to the baseline and mark G.`, { compass: [M, rr, sq.C, Math.atan2(a, a / 2)] });
          L.line(M, sq.C, { guide: true, faint: true }).arc(M, rr, -Math.atan2(a, a / 2), 0, { guide: true }).point(G, 'G', { dir: Math.PI / 4 });
          L.step('Complete the Rectangle', `Raise an upright at G, ${mm(a)} high, and extend the top edge to meet it. AG is ${mm(a * PHI)}: the rectangle is 1 : φ (1.618…), and the strip added to the square, ${mm(a * (PHI - 1))} wide, is itself a golden rectangle.`, { ruler: [G, [xg, yt]] });
          L.line(sq.S1, G).line(sq.C, [xg, yt]).line(G, [xg, yt]);
          const pole = meetLines(S0, [xg, yt], sq.C, G);
          L.step('The Diagonals', 'Rule the diagonal of the whole rectangle (A to its top right corner) and the diagonal of the strip (C to G). They cross at right angles; the crossing is the pole of the golden spiral, the point every smaller square in the rectangle turns about.', { ruler: [S0, [xg, yt]] });
          L.line(S0, [xg, yt], { guide: true }).line(sq.C, G, { guide: true });
          if (pole) L.point(pole, '');
          L.step('Colour', 'Shade the square and the golden strip.', null);
          L.fill([S0, sq.S1, sq.C, sq.D], 'secondary').fill([sq.S1, G, [xg, yt], sq.C], 'primary');
          return { ratio: `1 : φ = ${mm(a)} : ${mm(a * PHI)}`, angle: '90°' };
        }
        const H = R, W = H * Math.SQRT2, A = [-W / 2, -H / 2], B = [W / 2, -H / 2], C = [W / 2, H / 2], D = [-W / 2, H / 2];
        PROC.rulerLine(L, 'The Baseline', 'Draw a long, light baseline.', [-W / 2 - 0.05 * R, H / 2], [W / 2 + 0.1 * R, H / 2], { ext: 0 });
        const sq = squareC(L, D, H, ['D', 'E', 'F', 'A'], { pathOpts: { guide: true } });
        L.step('Swing the Diagonal', `Needle on D, pencil on F: the diagonal of the square, ${mm(W)}. Swing it down to the baseline and mark C.`, { compass: [D, W, sq.C, Math.PI / 4] });
        L.line(D, sq.C, { guide: true, faint: true, hide: L.stepIndex + 1 }).arc(D, W, -Math.PI / 4, 0, { guide: true }).point(C, 'C', { dir: Math.PI / 4 });
        L.step('The √2 Rectangle', `Raise an upright at C, ${mm(H)} high, to B, and extend the top edge from F. ABCD is a 1 : √2 rectangle, ${mm(W)} by ${mm(H)}: the shape of A-series paper.`, { ruler: [C, B] });
        L.line(D, C).line(A, B).line(D, A).line(C, B).point(B, 'B', { dir: -Math.PI / 4 });
        L.step('Both Diagonals', 'Rule AC and BD.', { ruler: [A, C] });
        L.line(A, C).line(B, D);
        const Mt = [0, -H / 2], Mb = [0, H / 2];
        PROC.bisect(L, A, B, { P: 'A', Q: 'B', X: 'X', Y: 'Y', M: 'M' }, { r: 0.6 * W, noM: true, title1: 'Halve the Long Side: Arcs', title2: 'Halve the Long Side: Rule', desc2: 'Lay the ruler on X and Y and draw the line right down the rectangle. It halves the top side at M and the bottom side at N.', lineTo: [Mt, Mb] });
        L.point(Mt, 'M', { dir: -Math.PI / 2 }).point(Mb, 'N', { dir: Math.PI / 2 });
        const foot = (Q, p, q) => { const d = sub(q, p), l = dist2(p, q), u = mul(d, 1 / l), t = (Q[0] - p[0]) * u[0] + (Q[1] - p[1]) * u[1]; return add(p, mul(u, t)); };
        const recips = [[B, A, C, Mb], [A, B, D, Mb], [C, B, D, Mt], [D, A, C, Mt]], feet = recips.map(([Q, p, q]) => foot(Q, p, q));
        L.step('Reciprocals from A and B', 'Rule B to N and A to N. Each line crosses a diagonal at a right angle: these are the reciprocals of the diagonals. In a √2 rectangle, and only there, they land exactly on the middle of the long side.', { ruler: [B, Mb] });
        L.line(B, Mb).line(A, Mb);
        L.step('Reciprocals from C and D', 'Rule C to M and D to M, the other two reciprocals.', { ruler: [C, Mt] });
        L.line(C, Mt).line(D, Mt); feet.forEach(f => L.point(f, '').v(f));
        L.step('The Armature', 'Through each point where a reciprocal crosses a diagonal, draw a light upright and a light level line. This grid is the armature: the lines a designer uses to place the parts of a picture or a page.', { ruler: [[feet[0][0], -H / 2], [feet[0][0], H / 2]] });
        feet.forEach(f => L.line([f[0], -H / 2], [f[0], H / 2], { guide: true }).line([-W / 2, f[1]], [W / 2, f[1]], { guide: true }));
        L.step('Colour', 'Shade the two halves: each is the whole rectangle at 1/√2 the size, turned through 90°. That is why A4 folded in half is A5.', null);
        L.fill([A, Mt, Mb, D], 'secondary').fill([Mt, B, C, Mb], 'accent');
        void recips;
        return { ratio: `1 : √2 = ${mm(H)} : ${mm(W)}`, angle: `${f1(Math.atan(1 / Math.SQRT2) / DEG)}° diagonal` };
      });

      /* ---------- LV The monochord ---------- */
      relesson('monochord', (L, R, v) => {
        const wave = (x0, x1, y, amp, loops, sign) => { const pts = [], n = Math.max(24, loops * 24); for (let i = 0; i <= n; i++) { const t = i / n; pts.push([x0 + (x1 - x0) * t, y - sign * amp * Math.sin(Math.PI * loops * t)]); } return pts; };
        const loopFill = (x0, x1, y, amp, loops) => wave(x0, x1, y, amp, loops, 1).concat(wave(x0, x1, y, amp, loops, -1).reverse());
        if (v < 2) {
          const x0 = -1.2 * R, Ls = 2.4 * R, boxY = 1.0 * R, box = [[x0 - 0.05 * R, boxY], [x0 + Ls + 0.05 * R, boxY], [x0 + Ls + 0.05 * R, boxY + 0.2 * R], [x0 - 0.05 * R, boxY + 0.2 * R]];
          L.step('The Sounding Box', `Rule a long box, ${mm(Ls + 0.1 * R)} by ${mm(0.2 * R)}, along the bottom: the monochord's body. One string stretched over it is all Pythagoras needed.`, { ruler: [box[0], box[1]] });
          L.path(box, true);
          if (v === 0) {
            const rows = [['Unison', 1, 1], ['Tone', 8, 9], ['Fourth', 3, 4], ['Fifth', 2, 3], ['Octave', 1, 2]], y = i => -0.9 * R + 0.42 * R * i;
            L.step('Five Strings', `Above it rule five light lines, one under the other, each ${mm(Ls)} long, with a short upright at each end for the nut and the bridge. Each line is the same string, drawn again for each interval.`, { ruler: [[x0, y(0)], [x0 + Ls, y(0)]] });
            rows.forEach((_, i) => L.line([x0, y(i)], [x0 + Ls, y(i)], { guide: true }).line([x0, y(i) - 0.06 * R], [x0, y(i) + 0.06 * R]).line([x0 + Ls, y(i) - 0.06 * R], [x0 + Ls, y(i) + 0.06 * R]).v([x0, y(i)], [x0 + Ls, y(i)]));
            const stop = (i, xs, text) => {
              L.step(`${rows[i][0]} ${rows[i][1]} : ${rows[i][2]}`, text, { ruler: [[xs, y(i) - 0.15 * R], [xs, y(i) + 0.15 * R]] });
              L.line([xs, y(i) - 0.12 * R], [xs, y(i) + 0.12 * R]).path(wave(x0, xs, y(i), 0.11 * R, 1, 1)).path(wave(x0, xs, y(i), 0.11 * R, 1, -1)).v([xs, y(i)]);
              L.fill(loopFill(x0, xs, y(i), 0.11 * R, 1), i ? 'primary' : 'accent');
            };
            L.step('Unison', 'Draw the top string vibrating along its whole length: one loop. The whole string sounds the keynote.', null);
            L.path(wave(x0, x0 + Ls, y(0), 0.11 * R, 1, 1)).path(wave(x0, x0 + Ls, y(0), 0.11 * R, 1, -1)).fill(loopFill(x0, x0 + Ls, y(0), 0.11 * R, 1), 'accent');
            const A4 = [x0, y(4)], B4 = [x0 + Ls, y(4)];
            const { M } = PROC.bisect(L, A4, B4, { P: 'the nut', Q: 'the bridge', X: 'X', Y: 'Y', M: 'M' }, { r: 0.55 * Ls, title1: 'Halve the Bottom String: Arcs', title2: 'Halve the Bottom String: Rule', desc2: `Lay the ruler on X and Y: the line cuts the string at M, exactly half way, ${mm(Ls / 2)} from the nut.`, mDir: Math.PI / 2 });
            stop(4, M[0], `Stop the string at M with a bridge and pluck the half next to the nut: the note is an octave higher. Half the length, double the pitch.`);
            const F3 = thalesC(L, [x0, y(3)], [x0 + Ls, y(3)], 3, 2, { title: 'Thirds', A: 'the nut', B: 'the bridge', tilt: -0.12, name: '' });
            stop(3, F3[0], `Stop it two thirds of the way along, ${mm(2 * Ls / 3)} from the nut: a perfect fifth, the most consonant interval after the octave.`);
            const A2 = [x0, y(2)], B2 = [x0 + Ls, y(2)];
            const { M: M2 } = PROC.bisect(L, A2, B2, { P: 'the nut', Q: 'the bridge', X: 'X', Y: 'Y', M: 'H' }, { r: 0.55 * Ls, title1: 'Quarters: Halve the String', desc1: `On the third string, halve the whole length with crossing arcs (radius ${mm(0.55 * Ls)}) from the nut and the bridge.`, title2: 'Quarters: Rule', desc2: 'Rule through the crossings: H is the middle.', mDir: Math.PI / 2 });
            const { M: Q3 } = PROC.bisect(L, M2, B2, { P: 'H', Q: 'the bridge', X: 'U', Y: 'V', M: 'Q' }, { r: 0.55 * Ls / 2, title1: 'Quarters: Halve Again', title2: 'Quarters: Rule Again', desc2: 'Rule through U and V: Q is three quarters of the way from the nut.', mDir: Math.PI / 2 });
            stop(2, Q3[0], `Stop it at Q, three quarters along (${mm(3 * Ls / 4)}): a perfect fourth. The fifth and the fourth together make the octave: 2/3 × 3/4 = 1/2.`);
            const T9 = thalesC(L, [x0, y(1)], [x0 + Ls, y(1)], 9, 8, { title: 'Ninths', A: 'the nut', B: 'the bridge', tilt: -0.12, scale: 0.85 });
            stop(1, T9[0], `Stop it eight ninths along (${mm(8 * Ls / 9)}): the whole tone, the step from the fourth up to the fifth (3/4 ÷ 2/3 = 9/8).`);
            L.step('The Pythagorean Scale', 'Stacking fifths and folding them back into one octave gives every note of the Pythagorean scale from the numbers 1, 2, 3 and 4 alone. Shade the vibrating lengths.', null);
            return { ratio: '1 : 2, 2 : 3, 3 : 4, 8 : 9', angle: '—' };
          }
          const y = n => -1.05 * R + 0.27 * R * (n - 1);
          L.step('Eight Strings', `Rule eight light lines, ${mm(Ls)} long, one under the other, with a nut and a bridge at the ends of each: the same string drawn eight times.`, { ruler: [[x0, y(1)], [x0 + Ls, y(1)]] });
          for (let n = 1; n <= 8; n++) L.line([x0, y(n)], [x0 + Ls, y(n)], { guide: true }).line([x0, y(n) - 0.05 * R], [x0, y(n) + 0.05 * R]).line([x0 + Ls, y(n) - 0.05 * R], [x0 + Ls, y(n) + 0.05 * R]);
          const what = ['the fundamental, the note of the whole string', 'an octave above', 'an octave and a fifth above (a twelfth)', 'two octaves above', 'two octaves and a major third above', 'two octaves and a fifth above', 'a flat seventh above that, a note that falls between the keys of a piano', 'three octaves above'];
          const how = n => (n === 1 ? 'No division.' : n === 2 || n === 4 || n === 8 ? `Divide the string into ${n} by halving${n > 2 ? ' and halving again' : ''} with crossing arcs.` : n === 6 ? 'Divide it into thirds with a slanting line, then halve each third.' : `Divide it into ${n} with a slanting line (as on the first variation of this plate).`);
          for (let n = 1; n <= 8; n++) {
            L.step(`Mode ${n}`, `${how(n)} Draw ${n === 1 ? 'one loop' : `${n} loops, crossing at the ${n - 1} division point${n > 2 ? 's' : ''} (the nodes, where the string stands still)`}. This mode sounds ${what[n - 1]}; its frequency is ${n} × the fundamental.`, n === 1 ? null : { ruler: [[x0, y(n)], [x0 + Ls, y(n)]] });
            L.path(wave(x0, x0 + Ls, y(n), 0.09 * R, n, 1)).path(wave(x0, x0 + Ls, y(n), 0.09 * R, n, -1));
            for (let k = 0; k <= n; k++) L.point([x0 + Ls * k / n, y(n)], '').v([x0 + Ls * k / n, y(n)]);
          }
          L.step('The Harmonic Series', 'A real string vibrates in all these modes at once; their mixture is the colour (timbre) of the note. Touching the string lightly at a node silences every mode without a node there: that is how a harmonic is played.', null);
          L.fill(box, 'secondary');
          return { ratio: '1 : 2 : 3 : … : 8', angle: '—' };
        }
        const x0 = -1.2 * R, Ls = 4.8 * R, top = -0.35 * R, bot = 0.35 * R, fx = k => x0 + Ls * (1 - Math.pow(2, -k / 12)), end = fx(12) + 0.05 * R;
        const fl = k => mm(fx(k) - x0), fretLine = k => L.line([fx(k), top], [fx(k), bot]).v([fx(k), top], [fx(k), bot]);
        L.step('The Fingerboard', `Rule the fingerboard, ${mm(end - x0)} by ${mm(bot - top)}, and a light centre line for the string. The left end is the nut.`, { ruler: [[x0, top], [end, top]] });
        L.path([[x0, top], [end, top], [end, bot], [x0, bot]], true).line([x0, 0], [end, 0], { guide: true });
        L.step('The Scale Length', `The scale length, from the nut to the bridge, is ${mm(Ls)}. The bridge lies off this plate, ${mm(Ls - (end - x0))} beyond its right edge: the plate shows the first half of the string, up to the 12th fret.`, null);
        L.step('The First Fret', `Divide the scale length by 17.817 (the old “rule of 18”): ${mm(Ls)} ÷ 17.817 = ${fl(1)}. Measure that from the nut and rule the first fret across the board.`, { ruler: [[fx(1), top], [fx(1), bot]] });
        fretLine(1);
        L.step('The Second Fret', `What remains from the first fret to the bridge, ${mm(Ls - (fx(1) - x0))}, divided by 17.817 gives the next gap, ${mm(fx(2) - fx(1))}. The second fret is ${fl(2)} from the nut.`, { ruler: [[fx(2), top], [fx(2), bot]] });
        fretLine(2);
        L.step('Frets 3 to 5', `Repeat: each gap is the remaining length ÷ 17.817. From the nut: fret 3 at ${fl(3)}, fret 4 at ${fl(4)}, fret 5 at ${fl(5)}. Every fret shortens the sounding string by the same ratio, 2^(1/12) = ${f3C(Math.pow(2, 1 / 12))}.`, { ruler: [[fx(5), top], [fx(5), bot]] });
        [3, 4, 5].forEach(fretLine);
        L.step('Frets 6 to 11', `Go on in the same way: ${[6, 7, 8, 9, 10, 11].map(k => `fret ${k} at ${fl(k)}`).join(', ')}. The frets close up as they go.`, { ruler: [[fx(11), top], [fx(11), bot]] });
        [6, 7, 8, 9, 10, 11].forEach(fretLine);
        L.step('The Twelfth Fret', `Fret 12 falls at exactly half the scale, ${fl(12)}: the octave, as on the monochord. Check it: it must be the middle of nut and bridge.`, { ruler: [[fx(12), top], [fx(12), bot]] });
        fretLine(12);
        L.step('Inlay Dots', 'Mark the dots between the frets: one at frets 3, 5, 7 and 9, two at the 12th.', { compass: [[(fx(3) + fx(2)) / 2, 0], 0.04 * R] });
        [3, 5, 7, 9].forEach(k => L.circle([(fx(k) + fx(k - 1)) / 2, 0], 0.04 * R));
        L.circle([(fx(12) + fx(11)) / 2, -0.15 * R], 0.04 * R).circle([(fx(12) + fx(11)) / 2, 0.15 * R], 0.04 * R);
        L.step('Compare with Just Ratios', 'Above the board, mark where the just (whole-number) ratios fall: 16:15, 9:8, 6:5, 5:4, 4:3, 45:32, 3:2, 8:5, 5:3, 9:5, 15:8, 2:1. Equal temperament misses them slightly, so every key sounds equally (and slightly) out of tune.', null);
        [[16, 15], [9, 8], [6, 5], [5, 4], [4, 3], [45, 32], [3, 2], [8, 5], [5, 3], [9, 5], [15, 8], [2, 1]].forEach(([p, q]) => { const x = x0 + Ls * (1 - q / p); L.line([x, top - 0.18 * R], [x, top - 0.04 * R], { guide: true }); });
        L.fill([[x0, top], [end, top], [end, bot], [x0, bot]], 'secondary');
        return { ratio: `2^(1/12) = ${f3C(Math.pow(2, 1 / 12))}`, angle: '—' };
      });

      /* ---------- LVI Archimedean solids ---------- */
      relesson('archimedean-solids', (L, R, v) => {
        const name = ['cuboctahedron', 'truncated octahedron', 'icosidodecahedron'][v], rc = 0.95 * R, yaw = 0.42, pitch = 0.36;
        const H = hull(name), e = H.edge * rc / H.circ;
        const parent = [['cube', Math.sqrt(3) / Math.SQRT2, 'a cube', 'Cut off each of its 8 corners right back to the middles of the edges: each corner leaves a triangle, each square face shrinks to a smaller square turned 45°.'],
          ['octahedron', 3 / Math.sqrt(5), 'an octahedron', 'Cut off each of its 6 corners one third of the way along every edge: each corner leaves a square, each triangle becomes a regular hexagon.'],
          ['icosahedron', Math.sqrt(1 + PHI * PHI) / PHI, 'an icosahedron', 'Cut off each of its 12 corners right back to the middles of the edges: each corner leaves a pentagon, each face a smaller triangle.']][v];
        L.step('The Bounding Circle', `Draw a circle of radius ${mm(rc)}. The solid fits in a sphere of that radius, so its outline lies inside this circle.`, { compass: [[0, 0], rc, [0, -rc]] });
        L.circle([0, 0], rc, { guide: true });
        L.step(`Start from ${parent[2]}`, `Draw ${parent[2]} lightly, turned a little so no face is seen edge-on (its corners lie on a sphere of ${mm(rc * parent[1])}). The Archimedean solid is cut from it.`, null);
        solidC(L, parent[0], rc * parent[1], yaw, pitch, 'all', { guide: true, faint: true, hide: L.stepIndex + 2 });
        L.step('Cut the Corners', `${parent[3]} Mark the ${H.V.length} new corners.`, null);
        const S = solidC(L, name, rc, yaw, pitch, 'none', null, false);
        S.Q.forEach(q => L.point(q, '', { hide: L.stepIndex + 2 }));
        L.step('Hidden Edges', 'Dash the edges on the far side.', null);
        solidC(L, name, rc, yaw, pitch, 'hidden', null, false);
        L.step('Visible Edges', `Ink the near edges. All ${H.edges.length} edges are ${mm(e)} long, and every corner looks the same: that is what makes a solid Archimedean.`, null);
        solidC(L, name, rc, yaw, pitch, 'front', null, true);
        L.step('Shade the Faces', `It has ${faceWordsC(H)}. Count them: V − E + F = ${H.V.length} − ${H.edges.length} + ${H.faces.length} = 2 (Euler's formula, true of every solid without holes).`, null);
        return { ratio: `${H.V.length} vertices, ${H.edges.length} edges, ${H.faces.length} faces`, angle: `edge ${mm(e)}` };
      });

      /* ---------- LVII Kepler's nested solids ---------- */
      relesson('kepler-solids', (L, R, v) => {
        const O = [0, 0], order = ['cube', 'tetrahedron', 'dodecahedron', 'icosahedron', 'octahedron'];
        const ratio = nm => { const H = hull(nm); return H.inr / H.circ; };
        const radii = [1]; order.forEach(s => radii.push(radii[radii.length - 1] * ratio(s)));
        const planets = ['Saturn', 'Jupiter', 'Mars', 'Earth', 'Venus', 'Mercury'], real = [9.54, 5.20, 1.52, 1.00, 0.723, 0.387];
        const sphere = (r, title, text) => { L.step(title, text, { compass: [O, r, [0, -r]] }); L.circle(O, r); };
        if (v === 2) {
          const sc = R;
          const pair = i => `${planets[i + 1]} ÷ ${planets[i]}: model ${f3C(radii[i + 1] / radii[i])}, real ${f3C(real[i + 1] / real[i])}`;
          planets.forEach((pl, i) => {
            L.step(i === 0 ? 'Saturn' : pl, i === 0 ? `Draw Saturn's sphere as a circle of ${mm(sc)}. The dashed circles show the real mean distances of the planets to the same scale.` : `A ${order[i - 1]} apart: ${mm(sc * radii[i])}. Dashed, the real orbit at ${mm(sc * real[i] / real[0])}. ${pair(i - 1)}.`, { compass: [O, sc * radii[i], [0, -sc * radii[i]]] });
            L.circle(O, sc * radii[i]).circle(O, sc * real[i] / real[0], { guide: true }).v([sc * radii[i], 0]);
          });
          L.step('Compare', 'The fit is close for the outer planets and poor for Mercury. Kepler gave each sphere a thickness for its orbit\'s eccentricity, which improved the fit; the model was finally overturned by his own laws of planetary motion.', null);
          return { ratio: 'six spheres', angle: '—' };
        }
        const yaw = 0.5, pitch = 0.35;
        const solid = (nm, r, yw, pt, title, text) => { L.step(title, text, null); solidC(L, nm, r, yw, pt, 'all', null, false); };
        if (v === 0) {
          const r0 = R, r1 = R * radii[1], r2 = R * radii[2];
          sphere(r0, 'Saturn\'s Sphere', `Draw the outer sphere as a circle of radius ${mm(r0)}.`);
          solid('cube', r0, yaw, pitch, 'The Cube', `Fit a cube inside it, every corner on the sphere: edge ${mm(r0 * 2 / SQRT3)}. Dash the hidden edges.`);
          sphere(r1, 'Jupiter\'s Sphere', `The sphere that touches the middle of each face of the cube has radius ${mm(r1)}: the outer radius ÷ √3.`);
          solid('tetrahedron', r1, yaw + 0.3, pitch, 'The Tetrahedron', `Fit a tetrahedron inside Jupiter's sphere: edge ${mm(r1 * 2 * Math.SQRT2 / SQRT3)}.`);
          sphere(r2, 'Mars\'s Sphere', `Its inner sphere, ${mm(r2)} (one third of Jupiter's), carries Mars.`);
          L.step('Colour', 'Kepler believed the five solids fixed the distances of the six planets known to him. Shade the innermost sphere.', null);
          L.fill(sampleArcC(O, r2, 0, TAU, 60), 'primary');
          return { ratio: `${f3C(radii[1])} · ${f3C(radii[2] / radii[1])}`, angle: '—' };
        }
        const sc = R / radii[2], r = i => radii[i] * sc;
        sphere(r(2), 'Mars\'s Sphere', `Draw Mars's sphere as a circle of radius ${mm(r(2))}.`);
        solid('dodecahedron', r(2), yaw, pitch, 'The Dodecahedron', 'Fit a dodecahedron inside it, every corner on the sphere.');
        sphere(r(3), 'Earth\'s Sphere', `The sphere touching its faces has radius ${mm(r(3))} (× ${f3C(ratio('dodecahedron'))}).`);
        solid('icosahedron', r(3), yaw + 0.2, pitch, 'The Icosahedron', 'Fit an icosahedron in Earth\'s sphere.');
        sphere(r(4), 'Venus\'s Sphere', `Its insphere, ${mm(r(4))}, carries Venus: the same ratio as before, because the dodecahedron and icosahedron are duals.`);
        solid('octahedron', r(4), yaw, pitch + 0.2, 'The Octahedron', 'Fit an octahedron in Venus\'s sphere.');
        sphere(r(5), 'Mercury\'s Sphere', `Its insphere, ${mm(r(5))} (Venus ÷ √3), carries Mercury.`);
        L.step('Colour', 'Shade Mercury\'s sphere at the heart of the nest.', null);
        L.fill(sampleArcC(O, r(5), 0, TAU, 60), 'primary');
        return { ratio: `${f3C(radii[3] / radii[2])} · ${f3C(radii[4] / radii[3])} · ${f3C(radii[5] / radii[4])}`, angle: '—' };
      });

      /* ---------- LVIII The compass rose ---------- */
      relesson('compass-rose', (L, R, v) => {
        const O = [0, 0], kites = [];
        const N16 = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
        const nDiv = v === 0 ? 8 : 16;
        const pts = PROC.divide(L, O, R, nDiv, { labels: i => N16[i * 16 / nDiv], circleOpts: { guide: true } });
        if (v === 2) {
          const { X } = PROC.bisectAngle(L, O, pts[0], pts[1], { O: 'O', A: 'N', B: 'NNE', X: 'X' }, { title1: 'Halve Again: N to NNE' });
          L.step('Thirty-Two Points', 'Lay the ruler on O and X and draw the line across: it marks N by E, and S by W opposite. Halve every other gap the same way: 32 points, 11¼° apart.', { ruler: [O, X] });
          for (let i = 0; i < 16; i++) { const a = (11.25 + i * 22.5 - 90) * DEG; L.line(P(R, a), P(R, a + Math.PI), { guide: true, faint: true }); }
        }
        const rayHit = (th, poly) => { const d = [Math.cos(th), Math.sin(th)]; let best = 0; poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], e = sub(q, p), den = d[0] * e[1] - d[1] * e[0]; if (Math.abs(den) < 1e-12) return; const t = (p[0] * e[1] - p[1] * e[0]) / den, u = (p[0] * d[1] - p[1] * d[0]) / den; if (u >= -1e-9 && u <= 1 + 1e-9 && t > best) best = t; }); return best; };
        const outerR = th => Math.max(0, ...kites.map(k => rayHit(th, k)));
        const levels = [{ n: 4, off: 0, tip: R }, { n: 4, off: 45, tip: 0.74 * R }, { n: 8, off: 22.5, tip: 0.52 * R }, { n: 16, off: 11.25, tip: 0.4 * R }].slice(0, v + 2);
        const titles = ['The Cardinal Points', 'The Intercardinal Points', 'The Sixteen Points', 'The Thirty-Two Points'];
        L.step('The Waist Circle', `Open the compass to ${mm(0.2 * R)}. Needle on O: draw a small light circle. Where it crosses the 45° lines are the waists of the four great points.`, { compass: [O, 0.2 * R, P(0.2 * R, -Math.PI / 4)] });
        L.circle(O, 0.2 * R, { guide: true, faint: true });
        levels.forEach((lv, li) => {
          const hw = [45, 22.5, 11.25, 5.625][li] * DEG, made = [];
          const tips = Array.from({ length: lv.n }, (_, i) => P(lv.tip, (lv.off + i * 360 / lv.n - 90) * DEG));
          if (li) {
            L.step(`Mark the Tips: ${['', 'NE, SE, SW, NW', 'NNE, ENE …', 'N by E, NE by N …'][li]}`, `Open the compass to ${mm(lv.tip)}. Needle on O: mark the ${lv.n} lines halfway between the points already drawn. These are the tips of the next, shorter points.`, { compass: [O, lv.tip, tips[0], 0.3] });
            tips.forEach(t => L.tick(O, lv.tip, t, 0.08));
          }
          L.step(titles[li], li === 0
            ? 'Rule each long point from its tip on the rim to the two waist marks beside it, and back to O: four kites. Rule the centre line of each kite too.'
            : `Rule each new point from its tip to where its sides meet the points already drawn: the sides tuck under the larger neighbours.${li === 1 ? ' Shade one half of every point dark, the other light, as if lit from one side.' : ''}`, { ruler: [tips[0], li === 0 ? P(0.2 * R, -Math.PI / 4) : O] });
          tips.forEach((tip, i) => {
            const a = (lv.off + i * 360 / lv.n - 90) * DEG;
            const c1 = li === 0 ? P(0.2 * R, a + hw) : P(outerR(a + hw), a + hw), c2 = li === 0 ? P(0.2 * R, a - hw) : P(outerR(a - hw), a - hw), axis = li === 0 ? O : P(outerR(a), a);
            L.line(tip, c1).line(tip, c2).line(tip, axis, li === 0 ? null : { guide: true }).v(tip, c1, c2);
            if (li === 0) { L.line(c1, O).line(c2, O); L.fill([tip, c1, O], 'primary').fill([tip, O, c2], 'secondary'); }
            if (li === 1) L.fill([tip, c1, axis, c2], 'accent');
            made.push([tip, c1, axis, c2]);
          });
          made.forEach(m => kites.push(m));
        });
        const ticks = v === 2 ? 32 : v === 1 ? 16 : 8, npts = ticks;
        L.step('The Rings', `Needle on O: draw two rings round the rose, ${mm(1.06 * R)} and ${mm(1.12 * R)}.`, { compass: [O, 1.12 * R, [0, -1.12 * R]] });
        L.circle(O, 1.06 * R).circle(O, 1.12 * R);
        L.step('Ticks', `Between the rings rule ${2 * ticks} ticks, long on each point and short halfway between. One point is ${f2(360 / npts)}° of the horizon.`, { ruler: [P(1.06 * R, -Math.PI / 2), P(1.12 * R, -Math.PI / 2)] });
        for (let i = 0; i < 2 * ticks; i++) { const a = (i * 180 / ticks - 90) * DEG; L.line(P(1.06 * R, a), P(i % 2 ? 1.09 * R : 1.12 * R, a)); }
        L.step('Colour', 'Erase the construction lines and shade the rose: dark and light halves on the great points, a third colour on the intercardinals.', null);
        void pts;
        return { ratio: `${npts} points`, angle: `${f2(360 / npts)}°` };
      });

      /* ---------- LIX Yin-yang & the eight trigrams ---------- */
      relesson('taiji-bagua', (L, R, v) => {
        const O = [0, 0], r = v === 0 ? 0.95 * R : 0.5 * R, eye = r / 6, top = [0, -r / 2], bot = [0, r / 2], Tp = [0, -r], Bp = [0, r];
        const taiji = first => {
          if (first) {
            PROC.rulerLine(L, 'A Line Through the Centre', 'Draw a long, light, upright line and mark the centre O on it.', [0, -1.15 * r], [0, 1.15 * r], { ext: 0 });
            L.point(O, 'O', { dir: Math.PI * 0.75 });
          }
          L.step(first ? 'The Circle' : 'The Taijitu Circle', `Open the compass to ${mm(r)}. Needle on O: draw the circle. It crosses the line at T (top) and B (bottom).`, { compass: [O, r, Tp] });
          L.circle(O, r).point(Tp, 'T', { dir: -Math.PI / 4 }).point(Bp, 'B', { dir: Math.PI / 4 });
          if (first) {
            PROC.bisect(L, O, Tp, { P: 'O', Q: 'T', X: 'X', Y: 'Y', M: 'U' }, { r: 0.4 * r, title1: 'Halve OT: Arcs', title2: 'Halve OT: Rule', desc2: `Lay the ruler on X and Y: the line cuts OT at U, ${mm(r / 2)} from O.`, mDir: 0 });
            L.step('Halve OB', `Keep the compass at ${mm(r / 2)}, the distance OU. Needle on O: mark the line below at V.`, { compass: [O, r / 2, bot, 0.4] });
            L.tick(O, r / 2, bot, 0.2).point(bot, 'V', { dir: 0 });
          } else {
            L.step('The Two Centres', `Keep the compass at half the radius, ${mm(r / 2)}. Needle on O: mark the line above and below at U and V.`, { compass: [O, r / 2, top, 0.4] });
            L.tick(O, r / 2, top, 0.2).tick(O, r / 2, bot, 0.2).point(top, 'U', { dir: 0 }).point(bot, 'V', { dir: 0 });
          }
          L.step('Two Half-Size Circles', `Compass at ${mm(r / 2)}. Needle on U: draw a light circle through O and T. Needle on V: one through O and B.`, { compass: [top, r / 2, O] });
          L.circle(top, r / 2, { guide: true, faint: true, hide: L.stepIndex + 2 }).circle(bot, r / 2, { guide: true, faint: true, hide: L.stepIndex + 2 });
          L.step('The S-Curve', 'Ink the right half of the upper small circle and the left half of the lower one: together they make the S that splits the disc into two equal parts.', { compass: [top, r / 2, Tp, Math.PI] });
          L.arc(top, r / 2, -Math.PI / 2, Math.PI / 2).arc(bot, r / 2, Math.PI / 2, 3 * Math.PI / 2);
          if (first) thalesC(L, top, Tp, 3, 1, { title: 'A Third of UT', A: 'U', B: 'T', tilt: 0.5, name: 'E' });
          L.step('The Eyes', `${first ? 'Needle on U, pencil on E' : 'Compass at a third of the small radius'}: ${mm(eye)}. Draw a small circle round U and another round V: the eyes, a seed of each side inside the other.`, { compass: [top, eye, add(top, [0, -eye])] });
          L.circle(top, eye).circle(bot, eye);
          let dark = sampleArcC(O, r, -Math.PI / 2, Math.PI / 2, 48).concat(sampleArcC(bot, r / 2, Math.PI / 2, 3 * Math.PI / 2, 24).slice(1), sampleArcC(top, r / 2, Math.PI / 2, -Math.PI / 2, 24).slice(1));
          const holeE = sampleArcC(bot, eye, 0, TAU, 24), holeOK = Math.sign(area2C(dark)) !== Math.sign(area2C(holeE)) ? holeE : holeE.slice().reverse();
          L.fill(sampleArcC(O, r, 0, TAU, 72), 'accent').fill(dark, 'primary').fill(holeOK, 'primary').fill(sampleArcC(top, eye, 0, TAU, 24), 'primary');
        };
        if (v === 0) {
          taiji(true);
          L.step('Colour', 'Shade yin dark and leave yang light, with the light eye in the dark half and the dark eye in the light. Each half has exactly half the area, and each S-curve is exactly half the length of the circle\'s rim.', null);
          return { ratio: 'r : r/2 : r/6', angle: '180°' };
        }
        const ro = 1.0 * R / Math.cos(Math.PI / 8), ri = 0.6 * R / Math.cos(Math.PI / 8);
        const pts = PROC.divide(L, O, ro, 16, { circleOpts: { guide: true, faint: true } });
        const odd = pts.filter((_, i) => i % 2), inner = odd.map(p => mul(p, ri / ro));
        L.step('The Outer Octagon', 'Join the odd-numbered points, 2, 4, 6 … 16, with the ruler: a regular octagon with a flat side facing each of the eight directions.', { ruler: [odd[0], odd[1]] });
        L.path(odd, true);
        L.step('The Inner Octagon', `Open the compass to ${mm(ri)}. Needle on O: mark the eight lines through the odd points, and join the marks: a smaller octagon, ${mm(1.2 * R)} across the flats.`, { compass: [O, ri, inner[0], 0.3] });
        inner.forEach(p => L.tick(O, ri, p, 0.06)); L.path(inner, true);
        L.step('The Eight Sectors', 'Rule from each corner of the inner octagon to the corner of the outer one: eight boxes, one for each trigram.', { ruler: [inner[0], odd[0]] });
        inner.forEach((p, i) => L.line(p, odd[i]));
        taiji(false);
        const CODES = { Qian: [1, 1, 1], Dui: [1, 1, 0], Li: [1, 0, 1], Zhen: [1, 0, 0], Xun: [0, 1, 1], Kan: [0, 1, 0], Gen: [0, 0, 1], Kun: [0, 0, 0] };
        const MEAN = { Qian: 'Heaven', Dui: 'Lake', Li: 'Fire', Zhen: 'Thunder', Xun: 'Wind', Kan: 'Water', Gen: 'Mountain', Kun: 'Earth' };
        const DIRS = [TX('south'), TX('south-west'), TX('west'), TX('north-west'), TX('north'), TX('north-east'), TX('east'), TX('south-east')];
        const EARLY = ['Qian', 'Xun', 'Kan', 'Gen', 'Kun', 'Zhen', 'Li', 'Dui'], LATE = ['Li', 'Kun', 'Dui', 'Qian', 'Kan', 'Gen', 'Zhen', 'Xun'];
        const set = v === 1 ? EARLY : LATE;
        const bar = (a, rr, x0, x1) => { const u = P(1, a), n = [-u[1], u[0]], th = 0.035 * R, c = mul(u, rr); const pp = s => add(c, mul(n, s)); return [add(pp(x0), mul(u, -th)), add(pp(x1), mul(u, -th)), add(pp(x1), mul(u, th)), add(pp(x0), mul(u, th))]; };
        const lineWord = c => c.map(b => (b ? TX('whole') : TX('broken'))).join(', ');
        set.forEach((nm, i) => {
          const a = -Math.PI / 2 + i * TAU / 8;
          L.step(`${nm}: ${MEAN[nm]}`, `${i === 0 ? 'South is at the top in the old Chinese charts, so east is on the left. ' : ''}In the ${DIRS[i]} box draw three bars across the sector, read from the inside out: ${lineWord(CODES[nm])}. A whole bar is yang, a broken bar yin.`, { ruler: [bar(a, 0.68 * R, -0.19 * R, 0.19 * R)[0], bar(a, 0.68 * R, -0.19 * R, 0.19 * R)[1]] });
          CODES[nm].forEach((yang, li) => {
            const rr = 0.68 * R + li * 0.1 * R, hl = 0.19 * R, gp = 0.035 * R;
            (yang ? [bar(a, rr, -hl, hl)] : [bar(a, rr, -hl, -gp), bar(a, rr, gp, hl)]).forEach(pp => L.path(pp, true).fill(pp, 'secondary'));
          });
        });
        L.step('Colour', v === 1 ? 'Earlier Heaven (Fu Xi): opposite trigrams are exact opposites, every line flipped (Heaven faces Earth, Fire faces Water). Shade the bars and the taijitu.' : 'Later Heaven (King Wen): the trigrams follow the seasons and directions round the year; this order is used in feng shui. Shade the bars and the taijitu.', null);
        return { ratio: '8 trigrams of 3 lines', angle: '45°' };
      });

      /* ---------- LX Vitruvian man & the Modulor ---------- */
      relesson('vitruvian-modulor', (L, R, v) => {
        if (v < 2) {
          const Hh = 1.7 * R, g = 0.85 * R, hs = Hh / 2, rc = 0.607 * Hh, cC = [0, g - rc], S0 = [-hs, g];
          PROC.rulerLine(L, 'The Ground', 'Draw a long, light line for the ground.', [-1.2 * R, g], [1.2 * R, g], { ext: 0 });
          const sq = squareC(L, S0, Hh, ['A', 'B', 'C', 'D'], { title1: 'Height Equals Span', sideText: `the height of the figure, ${mm(Hh)}` });
          const G = [0, g - hs];
          L.step('The Diagonals', `Rule AC and BD. They cross at the centre of the square, ${mm(hs)} above the ground: the groin, at half the height.`, { ruler: [S0, sq.C] });
          L.line(S0, sq.C, { guide: true }).line(sq.S1, sq.D, { guide: true }).point(G, '').v(G);
          L.step('The Centre Line', 'Rule the upright through the centre, from the middle of the top to the middle of the ground line.', { ruler: [[0, g], [0, g - Hh]] });
          L.line([0, g], [0, g - Hh], { guide: true });
          if (v === 0) {
            L.step('Eight Heads', `Halve the height (at the groin), halve each half, and halve again, with crossing arcs each time: eight parts of ${mm(Hh / 8)}. Vitruvius: the head, chin to crown, is an eighth of the height.`, { compass: [[-hs, g - hs], Hh / 4, [-hs, g - Hh / 4]] });
            for (let k = 1; k < 8; k++) L.line([-hs, g - k * Hh / 8], [hs, g - k * Hh / 8], { guide: true, faint: true });
            L.step('The Navel', `Open the compass to ${mm(rc)}, 0.607 of the height. Needle on the middle of the ground line: mark the centre line above at the navel, N.`, { compass: [[0, g], rc, cC, 0.3] });
            L.tick([0, g], rc, cC, 0.1).point(cC, 'N', { dir: 0 });
            L.step('The Circle', `Needle on N, keep the compass at ${mm(rc)}: draw the circle. It touches the ground between the feet and rises above the square, as in Leonardo's drawing. The navel stands at 0.61 of the height, close to the golden section 0.618.`, { compass: [cC, rc, [0, g]] });
            L.circle(cC, rc).v(cC, [0, g - 2 * rc]);
            L.step('The Shoulder Line', `Rule a line across the square a quarter of the height below the top (${mm(Hh / 4)}): the outstretched arms lie on it.`, { ruler: [[-hs, g - 0.75 * Hh], [hs, g - 0.75 * Hh]] });
            L.line([-hs, g - 0.75 * Hh], [hs, g - 0.75 * Hh]);
            L.step('Colour', 'Shade the square (earth) and the circle (heaven).', null);
            L.fill(sampleArcC(cC, rc, 0, TAU, 72), 'accent').fill([S0, sq.S1, sq.C, sq.D], 'secondary');
            return { ratio: 'circle ÷ square side = 0.607', angle: '90°' };
          }
          const scale = (x, n, side) => { for (let k = 0; k <= n; k++) { const y = g - k * Hh / n; L.line([x, y], [x + side * 0.08 * R, y]); } L.line([x, g], [x, g - Hh]); };
          L.step('Heads', `Left of the square, rule a scale of eight heads of ${mm(Hh / 8)} (halve, halve, halve). Vitruvius: the head from chin to crown is an eighth of the height.`, { ruler: [[-hs - 0.12 * R, g], [-hs - 0.12 * R, g - Hh]] });
          scale(-hs - 0.12 * R, 8, 1);
          const T10 = thalesC(L, [hs + 0.12 * R, g], [hs + 0.12 * R, g - Hh], 10, 1, { title: 'Ten Faces', A: 'the foot of the scale', B: 'its top', tilt: 0.25, scale: 0.6 });
          void T10;
          L.step('Faces', `Rule the right-hand scale of ten faces of ${mm(Hh / 10)}, each line parallel to the first: from chin to hairline, a tenth of the height.`, { ruler: [[hs + 0.12 * R, g], [hs + 0.12 * R, g - Hh]] });
          scale(hs + 0.12 * R, 10, -1);
          L.step('Cubits and Feet', `Under the feet, rule four cubits of ${mm(Hh / 4)} (halve the width, then halve again): elbow to fingertip is a quarter of the height. The foot is a sixth (${mm(Hh / 6)}).`, { ruler: [[-hs, g + 0.14 * R], [hs, g + 0.14 * R]] });
          for (let k = 0; k <= 4; k++) L.line([-hs + k * Hh / 4, g + 0.1 * R], [-hs + k * Hh / 4, g + 0.18 * R]);
          L.line([-hs, g + 0.14 * R], [hs, g + 0.14 * R]);
          L.step('The Circle', `Lightly add Leonardo's circle, centre at the navel, ${mm(g - cC[1])} above the ground, radius ${mm(rc)}.`, { compass: [cC, rc, [0, g]] });
          L.circle(cC, rc, { guide: true });
          L.step('Colour', 'Shade the square. H = 8 heads = 10 faces = 4 cubits = 6 feet.', null);
          L.fill([S0, sq.S1, sq.C, sq.D], 'secondary');
          return { ratio: 'H = 8 heads = 10 faces = 4 cubits', angle: '90°' };
        }
        const k = 2 * R / 226, G = R, xL = -0.95 * R, X = c => xL + c * k, Y = c => G - c * k;
        PROC.rulerLine(L, 'The Ground', 'Draw a long, light ground line.', [xL - 0.1 * R, G], [1.15 * R, G], { ext: 0 });
        const sq = squareC(L, [X(0), Y(0)], 113 * k, ['A', 'B', 'C', 'D'], { title1: 'The First Square', sideText: `113 cm, the navel height (here ${mm(113 * k)})` });
        L.step('The Second Square', `Keep the compass at ${mm(113 * k)}. Extend both uprights and mark them again above C and D: a second square on top, reaching 226 cm, the height of the raised hand.`, { compass: [sq.D, 113 * k, [X(0), Y(226)], 0.3] });
        L.line(sq.D, [X(0), Y(226)]).line(sq.C, [X(113), Y(226)]).line([X(0), Y(226)], [X(113), Y(226)]).v([X(0), Y(226)], [X(113), Y(226)]);
        const { M: Mb } = PROC.bisect(L, [X(0), Y(0)], [X(113), Y(0)], { P: 'A', Q: 'B', X: 'X', Y: 'Y', M: 'M' }, { r: 0.7 * 113 * k, title1: 'Halve the Base: Arcs', title2: 'Halve the Base: Rule', mDir: Math.PI / 2 });
        const rr = 113 * k * Math.sqrt(5) / 2, Gp = [X(56.5) + rr, Y(0)];
        L.step('The Golden Section', `Needle on M, pencil on C: ${mm(rr)}. Swing down to the ground and mark E: AE = 113 × φ ≈ 183 cm.`, { compass: [Mb, rr, sq.C, Math.atan2(113, 56.5)] });
        L.line(Mb, sq.C, { guide: true, faint: true }).arc(Mb, rr, -Math.atan2(113, 56.5), 0, { guide: true }).point(Gp, 'E', { dir: Math.PI / 4 });
        L.step('The Height', `Needle on A, pencil on E: swing ${mm(183 * k)} up to the upright and mark F. Rule across at F: 183 cm, Le Corbusier's man (1948). 183 = 113 + 70, and 70 = 113 ÷ φ.`, { compass: [[X(0), Y(0)], 183 * k, Gp, -Math.PI / 2] });
        L.arc([X(0), Y(0)], 183 * k, -Math.PI / 2, 0, { guide: true }).line([X(0), Y(183)], [X(113), Y(183)]).point([X(0), Y(183)], 'F', { dir: Math.PI });
        const red = [183, 113, 70, 43, 27, 16.5, 10.2, 6.3, 3.9], blue = [226, 140, 86, 53, 33, 20.4, 12.6, 7.8, 4.8];
        const ruler = (x, vals, roles) => { L.line([x, Y(0)], [x, Y(vals[0])]); vals.forEach((val, i) => { L.line([x - 0.05 * R, Y(val)], [x + 0.05 * R, Y(val)]).v([x, Y(val)]); const nx = vals[i + 1] || 0; L.fill([[x - 0.04 * R, Y(val)], [x + 0.04 * R, Y(val)], [x + 0.04 * R, Y(nx)], [x - 0.04 * R, Y(nx)]], roles[i % 2]); }); };
        L.step('The Red Series', 'Beside the squares rule an upright scale and mark the red series on it: 183, 113, 70, 43, 27, 16.5, 10.2 … cm. Each value is the sum of the next two, and each is the last ÷ φ.', { ruler: [[0.78 * R, Y(0)], [0.78 * R, Y(183)]] });
        ruler(0.78 * R, red, ['primary', 'accent']);
        L.step('The Blue Series', 'Rule a second scale with the blue series, double the red: 226, 140, 86, 53, 33, 20.4 …. Le Corbusier used the two scales to size rooms, furniture and façades.', { ruler: [[1.0 * R, Y(0)], [1.0 * R, Y(226)]] });
        ruler(1.0 * R, blue, ['secondary', 'accent']);
        L.step('Colour', 'Shade the bands of the two scales alternately.', null);
        return { ratio: 'red 183 · 113 · 70 · 43 …; blue 226 · 140 · 86 · 53 …', angle: 'φ' };
      });

      /* @@LESSONS@@ */
    }
