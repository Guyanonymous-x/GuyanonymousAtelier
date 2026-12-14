    /**
     * ============================================================================
     * PERSPECTIVE ATELIER — six lessons, each a true central projection.
     * Picture-plane coordinates are mm from the drawing centre (y down).
     * One/two-point: centre of vision on the horizon, viewing distance D.
     * Three-point: camera pitched by the tilt angle, focal length D.
     * ============================================================================
     */
    let perspHandles = [];   // drag targets for the pointer code: {kind, x, y, factor}

    function renderPerspectiveAtelier(c, w, h, cx, cy, s) {
      const P = state.perspective;
      const lesson = PERSPECTIVE_LESSONS[P.lessonIndex] || PERSPECTIVE_LESSONS[0];
      const step = P.stepIndex;
      const D = P.vpSpreadMM;
      const hl = P.horizonMM;
      const T = p => ({ x: cx + p.x * s, y: cy + p.y * s });
      const view = { left: -(cx - 14) / s, right: (w - cx - 14) / s, top: -(cy - 14) / s, bottom: (h - 118 - cy) / s };
      perspHandles = [{ kind: 'hl', x: 0, y: hl }];
      const RED = '#a8322b';

      const pen = {
        line(a, b, kind, st) {
          if (st > step) return;
          if (kind === 'guide' && !P.showGuides && st < step) return;
          const A = T(a), B = T(b);
          c.save();
          if (kind === 'guide') {
            c.strokeStyle = st === step ? RED : GUIDE_COLOR;
            c.globalAlpha = st === step ? 0.85 : 0.6 * Math.max(0.3, state.guideOpacity);
            c.lineWidth = st === step ? 1.1 : 0.9;
            c.setLineDash([5, 4]);
          } else if (kind === 'hidden') {
            c.strokeStyle = state.inkColor; c.globalAlpha = 0.55; c.lineWidth = 1; c.setLineDash([3, 3]);
          } else if (kind === 'hl') {
            c.strokeStyle = '#1f5f8b'; c.lineWidth = 1.3;
          } else {
            c.strokeStyle = state.inkColor; c.lineWidth = st === step ? 2.2 : 1.8; c.lineCap = 'round';
          }
          c.beginPath(); c.moveTo(A.x, A.y); c.lineTo(B.x, B.y); c.stroke();
          c.restore();
        },
        poly(pts, kind, st, fill) {
          if (st > step) return;
          const Q = pts.map(T);
          c.save();
          c.beginPath();
          Q.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)));
          c.closePath();
          if (fill) { c.fillStyle = fill; c.fill(); }
          if (kind) {
            c.strokeStyle = kind === 'guide' ? (st === step ? RED : GUIDE_COLOR) : state.inkColor;
            c.lineWidth = kind === 'guide' ? 1 : 1.8;
            c.lineJoin = 'round';
            if (kind === 'guide') c.setLineDash([5, 4]);
            c.stroke();
          }
          c.restore();
        },
        curve(pts, kind, st, closed) {
          if (st > step || pts.length < 2) return;
          if (kind === 'guide' && !P.showGuides && st < step) return;
          const Q = pts.map(T);
          c.save();
          c.beginPath();
          Q.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)));
          if (closed) c.closePath();
          if (kind === 'guide') { c.strokeStyle = st === step ? RED : GUIDE_COLOR; c.lineWidth = 1; c.setLineDash([5, 4]); }
          else if (kind === 'hidden') { c.strokeStyle = state.inkColor; c.globalAlpha = 0.55; c.lineWidth = 1; c.setLineDash([3, 3]); }
          else { c.strokeStyle = state.inkColor; c.lineWidth = st === step ? 2.2 : 1.8; }
          c.lineJoin = 'round';
          c.stroke();
          c.restore();
        },
        point(p, label, st, color) {
          if (st > step) return;
          const inside = p.x > view.left && p.x < view.right && p.y > view.top && p.y < view.bottom;
          c.save();
          c.fillStyle = color || RED;
          c.strokeStyle = color || RED;
          c.font = '600 11px Georgia, "Times New Roman", serif';
          if (inside) {
            const A = T(p);
            c.beginPath(); c.arc(A.x, A.y, 3.4, 0, TAU); c.fill();
            if (label) { c.textAlign = 'left'; c.textBaseline = 'bottom'; c.fillText(label, A.x + 5, A.y - 4); }
          } else {
            // off-page vanishing point: arrow at the border with its distance
            const q = { x: Math.max(view.left + 3, Math.min(view.right - 3, p.x)), y: Math.max(view.top + 3, Math.min(view.bottom - 3, p.y)) };
            const A = T(q), ang = Math.atan2(p.y - q.y, p.x - q.x);
            c.beginPath();
            c.moveTo(A.x + 9 * Math.cos(ang), A.y + 9 * Math.sin(ang));
            c.lineTo(A.x + 9 * Math.cos(ang + 2.5), A.y + 9 * Math.sin(ang + 2.5));
            c.lineTo(A.x + 9 * Math.cos(ang - 2.5), A.y + 9 * Math.sin(ang - 2.5));
            c.closePath(); c.fill();
            if (label) {
              const d = Math.hypot(p.x, p.y - hl);
              c.textAlign = A.x > cx ? 'right' : 'left';
              c.textBaseline = A.y > cy ? 'bottom' : 'top';
              c.fillText(`${label} (off page, ${(Math.hypot(p.x - q.x, p.y - q.y) / 10).toFixed(1)} cm beyond)`, A.x + (A.x > cx ? -12 : 12), A.y + (A.y > cy ? -8 : 8));
            }
          }
          c.restore();
        },
        label(p, text, st, align) {
          if (st > step) return;
          const A = T(p);
          c.save();
          c.fillStyle = '#5a4128';
          c.font = 'italic 11px Georgia, "Times New Roman", serif';
          c.textAlign = align || 'left';
          c.textBaseline = 'middle';
          c.fillText(text, A.x, A.y);
          c.restore();
        }
      };
      const horizon = st => {
        pen.line({ x: view.left - 5, y: hl }, { x: view.right + 5, y: hl }, 'hl', st);
        pen.label({ x: view.left + 2, y: hl - 3 }, 'HL (eye level)', st);
      };
      const lerp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
      const meet = (a, b, p, q) => lineIntersection(a, b, p, q);
      const pr1 = (x, y, z) => ({ x: x * D / (D + z), y: hl + (y - hl) * D / (D + z) });
      const FACE_TOP = 'rgba(244, 232, 204, 0.9)', FACE_L = 'rgba(214, 190, 146, 0.75)', FACE_R = 'rgba(190, 160, 112, 0.7)';

      if (lesson.id === 'one-point') {
        const VP = { x: 0, y: hl }, DPL = { x: -D, y: hl }, DPR = { x: D, y: hl };
        const a = 30, x0 = -48, yb = hl + 40, yt = yb - a;
        perspHandles.push({ kind: 'vp', x: D, y: hl, factor: 1 }, { kind: 'vp', x: -D, y: hl, factor: 1 });
        horizon(0);
        pen.point(VP, 'VP', 0); pen.point(DPL, 'DP', 0, '#1f5f8b'); pen.point(DPR, 'DP', 0, '#1f5f8b');
        const F = [{ x: x0, y: yt }, { x: x0 + a, y: yt }, { x: x0 + a, y: yb }, { x: x0, y: yb }];
        const B = [pr1(x0, yt, a), pr1(x0 + a, yt, a), pr1(x0 + a, yb, a), pr1(x0, yb, a)];
        // faces of the finished cube
        pen.poly([F[0], F[1], B[1], B[0]], null, 3, yt > hl ? FACE_TOP : null);
        pen.poly([F[1], F[2], B[2], B[1]], null, 3, FACE_R);
        pen.poly(F, 'obj', 1, FACE_L);
        F.forEach(p => pen.line(p, VP, 'guide', 2));
        pen.line(F[3], DPR, 'guide', 3);
        pen.point(B[2], '', 3);
        pen.line(F[1], B[1], 'obj', 3); pen.line(F[2], B[2], 'obj', 3);
        pen.line(B[1], B[2], 'obj', 3);
        if (yt > hl) { pen.line(F[0], B[0], 'obj', 3); pen.line(B[0], B[1], 'obj', 3); }
        else pen.line(F[0], B[0], 'hidden', 3);
        pen.line(F[3], B[3], 'hidden', 3); pen.line(B[3], B[2], 'hidden', 3); pen.line(B[0], B[3], 'hidden', 3);
        if (yt <= hl) pen.line(B[0], B[1], 'hidden', 3);
        // arcade: a wall on the right (plane x = xr) receding to the VP, equal bays by the midpoint method
        const xr = 54, bay = 30, wh = 44, wt = yb - wh, ym = (wt + yb) / 2, spring = yb - 26;
        const post = k => ({ top: pr1(xr, wt, k * bay), mid: pr1(xr, ym, k * bay), bot: pr1(xr, yb, k * bay) });
        const nBays = 5;
        pen.line(post(0).top, VP, 'guide', 4); pen.line(post(0).bot, VP, 'guide', 4);
        pen.line(post(0).mid, VP, 'guide', 4);
        pen.line(post(0).top, post(0).bot, 'obj', 4);
        pen.line(post(1).top, post(1).bot, 'obj', 4);
        pen.label({ x: post(0).bot.x - 2, y: post(0).bot.y + 4 }, 'first bay set by eye', 4, 'left');
        for (let k = 0; k < nBays - 1; k++) {
          const p0 = post(k), p1 = post(k + 1);
          const hit = meet(p0.top, p1.mid, p0.bot, VP);
          if (hit) { pen.line(p0.top, hit, 'guide', 4); pen.point(hit, k === 0 ? 'next post' : '', 4); }
          pen.line(post(k + 2).top, post(k + 2).bot, 'obj', 4);
        }
        for (let k = 0; k < nBays; k++) {
          const arch = [];
          for (let i = 0; i <= 20; i++) {
            const t = i / 20;
            arch.push(pr1(xr, spring - (bay / 2) * Math.sin(Math.PI * t), (k + t) * bay));
          }
          pen.curve(arch, 'obj', 4);
        }
        pen.line(post(0).top, post(nBays).top, 'obj', 4);
        pen.line(post(0).bot, post(nBays).bot, 'obj', 4);
      } else if (lesson.id === 'two-point' || lesson.id === 'inclined-planes') {
        const VPL = { x: -D, y: hl }, VPR = { x: D, y: hl };
        perspHandles.push({ kind: 'vp', x: D, y: hl, factor: 1 }, { kind: 'vp', x: -D, y: hl, factor: 1 });
        const C = Math.SQRT1_2;
        const yg = hl + 36;
        const pt = (u, v, hgt) => pr1((u - v) * C, yg - hgt, (u + v) * C);
        horizon(0);
        pen.point(VPL, 'VPL', 0); pen.point(VPR, 'VPR', 0);
        pen.point({ x: 0, y: hl }, 'CV', 0, '#1f5f8b');
        if (lesson.id === 'two-point') {
          const Lr = 54, Ll = 34, H = 28, Hr = 16;
          const g = (u, v) => pt(u, v, 0), t = (u, v) => pt(u, v, H);
          pen.line(g(0, 0), t(0, 0), 'obj', 1);
          [g(0, 0), t(0, 0)].forEach(p => { pen.line(p, VPL, 'guide', 2); pen.line(p, VPR, 'guide', 2); });
          pen.poly([g(0, 0), g(0, Ll), t(0, Ll), t(0, 0)], null, 3, FACE_L);
          pen.poly([g(0, 0), g(Lr, 0), t(Lr, 0), t(0, 0)], null, 3, FACE_R);
          pen.line(g(Lr, 0), t(Lr, 0), 'obj', 3); pen.line(g(0, Ll), t(0, Ll), 'obj', 3);
          pen.line(g(0, 0), g(Lr, 0), 'obj', 3); pen.line(t(0, 0), t(Lr, 0), 'obj', 3);
          pen.line(g(0, 0), g(0, Ll), 'obj', 3); pen.line(t(0, 0), t(0, Ll), 'obj', 3);
          [g(Lr, 0), t(Lr, 0)].forEach(p => pen.line(p, VPL, 'guide', 3));
          [g(0, Ll), t(0, Ll)].forEach(p => pen.line(p, VPR, 'guide', 3));
          pen.line(g(Lr, 0), g(Lr, Ll), 'hidden', 3); pen.line(g(0, Ll), g(Lr, Ll), 'hidden', 3);
          pen.line(g(Lr, Ll), t(Lr, Ll), 'hidden', 3);
          // gable roof: ridge over the middle of the end wall (u = 0), running toward VPR
          pen.line(g(0, 0), t(0, Ll), 'guide', 4); pen.line(t(0, 0), g(0, Ll), 'guide', 4);
          const mid = pt(0, Ll / 2, 0), ridge0 = pt(0, Ll / 2, H + Hr), ridge1 = pt(Lr, Ll / 2, H + Hr);
          pen.point(pt(0, Ll / 2, H / 2), 'wall centre', 4);
          pen.line(mid, ridge0, 'guide', 4);
          pen.line(ridge1, VPR, 'guide', 4);
          pen.poly([t(0, 0), ridge0, t(0, Ll)], 'obj', 4, FACE_L);
          pen.poly([t(0, 0), t(Lr, 0), ridge1, ridge0], 'obj', 4, FACE_TOP);
        } else {
          // inclined plane: ramp rising toward VPR at the slope angle
          const alpha = Math.max(-60, Math.min(60, state.perspective.tiltDeg)) * DEG;
          const Lr = 56, Ll = 30;
          const H = Lr * Math.tan(Math.abs(alpha)) * Math.sign(alpha || 1);
          const auxVP = { x: D, y: hl - D * Math.SQRT2 * Math.tan(alpha) };
          const g = (u, v) => pt(u, v, 0);
          const top = (u, v) => pt(u, v, H * u / Lr);
          [[0, 0], [Lr, 0], [0, Ll], [Lr, Ll]].forEach(([u, v]) => {
            pen.line(g(u, v), u === 0 ? VPR : VPL, 'guide', 1);
          });
          pen.poly([g(0, 0), g(Lr, 0), g(Lr, Ll), g(0, Ll)], 'guide', 1, 'rgba(214,190,146,0.35)');
          pen.line({ x: D, y: hl - 80 }, { x: D, y: hl + 80 }, 'guide', 2);
          pen.point(auxVP, 'Slope VP', 2, '#1f5f8b');
          pen.label({ x: D - 4, y: (hl + auxVP.y) / 2 }, `D·√2·tan ${(alpha / DEG).toFixed(0)}° = ${(Math.abs(auxVP.y - hl) / 10).toFixed(1)} cm`, 2, 'right');
          pen.line(g(0, 0), auxVP, 'guide', 3); pen.line(g(0, Ll), auxVP, 'guide', 3);
          if (H >= 0) {
            pen.poly([g(0, 0), g(Lr, 0), top(Lr, 0)], 'obj', 3, FACE_R);
            pen.line(g(Lr, 0), top(Lr, 0), 'obj', 3);
            pen.line(g(Lr, Ll), top(Lr, Ll), 'obj', 3);
            pen.poly([g(Lr, 0), g(Lr, Ll), top(Lr, Ll), top(Lr, 0)], 'obj', 3, FACE_L);
          }
          pen.poly([g(0, 0), top(Lr, 0), top(Lr, Ll), g(0, Ll)], 'obj', 3, FACE_TOP);
          pen.line(top(Lr, 0), VPL, 'guide', 3);
          const n = 5;
          for (let k = 1; k < n; k++) {
            pen.line(top(Lr * k / n, 0), top(Lr * k / n, Ll), 'obj', 4);
            pen.line(top(Lr * k / n, Ll), VPL, 'guide', 4);
          }
          pen.line(top(0, 0), top(Lr, Ll), 'guide', 4); pen.line(top(Lr, 0), top(0, Ll), 'guide', 4);
        }
      } else if (lesson.id === 'three-point') {
        const t = Math.max(-55, Math.min(55, state.perspective.tiltDeg)) * DEG;
        const f = D;
        const cvY = hl + f * Math.tan(t);
        const C = Math.SQRT1_2;
        const Wt = 24, Ht = 62, storeys = 5;
        const down = t >= 0;
        const yTop = down ? 12 : 14 - Ht, yBase = yTop + Ht;
        const proj = (x, y, z) => {
          const yc = y * Math.cos(t) - z * Math.sin(t), zc = y * Math.sin(t) + z * Math.cos(t);
          return { x: f * x / zc, y: cvY + f * yc / zc, ok: zc > 1 };
        };
        let z0 = 40, corner;
        for (; z0 < 900; z0 += 8) {
          corner = (u, v, y) => proj((u - v) * C, y, z0 + (u + v) * C);
          const pts = [];
          [[0, 0], [Wt, 0], [0, Wt], [Wt, Wt]].forEach(([u, v]) => { pts.push(corner(u, v, yTop), corner(u, v, yBase)); });
          if (pts.some(p => !p.ok)) continue;
          const ys = pts.map(p => p.y), xs = pts.map(p => p.x);
          if (Math.max(...ys) - Math.min(...ys) <= 92 && Math.max(...xs.map(Math.abs)) < 70) break;
        }
        const VPL = { x: -f / Math.cos(t), y: hl }, VPR = { x: f / Math.cos(t), y: hl };
        perspHandles.push({ kind: 'vp', x: VPR.x, y: hl, factor: Math.cos(t) }, { kind: 'vp', x: VPL.x, y: hl, factor: Math.cos(t) });
        horizon(0);
        pen.point(VPL, 'VPL', 0); pen.point(VPR, 'VPR', 0);
        const flat = Math.abs(t) < 2 * DEG;
        const VV = flat ? null : { x: 0, y: cvY + f / Math.tan(t) };
        if (VV) pen.point(VV, down ? 'Nadir VP' : 'Zenith VP', 1, '#1f5f8b');
        else pen.label({ x: 4, y: hl + 50 }, 'tilt ≈ 0°: verticals stay parallel (two-point)', 1);
        pen.point({ x: 0, y: cvY }, 'CV', 1, '#1f5f8b');
        const top = (u, v) => corner(u, v, yTop), base = (u, v) => corner(u, v, yBase);
        const cs = [[0, 0], [Wt, 0], [0, Wt], [Wt, Wt]];
        cs.forEach(([u, v]) => { if (VV) pen.line(base(u, v), VV, 'guide', 2); });
        const visible = [[0, 0], [Wt, 0], [0, Wt]];
        visible.forEach(([u, v]) => pen.line(top(u, v), base(u, v), 'obj', 2));
        [top(0, 0), base(0, 0)].forEach(p => { pen.line(p, VPL, 'guide', 3); pen.line(p, VPR, 'guide', 3); });
        pen.poly([base(0, 0), base(Wt, 0), top(Wt, 0), top(0, 0)], 'obj', 3, FACE_R);
        pen.poly([base(0, 0), base(0, Wt), top(0, Wt), top(0, 0)], 'obj', 3, FACE_L);
        if (down) pen.poly([top(0, 0), top(Wt, 0), top(Wt, Wt), top(0, Wt)], 'obj', 3, FACE_TOP);
        else pen.poly([base(0, 0), base(Wt, 0), base(Wt, Wt), base(0, Wt)], 'obj', 3, 'rgba(120,96,60,0.4)');
        for (let k = 1; k < storeys; k++) {
          const y = yTop + Ht * k / storeys;
          const a = corner(0, 0, y), b = corner(Wt, 0, y), d = corner(0, Wt, y);
          pen.line(a, b, 'obj', 4); pen.line(a, d, 'obj', 4);
          pen.line(b, VPL, 'guide', 4); pen.line(d, VPR, 'guide', 4);
        }
        const pl = 4;
        const plA = corner(-pl, -pl, yBase), plB = corner(Wt + pl, -pl, yBase), plC = corner(-pl, Wt + pl, yBase);
        pen.line(plA, plB, 'obj', 4); pen.line(plA, plC, 'obj', 4);
      } else if (lesson.id === 'perspective-ellipses') {
        const VP = { x: 0, y: hl };
        perspHandles.push({ kind: 'vp', x: D, y: hl, factor: 1 });
        const sH = 24, z0 = 6, yg = hl + 32, zc = z0 + sH;
        const gp = (x, z) => pr1(x, yg, z);
        horizon(0);
        pen.point(VP, 'VP', 0);
        pen.point({ x: D, y: hl }, 'DP', 0, '#1f5f8b');
        const sq = [gp(-sH, z0), gp(sH, z0), gp(sH, z0 + 2 * sH), gp(-sH, z0 + 2 * sH)];
        pen.poly(sq, 'obj', 0, 'rgba(214,190,146,0.25)');
        pen.line(sq[0], VP, 'guide', 0); pen.line(sq[1], VP, 'guide', 0);
        pen.line(sq[0], { x: D, y: hl }, 'guide', 0);
        pen.line(sq[0], sq[2], 'guide', 1); pen.line(sq[1], sq[3], 'guide', 1);
        const ctr = gp(0, zc);
        pen.point(ctr, 'true centre', 1);
        pen.line(gp(0, z0), VP, 'guide', 1);
        pen.line(gp(-sH, zc), gp(sH, zc), 'guide', 1);
        [gp(0, z0), gp(0, z0 + 2 * sH), gp(-sH, zc), gp(sH, zc)].forEach(p => pen.point(p, '', 1, '#1f5f8b'));
        const k = Math.SQRT1_2 * sH;
        pen.line(gp(-k, z0), VP, 'guide', 2); pen.line(gp(k, z0), VP, 'guide', 2);
        pen.label(gp(k, z0 - 4), `0.707 × half-side = ${(k / 10).toFixed(2)} cm`, 2, 'left');
        [[-k, zc - k], [k, zc - k], [-k, zc + k], [k, zc + k]].forEach(([x, z]) => pen.point(gp(x, z), '', 2, '#1f5f8b'));
        const circ = (y, n) => {
          const out = [];
          for (let i = 0; i <= n; i++) {
            const a = TAU * i / n;
            out.push(pr1(sH * Math.cos(a), y, zc + sH * Math.sin(a)));
          }
          return out;
        };
        const ell = circ(yg, 96);
        pen.curve(ell, 'obj', 3, true);
        // widest chord of the ellipse = its major axis
        let best = null;
        ell.forEach(p => { const q = ell.reduce((m, r) => (Math.abs(r.y - p.y) < 0.15 && Math.abs(r.x - p.x) > Math.abs(m.x - p.x) ? r : m), p); const wdt = Math.abs(q.x - p.x); if (!best || wdt > best.w) best = { w: wdt, a: p, b: q }; });
        if (best) {
          pen.line(best.a, best.b, 'guide', 3);
          pen.label({ x: Math.max(best.a.x, best.b.x) + 3, y: best.a.y }, 'major axis', 3);
        }
        const hD = 20;
        const top = circ(yg - hD, 96);
        const xs = ell.map(p => p.x);
        const iL = xs.indexOf(Math.min(...xs)), iR = xs.indexOf(Math.max(...xs));
        pen.line(ell[iL], top[iL], 'obj', 4); pen.line(ell[iR], top[iR], 'obj', 4);
        pen.curve(top, 'obj', 4, true);
        const front = [], side = [];
        for (let i = 0; i <= 32; i++) {
          const a = Math.PI * i / 32;
          front.push(pr1(sH * Math.cos(a), yg - hD - sH * Math.sin(a), zc));
          side.push(pr1(0, yg - hD - sH * Math.sin(a), zc + sH * Math.cos(a)));
        }
        pen.curve(front, 'obj', 4); pen.curve(side, 'obj', 4);
      } else {
        // sight-line floor grid
        const VP = { x: 0, y: hl }, DP = { x: D, y: hl };
        perspHandles.push({ kind: 'vp', x: D, y: hl, factor: 1 });
        const yg = hl + 34, W = 48, sp = 12, n = Math.round(2 * W / sp);
        horizon(0);
        pen.point(VP, 'VP', 0); pen.point(DP, 'DP', 0, '#1f5f8b');
        pen.line({ x: -W, y: yg }, { x: W, y: yg }, 'obj', 1);
        for (let i = 0; i <= n; i++) pen.line({ x: -W + i * sp, y: yg - 1.5 }, { x: -W + i * sp, y: yg + 1.5 }, 'obj', 1);
        for (let i = 0; i <= n; i++) {
          pen.line({ x: -W + i * sp, y: yg }, VP, 'guide', 2);
          pen.line({ x: -W + i * sp, y: yg }, pr1(-W + i * sp, yg, n * sp), 'obj', 2);
        }
        pen.line({ x: -W, y: yg }, DP, 'guide', 3);
        for (let i = 1; i <= n; i++) {
          pen.point(pr1(-W + i * sp, yg, i * sp), '', 3);
          pen.line(pr1(-W, yg, i * sp), pr1(W, yg, i * sp), 'obj', 4);
        }
        for (let i = 0; i < n; i++) {
          for (let j = 0; j < n; j++) {
            if ((i + j) % 2) continue;
            pen.poly([pr1(-W + i * sp, yg, j * sp), pr1(-W + (i + 1) * sp, yg, j * sp), pr1(-W + (i + 1) * sp, yg, (j + 1) * sp), pr1(-W + i * sp, yg, (j + 1) * sp)], null, 4, 'rgba(90,65,40,0.18)');
          }
        }
      }
    }
