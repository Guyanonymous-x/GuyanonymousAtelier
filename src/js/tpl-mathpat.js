    /**
     * V7 gallery build (Dave approved the gallery on 17 Dec 2026): maths and computer-made patterns, line, doodle and
     * drawing exercises, and Penrose and aperiodic patterns (templates 680-721, category 'Maths & drawing patterns').
     * Every random design takes a seed, so the same settings always print the same sheet.
     * The small drawing kit here (a list of shapes in SVG path language, drawn into the page through the pen's
     * canvas) is shared with tpl-colouring.js as MATHPAT.K.
     */
    const MATHPAT = ((Math) => { // Math passed in: a local name is quicker to reach in the hot loops
      const CAT = 'Maths & drawing patterns';
      const INK = '#2b2620', RED = '#9c2f1e', BLUE = '#1f4e8c', WHITE = '#ffffff';
      const PI = Math.PI, PHI = (1 + Math.sqrt(5)) / 2;
      const F = n => Math.round(n * 1000) / 1000;
      // the same generator as makeRng in core.js, kept here so the hot loops reach it quickly
      function rng(seed, salt) {
        let a = (((Math.round(seed) || 1) * 7919 + (salt || 0) * 104729 + 17) >>> 0) || 1;
        const imul = Math.imul;
        return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = imul(t ^ (t >>> 15), t | 1); t ^= t + imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      }

      /* ======================= the drawing kit ======================= */
      // SVG path data -> any sink with moveTo, lineTo, bezierCurveTo, quadraticCurveTo, closePath (a canvas, the
      // vector recorder, or the flattener below). Arcs become cubic curves.
      function arcTo(c, x1, y1, rx, ry, rotDeg, fa, fs, x2, y2) {
        rx = Math.abs(rx); ry = Math.abs(ry);
        if (!rx || !ry) { c.lineTo(x2, y2); return; }
        if (Math.abs(x1 - x2) < 1e-9 && Math.abs(y1 - y2) < 1e-9) return;
        const ph = rotDeg * PI / 180, cp = Math.cos(ph), sp = Math.sin(ph);
        const dx = (x1 - x2) / 2, dy = (y1 - y2) / 2, xp = cp * dx + sp * dy, yp = -sp * dx + cp * dy;
        const lam = xp * xp / (rx * rx) + yp * yp / (ry * ry);
        if (lam > 1) { const s = Math.sqrt(lam); rx *= s; ry *= s; }
        const nu = rx * rx * ry * ry - rx * rx * yp * yp - ry * ry * xp * xp, de = rx * rx * yp * yp + ry * ry * xp * xp;
        let co = de > 0 ? Math.sqrt(Math.max(0, nu / de)) : 0; if (!!fa === !!fs) co = -co;
        const cxp = co * rx * yp / ry, cyp = -co * ry * xp / rx;
        const cx = cp * cxp - sp * cyp + (x1 + x2) / 2, cy = sp * cxp + cp * cyp + (y1 + y2) / 2;
        const ang = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
        const t1 = ang(1, 0, (xp - cxp) / rx, (yp - cyp) / ry);
        let dt = ang((xp - cxp) / rx, (yp - cyp) / ry, (-xp - cxp) / rx, (-yp - cyp) / ry);
        if (!fs && dt > 0) dt -= 2 * PI; else if (fs && dt < 0) dt += 2 * PI;
        const n = Math.max(1, Math.ceil(Math.abs(dt) / (PI / 2) - 1e-9)), da = dt / n, k = 4 / 3 * Math.tan(da / 4);
        const pt = t => [cx + rx * Math.cos(t) * cp - ry * Math.sin(t) * sp, cy + rx * Math.cos(t) * sp + ry * Math.sin(t) * cp];
        const dv = t => [-rx * Math.sin(t) * cp - ry * Math.cos(t) * sp, -rx * Math.sin(t) * sp + ry * Math.cos(t) * cp];
        let t = t1;
        for (let i = 0; i < n; i++) {
          const t2 = t + da, p1 = pt(t), d1 = dv(t), p2 = pt(t2), d2 = dv(t2);
          c.bezierCurveTo(p1[0] + k * d1[0], p1[1] + k * d1[1], p2[0] - k * d2[0], p2[1] - k * d2[1], p2[0], p2[1]);
          t = t2;
        }
      }
      const TOK = /[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g;
      function pathTo(c, d) {
        const tk = String(d).match(TOK) || [];
        let i = 0, cmd = 'M', x = 0, y = 0, sx = 0, sy = 0, lc = null, lq = null;
        const num = () => +tk[i++];
        while (i < tk.length) {
          if (/[a-zA-Z]/.test(tk[i])) cmd = tk[i++];
          const rel = cmd >= 'a', C = cmd.toUpperCase(), ox = rel ? x : 0, oy = rel ? y : 0;
          if (C !== 'Z' && i >= tk.length) break;
          switch (C) {
            case 'M': x = ox + num(); y = oy + num(); c.moveTo(x, y); sx = x; sy = y; cmd = rel ? 'l' : 'L'; lc = lq = null; break;
            case 'L': x = ox + num(); y = oy + num(); c.lineTo(x, y); lc = lq = null; break;
            case 'H': x = ox + num(); c.lineTo(x, y); lc = lq = null; break;
            case 'V': y = oy + num(); c.lineTo(x, y); lc = lq = null; break;
            case 'C': { const a = ox + num(), b = oy + num(), e = ox + num(), f = oy + num(); x = ox + num(); y = oy + num(); c.bezierCurveTo(a, b, e, f, x, y); lc = [e, f]; lq = null; break; }
            case 'S': { const a = lc ? 2 * x - lc[0] : x, b = lc ? 2 * y - lc[1] : y, e = ox + num(), f = oy + num(); x = ox + num(); y = oy + num(); c.bezierCurveTo(a, b, e, f, x, y); lc = [e, f]; lq = null; break; }
            case 'Q': { const a = ox + num(), b = oy + num(); x = ox + num(); y = oy + num(); c.quadraticCurveTo(a, b, x, y); lq = [a, b]; lc = null; break; }
            case 'T': { const a = lq ? 2 * x - lq[0] : x, b = lq ? 2 * y - lq[1] : y; x = ox + num(); y = oy + num(); c.quadraticCurveTo(a, b, x, y); lq = [a, b]; lc = null; break; }
            case 'A': { const rx = num(), ry = num(), rot = num(), fa = num(), fs = num(), x0 = x, y0 = y; x = ox + num(); y = oy + num(); arcTo(c, x0, y0, rx, ry, rot, fa, fs, x, y); lc = lq = null; break; }
            case 'Z': c.closePath(); x = sx; y = sy; lc = lq = null; break;
            default: i++;
          }
        }
      }
      // path data -> polylines (each a list of points; closed ones repeat their first point)
      function flatten(d, seg) {
        seg = seg || 8;
        const out = []; let cur = null, lx = 0, ly = 0;
        const sink = {
          moveTo(x, y) { cur = [[x, y]]; out.push(cur); lx = x; ly = y; },
          lineTo(x, y) { if (!cur) sink.moveTo(lx, ly); cur.push([x, y]); lx = x; ly = y; },
          bezierCurveTo(a, b, c2, d2, x, y) {
            if (!cur) sink.moveTo(lx, ly);
            const x0 = lx, y0 = ly;
            for (let k = 1; k <= seg; k++) { const t = k / seg, m = 1 - t; cur.push([m * m * m * x0 + 3 * m * m * t * a + 3 * m * t * t * c2 + t * t * t * x, m * m * m * y0 + 3 * m * m * t * b + 3 * m * t * t * d2 + t * t * t * y]); }
            lx = x; ly = y;
          },
          quadraticCurveTo(a, b, x, y) { sink.bezierCurveTo(lx + 2 / 3 * (a - lx), ly + 2 / 3 * (b - ly), x + 2 / 3 * (a - x), y + 2 / 3 * (b - y), x, y); },
          closePath() { if (cur && cur.length) { cur.push(cur[0].slice()); lx = cur[0][0]; ly = cur[0][1]; cur = null; } }
        };
        pathTo(sink, d);
        return out;
      }
      const circD = (x, y, r) => `M${F(x + r)} ${F(y)}A${F(r)} ${F(r)} 0 1 1 ${F(x - r)} ${F(y)}A${F(r)} ${F(r)} 0 1 1 ${F(x + r)} ${F(y)}Z`;
      const polyD = (a, open) => a.length ? 'M' + a.map(p => F(p[0]) + ' ' + F(p[1])).join('L') + (open ? '' : 'Z') : '';
      const lineD = a => polyD(a, true);
      const segD = (x1, y1, x2, y2) => `M${F(x1)} ${F(y1)}L${F(x2)} ${F(y2)}`;
      // Catmull-Rom spline through points as path data
      function cr(p, closed, t) {
        t = t == null ? 1 / 6 : t;
        const n = p.length, gp = i => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
        if (n < 2) return '';
        let d = 'M' + F(p[0][0]) + ' ' + F(p[0][1]);
        for (let i = 0; i < (closed ? n : n - 1); i++) {
          const a = gp(i - 1), b = gp(i), c = gp(i + 1), e = gp(i + 2);
          d += `C${F(b[0] + (c[0] - a[0]) * t)} ${F(b[1] + (c[1] - a[1]) * t)} ${F(c[0] - (e[0] - b[0]) * t)} ${F(c[1] - (e[1] - b[1]) * t)} ${F(c[0])} ${F(c[1])}`;
        }
        return d + (closed ? 'Z' : '');
      }
      const starPts = (x, y, R, r, n, rot) => { n = n || 5; rot = rot == null ? -PI / 2 : rot; const a = []; for (let i = 0; i < 2 * n; i++) { const t = rot + i * PI / n, q = i % 2 ? r : R; a.push([x + q * Math.cos(t), y + q * Math.sin(t)]); } return a; };
      const inPoly = (x, y, pl) => { let c = false; for (let i = 0, j = pl.length - 1; i < pl.length; j = i++) { const xi = pl[i][0], yi = pl[i][1], xj = pl[j][0], yj = pl[j][1]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
      const bbOf = (a, m) => { m = m || 0; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; a.forEach(p => { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }); return [x0 - m, y0 - m, x1 + m, y1 + m]; };
      // keep the part of a convex polygon where a*x + b*y <= c
      function clipHP(pts, a, b, c) {
        const out = [];
        for (let i = 0; i < pts.length; i++) {
          const p = pts[i], q = pts[(i + 1) % pts.length], dp = a * p[0] + b * p[1] - c, dq = a * q[0] + b * q[1] - c;
          if (dp <= 0) out.push(p);
          if ((dp < 0 && dq > 0) || (dp > 0 && dq < 0)) { const t = dp / (dp - dq); out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); }
        }
        return out;
      }
      function shade(hex, k) {
        const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => k >= 0 ? v + (255 - v) * k : v * (1 + k));
        return '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
      }
      function mix(a, b, t) {
        const p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16);
        const c = [16, 8, 0].map(s => Math.round(((p >> s) & 255) * (1 - t) + ((q >> s) & 255) * t));
        return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
      }
      const ramp = (stops, t) => { t = Math.max(0, Math.min(0.9999, t)) * (stops.length - 1); const k = Math.floor(t); return mix(stops[k], stops[k + 1], t - k); };
      const isDark = hex => { if (!hex || hex[0] !== '#') return false; const n = parseInt(hex.length === 4 ? hex.slice(1).split('').map(h => h + h).join('') : hex.slice(1, 7), 16); return 0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255) < 70; };

      // A list of shapes in units (the view says how big a unit is): {d (path data) or e (ellipse), st (style)}.
      // Style: f fill, s stroke, w stroke width (units), a opacity, cap, join, dash (units), abs (not scaled by the
      // line-weight multiplier: white "eraser" strokes and nested tubes keep their spacing).
      function Doc() {
        const ops = [];
        const D = {
          ops,
          path(d, st) { if (d) ops.push({ d, st }); return D; },
          circle(x, y, r, st) { if (r > 0) ops.push({ d: circD(x, y, r), st }); return D; },
          ellipse(x, y, rx, ry, rotDeg, st) { if (rx > 0 && ry > 0) ops.push({ e: [x, y, rx, ry, (rotDeg || 0) * PI / 180], st }); return D; },
          rect(x, y, w, h, st) { ops.push({ d: `M${F(x)} ${F(y)}h${F(w)}v${F(h)}h${F(-w)}Z`, st }); return D; },
          poly(pts, st, open) { if (pts && pts.length > 1) ops.push({ d: polyD(pts, open), st }); return D; },
          // a thick outlined stroke: black, then white inside (bubble letters, stems, tubes)
          tube(d, W, lw, inner) { ops.push({ d, st: { s: INK, w: W, cap: 'round', join: 'round', abs: 1 } }); ops.push({ d, st: { s: inner || WHITE, w: Math.max(0.01, W - 2 * lw), cap: 'round', join: 'round', abs: 1 } }); return D; },
          // o: t [x, y] translate, r degrees, s [sx, sy] scale, clip path data, clipC [x, y, r]
          group(o, fn) { ops.push({ g: o }); fn(); ops.push({ end: 1 }); return D; },
          text(str, x, y, o) { ops.push({ txt: [str, x, y, o || {}] }); return D; }
        };
        return D;
      }
      function applyGroup(c, o) {
        if (o.t) c.translate(o.t[0], o.t[1]);
        if (o.r) c.rotate(o.r * PI / 180);
        if (o.s) c.scale(o.s[0], o.s[1] == null ? o.s[0] : o.s[1]);
        if (o.clip) { c.beginPath(); pathTo(c, o.clip); c.clip(); }
        if (o.clipC) { c.beginPath(); c.moveTo(o.clipC[0] + o.clipC[2], o.clipC[1]); c.arc(o.clipC[0], o.clipC[1], o.clipC[2], 0, 2 * PI); c.clip(); }
      }
      // Draw a Doc into the view V {x0, y0, k, W, H}: units -> mm. o: mono (colouring sheet: fills white, dark fills
      // and every line black), clip (default true: nothing outside the W x H box), layer name.
      function render(g, D, V, o) {
        o = o || {};
        const c = g.c, ws = g.P.wScale || 1, minW = g.screen ? 0.35 / g.k : 0;
        g.layer(o.layer || 'Pattern', () => {
          c.save();
          c.translate(V.x0, V.y0); c.scale(V.k, V.k);
          if (o.clip !== false) { c.beginPath(); c.rect(0, 0, V.W, V.H); c.clip(); }
          let depth = 0, sc = V.k;
          const scs = [];
          for (const op of D.ops) {
            if (op.g) { c.save(); depth++; scs.push(sc); if (op.g.s) sc *= Math.sqrt(Math.abs(op.g.s[0] * (op.g.s[1] == null ? op.g.s[0] : op.g.s[1]))); applyGroup(c, op.g); continue; }
            if (op.end) { if (depth > 0) { c.restore(); depth--; sc = scs.pop(); } continue; }
            if (op.txt) continue;
            const st = op.st || {};
            let f = st.f, s = st.s;
            if (o.mono) { if (f && f !== 'none') f = isDark(f) ? INK : WHITE; if (s && s !== 'none' && s !== WHITE) s = INK; }
            const doFill = f && f !== 'none', doStroke = s && s !== 'none' && st.w > 0;
            if (!doFill && !doStroke) continue;
            c.beginPath();
            if (op.e) { const e = op.e; c.moveTo(e[0] + e[2] * Math.cos(e[4]), e[1] + e[2] * Math.sin(e[4])); c.ellipse(e[0], e[1], e[2], e[3], e[4], 0, 2 * PI); c.closePath(); }
            else pathTo(c, op.d);
            if (doFill) { c.fillStyle = f; c.globalAlpha = st.fa != null ? st.fa : (st.a != null ? st.a : 1); c.fill(); }
            if (doStroke) {
              c.strokeStyle = s; c.globalAlpha = st.a != null ? st.a : 1;
              c.lineWidth = Math.max(minW / sc, st.w * (st.abs ? 1 : ws));
              c.lineCap = st.cap || 'butt'; c.lineJoin = st.join || 'round';
              c.setLineDash(st.dash || []);
              c.stroke();
            }
          }
          while (depth-- > 0) c.restore();
          c.globalAlpha = 1;
          c.restore();
        });
        D.ops.forEach(op => { if (op.txt) { const [str, x, y, to] = op.txt; g.text(str, V.x0 + x * V.k, V.y0 + y * V.k, to); } });
      }
      // views: units = mm over the whole area (mmView), W units wide over the whole area (pageView),
      // or a W x H box fitted and centred (fitView)
      const mmView = A => ({ k: 1, W: A.w, H: A.h, x0: A.x, y0: A.y });
      const pageView = (A, W) => ({ k: A.w / W, W, H: W * A.h / A.w, x0: A.x, y0: A.y });
      function fitView(A, W, H) { const k = Math.min(A.w / W, A.h / H); return { k, W, H, x0: A.x + (A.w - W * k) / 2, y0: A.y + (A.h - H * k) / 2 }; }

      // Doodle fill patterns over a box [x0, y0, x1, y1]; returns {d: lines, b: solid black shapes}
      const KINDS = ['stripes', 'grid', 'dots', 'zig', 'waves', 'scales', 'rings', 'bricks', 'loops', 'tri', 'flowers', 'bdots', 'checks'];
      function pat(kind, sp, r, bb) {
        const [x0, y0, x1, y1] = bb, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2 + sp;
        let d = '', b = '';
        const lines = a => { const ca = Math.cos(a), sa = Math.sin(a); for (let t = -R; t <= R; t += sp) { const px = cx - sa * t, py = cy + ca * t; d += segD(px - ca * R, py - sa * R, px + ca * R, py + sa * R); } };
        const rows = (step, fn) => { for (let j = 0, y = y0 - step; y <= y1 + step; y += step, j++) fn(y, j); };
        switch (kind) {
          case 'stripes': lines(r() * PI); break;
          case 'grid': { const a = r() * PI; lines(a); lines(a + PI / 2); break; }
          case 'tri': { const a = r() * PI; lines(a); lines(a + PI / 3); lines(a + 2 * PI / 3); break; }
          case 'dots': rows(sp * 0.87, (y, j) => { for (let x = x0 - sp + (j % 2) * sp / 2; x <= x1 + sp; x += sp) d += circD(x, y, sp * 0.27); }); break;
          case 'bdots': rows(sp * 0.87, (y, j) => { for (let x = x0 - sp + (j % 2) * sp / 2; x <= x1 + sp; x += sp) b += circD(x, y, sp * 0.18); }); break;
          case 'zig': rows(sp, y => { d += `M${F(x0 - sp)} ${F(y)}`; let k = 0; for (let x = x0 - sp / 2; x <= x1 + sp; x += sp / 2) d += `L${F(x)} ${F(y + (k++ % 2 ? 1 : -1) * sp * 0.3)}`; }); break;
          case 'waves': rows(sp, y => { d += `M${F(x0 - sp)} ${F(y)}Q${F(x0 - sp / 2)} ${F(y - sp * 0.5)} ${F(x0)} ${F(y)}`; for (let x = x0 + sp; x <= x1 + sp; x += sp) d += `T${F(x)} ${F(y)}`; }); break;
          case 'scales': rows(sp * 0.5, (y, j) => { for (let x = x0 - sp + (j % 2) * sp / 2; x <= x1 + sp; x += sp) d += `M${F(x)} ${F(y)}A${F(sp / 2)} ${F(sp / 2)} 0 0 0 ${F(x + sp)} ${F(y)}`; }); break;
          case 'rings': for (let q = sp; q < R + sp; q += sp) d += circD(cx, cy, q); break;
          case 'bricks': rows(sp, (y, j) => { d += `M${F(x0)} ${F(y)}H${F(x1)}`; for (let x = x0 - 2 * sp + (j % 2) * sp; x <= x1 + sp; x += 2 * sp) d += `M${F(x)} ${F(y)}v${F(sp)}`; }); break;
          case 'loops': rows(sp, (y, j) => { for (let x = x0 - sp + (j % 2) * sp / 2; x <= x1 + sp; x += sp) d += circD(x, y, sp * 0.5); }); break;
          case 'flowers': rows(sp * 1.2, (y, j) => { for (let x = x0 - sp + (j % 2) * sp * 0.6; x <= x1 + sp; x += sp * 1.2) { for (let k = 0; k < 5; k++) { const t = k * 2 * PI / 5; d += circD(x + Math.cos(t) * sp * 0.28, y + Math.sin(t) * sp * 0.28, sp * 0.2); } b += circD(x, y, sp * 0.08); } }); break;
          case 'checks': rows(sp, (y, j) => { for (let x = x0 - sp + (j % 2) * sp; x <= x1 + sp; x += 2 * sp) b += `M${F(x)} ${F(y)}h${F(sp)}v${F(sp)}h${F(-sp)}Z`; }); break;
        }
        return { d, b };
      }
      // fill the closed shape clipD with a doodle pattern
      function fillWith(D, clipD, kind, sp, sw, r, bb) {
        const p = pat(kind, sp, r, bb);
        D.group({ clip: clipD }, () => { D.path(p.d, { s: INK, w: sw }); D.path(p.b, { f: INK }); });
      }

      // ---- shared settings ----
      const SEED = pInt('seed', 'Design number (each number gives a new design)', 1, 1, 9999);
      const MONO = pBool('mono', 'Colouring sheet (black outlines only)', false);
      const PALS = {
        warm: ['#e8c9a0', '#e3b3a3', '#d8c58f', '#d6a77a', '#c98b6b', '#f0dcb4', '#b9654a', '#e7a873'],
        cool: ['#a9c4cf', '#c9d6b4', '#b9b0cf', '#9fbfa8', '#8fb3c9', '#d4e2e6', '#6f97ae', '#b7c98a'],
        earth: ['#c2a878', '#8c6d46', '#a7b38a', '#d9c7a0', '#6f7f5a', '#b98a5e', '#e2d6b8', '#7d5a3c'],
        bright: ['#e63946', '#f4a261', '#e9c46a', '#2a9d8f', '#457b9d', '#9b5de5', '#f15bb5', '#90be6d'],
        pastel: ['#f8c8d4', '#fde2b8', '#fff1b6', '#c8ecd4', '#c4dcf4', '#dccdf2', '#f6d1c1', '#d2efe9']
      };
      const PAL = pSel('pal', 'Colours', 'warm', [['warm', 'Warm'], ['cool', 'Cool'], ['earth', 'Earth'], ['bright', 'Bright'], ['pastel', 'Pastel']]);
      const palOf = P => PALS[P.pal] || PALS.warm;
      const HEADP = def => [pText('sheetTitle', 'Title', def), pBool('nameLine', 'Name and date line', true)];
      // worksheet top: name line and title (the maths worksheet style)
      function top(g, P, A, sub) {
        let y = A.y;
        if (P.nameLine) {
          const w = A.w; g.text('Name:', A.x, y + 5, { size: 3, bold: true, c: P.textCol }); g.line(A.x + 12, y + 5.6, A.x + w * 0.62, y + 5.6, { c: P.ink, w: 0.2 });
          g.text('Date:', A.x + w * 0.66, y + 5, { size: 3, bold: true, c: P.textCol }); g.line(A.x + w * 0.66 + 11, y + 5.6, A.x + w, y + 5.6, { c: P.ink, w: 0.2 }); y += 8;
        }
        if (P.sheetTitle) { g.text(P.sheetTitle + (sub ? ' ' + TX(sub) : ''), A.x + A.w / 2, y + 6.5, { size: 5.5, bold: true, align: 'center', c: P.textCol }); y += 10; }
        return { x: A.x, y, w: A.w, h: A.y + A.h - y };
      }
      const wrapText = I18N.wrapper(function (g, str, maxW, size) { const out = []; let cur = ''; String(str || '').split(/\s+/).filter(Boolean).forEach(t => { const s = cur ? cur + ' ' + t : t; if (g.textWidth(s, size) > maxW && cur) { out.push(cur); cur = t; } else cur = s; }); if (cur) out.push(cur); return out; }, 1);
      // instructions in a few wrapped lines; returns the height used
      function say(g, P, str, x, y, w, size) {
        size = size || 3.2;
        const ls = wrapText(g, str, w, size);
        ls.forEach((l, i) => g.text(l, x, y + size + i * size * 1.35, { size, c: P.textCol, free: true }));
        return ls.length * size * 1.35 + 1.5;
      }
      const cutStyle = { c: '#9a9a9a', w: 0.2, dash: [1.6, 1.2] };
      // the area of A left after a band of height h at the top
      const below = (A, h) => ({ x: A.x, y: A.y + h, w: A.w, h: A.h - h });

      // well-spread random points in W x H: even (dart throwing), random, clustered
      function sitesIn(r, n, W, H, kind, margin) {
        margin = margin || 0;
        const S = [];
        if (kind === 'even') {
          const d0 = 0.75 * Math.sqrt(W * H / n), d2 = d0 * d0;
          for (let t = 0; t < n * 60 && S.length < n; t++) { const p = [margin + r() * (W - 2 * margin), margin + r() * (H - 2 * margin)]; if (S.every(q => (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 > d2)) S.push(p); }
        } else if (kind === 'clustered') {
          const C = []; const nc = 3 + Math.floor(r() * 4);
          for (let i = 0; i < nc; i++) C.push([W * (0.15 + 0.7 * r()), H * (0.15 + 0.7 * r())]);
          const sd = Math.sqrt(W * H) * 0.12;
          while (S.length < n) { const c = C[Math.floor(r() * C.length)]; const a = r() * 2 * PI, q = sd * Math.sqrt(-2 * Math.log(1 - r() * 0.999)); const p = [c[0] + q * Math.cos(a), c[1] + q * Math.sin(a)]; if (p[0] > margin && p[0] < W - margin && p[1] > margin && p[1] < H - margin) S.push(p); }
        }
        while (S.length < n) S.push([margin + r() * (W - 2 * margin), margin + r() * (H - 2 * margin)]);
        return S;
      }
      // merge equal cells of a grid into row runs: one path of rectangles per value
      function gridRuns(grid, nx, ny, x0, y0, cw, ch, colourOf, D, extra) {
        const by = {};
        for (let y = 0; y < ny; y++) {
          let x = 0;
          while (x < nx) {
            const v = grid[y * nx + x]; let e = x + 1;
            while (e < nx && grid[y * nx + e] === v) e++;
            const col = colourOf(v);
            if (col) (by[col] = by[col] || []).push(`M${F(x0 + x * cw)} ${F(y0 + y * ch)}H${F(x0 + e * cw)}V${F(y0 + (y + 1) * ch)}H${F(x0 + x * cw)}Z`);
            x = e;
          }
        }
        Object.keys(by).forEach(col => D.path(by[col].join(''), Object.assign({ f: col, s: col, w: Math.min(cw, ch) * 0.06, abs: 1 }, extra || {})));
      }
      // the lines between cells of different value (a colouring sheet of a grid picture), merged into runs
      function gridEdges(grid, nx, ny, x0, y0, cw, ch, outer) {
        let d = '';
        for (let y = 0; y <= ny; y++) {
          let x = 0;
          while (x < nx) {
            const diff = xx => (y === 0 || y === ny) ? !!outer : grid[(y - 1) * nx + xx] !== grid[y * nx + xx];
            if (!diff(x)) { x++; continue; }
            let e = x + 1; while (e < nx && diff(e)) e++;
            d += segD(x0 + x * cw, y0 + y * ch, x0 + e * cw, y0 + y * ch); x = e;
          }
        }
        for (let x = 0; x <= nx; x++) {
          let y = 0;
          while (y < ny) {
            const diff = yy => (x === 0 || x === nx) ? !!outer : grid[yy * nx + x - 1] !== grid[yy * nx + x];
            if (!diff(y)) { y++; continue; }
            let e = y + 1; while (e < ny && diff(e)) e++;
            d += segD(x0 + x * cw, y0 + y * ch, x0 + x * cw, y0 + e * ch); y = e;
          }
        }
        return d;
      }
      // marching squares on a value grid (nx x ny samples spanning W x H) at one level, as path data
      function isoD(val, nx, ny, W, H, L) {
        const dx = W / (nx - 1), dy = H / (ny - 1);
        let d = '';
        for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
          const v = [val[j * nx + i], val[j * nx + i + 1], val[(j + 1) * nx + i + 1], val[(j + 1) * nx + i]];
          const P0 = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], pts = [];
          for (let e = 0; e < 4; e++) { const a = v[e], b = v[(e + 1) % 4]; if ((a < L) !== (b < L)) { const t = (L - a) / (b - a), p = P0[e], q = P0[(e + 1) % 4]; pts.push([(p[0] + t * (q[0] - p[0])) * dx, (p[1] + t * (q[1] - p[1])) * dy]); } }
          for (let k = 0; k + 1 < pts.length; k += 2) d += segD(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1]);
        }
        return d;
      }

      /* ======================= Mathematics and computer-made patterns ======================= */

      /* ---------- 680 Voronoi cells ---------- */
      defTemplate(680, 'voronoi-pattern', 'Voronoi cells', CAT,
        'From mathematics (Voronoi, 1908); seen in giraffe skin and dried mud. Every point of the page belongs to the nearest of a set of seed points. Choose the number of seeds and their spread; prints in colour or as a colouring sheet.',
        [pInt('vorN', 'Number of seed points', 60, 5, 400), pSel('vorSpread', 'Spread of the seeds', 'even', [['even', 'Even'], ['random', 'Random'], ['clustered', 'In clusters']]), PAL, MONO, pBool('vorDots', 'Show the seed points', true), SEED],
        (g, P, A) => {
          const V = mmView(A), r = rng(P.seed, 680), S = sitesIn(r, P.vorN, V.W, V.H, P.vorSpread, 0.5), D = Doc(), pal = palOf(P);
          S.forEach((p, i) => {
            let pg = [[0, 0], [V.W, 0], [V.W, V.H], [0, V.H]];
            for (let j = 0; j < S.length && pg.length > 2; j++) { if (j === i) continue; const q = S[j]; pg = clipHP(pg, q[0] - p[0], q[1] - p[1], (q[0] * q[0] + q[1] * q[1] - p[0] * p[0] - p[1] * p[1]) / 2); }
            D.poly(pg, { f: P.mono ? WHITE : pal[Math.floor(r() * pal.length)], s: INK, w: P.mono ? 0.6 : 0.45 });
          });
          if (P.vorDots) D.path(S.map(p => circD(p[0], p[1], 0.7)).join(''), { f: INK });
          render(g, D, V);
        });

      /* ---------- 681 Delaunay triangulation ---------- */
      function delaunay(pts) {
        const n = pts.length, A2 = pts.concat([[-1e5, -1e5], [1e5, -1e5], [0, 1e5]]);
        const circ = t => {
          const a = A2[t[0]], b = A2[t[1]], c = A2[t[2]], d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]));
          const ux = ((a[0] ** 2 + a[1] ** 2) * (b[1] - c[1]) + (b[0] ** 2 + b[1] ** 2) * (c[1] - a[1]) + (c[0] ** 2 + c[1] ** 2) * (a[1] - b[1])) / d;
          const uy = ((a[0] ** 2 + a[1] ** 2) * (c[0] - b[0]) + (b[0] ** 2 + b[1] ** 2) * (a[0] - c[0]) + (c[0] ** 2 + c[1] ** 2) * (b[0] - a[0])) / d;
          return { v: t, x: ux, y: uy, r2: (a[0] - ux) ** 2 + (a[1] - uy) ** 2 };
        };
        let T = [circ([n, n + 1, n + 2])];
        for (let i = 0; i < n; i++) {
          const p = A2[i], bad = [], keep = [];
          T.forEach(t => ((p[0] - t.x) ** 2 + (p[1] - t.y) ** 2 < t.r2 ? bad : keep).push(t));
          const E = new Map();
          bad.forEach(t => [[0, 1], [1, 2], [2, 0]].forEach(([u, v]) => { const a = t.v[u], b = t.v[v], k = Math.min(a, b) * 100000 + Math.max(a, b); E.set(k, E.has(k) ? null : [a, b]); }));
          T = keep;
          E.forEach(e => { if (e) T.push(circ([e[0], e[1], i])); });
        }
        return T.filter(t => t.v.every(i => i < n)).map(t => t.v);
      }
      const GRADS = { sunset: ['#f2d49b', '#d9795a', '#9c2f1e', '#3c3046'], sea: ['#e6f2ef', '#8fc1c9', '#3f7fa3', '#1f3350'], forest: ['#e9e4b8', '#9fbf74', '#4f7a43', '#23392a'], grey: ['#f2f2f2', '#b9b9b9', '#6f6f6f', '#2b2b2b'] };
      const GRAD = pSel('grad', 'Colour gradient', 'sunset', [['sunset', 'Sunset'], ['sea', 'Sea'], ['forest', 'Forest'], ['grey', 'Greys']]);
      defTemplate(681, 'delaunay', 'Delaunay triangulation (low-poly)', CAT,
        'From mathematics (Delaunay, 1934) and computer graphics: points joined into triangles so that no point lies inside another triangle’s circle, then shaded. Choose the number of points and the colour gradient.',
        [pInt('delN', 'Number of points', 120, 10, 600), GRAD, MONO, pBool('delDots', 'Show the points', false), SEED],
        (g, P, A) => {
          const V = mmView(A), r = rng(P.seed, 681), W = V.W, H = V.H, pts = [[0, 0], [W, 0], [W, H], [0, H]];
          const nb = Math.max(2, Math.round(Math.sqrt(P.delN) / 2));
          for (let i = 1; i < nb; i++) { const jx = (r() - 0.5) * W / nb * 0.5, jy = (r() - 0.5) * H / nb * 0.5; pts.push([i * W / nb + jx, 0], [i * W / nb - jx, H], [0, i * H / nb + jy], [W, i * H / nb - jy]); }
          sitesIn(r, P.delN, W, H, 'even', Math.min(W, H) * 0.02).forEach(p => pts.push(p));
          const T = delaunay(pts), D = Doc(), stops = GRADS[P.grad] || GRADS.sunset;
          T.forEach(t => {
            const cx = (pts[t[0]][0] + pts[t[1]][0] + pts[t[2]][0]) / 3, cy = (pts[t[0]][1] + pts[t[1]][1] + pts[t[2]][1]) / 3;
            const col = ramp(stops, (cx / W * 0.4 + cy / H * 0.6) + (r() - 0.5) * 0.12);
            D.poly(t.map(i => pts[i]), P.mono ? { f: WHITE, s: INK, w: 0.45 } : { f: col, s: col, w: 0.25, abs: 1 });
          });
          if (P.delDots) D.path(pts.map(p => circD(p[0], p[1], 0.6)).join(''), { f: INK });
          render(g, D, V);
        });

      /* ---------- 682 Random circle packing ---------- */
      defTemplate(682, 'circle-packing', 'Random circle packing', CAT,
        'From mathematics and generative art: circles placed at random, each growing until it touches its neighbours. Choose the largest and smallest sizes and the gap; prints in colour or as a colouring sheet.',
        [pLen('cpMax', 'Largest circle (radius)', 20, 4, 60), pLen('cpMin', 'Smallest circle (radius)', 2, 0.8, 10), pLen('cpGap', 'Gap between circles', 0.8, 0, 4), PAL, MONO, pBool('cpRings', 'Rings inside the big circles', false), SEED],
        (g, P, A) => {
          const V = mmView(A), r = rng(P.seed, 682), W = V.W, H = V.H, mx = Math.max(P.cpMin, P.cpMax), mn = Math.min(P.cpMin, P.cpMax), gap = P.cpGap;
          const cs = Math.max(mx, 4), gx = Math.ceil(W / cs) + 1, gy = Math.ceil(H / cs) + 1, grid = Array.from({ length: gx * gy }, () => []), C = [];
          const tries = Math.min(60000, Math.round(W * H / (mn * mn) * 3));
          for (let t = 0; t < tries && C.length < 6000; t++) {
            const x = r() * W, y = r() * H;
            let m = Math.min(mx, x, W - x, y, H - y);
            if (m < mn) continue;
            const i0 = Math.floor(x / cs), j0 = Math.floor(y / cs), reach = Math.ceil((m + mx + gap) / cs);
            for (let j = Math.max(0, j0 - reach); j <= Math.min(gy - 1, j0 + reach) && m >= mn; j++) for (let i = Math.max(0, i0 - reach); i <= Math.min(gx - 1, i0 + reach); i++) {
              for (const c of grid[j * gx + i]) { m = Math.min(m, Math.hypot(c[0] - x, c[1] - y) - c[2] - gap); if (m < mn) break; }
              if (m < mn) break;
            }
            if (m >= mn) { const c = [x, y, m]; C.push(c); grid[j0 * gx + i0].push(c); }
          }
          const D = Doc(), pal = palOf(P);
          C.forEach(c => {
            D.circle(c[0], c[1], c[2], { f: P.mono ? WHITE : pal[Math.floor(r() * pal.length)], s: INK, w: P.mono ? 0.5 : 0.4 });
            if (P.cpRings && c[2] > 6) { let d = ''; for (let q = c[2] - 2.5; q > 1; q -= 2.5) d += circD(c[0], c[1], q); D.path(d, { s: INK, w: 0.3 }); }
          });
          render(g, D, V);
        });

      /* ---------- 683 Reaction-diffusion ---------- */
      const RD_KINDS = { spots: [0.0367, 0.0649], stripes: [0.055, 0.062], maze: [0.029, 0.057], mixed: null };
      const RD_COLS = { leopard: ['#efe2c4', '#5a3a24'], zebra: ['#f4f1ea', '#1d1d1d'], coral: ['#f6e3d8', '#c4553f'], sea: ['#e3eef2', '#1f4e6e'] };
      defTemplate(683, 'reaction-diffusion', 'Reaction–diffusion (Turing spots and stripes)', CAT,
        'From mathematics (Turing, 1952): two simulated chemicals spread and react until spots or stripes appear, as on a leopard or a zebrafish. Choose spots, stripes, a maze or a page that changes from spots to stripes; prints in colour or as a colouring sheet.',
        [pSel('rdKind', 'Pattern', 'mixed', [['spots', 'Spots'], ['stripes', 'Stripes'], ['maze', 'Maze'], ['mixed', 'Spots turning into stripes']]), pSel('rdCol', 'Colours', 'leopard', [['leopard', 'Leopard'], ['zebra', 'Zebra'], ['coral', 'Coral'], ['sea', 'Sea']]),
          pSel('rdSize', 'Size of the spots', 'medium', [['small', 'Small'], ['medium', 'Medium'], ['large', 'Large']]), MONO, SEED],
        (g, P, A) => {
          const V = mmView(A), cell = { small: 1.6, medium: 2.2, large: 3 }[P.rdSize] || 2.2;
          let nx = Math.max(16, Math.round(V.W / cell)), ny = Math.max(16, Math.round(V.H / cell));
          const scl = Math.min(1, Math.sqrt(11000 / (nx * ny))); nx = Math.max(16, Math.round(nx * scl)); ny = Math.max(16, Math.round(ny * scl));
          const N = nx * ny, r = rng(P.seed, 683);
          let Aa = new Float32Array(N).fill(1), B = new Float32Array(N), A2 = new Float32Array(N), B2 = new Float32Array(N);
          for (let k = 0; k < Math.round(N / 80); k++) { const cx = Math.floor(r() * nx), cy = Math.floor(r() * ny); for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) { const i = ((cy + y + ny) % ny) * nx + (cx + x + nx) % nx; B[i] = 1; Aa[i] = 0.5; } }
          const Fx = new Float32Array(nx), Kx = new Float32Array(nx), kind = RD_KINDS[P.rdKind];
          for (let x = 0; x < nx; x++) {
            if (kind) { Fx[x] = kind[0]; Kx[x] = kind[1]; }
            else { const t = Math.min(1, Math.max(0, (x / nx - 0.25) / 0.5)); Fx[x] = 0.0367 + t * (0.055 - 0.0367); Kx[x] = 0.0649 + t * (0.062 - 0.0649); }
          }
          const Da = 0.45, Db = 0.225;
          for (let it = 0; it < 3000; it++) {
            for (let y = 0; y < ny; y++) {
              const yu = ((y + ny - 1) % ny) * nx, yd = ((y + 1) % ny) * nx, yc = y * nx;
              for (let x = 0; x < nx; x++) {
                const xl = (x + nx - 1) % nx, xr = (x + 1) % nx, i = yc + x;
                const la = 0.2 * (Aa[yu + x] + Aa[yd + x] + Aa[yc + xl] + Aa[yc + xr]) + 0.05 * (Aa[yu + xl] + Aa[yu + xr] + Aa[yd + xl] + Aa[yd + xr]) - Aa[i];
                const lb = 0.2 * (B[yu + x] + B[yd + x] + B[yc + xl] + B[yc + xr]) + 0.05 * (B[yu + xl] + B[yu + xr] + B[yd + xl] + B[yd + xr]) - B[i];
                const a = Aa[i], b = B[i], abb = a * b * b;
                A2[i] = a + Da * la - abb + Fx[x] * (1 - a);
                B2[i] = b + Db * lb + abb - (Kx[x] + Fx[x]) * b;
              }
            }
            let t = Aa; Aa = A2; A2 = t; t = B; B = B2; B2 = t;
          }
          // three times finer, smoothly in between, for clean edges
          const up = 3, mx = nx * up, my = ny * up, U = new Float32Array(mx * my);
          for (let y = 0; y < my; y++) for (let x = 0; x < mx; x++) {
            const fx = x / up, fy = y / up, i0 = Math.floor(fx), j0 = Math.floor(fy), tx = fx - i0, ty = fy - j0, i1 = (i0 + 1) % nx, j1 = (j0 + 1) % ny;
            U[y * mx + x] = (B[j0 * nx + i0] * (1 - tx) + B[j0 * nx + i1] * tx) * (1 - ty) + (B[j1 * nx + i0] * (1 - tx) + B[j1 * nx + i1] * tx) * ty;
          }
          const D = Doc(), cols = RD_COLS[P.rdCol] || RD_COLS.leopard, cw = V.W / mx, ch = V.H / my;
          if (P.mono) {
            D.path(isoD(U, mx, my, V.W, V.H, 0.22), { s: INK, w: 0.45, cap: 'round' });
            D.rect(0, 0, V.W, V.H, { s: INK, w: 0.5 });
          } else {
            D.rect(0, 0, V.W, V.H, { f: cols[0] });
            const gr = new Uint8Array(mx * my); for (let i = 0; i < gr.length; i++) gr[i] = U[i] > 0.22 ? 1 : 0;
            gridRuns(gr, mx, my, 0, 0, cw, ch, v => v ? cols[1] : null, D);
          }
          render(g, D, V);
        });

      /* ---------- 684 Flow field ---------- */
      defTemplate(684, 'flow-field', 'Flow field', CAT,
        'From generative art, like fluid flow and wind maps: evenly spaced lines that follow a smooth, invisible current. Choose the swirliness, line spacing and length.',
        [pNum('ffSwirl', 'Swirliness', 1.2, 0.2, 3, 0.1), pLen('ffSp', 'Line spacing', 3, 1.2, 10), pSel('ffLen', 'Line length', 'long', [['short', 'Short'], ['medium', 'Medium'], ['long', 'Long']]),
          pBool('ffAccent', 'Some lines in red', true), pLen('ffW', 'Line weight', 0.35, 0.1, 1.5), SEED],
        (g, P, A) => {
          const V = mmView(A), nz = makeNoise(P.seed * 31 + 684), r = rng(P.seed, 684), W = V.W, H = V.H, sp = P.ffSp;
          const sc = 1 / 70, ang = (x, y) => nz(x * sc, y * sc, 3) * 2 * PI * P.ffSwirl * 2;
          const cs = sp * 0.75, G = Math.ceil(W / cs) + 1, GH = Math.ceil(H / cs) + 1, occ = new Int32Array(G * GH).fill(-1);
          const maxSteps = { short: 30, medium: 80, long: 400 }[P.ffLen] || 400, step = sp * 0.4;
          const seeds = []; for (let y = sp / 2; y < H; y += sp) for (let x = sp / 2; x < W; x += sp) seeds.push([x + (r() - 0.5) * sp * 0.6, y + (r() - 0.5) * sp * 0.6, r()]);
          seeds.sort((a, b) => a[2] - b[2]);
          const cell = (x, y) => Math.floor(y / cs) * G + Math.floor(x / cs);
          let d = '', dr = '', id = 0;
          for (const s of seeds) {
            if (s[0] < 0 || s[1] < 0 || s[0] >= W || s[1] >= H || occ[cell(s[0], s[1])] >= 0) continue;
            id++;
            const half = dir => {
              const out = []; let x = s[0], y = s[1];
              for (let k = 0; k < maxSteps; k++) {
                const a = ang(x, y); x += Math.cos(a) * step * dir; y += Math.sin(a) * step * dir;
                if (x < 0 || x >= W || y < 0 || y >= H) break;
                const c = occ[cell(x, y)]; if (c >= 0 && c !== id) break;
                out.push([x, y]);
              }
              return out;
            };
            const pts = half(-1).reverse().concat([[s[0], s[1]]], half(1));
            if (pts.length < 6) continue;
            pts.forEach(p => { occ[cell(p[0], p[1])] = id; });
            const str = lineD(pts);
            if (P.ffAccent && id % 7 === 0) dr += str; else d += str;
          }
          const D = Doc();
          D.path(d, { s: INK, w: P.ffW, cap: 'round' }); D.path(dr, { s: RED, w: P.ffW * 1.3, cap: 'round' });
          render(g, D, V);
        });

      /* ---------- 685 Topographic contour lines ---------- */
      defTemplate(685, 'contours', 'Topographic contour lines', CAT,
        'From cartography: lines of equal height over imaginary hills and valleys, every fifth line bolder as on a real map. A finished design (template 123 is blank contour paper to draw on). Choose the terrain and the contour interval.',
        [pSel('ctTerrain', 'Terrain', 'hills', [['hills', 'Rolling hills'], ['mountain', 'One big mountain'], ['valley', 'A river valley'], ['islands', 'Islands in the sea']]),
          pSel('ctInt', 'Contour interval', 'medium', [['fine', 'Fine (many lines)'], ['medium', 'Medium'], ['coarse', 'Coarse (few lines)']]),
          pSel('ctCol', 'Colours', 'map', [['map', 'Map brown'], ['ink', 'Black ink'], ['blue', 'Blue']]), SEED],
        (g, P, A) => {
          const r = rng(P.seed, 685), nz = makeNoise(P.seed * 13 + 685), W = A.w, H = A.h, S = Math.max(W, H);
          const hills = [];
          if (P.ctTerrain === 'mountain') hills.push([0.5, 0.5, 0.32, 1.6]);
          const nh = { hills: 9, mountain: 4, valley: 6, islands: 7 }[P.ctTerrain] || 8;
          for (let i = 0; i < nh; i++) hills.push([r(), r(), 0.08 + r() * 0.14, (P.ctTerrain === 'hills' && r() < 0.25 ? -0.5 : 1) * (0.35 + r() * 0.6)]);
          const f = (x, y) => {
            const u = (x - A.x) / W, v = (y - A.y) / H;
            let h = 0;
            for (const b of hills) { const dx = (u - b[0]) * W / S, dy = (v - b[1]) * H / S; h += b[3] * Math.exp(-(dx * dx + dy * dy) / (2 * b[2] * b[2])); }
            if (P.ctTerrain === 'valley') { const cx = 0.5 + 0.18 * Math.sin(v * 5 + P.seed); h += Math.abs(u - cx) * 2.2 - 0.3; }
            if (P.ctTerrain === 'islands') h -= 0.45;
            return h + (nz(u * 4, v * 4, 4) - 0.5) * 0.35;
          };
          const step = { fine: 0.045, medium: 0.07, coarse: 0.11 }[P.ctInt] || 0.07, levels = [];
          for (let L = -0.8; L < 2.6; L += step) levels.push(L);
          const nx = Math.min(220, Math.round(W / 1.1)), ny = Math.min(320, Math.round(H / 1.1));
          const segs = contourSegs(f, A, nx, ny, levels);
          const col = { map: ['#9a6a3a', '#6e4524'], ink: ['#555555', INK], blue: ['#4f86b0', '#1f4e8c'] }[P.ctCol] || ['#9a6a3a', '#6e4524'];
          const i0 = levels.findIndex(L => L >= 0);
          g.layer('Contours', () => {
            segs.forEach((s, li) => { if (!s.length) return; const idx = li - i0, bold = idx % 5 === 0; g.lines(s, { c: (P.ctTerrain === 'islands' && idx < 0) ? '#5d8fb5' : col[bold ? 1 : 0], w: bold ? 0.55 : 0.25, cap: 'round' }); });
            if (P.ctTerrain === 'islands') g.lines(segs[i0] || [], { c: col[1], w: 0.8, cap: 'round' });
          });
        });

      /* ---------- 686 Cellular automaton ---------- */
      function caGrid(rule, nx, ny, start, r, wrap) {
        const gr = new Uint8Array(nx * ny);
        if (start === 'random') for (let x = 0; x < nx; x++) gr[x] = r() < 0.5 ? 1 : 0; else gr[Math.floor(nx / 2)] = 1;
        for (let y = 1; y < ny; y++) for (let x = 0; x < nx; x++) {
          const l = x > 0 ? gr[(y - 1) * nx + x - 1] : (wrap ? gr[y * nx - 1] : 0), c = gr[(y - 1) * nx + x], rr = x < nx - 1 ? gr[(y - 1) * nx + x + 1] : (wrap ? gr[(y - 1) * nx] : 0);
          gr[y * nx + x] = (rule >> (l * 4 + c * 2 + rr)) & 1;
        }
        return gr;
      }
      defTemplate(686, 'rule-30', 'Cellular automaton (Rule 30)', CAT,
        'From mathematics and computing (Wolfram, 1983): each row of cells is made from the row above by one simple rule; a single black cell grows into the whole pattern. Choose the rule number (0 to 255) and the starting row; also a pencil worksheet with an answer key.',
        HEADP('Grow the pattern').concat([pInt('caRule', 'Rule number', 30, 0, 255), pSel('caStart', 'Starting row', 'single', [['single', 'One black cell'], ['random', 'Random cells']]), pLen('caCell', 'Cell size', 2.5, 1, 10),
          pSel('caMode', 'Print', 'pattern', [['pattern', 'The pattern'], ['sheet', 'A worksheet to fill in']]), pBool('caKey', 'Worksheet: add an answer-key page', true), pSel('caCol', 'Colour', 'ink', [['ink', 'Black'], ['red', 'Red'], ['blue', 'Blue']]), SEED]),
        (g, P, A0, local, { pageIdx }) => {
          const rule = Math.max(0, Math.min(255, Math.round(P.caRule))), r = rng(P.seed, 686), col = { ink: INK, red: RED, blue: BLUE }[P.caCol] || INK;
          if (P.caMode !== 'sheet') {
            const cs = P.caCell, nx = Math.max(3, Math.floor(A0.w / cs)), ny = Math.max(2, Math.floor(A0.h / cs));
            const V = { k: 1, W: nx * cs, H: ny * cs, x0: A0.x + (A0.w - nx * cs) / 2, y0: A0.y + (A0.h - ny * cs) / 2 }, D = Doc();
            gridRuns(caGrid(rule, nx, ny, P.caStart, r, true), nx, ny, 0, 0, cs, cs, v => v ? col : null, D);
            render(g, D, V);
            return;
          }
          const key = P.caKey && pageIdx % 2 === 1, A = top(g, P, A0, key ? '(answer key)' : '');
          // the rule table: the eight cases and what each makes
          const tw = Math.min(A.w / 8, 22), bs = tw / 4.2, ty = A.y + 2, tx0 = A.x + (A.w - tw * 8) / 2;
          g.text(TX('Rule {1}', rule), A.x, ty + 3, { size: 3.4, bold: true, c: P.textCol });
          const tY = ty + 6;
          for (let k = 0; k < 8; k++) {
            const pat3 = 7 - k, x = tx0 + k * tw + (tw - 3 * bs) / 2;
            for (let b = 0; b < 3; b++) { const on = (pat3 >> (2 - b)) & 1; g.rect(x + b * bs, tY, bs, bs, { c: INK, w: 0.25 }, on ? col : null); }
            g.rect(x + bs, tY + bs + 1, bs, bs, { c: INK, w: 0.25 }, ((rule >> pat3) & 1) ? col : null);
          }
          let y = tY + 2 * bs + 4;
          y += say(g, P, 'Each square comes from the three squares above it. Find those three in the rule table and copy the square shown under them. The squares past the edge count as white.', A.x, y, A.w, 3.1);
          const cs = Math.max(4, P.caCell * 2.4), nx0 = Math.floor(A.w / cs), nx = nx0 % 2 ? nx0 : nx0 - 1, ny = Math.max(3, Math.floor((A.y + A.h - y - 2) / cs));
          const gx = A.x + (A.w - nx * cs) / 2, gr = caGrid(rule, nx, ny, P.caStart, r);
          const segs = [];
          for (let i = 0; i <= nx; i++) segs.push([gx + i * cs, y, gx + i * cs, y + ny * cs]);
          for (let j = 0; j <= ny; j++) segs.push([gx, y + j * cs, gx + nx * cs, y + j * cs]);
          for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (gr[j * nx + i] && (j === 0 || key)) g.fillRect(gx + i * cs, y + j * cs, cs, cs, j === 0 ? col : '#c0392b', j === 0 ? 1 : 0.85);
          g.lines(segs, { c: '#8a8a8a', w: 0.2 });
          g.rect(gx, y, nx * cs, ny * cs, { c: INK, w: 0.4 });
        }, { pages: P => P.caMode === 'sheet' && P.caKey ? 2 : 1 });

      /* ---------- 687 Abelian sandpile ---------- */
      defTemplate(687, 'sandpile', 'Abelian sandpile', CAT,
        'From physics and mathematics (Bak, Tang and Wiesenfeld, 1987): grains of sand dropped on one square; any square with four grains topples one onto each neighbour. Coloured by 0, 1, 2 or 3 grains. Choose the number of grains; prints in colour or as a colouring sheet.',
        [pSel('spN', 'Grains dropped', '20000', [['2000', '2 000'], ['8000', '8 000'], ['20000', '20 000'], ['40000', '40 000']]), pSel('spCol', 'Colours', 'night', [['night', 'Night and gold'], ['sea', 'Sea'], ['fire', 'Fire'], ['greys', 'Greys']]), MONO],
        (g, P, A) => {
          const N = +P.spN || 20000, W = Math.ceil(Math.sqrt(N / 2.0)) * 2 + 9, c0 = (W >> 1) * W + (W >> 1), gr = new Int32Array(W * W), seen = new Uint8Array(W * W);
          gr[c0] = N; seen[c0] = 1;
          const st = [c0];
          while (st.length) {
            const i = st.pop(); if (gr[i] < 4) continue;
            const q = gr[i] >> 2; gr[i] -= q * 4;
            for (const j of [i - 1, i + 1, i - W, i + W]) { gr[j] += q; seen[j] = 1; if (gr[j] >= 4) st.push(j); }
          }
          let lo = W, hi = 0; for (let i = 0; i < W * W; i++) if (seen[i]) { const x = i % W; lo = Math.min(lo, x); hi = Math.max(hi, x); }
          const n = hi - lo + 1, v = new Int8Array(n * n);
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y + lo) * W + x + lo; v[y * n + x] = seen[i] ? gr[i] : -1; }
          const V = fitView(A, n, n), D = Doc();
          const cols = { night: ['#2f3550', '#4f8a8b', '#e9c46a', '#9c2f1e'], sea: ['#0b3954', '#087e8b', '#bfd7ea', '#ff5a5f'], fire: ['#3d0c02', '#9c2f1e', '#e36414', '#fbb02d'], greys: ['#222222', '#666666', '#aaaaaa', '#eeeeee'] }[P.spCol] || ['#2f3550', '#4f8a8b', '#e9c46a', '#9c2f1e'];
          if (P.mono) D.path(gridEdges(v, n, n, 0, 0, 1, 1, false), { s: INK, w: Math.max(0.15, 0.3 / V.k) / 1, cap: 'square' });
          else gridRuns(v, n, n, 0, 0, 1, 1, k => k < 0 ? null : cols[k], D);
          if (P.mono) D.ops[0].st.w = 0.3 / V.k;
          render(g, D, V);
        });

      /* ---------- 688 Pentomino tiling ---------- */
      const PENTO_SOL = { '10x6': ['LVPPPILVPPYILVVVYILLZYYIZZZXYIZFXXXWFFFXWWUUFWWTUNNTTTUUNNNT', 'ZZVVVIYZUUVIYZZUVIYYUUFIYWWFFIWWPPFFWXPPPTXXXTTTLXNNNTLLLLNN', 'UULLLLUWWFFLUUWWFFIPPWFYIPPXYYIPXXXYIZZXTYIZTTTVZZNNTVNNNVVV', 'YFVVVIYFFFVIYYFZVIYZZZNITZUUNITTTUNNTXUUWNXXXWWPLXWWPPLLLLPP', 'FIIIIIFFFXLLTFXXXLTTTXNLTPPPNLZPPNNWZZZNWWUUZWWVUYYYYVUUYVVV'],
        '12x5': ['VLLLLVLUUIVVVUINNUUITNNNITTTXITFXXXFFFXYFWWYYWWZZYWPPZYPPPZZ', 'IFVVVIFFFVINFXVINXXXINNXWPPNWWPPWWTPZTTTYZZZTYYUZUYLUUUYLLLL', 'FLLLLFFFXLZFXXXZZZXPNWZPPNWWPPNNWWTINTTTIYUUTIYYUVIYUUVIYVVV', 'NNVVVTNNNVTTTXVTFXXXFFFXWZZFWWIZWWYIZZYYILPPYILPPYILUPULLUUU', 'ZZUUUYZUFUYZZFFYYFFTYNTTTINWWTINNWWILNXWILXXXILVXPLLVPPVVVPP'],
        '15x4': ['LUUYLUYYLUUYLLXYWXXXWWXIZWWIZZZIFFZINFFINFPPNNPPVNPTVTTTVVVT', 'WPPPWWPPIWWFIFFFIUFUIUUUIXLLXXXLYXTLYYTLYTTTYNZZNNZVNZZVNVVV', 'YNLLYNNLYYNLYXNLXXXWIXWWIWWTITTTIZZTIZPPZZPPVVVPVFUUVFFUFFUU', 'VPPPVPPYVVVYIWYYIWWYIZWWIZZZIFNZFFNNTFFNTTTNTXLLXXXLUXULUUUL', 'FVVVFFFVYFXVYXXXYYXZYZZZIZPPIWPPIWWPITWWITUUTTTUNNUULNNNLLLL'],
        '20x3': ['VVVVZZVZYZZYWYYWWYTWWTTTTFFFFNLFNLNNLNILLIPPIPPIPXIXXXUXUUUU', 'VVVVLLVNLNNLNFLNFFFFTTTTWWTYWWYYWYZZYZIZZIPPIPPIPXIXXXUXUUUU'] };
      const PENTO_COL = { F: '#e3b3a3', I: '#a9c4cf', L: '#d8c58f', N: '#c9d6b4', P: '#b9b0cf', T: '#e8c9a0', U: '#9fbfa8', V: '#d6a77a', W: '#c7a2b4', X: '#b7c98a', Y: '#8fb3c9', Z: '#e0a96d' };
      defTemplate(688, 'pentomino', 'Pentomino tiling', CAT,
        'From recreational mathematics (Golomb, 1953): all twelve pentominoes, each made of five squares, fitted into a rectangle. Choose the rectangle (6×10, 5×12, 4×15, 3×20) and a solution; also a puzzle sheet with a few pieces placed and the others to cut out (template 265 has the plain 6×10 set).',
        [pSel('ptRect', 'Rectangle', '10x6', [['10x6', '6 × 10'], ['12x5', '5 × 12'], ['15x4', '4 × 15'], ['20x3', '3 × 20']]), pInt('ptSol', 'Solution number', 1, 1, 20),
          pSel('ptMode', 'Print', 'tiling', [['tiling', 'The tiling'], ['puzzle', 'Puzzle: board and pieces to cut out, then the answer']]), pBool('ptLetters', 'Letter names on the pieces', false), MONO],
        (g, P, A, local) => {
          const list = PENTO_SOL[P.ptRect] || PENTO_SOL['10x6'], k = (Math.max(1, P.ptSol) - 1), sol = list[k % list.length], sym = Math.floor(k / list.length) % 4;
          const rows = +P.ptRect.split('x')[0], cols = 60 / rows;
          // stored short side across; lay it with the long side across the page's long side, flipped by the solution number
          let at = (x, y) => sol[y * cols + x], W = cols, H = rows;
          const wide = A.w > A.h;
          if (wide) { const a0 = at; at = (x, y) => a0(y, x); W = rows; H = cols; }
          const a1 = at; at = (x, y) => a1(sym & 1 ? W - 1 - x : x, sym & 2 ? H - 1 - y : y);
          const drawBoard = (B, cs, show, x0, y0) => {
            const D = Doc(); let thin = '', thick = '';
            for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
              const v = at(x, y), X = x * cs, Y = y * cs;
              if (show(v)) D.rect(X, Y, cs, cs, { f: P.mono ? WHITE : PENTO_COL[v], s: P.mono ? 'none' : PENTO_COL[v], w: 0.1 });
              const sv = show(v);
              const seg = (ax, ay, bx, by, other) => { const s = segD(ax, ay, bx, by); if (sv && other !== v) thick += s; else if (sv || show(other)) { if (other !== v) thick += s; else thin += s; } else thin += s; };
              seg(X + cs, Y, X + cs, Y + cs, x < W - 1 ? at(x + 1, y) : '#');
              seg(X, Y + cs, X + cs, Y + cs, y < H - 1 ? at(x, y + 1) : '#');
              if (x === 0) seg(X, Y, X, Y + cs, '#'); if (y === 0) seg(X, Y, X + cs, Y, '#');
            }
            D.path(thin, { s: INK, w: 0.2, a: 0.45 }); D.path(thick, { s: INK, w: 0.7, cap: 'round' });
            if (P.ptLetters) for (const ch of 'FILNPTUVWXYZ') { let sx = 0, sy = 0, n = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (at(x, y) === ch && show(ch)) { sx += x; sy += y; n++; } if (n) D.text(ch, (sx / n + 0.5) * cs, (sy / n + 0.5) * cs + cs * 0.14, { size: cs * 0.45, bold: true, align: 'center', c: INK, free: true }); }
            render(g, D, { k: 1, W: W * cs, H: H * cs, x0, y0 }, { clip: false, layer: 'Board' });
          };
          if (P.ptMode !== 'puzzle' || local === 1) {
            const cs = Math.min(A.w / W, A.h / H);
            drawBoard(A, cs, () => true, A.x + (A.w - W * cs) / 2, A.y + (A.h - H * cs) / 2);
            return;
          }
          // puzzle: three pieces placed on the board, the other nine to cut out below
          const given = 'FILNPTUVWXYZ'.split('').filter(ch => ((k * 7 + ch.charCodeAt(0)) % 4) === 0).slice(0, 3);
          if (given.length < 2) given.push('X', 'I');
          const cs = Math.min(A.w / W, A.h * 0.42 / H, 18);
          drawBoard(A, cs, v => given.includes(v), A.x + (A.w - W * cs) / 2, A.y);
          const yTop = A.y + H * cs + 6, rest = 'FILNPTUVWXYZ'.split('').filter(ch => !given.includes(ch));
          g.text('Cut out the pieces and fill the rectangle. Pieces may be turned and flipped.', A.x, yTop, { size: 3.2, c: P.textCol });
          const cells = fitCells({ x: A.x, y: yTop + 3, w: A.w, h: A.y + A.h - yTop - 3 }, rest.length, 1, 3);
          rest.forEach((ch, i) => {
            const c = cells[i]; if (!c) return;
            const sq = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (at(x, y) === ch) sq.push([x, y]);
            const mx = Math.min(...sq.map(p => p[0])), my = Math.min(...sq.map(p => p[1])), bw = Math.max(...sq.map(p => p[0])) - mx + 1, bh = Math.max(...sq.map(p => p[1])) - my + 1;
            const s = Math.min(cs, c.w / bw, c.h / bh), ox = c.x + (c.w - bw * s) / 2, oy = c.y + (c.h - bh * s) / 2;
            sq.forEach(([x, y]) => g.rect(ox + (x - mx) * s, oy + (y - my) * s, s, s, { c: '#777777', w: 0.2 }, P.mono ? null : PENTO_COL[ch]));
            const has = (x, y) => sq.some(p => p[0] === x && p[1] === y), segs = [];
            sq.forEach(([x, y]) => { const X = ox + (x - mx) * s, Y = oy + (y - my) * s; if (!has(x, y - 1)) segs.push([X, Y, X + s, Y]); if (!has(x, y + 1)) segs.push([X, Y + s, X + s, Y + s]); if (!has(x - 1, y)) segs.push([X, Y, X, Y + s]); if (!has(x + 1, y)) segs.push([X + s, Y, X + s, Y + s]); });
            g.lines(segs, { c: INK, w: 0.6 });
          });
        }, { pages: P => P.ptMode === 'puzzle' ? 2 : 1 });

      /* ---------- 689 Random walk paths ---------- */
      defTemplate(689, 'random-walk', 'Random walk paths', CAT,
        'From probability (Pearson, 1905) and Brownian motion: each path takes one step at a time in a random direction. Choose the number of walkers, the steps, and whether they move on a grid or at any angle.',
        [pInt('rwN', 'Walkers', 5, 1, 12), pInt('rwSteps', 'Steps for each walker', 3000, 50, 8000), pSel('rwMode', 'Moves', 'grid', [['grid', 'On a grid (four directions)'], ['angle', 'At any angle']]),
          pLen('rwStep', 'Step length', 3, 0.5, 8), pSel('rwStart', 'Start', 'centre', [['centre', 'All from the centre'], ['spread', 'Spread over the page']]), pBool('rwGrid', 'Faint grid behind', false), SEED],
        (g, P, A) => {
          const V = mmView(A), W = V.W, H = V.H, st = P.rwStep, D = Doc();
          const cols = [INK, RED, '#3f6f8a', '#5f7a3a', '#b0812a', '#7a4f9c', '#c0601e', '#2f7a4f', '#8a2f6f', '#4f5f9c', '#9c6f2f', '#2f8a8a'];
          if (P.rwGrid) { let d = ''; for (let x = (W / 2) % st; x <= W; x += st) d += segD(x, 0, x, H); for (let y = (H / 2) % st; y <= H; y += st) d += segD(0, y, W, y); D.path(d, { s: '#cfcfcf', w: 0.12 }); }
          const starts = [];
          for (let k = 0; k < P.rwN; k++) {
            const r = rng(P.seed * 31 + k, 689);
            let x = W / 2, y = H / 2;
            if (P.rwStart === 'spread') { x = W * (0.15 + 0.7 * r()); y = H * (0.15 + 0.7 * r()); if (P.rwMode === 'grid') { x = W / 2 + Math.round((x - W / 2) / st) * st; y = H / 2 + Math.round((y - H / 2) / st) * st; } }
            starts.push([x, y]);
            const pts = [[x, y]];
            for (let i = 0; i < P.rwSteps; i++) {
              let dx, dy;
              if (P.rwMode === 'grid') { const m = Math.floor(r() * 4); dx = [st, -st, 0, 0][m]; dy = [0, 0, st, -st][m]; }
              else { const a = r() * 2 * PI; dx = st * Math.cos(a); dy = st * Math.sin(a); }
              if (x + dx < 0.5 || x + dx > W - 0.5) dx = -dx;
              if (y + dy < 0.5 || y + dy > H - 0.5) dy = -dy;
              x += dx; y += dy; pts.push([x, y]);
            }
            D.path(lineD(pts), { s: cols[k % cols.length], w: 0.45, a: 0.85, join: 'round' });
          }
          starts.forEach(p => D.circle(p[0], p[1], 1.3, { f: WHITE, s: INK, w: 0.5 }));
          render(g, D, V);
        });

      /* ---------- 690 Diffusion-limited aggregation ---------- */
      defTemplate(690, 'dla', 'Diffusion-limited aggregation', CAT,
        'From physics (Witten and Sander, 1981), like frost, coral and lightning: wandering particles stick when they touch the cluster, growing branches. Choose the number of particles and the stickiness.',
        [pInt('dlaN', 'Particles', 3000, 300, 6000), pNum('dlaStick', 'Stickiness', 1, 0.1, 1, 0.05), pSel('dlaCol', 'Colours', 'fire', [['fire', 'Ember (dark centre, gold tips)'], ['ice', 'Frost (blues)'], ['ink', 'Black ink']]), pSel('dlaStart', 'Grows from', 'seed', [['seed', 'One seed in the middle'], ['line', 'The bottom edge (like coral)']]), SEED],
        (g, P, A) => {
          const r = rng(P.seed, 690), N = Math.round(P.dlaN), line = P.dlaStart === 'line';
          const Wd = line ? Math.round(Math.sqrt(N) * 3.4) + 10 : Math.round(Math.pow(N, 0.6) * 2.4) + 60, Hd = line ? Math.round(Wd * Math.max(0.8, Math.min(1.6, A.h / A.w))) + 40 : Wd;
          const occ = new Uint8Array(Wd * Hd), segs = [], c0x = Wd >> 1, c0y = Hd >> 1;
          if (line) for (let x = 0; x < Wd; x++) occ[(Hd - 1) * Wd + x] = 1; else occ[c0y * Wd + c0x] = 1;
          let maxR = 2, top = Hd - 1, guard = 0;
          const limit = N * 3000, stick = +P.dlaStick;
          for (let n = 0; n < N && guard < limit; n++) {
            let x, y;
            const launch = () => {
              if (line) { x = 1 + Math.floor(r() * (Wd - 2)); y = Math.max(1, top - 4); }
              else { const a = r() * 2 * PI, R = maxR + 3; x = Math.round(c0x + R * Math.cos(a)); y = Math.round(c0y + R * Math.sin(a)); }
            };
            launch();
            let stuck = false;
            for (let s = 0; s < 40000 && !stuck && guard < limit; s++) {
              guard++;
              // far from the cluster: one long jump instead of many small steps
              const ddx = x - c0x, ddy = y - c0y, far = line ? top - y - 3 : Math.sqrt(ddx * ddx + ddy * ddy) - maxR - 3;
              if (far > 2) {
                const a = r() * 2 * PI; x = Math.round(x + far * Math.cos(a)); y = Math.round(y + far * Math.sin(a));
              } else { const m = (r() * 4) | 0; if (m === 0) x++; else if (m === 1) x--; else if (m === 2) y++; else y--; }
              if (line) { x = ((x - 1) % (Wd - 2) + (Wd - 2)) % (Wd - 2) + 1; if (y < Math.max(1, top - 80)) { launch(); continue; } if (y > Hd - 2) y = Hd - 2; }
              else { const dx = x - c0x, dy = y - c0y; if (dx * dx + dy * dy > (maxR * 2.5 + 30) ** 2 || x < 1 || y < 1 || x > Wd - 2 || y > Hd - 2) { launch(); continue; } }
              const i = y * Wd + x;
              if (occ[i]) continue;
              let par = -1;
              if (occ[i + 1]) par = i + 1; else if (occ[i - 1]) par = i - 1; else if (occ[i + Wd]) par = i + Wd; else if (occ[i - Wd]) par = i - Wd;
              if (par >= 0 && r() <= stick) {
                occ[i] = 1; segs.push([x, y, par % Wd, Math.floor(par / Wd)]); stuck = true;
                if (line) top = Math.min(top, y); else maxR = Math.max(maxR, Math.hypot(x - c0x, y - c0y));
                if (!line && maxR > Wd / 2 - 4) n = N;
                if (line && top < 6) n = N;
              }
            }
          }
          // crop to the cluster
          let bx0 = Wd, by0 = Hd, bx1 = 0, by1 = 0;
          segs.forEach(q => { bx0 = Math.min(bx0, q[0], q[2]); by0 = Math.min(by0, q[1], q[3]); bx1 = Math.max(bx1, q[0], q[2]); by1 = Math.max(by1, q[1], q[3]); });
          if (line) { bx0 = 0; bx1 = Wd - 1; by1 = Hd - 1; }
          if (!segs.length) { bx0 = by0 = 0; bx1 = Wd - 1; by1 = Hd - 1; }
          segs.forEach(q => { q[0] -= bx0 - 1; q[2] -= bx0 - 1; q[1] -= by0 - 1; q[3] -= by0 - 1; });
          const cw0 = bx1 - bx0 + 3, ch0 = by1 - by0 + 3;
          const V = fitView(A, cw0, ch0), D = Doc();
          const cols = { fire: [INK, '#5a2a22', RED, '#c8642e', '#d9a23a'], ice: ['#1f3350', '#2f5f8a', '#4f86b0', '#7fb0d0', '#a9d0e6'], ink: [INK, INK, INK, INK, INK] }[P.dlaCol] || [INK];
          const per = Math.ceil(segs.length / cols.length) || 1;
          cols.forEach((c, k) => D.path(segs.slice(k * per, (k + 1) * per).map(q => segD(q[0] + 0.5, q[1] + 0.5, q[2] + 0.5, q[3] + 0.5)).join(''), { s: c, w: Math.max(0.35, 0.55 * V.k) / V.k, cap: 'round' }));
          if (line) D.rect(0, ch0 - 2, cw0, 2, { f: cols[0] });
          render(g, D, V);
        });

      /* ---------- 691 Stippling ---------- */
      function stippleDark(kind) {
        // darkness 0..1 over a 100 x 100 box (y down), light from the upper left
        const L = [-0.5, -0.6, 0.62], ln = Math.hypot(L[0], L[1], L[2]);
        const shadow = (x, y, cx, cy, rx, ry) => { const ex = (x - cx) / rx, ey = (y - cy) / ry, e2 = ex * ex + ey * ey; return e2 < 1 ? 0.7 * (1 - e2 * 0.6) : 0; };
        if (kind === 'sphere') return (x, y) => {
          const dx = (x - 46) / 30, dy = (y - 44) / 30, d2 = dx * dx + dy * dy;
          if (d2 < 1) { const z = Math.sqrt(1 - d2), lam = (dx * L[0] + dy * L[1] + z * L[2]) / ln; return Math.min(0.97, 0.03 + 0.92 * Math.pow(1 - Math.max(0, lam), 1.6) + (d2 > 0.92 ? 0.3 : 0)); }
          return shadow(x, y, 58, 80, 34, 8);
        };
        if (kind === 'cube') return (x, y) => {
          // isometric cube: top light, left medium, right dark
          const p = (u, v) => [50 + u * 26 * 0.866, 50 + v * 26];
          if (inPoly(x, y, [p(0, -1), p(1, -0.5), p(0, 0), p(-1, -0.5)])) return 0.08;
          if (inPoly(x, y, [p(-1, -0.5), p(0, 0), p(0, 1), p(-1, 0.5)])) return 0.42 + 0.12 * ((y - 37) / 40);
          if (inPoly(x, y, [p(0, 0), p(1, -0.5), p(1, 0.5), p(0, 1)])) return 0.78 + 0.1 * ((x - 50) / 22);
          return shadow(x, y, 72, 84, 30, 7);
        };
        if (kind === 'cylinder') return (x, y) => {
          const cx = 50, rx = 22, t = 22, b = 76, ry = 7;
          const ex = (x - cx) / rx;
          if (Math.abs(ex) <= 1) {
            const ty = (y - t) / ry, inTop = ex * ex + ty * ty <= 1;
            if (inTop) return 0.1;
            const yb = b + ry * Math.sqrt(1 - ex * ex);
            if (y >= t && y <= yb) { const lam = Math.max(0, -0.6 * ex + 0.8 * Math.sqrt(1 - ex * ex)); return Math.min(0.95, 0.06 + 0.85 * Math.pow(1 - lam, 1.4)); }
          }
          return shadow(x, y, 64, 84, 32, 7);
        };
        // a heart
        return (x, y) => {
          const X = (x - 50) / 36, Y = -(y - 48) / 36, t = X * X + Y * Y - 1;
          if (t * t * t - X * X * Y * Y * Y <= 0) { const d = Math.hypot(X + 0.35, Y - 0.35); return Math.min(0.95, 0.1 + 0.55 * d); }
          return shadow(x, y, 56, 90, 34, 6);
        };
      }
      function stippleOutline(kind, D, sx, sy, w) {
        const X = x => x * sx, Y = y => y * sy;
        if (kind === 'sphere') { D.ellipse(X(46), Y(44), 30 * sx, 30 * sy, 0, { s: INK, w }); D.ellipse(X(58), Y(80), 34 * sx, 8 * sy, 0, { s: INK, w: w * 0.6, dash: [1, 1] }); }
        else if (kind === 'cube') { const c = [50, 50], s = 26, h = 0.866 * s; const p = (u, v) => [X(c[0] + u * h), Y(c[1] + v * s)]; D.poly([p(0, -1), p(1, -0.5), p(1, 0.5), p(0, 1), p(-1, 0.5), p(-1, -0.5)], { s: INK, w }); D.path(lineD([p(-1, -0.5), p(0, 0), p(1, -0.5)]) + lineD([p(0, 0), p(0, 1)]), { s: INK, w }); }
        else if (kind === 'cylinder') { D.ellipse(X(50), Y(22), 22 * sx, 7 * sy, 0, { s: INK, w }); D.path(segD(X(28), Y(22), X(28), Y(76)) + segD(X(72), Y(22), X(72), Y(76)) + `M${F(X(28))} ${F(Y(76))}A${F(22 * sx)} ${F(7 * sy)} 0 0 0 ${F(X(72))} ${F(Y(76))}`, { s: INK, w }); }
        else { const pts = []; for (let k = 0; k <= 120; k++) { const t = k / 120 * 2 * PI; pts.push([X(50 + 36 * Math.pow(Math.sin(t), 3) * 1.0), Y(48 - 36 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17)]); } D.poly(pts, { s: INK, w }); }
      }
      defTemplate(691, 'stippling', 'Stippling', CAT,
        'From engraving, pen illustration and computer stipple art: shade made only of dots, more dots where it is darker. Choose the dot size and density and the object (sphere, cube, cylinder or heart); or print the outline and a tone scale to stipple yourself.',
        [pSel('stObj', 'Object', 'sphere', [['sphere', 'Sphere'], ['cube', 'Cube'], ['cylinder', 'Cylinder'], ['heart', 'Heart']]), pLen('stDot', 'Dot size', 0.5, 0.2, 1.5), pNum('stDens', 'Density', 1, 0.3, 2, 0.1),
          pSel('stMode', 'Print', 'done', [['done', 'Stippled for you'], ['outline', 'Outline and tone scale, to stipple yourself']]), SEED],
        (g, P, A) => {
          const sz = Math.min(A.w, A.h), V = fitView(A, 100, 100 * (P.stMode === 'outline' ? 1.25 : 1)), D = Doc(), dark = stippleDark(P.stObj);
          const k = V.k, rd = P.stDot / 2 / k;
          if (P.stMode === 'outline') {
            stippleOutline(P.stObj, D, 1, 1, 0.5 / k);
            // tone scale: four boxes from light to dark
            const r = rng(P.seed, 691), by = 104, bw = 22;
            for (let b = 0; b < 4; b++) {
              const x0 = 3 + b * 24.5, tone = [0.12, 0.35, 0.6, 0.85][b], pts = [], md = (P.stDot * 1.15) / k;
              D.rect(x0, by, bw, 16, { s: INK, w: 0.35 / k });
              if (b < 2) for (let t = 0; t < 4000 && pts.length < 2000; t++) { const x = x0 + r() * bw, y = by + r() * 16; if (r() > tone * P.stDens) continue; if (pts.every(p => (p[0] - x) ** 2 + (p[1] - y) ** 2 > md * md)) pts.push([x, y]); }
              D.path(pts.map(p => circD(p[0], p[1], rd)).join(''), { f: INK });
            }
            D.text(TX('Copy the first two boxes, then shade the last two darker.'), 3, by + 21, { size: 3, c: P.textCol });
            render(g, D, V, { clip: false });
            return;
          }
          const r = rng(P.seed, 691), md = Math.max(0.35, P.stDot * 1.05) / k * Math.sqrt(1 / P.stDens) * 1.15, md2 = md * md, G = Math.ceil(100 / md) + 2, grid = new Array(G * G);
          const acc = [], tries = Math.min(400000, Math.round(100 * 100 / (md * md) * 8));
          for (let t = 0; t < tries; t++) {
            const x = r() * 100, y = r() * 100, dv = dark(x, y);
            if (r() > Math.pow(dv, 1.5)) continue;
            const gx = Math.floor(x / md), gy = Math.floor(y / md); let ok = true;
            for (let j = gy - 1; j <= gy + 1 && ok; j++) for (let i = gx - 1; i <= gx + 1 && ok; i++) { const c = grid[j * G + i]; if (c) for (const p of c) if ((p[0] - x) ** 2 + (p[1] - y) ** 2 < md2) { ok = false; break; } }
            if (!ok) continue;
            const p = [x, y]; acc.push(p); (grid[gy * G + gx] = grid[gy * G + gx] || []).push(p);
          }
          D.path(acc.map(p => circD(p[0], p[1], rd)).join(''), { f: INK });
          render(g, D, V);
          return I18N.T('{1} dots.', acc.length);
        });

      /* ---------- 692 Halftone dots ---------- */
      function halftonePic(kind) {
        if (kind === 'sphere') return (x, y) => { const dx = (x - 0.45) / 0.3, dy = (y - 0.45) / 0.3, d2 = dx * dx + dy * dy; if (d2 < 1) { const z = Math.sqrt(1 - d2); return Math.min(0.95, 0.05 + 0.9 * (1 - Math.max(0, (-0.5 * dx - 0.55 * dy + 0.67 * z)))); } return 0.12 + 0.1 * y; };
        if (kind === 'moon') return (x, y) => { const d = Math.hypot(x - 0.5, y - 0.45); if (d < 0.28) { const cr = Math.hypot(x - 0.42, y - 0.38) < 0.06 || Math.hypot(x - 0.6, y - 0.55) < 0.05 || Math.hypot(x - 0.55, y - 0.32) < 0.035 ? 0.35 : 0.1; return cr; } return 0.85 + 0.1 * Math.sin(x * 40) * Math.sin(y * 37) * 0.3; };
        if (kind === 'gradient') return (x, y) => Math.min(0.97, Math.max(0.03, y * 0.6 + x * 0.35));
        return (x, y) => { // sunset over hills
          const hill = 0.64 + 0.09 * Math.sin(x * 7 + 1) + 0.04 * Math.sin(x * 19);
          if (y > hill) return 0.92 - (1 - y) * 0.6;
          const sd = Math.hypot(x - 0.64, y - 0.38);
          if (sd < 0.13) return 0.04;
          const sky = 0.78 - (y / hill) * 0.62;
          return Math.max(0.08, sky - Math.max(0, 1 - (sd - 0.13) / 0.1) * 0.25);
        };
      }
      defTemplate(692, 'halftone', 'Halftone dots', CAT,
        'From printing (1880s newspapers onward): a picture printed with dots on a slanted grid, bigger dots making darker shades. Choose the grid spacing, the angle, the dot shape and the picture.',
        [pSel('htPic', 'Picture', 'sunset', [['sunset', 'Sunset over hills'], ['sphere', 'Lit sphere'], ['moon', 'Moon in the night sky'], ['gradient', 'Smooth gradient']]), pLen('htSp', 'Grid spacing', 3.5, 1.2, 10), pDeg('htAng', 'Grid angle', 45, 0, 90, 1),
          pSel('htShape', 'Dot shape', 'circle', [['circle', 'Circles'], ['square', 'Squares'], ['line', 'Lines']]), pSel('htCol', 'Ink', 'ink', [['ink', 'Black'], ['cyan', 'Cyan'], ['magenta', 'Magenta'], ['brown', 'Sepia']])],
        (g, P, A) => {
          const V = mmView(A), W = V.W, H = V.H, sp = P.htSp, a = P.htAng * PI / 180, ca = Math.cos(a), sa = Math.sin(a), pic = halftonePic(P.htPic), S = Math.max(W, H);
          const col = { ink: INK, cyan: '#1a8fc4', magenta: '#c2307a', brown: '#6e4524' }[P.htCol] || INK, D = Doc();
          const n = Math.ceil(Math.hypot(W, H) / sp / 2) + 2, cx = W / 2, cy = H / 2;
          let d = '';
          for (let i = -n; i <= n; i++) {
            if (P.htShape === 'line') {
              // a line screen: each line thick where it is dark
              const up = [], dn = [];
              for (let j = -n * 2; j <= n * 2; j++) {
                const t = j * sp / 2, x = cx + i * sp * -sa + t * ca, y = cy + i * sp * ca + t * sa;
                if (x < -sp || x > W + sp || y < -sp || y > H + sp) continue;
                const v = pic(Math.min(1, Math.max(0, x / S + (S - W) / 2 / S)), Math.min(1, Math.max(0, y / S + (S - H) / 2 / S))), h = sp * 0.48 * v;
                up.push([x + sa * h, y - ca * h]); dn.push([x - sa * h, y + ca * h]);
              }
              if (up.length > 1) d += polyD(up.concat(dn.reverse()));
              continue;
            }
            for (let j = -n; j <= n; j++) {
              const x = cx + (i * ca - j * sa) * sp, y = cy + (i * sa + j * ca) * sp;
              if (x < -sp || x > W + sp || y < -sp || y > H + sp) continue;
              const v = pic(Math.min(1, Math.max(0, x / S + (S - W) / 2 / S)), Math.min(1, Math.max(0, y / S + (S - H) / 2 / S)));
              if (P.htShape === 'square') { const h = sp * 0.5 * Math.sqrt(v); if (h > 0.08) d += polyD([[x + (ca - sa) * h, y + (sa + ca) * h], [x + (-ca - sa) * h, y + (-sa + ca) * h], [x + (-ca + sa) * h, y + (-sa - ca) * h], [x + (ca + sa) * h, y + (sa - ca) * h]]); }
              else { const rad = sp * 0.62 * Math.sqrt(v); if (rad > 0.08) d += circD(x, y, rad); }
            }
          }
          D.path(d, { f: col });
          render(g, D, V);
        });

      /* ---------- 693 Julia and Mandelbrot sets ---------- */
      const JULIA_C = { dendrite: [-0.8, 0.156], rabbit: [-0.123, 0.745], siegel: [-0.391, -0.587], dragon: [-0.835, -0.2321], spiral: [0.285, 0.01], marco: [-0.75, 0.11] };
      const MAND_AT = { whole: [-0.6, 0, 1], seahorse: [-0.7453, 0.1127, 60], elephant: [0.2822, 0.0105, 40], spiral: [-0.7436, 0.1318, 300], mini: [-1.7686, 0.0017, 25] };
      const FR_PALS = { autumn: ['#fdfaf2', '#f1e3c2', '#e2c08a', '#d08d55', '#b0532f', '#7d2a1e', '#4a1f1a'], ocean: ['#fdfaf2', '#e3ecee', '#bfd3dc', '#8fb0c2', '#5d84a0', '#36587a', '#1f3350'], rainbow: ['#fdfaf2', '#f6d365', '#f9a03f', '#e8505b', '#9b5de5', '#3a86ff', '#06d6a0'], greys: ['#ffffff', '#e0e0e0', '#bdbdbd', '#999999', '#757575', '#505050', '#303030'] };
      defTemplate(693, 'julia-mandelbrot', 'Julia and Mandelbrot sets', CAT,
        'From mathematics (Julia and Fatou, 1918; Mandelbrot, 1980): points coloured by how quickly a simple repeated sum runs away; the black ones never do. The Mandelbrot set is the map of every Julia set. Choose which set, the constant c for a Julia set (named ones or your own), where to zoom into the Mandelbrot set, and the colour bands; also prints as a colouring sheet.',
        [pSel('frSet', 'Set', 'julia', [['julia', 'Julia set'], ['mandel', 'Mandelbrot set']]),
          pSel('frC', 'Julia: the constant c', 'dendrite', [['dendrite', 'Lightning (−0.8 + 0.156i)'], ['rabbit', 'Douady rabbit (−0.123 + 0.745i)'], ['siegel', 'Siegel disc (−0.391 − 0.587i)'], ['dragon', 'Dragon (−0.835 − 0.232i)'], ['spiral', 'Spirals (0.285 + 0.01i)'], ['marco', 'San Marco (−0.75 + 0.11i)'], ['own', 'My own (below)']]),
          pNum('frRe', 'My own c: real part', -0.7, -2, 2, 0.001), pNum('frIm', 'My own c: imaginary part', 0.27, -2, 2, 0.001),
          pSel('frAt', 'Mandelbrot: where to look', 'whole', [['whole', 'The whole set'], ['seahorse', 'Seahorse valley'], ['elephant', 'Elephant valley'], ['spiral', 'A deep spiral'], ['mini', 'A tiny copy of the set'], ['own', 'My own centre (below)']]),
          pNum('frX', 'My own centre: real part', -0.75, -2.5, 1.5, 0.0001), pNum('frY', 'My own centre: imaginary part', 0.1, -1.5, 1.5, 0.0001), pNum('frZoom', 'My own centre: zoom', 20, 1, 5000, 1),
          pInt('frBands', 'Colour bands', 6, 2, 12), pSel('frPal', 'Colours', 'autumn', [['autumn', 'Autumn'], ['ocean', 'Ocean'], ['rainbow', 'Rainbow'], ['greys', 'Greys']]),
          pSel('frRes', 'Fineness', 'medium', [['coarse', 'Coarse (quick)'], ['medium', 'Medium'], ['fine', 'Fine']]), MONO],
        (g, P, A) => {
          const julia = P.frSet !== 'mandel', cs = { coarse: 1.4, medium: 0.9, fine: 0.6 }[P.frRes] || 0.9;
          let nx = Math.max(20, Math.round(A.w / cs)), ny = Math.max(20, Math.round(A.h / cs));
          const sc = Math.min(1, Math.sqrt(160000 / (nx * ny))); nx = Math.round(nx * sc); ny = Math.round(ny * sc);
          let cx, cy, span, c = null;
          if (julia) { c = P.frC === 'own' ? [P.frRe, P.frIm] : (JULIA_C[P.frC] || JULIA_C.dendrite); cx = 0; cy = 0; span = 3.2; }
          else { const at = P.frAt === 'own' ? [P.frX, P.frY, P.frZoom] : (MAND_AT[P.frAt] || MAND_AT.whole); cx = at[0]; cy = at[1]; span = 3 / Math.max(1, at[2]); }
          const unit = span / Math.min(nx, ny), maxIt = Math.min(600, Math.round(90 + 40 * Math.log2(3.2 / span + 1)));
          const val = new Float32Array((nx + 1) * (ny + 1)), bands = Math.max(2, Math.round(P.frBands));
          // smooth escape value at each grid corner; inside = a large value
          for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
            const px = cx + (i - nx / 2) * unit, py = cy - (j - ny / 2) * unit;
            let x = julia ? px : 0, y = julia ? py : 0; const ax = julia ? c[0] : px, ay = julia ? c[1] : py;
            let it = 0, m = 0;
            while (it < maxIt && (m = x * x + y * y) < 256) { const t = x * x - y * y + ax; y = 2 * x * y + ay; x = t; it++; }
            val[j * (nx + 1) + i] = it >= maxIt ? 1e6 : Math.sqrt(Math.max(0, it + 1 - Math.log(Math.log(Math.max(m, 1.0001)) / 2 / Math.LN2) / Math.LN2) / maxIt);
          }
          // band limits: spread so that each band covers part of the picture
          const finite = []; for (let i = 0; i < val.length; i += 7) if (val[i] < 1e5) finite.push(val[i]);
          finite.sort((a, b) => a - b);
          const lim = []; for (let b = 1; b < bands; b++) lim.push(finite.length ? finite[Math.min(finite.length - 1, Math.floor(finite.length * (1 - Math.pow(1 - b / bands, 1.6))))] : b / bands);
          lim.push(1e5);
          const V = { k: A.w / nx, W: nx, H: ny, x0: A.x, y0: A.y }; V.k = Math.min(A.w / nx, A.h / ny); V.x0 = A.x + (A.w - nx * V.k) / 2; V.y0 = A.y + (A.h - ny * V.k) / 2;
          const D = Doc(), pal = FR_PALS[P.frPal] || FR_PALS.autumn;
          if (P.mono) {
            const vv = Float32Array.from(val, v => Math.min(v, 2));
            let d = ''; lim.forEach(L => { d += isoD(vv, nx + 1, ny + 1, nx, ny, Math.min(L, 1.5)); });
            D.path(d, { s: INK, w: 0.35 / V.k, cap: 'round' });
            D.rect(0, 0, nx, ny, { s: INK, w: 0.5 / V.k });
          } else {
            const gr = new Uint8Array(nx * ny);
            for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const v = val[j * (nx + 1) + i]; let b = 0; while (b < lim.length - 1 && v >= lim[b]) b++; gr[j * nx + i] = v >= 1e5 ? 255 : b; }
            const cols = []; for (let b = 0; b < bands; b++) cols.push(ramp(pal, b / (bands - 1)));
            gridRuns(gr, nx, ny, 0, 0, 1, 1, v => v === 255 ? INK : cols[v], D);
          }
          render(g, D, V);
          return julia ? I18N.T('c = {1}', `${F(c[0])} ${c[1] < 0 ? '−' : '+'} ${F(Math.abs(c[1]))}i`) : '';
        });

      /* ---------- 694 Pythagoras tree ---------- */
      defTemplate(694, 'pythagoras-tree', 'Pythagoras tree', CAT,
        'From mathematics (Bosman, 1942): a square sprouts two smaller squares on the sides of a right triangle, again and again. Choose the angle, the depth and the colours; prints as a colouring sheet too.',
        [pDeg('pyAng', 'Angle of the left branch', 38, 15, 75, 1), pInt('pyDepth', 'Depth', 10, 1, 13), pSel('pyCol', 'Colours', 'spring', [['spring', 'Trunk to spring leaves'], ['autumn', 'Trunk to autumn leaves'], ['sea', 'Deep sea to foam'], ['ink', 'Black lines only']]), MONO],
        (g, P, A) => {
          const al = P.pyAng * PI / 180, ca = Math.cos(al), sa = Math.sin(al), Dp = Math.round(P.pyDepth), sq = [];
          const go = (p0, p1, d) => {
            const v = [p1[0] - p0[0], p1[1] - p0[1]], n = [v[1], -v[0]], p3 = [p0[0] + n[0], p0[1] + n[1]], p2 = [p1[0] + n[0], p1[1] + n[1]];
            sq.push([[p0, p1, p2, p3], d]);
            if (d === Dp) return;
            const a = [p3[0] + ca * (ca * v[0] + sa * n[0]), p3[1] + ca * (ca * v[1] + sa * n[1])];
            go(p3, a, d + 1); go(a, p2, d + 1);
          };
          go([0, 0], [1, 0], 0);
          const bb = bbOf(sq.flatMap(s => s[0])), V = fitView(A, bb[2] - bb[0], bb[3] - bb[1]), D = Doc();
          const ends = { spring: ['#6b4a2b', '#9bc46a'], autumn: ['#5a3b24', '#e0a13a'], sea: ['#1f3350', '#bfe3e0'], ink: [WHITE, WHITE] }[P.pyCol] || ['#6b4a2b', '#9bc46a'];
          const by = {};
          sq.forEach(([pts, d]) => { const k = d; (by[k] = by[k] || []).push(polyD(pts.map(p => [p[0] - bb[0], p[1] - bb[1]]))); });
          Object.keys(by).forEach(d => D.path(by[d].join(''), { f: P.mono ? WHITE : mix(ends[0], ends[1], d / Math.max(1, Dp)), s: INK, w: (d < 6 ? 0.45 : 0.25) / V.k, a: P.mono || P.pyCol === 'ink' ? 1 : 0.7 }));
          render(g, D, V, { clip: false });
        });

      /* ---------- 695 Sierpinski carpet ---------- */
      defTemplate(695, 'sierpinski-carpet', 'Sierpiński carpet', CAT,
        'From mathematics (Sierpiński, 1916): a square cut into nine, the middle removed, and the same done to each remaining square. Choose the depth; also a colour-the-levels worksheet that asks how many holes each level has.',
        HEADP('The Sierpiński carpet').concat([pInt('scDepth', 'Depth', 4, 1, 5), pSel('scMode', 'Print', 'pattern', [['pattern', 'The carpet'], ['levels', 'The holes coloured by level'], ['sheet', 'A worksheet: colour the levels and count']]), pSel('scCol', 'Colours', 'red', [['red', 'Red'], ['blue', 'Blue'], ['green', 'Green'], ['ink', 'Black']])]),
        (g, P, A0) => {
          const depth = Math.round(P.scDepth), sheet = P.scMode === 'sheet', A = sheet ? top(g, P, A0) : A0;
          const LV = ['#9c2f1e', '#d9795a', '#e9b949', '#7fa7c9', '#4f8c86'], col = { red: RED, blue: BLUE, green: '#2f6b4f', ink: INK }[P.scCol] || RED;
          let room = A;
          if (sheet) {
            const h = say(g, P, 'Colour the biggest hole with the first colour in the key, the next size of holes with the second, and so on. Then count the holes of each size and fill in the table.', A.x, A.y, A.w, 3.1);
            room = { x: A.x, y: A.y + h + 1, w: A.w, h: A.h - h - 34 };
          }
          const s = Math.min(room.w, room.h), V = { k: 1, W: s, H: s, x0: room.x + (room.w - s) / 2, y0: room.y }, D = Doc(), holes = LV.map(() => '');
          const go = (x, y, sz, k, lv) => { const t = sz / 3; holes[lv] += `M${F(x + t)} ${F(y + t)}h${F(t)}v${F(t)}h${F(-t)}Z`; if (k > 1) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (i !== 1 || j !== 1) go(x + i * t, y + j * t, t, k - 1, lv + 1); };
          go(0, 0, s, depth, 0);
          if (P.scMode === 'pattern') { D.rect(0, 0, s, s, { f: col }); holes.forEach(h => D.path(h, { f: WHITE })); }
          else if (P.scMode === 'levels') { D.rect(0, 0, s, s, { f: '#f4efe4', s: INK, w: 0.4 }); holes.forEach((h, i) => D.path(h, { f: LV[i], s: INK, w: 0.2 })); }
          else { D.rect(0, 0, s, s, { f: WHITE, s: INK, w: 0.5 }); holes.forEach((h, i) => D.path(h, { s: INK, w: Math.max(0.15, 0.5 - i * 0.08) })); }
          render(g, D, V, { clip: false });
          if (sheet) {
            const ty = room.y + s + 6, cw = A.w / (depth + 1);
            g.text('Level', A.x + cw / 2, ty + 4, { size: 3, bold: true, align: 'center', c: P.textCol });
            g.text('Holes', A.x + cw / 2, ty + 13, { size: 3, bold: true, align: 'center', c: P.textCol });
            g.text('Key', A.x + cw / 2, ty + 22, { size: 3, bold: true, align: 'center', c: P.textCol });
            for (let i = 0; i < depth; i++) {
              const x = A.x + (i + 1) * cw;
              g.text(String(i + 1), x + cw / 2, ty + 4, { size: 3.2, align: 'center', c: P.textCol, free: true });
              g.rect(x + 2, ty + 7, cw - 4, 8, { c: P.ink2, w: 0.25 });
              g.rect(x + cw / 2 - 4, ty + 17.5, 8, 6, { c: INK, w: 0.25 }, LV[i]);
            }
          }
        });

      /* ---------- 696 Vicsek fractal and Cantor dust ---------- */
      defTemplate(696, 'vicsek-cantor', 'Vicsek fractal and Cantor dust', CAT,
        'From mathematics (Cantor, 1883; Vicsek, 1983): two square fractals. Keep the middle and the four arms (a cross), or keep only the four corners (dust). Choose which and the depth.',
        [pSel('vcKind', 'Fractal', 'both', [['vicsek', 'Vicsek cross'], ['cantor', 'Cantor dust'], ['both', 'Both, side by side']]), pInt('vcDepth', 'Depth', 3, 1, 5), pSel('vcCol', 'Colours', 'inkred', [['inkred', 'Black and red'], ['blue', 'Blues'], ['green', 'Greens']]), pBool('vcSteps', 'Show the first steps too', true)],
        (g, P, A) => {
          const kinds = P.vcKind === 'both' ? ['vicsek', 'cantor'] : [P.vcKind], cols = { inkred: [INK, RED], blue: [BLUE, '#4f86b0'], green: ['#2f6b4f', '#7a9a3a'] }[P.vcCol] || [INK, RED];
          const keep = { vicsek: [[1, 1], [0, 1], [2, 1], [1, 0], [1, 2]], cantor: [[0, 0], [2, 0], [0, 2], [2, 2]] };
          const depth = Math.round(P.vcDepth), steps = P.vcSteps ? Math.min(depth, 3) : 0;
          const cells = fitCells(A, kinds.length, steps ? 1 / (1 + 0.36) : 1, 8, A.w > A.h ? kinds.length : 1);
          kinds.forEach((kd, ki) => {
            const c = cells[ki]; if (!c) return;
            const big = steps ? Math.min(c.w, c.h / 1.36) : Math.min(c.w, c.h), D = Doc();
            const run = (x0, y0, s, k, col) => { let d = ''; const go = (x, y, sz, kk) => { if (!kk) { d += `M${F(x)} ${F(y)}h${F(sz)}v${F(sz)}h${F(-sz)}Z`; return; } const t = sz / 3; keep[kd].forEach(([i, j]) => go(x + i * t, y + j * t, t, kk - 1)); }; go(x0, y0, s, k); D.path(d, { f: col }); };
            run(0, 0, big, depth, cols[ki % 2]);
            if (steps) { const sm = (big - 3 * 4) / 4; for (let k = 0; k <= steps - 1 && k < 4; k++) { run(k * (sm + 4), big + 5, sm, k, cols[ki % 2]); D.rect(k * (sm + 4), big + 5, sm, sm, { s: '#bbbbbb', w: 0.2 }); } }
            render(g, D, { k: 1, W: big, H: big * 1.36, x0: c.x + (c.w - big) / 2, y0: c.y }, { clip: false });
          });
        });

      /* ---------- 697 Hyperbolic tiling ---------- */
      defTemplate(697, 'hyperbolic', 'Hyperbolic tiling (Poincaré disc)', CAT,
        'From mathematics (Poincaré, 1882; Coxeter): seven-sided tiles, three at every corner, impossible on a flat page, so the disc squeezes infinitely many of them towards its rim. Choose the tile shape {p,q} and the colours; prints as a colouring sheet too.',
        [pSel('hyPQ', 'Tiles {p,q}: p sides, q at each corner', '7,3', [['7,3', '{7,3} seven-sided, three at a corner'], ['5,4', '{5,4} pentagons, four at a corner'], ['4,5', '{4,5} squares, five at a corner'], ['6,4', '{6,4} hexagons, four at a corner'], ['8,3', '{8,3} octagons, three at a corner'], ['3,7', '{3,7} triangles, seven at a corner']]),
          pSel('hyCol', 'Colours', 'rings', [['rings', 'By ring from the centre'], ['two', 'Two colours'], ['sea', 'Sea blues']]), pInt('hyMax', 'Most tiles', 1500, 100, 3000), MONO],
        (g, P, A) => {
          const [p, q] = P.hyPQ.split(',').map(Number), R = Math.min(A.w, A.h) / 2 - 1, cx = A.w / 2, cy = A.h / 2;
          const rv = Math.sqrt(Math.cos(PI / p + PI / q) / Math.cos(PI / p - PI / q));
          const geo = (a, b) => {
            const a2 = a[0] * a[0] + a[1] * a[1]; if (a2 < 1e-12) return null;
            const c = [a[0] / a2, a[1] / a2], d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]));
            if (Math.abs(d) < 1e-9) return null;
            const s = [a, b, c].map(v => v[0] * v[0] + v[1] * v[1]);
            const ux = (s[0] * (b[1] - c[1]) + s[1] * (c[1] - a[1]) + s[2] * (a[1] - b[1])) / d, uy = (s[0] * (c[0] - b[0]) + s[1] * (a[0] - c[0]) + s[2] * (b[0] - a[0])) / d;
            return [ux, uy, Math.hypot(a[0] - ux, a[1] - uy)];
          };
          const refl = (z, gg, a, b) => {
            if (!gg) { const ux = b[0] - a[0], uy = b[1] - a[1], L = Math.hypot(ux, uy), nx = ux / L, ny = uy / L, t = (z[0] - a[0]) * nx + (z[1] - a[1]) * ny; const px = a[0] + t * nx, py = a[1] + t * ny; return [2 * px - z[0], 2 * py - z[1]]; }
            const dx = z[0] - gg[0], dy = z[1] - gg[1], k = gg[2] * gg[2] / (dx * dx + dy * dy); return [gg[0] + dx * k, gg[1] + dy * k];
          };
          const first = []; for (let i = 0; i < p; i++) { const t = 2 * PI * i / p - PI / 2; first.push([rv * Math.cos(t), rv * Math.sin(t)]); }
          const key = Pp => { const c = Pp.reduce((s, v) => [s[0] + v[0], s[1] + v[1]], [0, 0]); return Math.round(c[0] / p * 20000) + ',' + Math.round(c[1] / p * 20000); };
          const seen = new Set([key(first)]), tiles = [[first, 0, 0]], Q = [[first, 0, 0]], maxT = Math.round(P.hyMax);
          while (Q.length && tiles.length < maxT) {
            const [Pp, lay, par] = Q.shift();
            for (let i = 0; i < p; i++) {
              const a = Pp[i], b = Pp[(i + 1) % p], gg = geo(a, b), N = Pp.map(z => refl(z, gg, a, b));
              const k = key(N); if (seen.has(k)) continue; seen.add(k);
              const cm = N.reduce((s, v) => [s[0] + v[0] / p, s[1] + v[1] / p], [0, 0]);
              if (Math.hypot(cm[0], cm[1]) > 0.985) continue;
              tiles.push([N, lay + 1, 1 - par]); Q.push([N, lay + 1, 1 - par]);
            }
          }
          const cols = { rings: [RED, '#e2c08a', '#a9c4cf', '#e8c9a0', '#c9d6b4', '#e3b3a3', '#d8c58f', '#b9b0cf'], two: ['#e9b949', '#1f4e8c'], sea: ['#0b3954', '#087e8b', '#3c91a3', '#7fb7be', '#bfd7ea', '#e0f0f4'] }[P.hyCol] || [RED];
          const D = Doc(), X = z => cx + z[0] * R, Y = z => cy + z[1] * R, by = {};
          tiles.forEach(([Pp, lay, par]) => {
            let d = `M${F(X(Pp[0]))} ${F(Y(Pp[0]))}`;
            for (let i = 0; i < p; i++) {
              const a = Pp[i], b = Pp[(i + 1) % p], gg = geo(a, b);
              if (!gg || gg[2] > 60) { d += `L${F(X(b))} ${F(Y(b))}`; continue; }
              const sw = ((a[0] - gg[0]) * (b[1] - gg[1]) - (a[1] - gg[1]) * (b[0] - gg[0])) > 0 ? 1 : 0;
              d += `A${F(gg[2] * R)} ${F(gg[2] * R)} 0 0 ${sw} ${F(X(b))} ${F(Y(b))}`;
            }
            const ck = P.hyCol === 'two' ? par : lay % cols.length;
            (by[ck] = by[ck] || []).push(d + 'Z');
          });
          if (!P.mono) D.circle(cx, cy, R, { f: '#2f3550' });
          Object.keys(by).forEach(k => D.path(by[k].join(''), { f: P.mono ? WHITE : cols[k % cols.length], s: INK, w: 0.3 }));
          D.circle(cx, cy, R, { s: INK, w: 0.7 });
          render(g, D, mmView(A), { clip: false });
          return I18N.T('{1} tiles.', tiles.length);
        });

      /* ---------- 698 Ulam prime spiral ---------- */
      function sieve(M) { const sv = new Uint8Array(M + 1); sv[0] = sv[1] = 1; for (let i = 2; i * i <= M; i++) if (!sv[i]) for (let j = i * i; j <= M; j += i) sv[j] = 1; return sv; }
      function ulamCells(N) { // number at each cell of an N x N spiral, 1 in the middle, going right then up
        const at = new Int32Array(N * N); let x = (N - 1) >> 1, y = N >> 1, n = 1, len = 1, dir = 0;
        const DX = [1, 0, -1, 0], DY = [0, -1, 0, 1], path = [];
        while (n <= N * N) {
          for (let rep = 0; rep < 2; rep++) { for (let k = 0; k < len && n <= N * N; k++) { if (x >= 0 && y >= 0 && x < N && y < N) { at[y * N + x] = n; path.push([x, y]); } x += DX[dir]; y += DY[dir]; n++; } dir = (dir + 1) % 4; }
          len++;
        }
        return { at, path };
      }
      defTemplate(698, 'ulam-spiral', 'Ulam prime spiral', CAT,
        'From mathematics (Ulam, 1963): the counting numbers wound into a square spiral from the centre, with the primes marked; the primes gather along diagonal lines. Choose the size; also a worksheet with the numbers to find the primes by hand, and its answer key.',
        HEADP('Find the primes on the spiral').concat([pInt('ulN', 'Squares across', 151, 5, 301), pSel('ulMode', 'Print', 'pattern', [['pattern', 'The pattern (primes as dark squares)'], ['numbers', 'With the numbers written in'], ['sheet', 'A worksheet: shade the primes']]),
          pBool('ulPath', 'Draw the spiral path', false), pBool('ulDiag', 'Mark the diagonals richest in primes in red', true), pBool('ulKey', 'Worksheet: add an answer-key page', true), pSel('ulCol', 'Colour of the primes', 'ink', [['ink', 'Black'], ['blue', 'Blue'], ['red', 'Red']])]),
        (g, P, A0, local, { pageIdx }) => {
          const sheet = P.ulMode === 'sheet', key = sheet && P.ulKey && pageIdx % 2 === 1;
          let N = Math.round(P.ulN); if (sheet) N = Math.min(N, 21); if (P.ulMode === 'numbers') N = Math.min(N, 41); if (N % 2 === 0) N++;
          let A = A0;
          if (sheet) { A = top(g, P, A0, key ? '(answer key)' : ''); const h = say(g, P, 'A prime number has exactly two factors: 1 and itself. Shade every prime on the spiral. Start at 1 in the middle and follow the numbers round. What do you notice about where the primes fall?', A.x, A.y, A.w, 3.1); A = below(A, h + 1); }
          const cs = Math.min(A.w, A.h) / N, x0 = A.x + (A.w - N * cs) / 2, y0 = A.y + (A.h - N * cs) / 2;
          const { at, path } = ulamCells(N), sv = sieve(N * N), col = { ink: INK, blue: BLUE, red: RED }[P.ulCol] || INK;
          const D = Doc(), V = { k: 1, W: N * cs, H: N * cs, x0, y0 };
          const showPrimes = !sheet || key, written = sheet || P.ulMode === 'numbers';
          // the diagonals with the most primes (the lines Ulam saw), marked in red
          const diag = new Uint8Array(N * N);
          if (P.ulDiag && !sheet) {
            for (const dir of [1, -1]) {
              const cnt = new Map();
              for (let i = 0; i < N * N; i++) if (!sv[at[i]]) { const x = i % N, y = (i - x) / N, k = dir > 0 ? x - y : x + y; cnt.set(k, (cnt.get(k) || 0) + 1); }
              const best = [...cnt.entries()].sort((a, b) => b[1] - a[1]).slice(0, N >= 41 ? 2 : 1).map(e => e[0]);
              for (let i = 0; i < N * N; i++) if (!sv[at[i]]) { const x = i % N, y = (i - x) / N; if (best.includes(dir > 0 ? x - y : x + y)) diag[i] = 1; }
            }
          }
          if (showPrimes && !written) {
            // primes as round dots a little wider than a square, so that the diagonal lines read at page size
            const rr = cs * (N > 120 ? 0.62 : 0.5); let d = '', dr = '';
            for (let i = 0; i < N * N; i++) if (!sv[at[i]]) { const x = i % N, y = (i - x) / N, c = circD((x + 0.5) * cs, (y + 0.5) * cs, rr); if (diag[i]) dr += c; else d += c; }
            D.path(d, { f: col }); D.path(dr, { f: RED });
          }
          else if (showPrimes) { const gr = new Uint8Array(N * N); for (let i = 0; i < N * N; i++) gr[i] = !sv[at[i]] ? (diag[i] ? 2 : 1) : 0; gridRuns(gr, N, N, 0, 0, cs, cs, v => v === 2 ? '#f2b8a8' : v ? (key ? '#f2b8a8' : shade(col, 0.72)) : null, D, { s: 'none' }); }
          if (written || cs >= 4) { let d = ''; for (let i = 0; i <= N; i++) d += segD(i * cs, 0, i * cs, N * cs) + segD(0, i * cs, N * cs, i * cs); D.path(d, { s: '#9a9a9a', w: written ? 0.2 : 0.1 }); }
          if (P.ulPath || sheet) D.path(lineD(path.map(([x, y]) => [(x + 0.5) * cs, (y + 0.5) * cs])), { s: RED, w: Math.min(0.5, cs * 0.06), a: 0.6, join: 'round' });
          const c = (N - 1) >> 1, cy = N >> 1;
          D.rect(c * cs, cy * cs, cs, cs, { s: RED, w: Math.max(0.3, Math.min(0.8, cs * 0.12)) });
          D.rect(0, 0, N * cs, N * cs, { s: INK, w: 0.4 });
          render(g, D, V, { clip: false });
          if (written) {
            const sz = Math.min(cs * 0.36, 4.2);
            g.layer('Numbers', () => { for (let i = 0; i < N * N; i++) { const x = i % N, y = Math.floor(i / N); g.text(String(at[i]), x0 + (x + 0.5) * cs, y0 + (y + 0.5) * cs + sz * 0.36, { size: sz, align: 'center', c: P.textCol, free: true }); } });
          }
          if (!written && N >= 21) return I18N.T('{1} squares across: numbers 1 to {2}.', N, N * N);
        }, { pages: P => P.ulMode === 'sheet' && P.ulKey ? 2 : 1 });

      /* ======================= Line, doodle and drawing exercises ======================= */

      // parallel lines at an angle over a box, clipped later to a shape
      function hatchLines(bb, angDeg, sp, off) {
        const a = angDeg * PI / 180, ca = Math.cos(a), sa = Math.sin(a), cx = (bb[0] + bb[2]) / 2, cy = (bb[1] + bb[3]) / 2, R = Math.hypot(bb[2] - bb[0], bb[3] - bb[1]) / 2 + sp;
        let d = '';
        for (let t = -R + (off || 0) % sp; t <= R; t += sp) { const px = cx - sa * t, py = cy + ca * t; d += segD(px - ca * R, py - sa * R, px + ca * R, py + sa * R); }
        return d;
      }
      function hatchIn(D, pts, layers, sp, w) {
        const ang = [45, -45, 0, 90, 22.5];
        D.group({ clip: polyD(pts) }, () => { for (let i = 0; i < layers; i++) D.path(hatchLines(bbOf(pts), ang[i % ang.length], sp, i * sp * 0.37), { s: INK, w }); });
      }

      /* ---------- 699 Hatching and cross-hatching ---------- */
      defTemplate(699, 'hatching', 'Hatching and cross-hatching', CAT,
        'From engraving and pen drawing (Europe, 1400s onward): shade with parallel lines, then layers of crossing lines for darker tones. A tone scale to copy and a cube and its shadow to shade. Choose the line spacing and the number of layers; print it shaded as an example or as a practice sheet.',
        HEADP('Hatching and cross-hatching').concat([pLen('haSp', 'Line spacing', 1.6, 0.6, 5), pInt('haLayers', 'Layers in the tone scale', 4, 1, 5), pSel('haMode', 'Print', 'practice', [['example', 'Shaded for you (an example)'], ['practice', 'A practice sheet to shade']]), pLen('haW', 'Line weight', 0.3, 0.1, 1)]),
        (g, P, A0) => {
          const A = top(g, P, A0), practice = P.haMode === 'practice', D = Doc(), V = mmView(A), sp = P.haSp, L = Math.round(P.haLayers), w = P.haW;
          let y = 0;
          // the tone scale: white, then one more layer in each box
          const n = L + 1, gap = 3, bw = Math.min(30, (V.W - gap * (n - 1)) / n), bh = Math.min(24, bw * 0.8), x0 = (V.W - (bw * n + gap * (n - 1))) / 2;
          D.text(TX('Tone scale'), 0, y + 4, { size: 3.4, bold: true, c: P.textCol });
          y += 6;
          for (let row = 0; row < (practice ? 2 : 1); row++) {
            for (let i = 0; i < n; i++) {
              const bx = x0 + i * (bw + gap), b = [[bx, y], [bx + bw, y], [bx + bw, y + bh], [bx, y + bh]];
              if (row === 0) hatchIn(D, b, i, sp, w);
              D.poly(b, { s: INK, w: 0.4 });
            }
            y += bh + 3;
          }
          if (practice) { D.text(TX('Copy the tone scale in the empty boxes, then shade the cube: top light, left side darker, right side darkest, shadow darkest of all.'), 0, y + 3, { size: 3, c: P.textCol }); y += 7; }
          y += 3;
          // the cube and its shadow, as big as the rest of the page allows
          const room = V.H - y, s = Math.min(room / 2.2, V.W / 3.6), cx = V.W * 0.4, cy = y + room * 0.5 - s * 0.15, h = s * 0.866;
          const p = (u, v) => [cx + u * h, cy + v * s];
          const topF = [p(0, -1), p(1, -0.5), p(0, 0), p(-1, -0.5)], left = [p(-1, -0.5), p(0, 0), p(0, 1), p(-1, 0.5)], right = [p(0, 0), p(1, -0.5), p(1, 0.5), p(0, 1)];
          const sh = [p(1, 0.5), p(0, 1), p(1.4, 1.7), p(2.6, 1.0)];
          if (!practice) {
            D.group({ clip: polyD(topF) }, () => D.path(hatchLines(bbOf(topF), 30, sp * 2.2), { s: INK, w }));
            D.group({ clip: polyD(left) }, () => D.path(hatchLines(bbOf(left), 90, sp * 1.4), { s: INK, w }));
            D.group({ clip: polyD(right) }, () => { D.path(hatchLines(bbOf(right), 90, sp), { s: INK, w }); D.path(hatchLines(bbOf(right), 30, sp), { s: INK, w }); });
            hatchIn(D, sh, 3, sp * 0.9, w);
          }
          D.poly(sh, { s: INK, w: 0.3, dash: practice ? [1.5, 1.2] : null });
          [topF, left, right].forEach(f => D.poly(f, { s: INK, w: 0.6, join: 'round' }));
          D.path(segD(cx - s * 1.6, p(0, 1)[1] + s * 0.05, V.W, p(0, 1)[1] + s * 0.05), { s: INK, w: 0.25 });
          // the light
          const lx = V.W * 0.08, ly = y + s * 0.2;
          D.circle(lx, ly, 3.5, { s: INK, w: 0.4 });
          let rays = ''; for (let k = 0; k < 8; k++) { const a = k * PI / 4; rays += segD(lx + 5 * Math.cos(a), ly + 5 * Math.sin(a), lx + 7.5 * Math.cos(a), ly + 7.5 * Math.sin(a)); }
          D.path(rays, { s: INK, w: 0.4, cap: 'round' });
          render(g, D, V, { clip: false });
        });

      /* ---------- 700 Ridge lines ---------- */
      defTemplate(700, 'ridge-lines', 'Ridge lines', CAT,
        'From scientific plots and pen-plotter art: stacked lines lifted by hidden hills, each line hiding the ones behind it, like a radio signal or a famous album cover. Choose the number of lines, the hill height and the roughness.',
        [pInt('rlN', 'Number of lines', 60, 10, 150), pNum('rlHigh', 'Hill height', 1, 0.2, 3, 0.1), pNum('rlRough', 'Roughness', 0.4, 0, 1, 0.05), pSel('rlShape', 'Hills', 'centre', [['centre', 'Gathered in the middle'], ['across', 'All across']]),
          pBool('rlDark', 'White lines on black', false), pLen('rlW', 'Line weight', 0.35, 0.1, 1.2), SEED],
        (g, P, A) => {
          const V = mmView(A), W = V.W, H = V.H, N = Math.round(P.rlN), r = rng(P.seed, 700), D = Doc(), dark = P.rlDark;
          const gapY = H / (N + 6), amp = gapY * 7 * P.rlHigh, mx = W * 0.06;
          const bg = dark ? INK : WHITE, fg = dark ? WHITE : INK;
          if (dark) D.rect(0, 0, W, H, { f: INK });
          for (let k = 0; k < N; k++) {
            const base = (k + 5.5) * gapY, bumps = [];
            for (let b = 0; b < 7; b++) bumps.push([mx + (0.25 + 0.5 * r()) * (W - 2 * mx), W * (0.02 + r() * 0.05), 0.3 + r() * 0.9]);
            const pts = [];
            for (let x = mx; x <= W - mx + 0.01; x += Math.max(0.6, W / 300)) {
              const u = (x - W / 2) / (W / 2 - mx), env = P.rlShape === 'centre' ? Math.exp(-u * u * 3.2) : 0.75;
              let h = bumps.reduce((t, b) => t + b[2] * Math.exp(-((x - b[0]) ** 2) / (2 * b[1] * b[1])), 0) * env;
              h += (r() - 0.5) * P.rlRough * 0.25 * (0.3 + env);
              pts.push([x, base - Math.max(0, h) * amp]);
            }
            D.path(lineD(pts) + `L${F(W - mx)} ${F(H + 2)}L${F(mx)} ${F(H + 2)}Z`, { f: bg });
            D.path(lineD(pts), { s: fg, w: P.rlW, join: 'round' });
          }
          render(g, D, V);
        });

      /* ---------- 701 Continuous-line drawing ---------- */
      const CL_SHAPES = {
        heart: (X, Y) => { X *= 1.3; Y = Y * 1.3 + 0.12; const t = X * X + Y * Y - 1; return t * t * t - X * X * Y * Y * Y <= 0; },
        circle: (X, Y) => X * X + Y * Y <= 0.92,
        star: (X, Y) => inPoly(X, Y, starPts(0, 0.05, 1.05, 0.48, 5, PI / 2).map(p => [p[0], p[1]])),
        house: (X, Y) => inPoly(X, Y, [[-0.75, -0.95], [0.75, -0.95], [0.75, 0.2], [0, 0.95], [-0.75, 0.2]]),
        fish: (X, Y) => (((X + 0.15) / 0.75) ** 2 + (Y / 0.5) ** 2 <= 1) || inPoly(X, Y, [[0.45, 0], [1, 0.45], [1, -0.45]])
      };
      function snakeLoop(shape, C, R, r) {
        const inside = (i, j) => shape((i + 0.5) / C * 2 - 1, -((j + 0.5) / R * 2 - 1));
        const cells = new Uint8Array(C * R); for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) cells[j * C + i] = inside(i, j) ? 1 : 0;
        // start in the middle-most inside cell
        let start = -1, bd = 1e9; for (let i = 0; i < C * R; i++) if (cells[i]) { const x = i % C, y = (i - x) / C, d = (x - C / 2) ** 2 + (y - R / 2) ** 2; if (d < bd) { bd = d; start = i; } }
        if (start < 0) return [];
        const E = new Uint8Array(C * R * 2), vis = new Uint8Array(C * R); vis[start] = 1; const front = [start];
        while (front.length) {
          const fi = Math.floor(r() * front.length), c = front[fi], ci = c % C, cj = (c - ci) / C;
          const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [ci + dx, cj + dy]).filter(([x, y]) => x >= 0 && y >= 0 && x < C && y < R && cells[y * C + x] && !vis[y * C + x]);
          if (!nb.length) { front.splice(fi, 1); continue; }
          const [x, y] = nb[Math.floor(r() * nb.length)], n = y * C + x; vis[n] = 1; front.push(n);
          if (x !== ci) E[(cj * C + Math.min(x, ci)) * 2] = 1; else E[(Math.min(y, cj) * C + ci) * 2 + 1] = 1;
        }
        const Fw = 2 * C + 1, adj = new Map(), link = (a, b, c, d) => { const p = b * Fw + a, q = d * Fw + c; if (!adj.has(p)) adj.set(p, []); if (!adj.has(q)) adj.set(q, []); adj.get(p).push(q); adj.get(q).push(p); };
        for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) {
          if (!vis[j * C + i]) continue;
          const e = i < C - 1 && E[(j * C + i) * 2], w = i > 0 && E[(j * C + i - 1) * 2], so = j < R - 1 && E[(j * C + i) * 2 + 1], no = j > 0 && E[((j - 1) * C + i) * 2 + 1];
          if (e) { link(2 * i + 1, 2 * j, 2 * i + 2, 2 * j); link(2 * i + 1, 2 * j + 1, 2 * i + 2, 2 * j + 1); } else link(2 * i + 1, 2 * j, 2 * i + 1, 2 * j + 1);
          if (!w) link(2 * i, 2 * j, 2 * i, 2 * j + 1);
          if (so) { link(2 * i, 2 * j + 1, 2 * i, 2 * j + 2); link(2 * i + 1, 2 * j + 1, 2 * i + 1, 2 * j + 2); } else link(2 * i, 2 * j + 1, 2 * i + 1, 2 * j + 1);
          if (!no) link(2 * i, 2 * j, 2 * i + 1, 2 * j);
        }
        const s0 = adj.keys().next().value, path = [s0]; let prev = -1, cur = s0;
        for (let guard = 0; guard < 4 * C * R + 10; guard++) { const a = adj.get(cur), nx = a[0] !== prev ? a[0] : a[1]; if (nx === s0 || nx === undefined) break; path.push(nx); prev = cur; cur = nx; }
        const pts = path.map(v => [(v % Fw) + 0.5, Math.floor(v / Fw) + 0.5]);
        return pts.filter((p, i) => { if (i === 0 || i === pts.length - 1) return true; const a = pts[i - 1], b = pts[i + 1]; return (p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0]) !== 0; });
      }
      defTemplate(701, 'continuous-line', 'Continuous-line drawing', CAT,
        'A drawing exercise, and a kind of maze and plotter art: one unbroken line that winds through every part of a shape without crossing itself, and comes back to where it started. Choose the shape and how fine the line is; also a trace-it-without-lifting worksheet.',
        HEADP('Trace it without lifting your pencil').concat([pSel('clShape', 'Shape', 'heart', [['heart', 'Heart'], ['star', 'Star'], ['circle', 'Circle'], ['house', 'House'], ['fish', 'Fish']]), pInt('clFine', 'Fineness (squares across)', 24, 6, 70),
          pSel('clMode', 'Print', 'pattern', [['pattern', 'The pattern'], ['sheet', 'A worksheet: trace the dotted line']]), pSel('clCol', 'Colour', 'red', [['red', 'Red'], ['ink', 'Black'], ['blue', 'Blue']]), pBool('clRound', 'Rounded corners', true), SEED]),
        (g, P, A0) => {
          const sheet = P.clMode === 'sheet';
          let A = A0;
          if (sheet) { A = top(g, P, A0); const h = say(g, P, 'Put your pencil on the big dot. Follow the dotted line all the way round without lifting your pencil until you are back at the dot.', A.x, A.y, A.w, 3.3); A = below(A, h + 2); }
          const C = Math.round(P.clFine), R = C, pts = snakeLoop(CL_SHAPES[P.clShape] || CL_SHAPES.heart, C, R, rng(P.seed, 701));
          const s = Math.min(A.w, A.h), V = { k: s / (2 * C), W: 2 * C, H: 2 * R, x0: A.x + (A.w - s) / 2, y0: A.y + (A.h - s) / 2 }, D = Doc();
          if (pts.length > 2) {
            const col = { red: RED, ink: INK, blue: BLUE }[P.clCol] || RED, d = P.clRound ? cr(pts, true, 0.12) : polyD(pts);
            const lw = Math.min(1.2, Math.max(0.3, V.k * 0.45));
            if (sheet) { D.path(d, { s: '#9a9a9a', w: lw / V.k, dash: [1.2 / V.k, 1.1 / V.k], cap: 'round' }); D.circle(pts[0][0], pts[0][1], 1.6 / V.k, { f: INK }); }
            else D.path(d, { s: col, w: lw / V.k, join: 'round', cap: 'round' });
          }
          render(g, D, V, { clip: false });
        });

      /* ---------- 702 Concentric squares ---------- */
      const ALB = { autumn: ['#7d2a1e', '#b9472a', '#d9762b', '#e9a23b'], sea: ['#2e4a66', '#6f8fa8', '#a8c0cc', '#e3ecef'], meadow: ['#4f6a3e', '#8fa864', '#c7d48a', '#eef0c4'], dusk: ['#5a3a52', '#9c6a7a', '#c7a7a0', '#e7d9c4'] };
      defTemplate(702, 'concentric-squares', 'Concentric squares', CAT,
        'A colour study after Josef Albers (Homage to the Square, 1950s): nested squares set low in the frame, to see how colours change each other. Choose how many studies and the colours (four for each square, or your own); prints in colour or blank to colour in.',
        [pSel('alN', 'Studies on the page', '4', [['1', 'One'], ['2', 'Two'], ['4', 'Four'], ['6', 'Six']]), pSel('alPal', 'Colours', 'mixed', [['mixed', 'A different set in each'], ['autumn', 'Autumn reds'], ['sea', 'Sea blues'], ['meadow', 'Meadow greens'], ['dusk', 'Dusk'], ['own', 'My own (below)']]),
          pCol('alC1', 'My own: outer square', '#2e4a66'), pCol('alC2', 'My own: second square', '#b9472a'), pCol('alC3', 'My own: third square', '#c7d48a'), pCol('alC4', 'My own: inner square', '#e7d9c4'), MONO],
        (g, P, A) => {
          const n = +P.alN || 4, cells = fitCells(A, n, 1, 6), keys = Object.keys(ALB);
          cells.forEach((c, i) => {
            const pal = P.alPal === 'own' ? [P.alC1, P.alC2, P.alC3, P.alC4] : P.alPal === 'mixed' ? ALB[keys[i % keys.length]] : (ALB[P.alPal] || ALB.autumn);
            const S = Math.min(c.w, c.h), x0 = c.x + (c.w - S) / 2, y0 = c.y + (c.h - S) / 2, D = Doc();
            for (let k = 0; k < 4; k++) D.rect(S * 0.1 * k, S * 0.15 * k, S * (1 - 0.2 * k), S * (1 - 0.2 * k), P.mono ? { f: WHITE, s: INK, w: 0.45 } : { f: pal[k] });
            render(g, D, { k: 1, W: S, H: S, x0, y0 }, { clip: false });
          });
        });

      /* ---------- 703 Pursuit curves ---------- */
      defTemplate(703, 'pursuit-curves', 'Pursuit curves (whirling squares)', CAT,
        'From mathematics (1700s) and classroom drawing: each corner moves a little towards the next, again and again, and curves appear out of straight lines. Choose the step, the number of turns, the shape and how many to a row; neighbours whirl opposite ways.',
        [pNum('puT', 'Step (part of each side)', 0.09, 0.02, 0.3, 0.01), pInt('puSteps', 'Turns', 40, 5, 150), pInt('puAcross', 'Squares across', 2, 1, 6),
          pSel('puShape', 'Shape', 'square', [['square', 'Squares'], ['triangle', 'Triangles (each square cut in two)']]), pBool('puAccent', 'Every fifth line in red', true), pLen('puW', 'Line weight', 0.3, 0.1, 1)],
        (g, P, A) => {
          const nA = Math.round(P.puAcross), s = A.w / nA, nD = Math.max(1, Math.floor(A.h / s + 0.001)), y0 = (A.h - nD * s) / 2, D = Doc(), t = P.puT;
          let ink = '', red = '';
          const run = (pg) => { let Q = pg; for (let n = 0; n < P.puSteps; n++) { const d = polyD(Q); if (P.puAccent && n % 5 === 0) red += d; else ink += d; Q = Q.map((p, k) => { const q = Q[(k + 1) % Q.length]; return [p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]; }); } };
          for (let i = 0; i < nA; i++) for (let j = 0; j < nD; j++) {
            const x = i * s, y = y0 + j * s, flip = (i + j) % 2 === 1;
            if (P.puShape === 'triangle') {
              const a = [[x, y], [x + s, y], [x + s, y + s]], b = [[x, y], [x + s, y + s], [x, y + s]];
              run(flip ? a : a.slice().reverse()); run(flip ? b.slice().reverse() : b);
            } else { const q = [[x, y], [x + s, y], [x + s, y + s], [x, y + s]]; run(flip ? q.reverse() : q); }
          }
          D.path(ink, { s: INK, w: P.puW, join: 'round' }); D.path(red, { s: RED, w: P.puW, join: 'round' });
          render(g, D, mmView(A), { clip: false });
        });

      /* ---------- 704 Ribbon-candy waves ---------- */
      const RC_COLS = { candy: ['#c0392b', '#f6ead0', '#3c8d5a', '#f6ead0', '#e98aa0', '#f6ead0', '#e9b44c', '#f6ead0'], sea: ['#1f4e6e', '#e3eef2', '#3c91a3', '#e3eef2', '#7fb7be', '#e3eef2'], autumn: ['#7d2a1e', '#f1e3c2', '#d9762b', '#f1e3c2', '#8c6d46', '#f1e3c2', '#e9a23b', '#f1e3c2'], rainbow: ['#e63946', '#f4a261', '#e9c46a', '#90be6d', '#2a9d8f', '#457b9d', '#9b5de5'] };
      defTemplate(704, 'ribbon-candy', 'Ribbon-candy waves', CAT,
        'A doodle exercise: stacked wavy stripes shaded like folded ribbon, darker where they turn away. Choose the wave height and length, the stripe width and the colours; prints as a colouring sheet with the fold lines marked.',
        [pLen('rcAmp', 'Wave height', 10, 0, 40), pLen('rcLam', 'Wave length', 50, 15, 150), pLen('rcT', 'Stripe width', 10, 3, 30), pSel('rcCol', 'Colours', 'candy', [['candy', 'Candy'], ['sea', 'Sea'], ['autumn', 'Autumn'], ['rainbow', 'Rainbow']]), MONO],
        (g, P, A) => {
          const V = mmView(A), W = V.W, H = V.H, T = P.rcT, Am = P.rcAmp, lam = P.rcLam, cols = RC_COLS[P.rcCol] || RC_COLS.candy, D = Doc();
          const yf = (x, k) => k * T + Am * Math.sin(2 * PI * x / lam);
          const dx = lam / 24, k0 = Math.floor(-Am / T) - 1, k1 = Math.ceil((H + Am) / T) + 1;
          for (let k = k0; k < k1; k++) {
            const c = cols[((k % cols.length) + cols.length) % cols.length];
            if (P.mono) continue;
            const by = {};
            for (let x = 0; x < W; x += dx) {
              const x2 = Math.min(W, x + dx), d = Math.cos(2 * PI * (x + dx / 2) / lam), cc = shade(c, d > 0 ? d * 0.3 : d * 0.35);
              (by[cc] = by[cc] || []).push(polyD([[x, yf(x, k)], [x2, yf(x2, k)], [x2, yf(x2, k + 1)], [x, yf(x, k + 1)]]));
            }
            Object.keys(by).forEach(cc => D.path(by[cc].join(''), { f: cc, s: cc, w: 0.15, abs: 1 }));
          }
          for (let k = k0; k < k1; k++) {
            const c = cols[((k % cols.length) + cols.length) % cols.length], pts = [];
            for (let x = 0; x <= W + dx / 2; x += dx / 2) pts.push([x, yf(x, k)]);
            D.path(lineD(pts), { s: P.mono ? INK : shade(c, -0.45), w: P.mono ? 0.5 : 0.4 });
            if (P.mono && Am > 0) { let d = ''; for (let x = lam / 4; x < W; x += lam / 2) d += segD(x, yf(x, k), x, yf(x, k + 1)); D.path(d, { s: INK, w: 0.2, dash: [1, 1] }); }
          }
          render(g, D, V);
        });

      /* ---------- 705 Chain-mail rings ---------- */
      defTemplate(705, 'chain-mail', 'Chain-mail rings', CAT,
        'From medieval armour (the European 4-in-1 weave): interlinked rings going over and under, each through four others. Choose the ring size and the metal; also a drawing exercise with the top rows drawn and guide circles below to finish.',
        [pLen('cmR', 'Ring size (radius)', 8, 3, 25), pSel('cmMetal', 'Metal', 'steel', [['steel', 'Steel'], ['brass', 'Brass'], ['copper', 'Copper'], ['line', 'Outline only (colouring)']]), pSel('cmMode', 'Print', 'pattern', [['pattern', 'The pattern'], ['exercise', 'A drawing exercise: finish the rings']])],
        (g, P, A) => {
          const V = mmView(A), W = V.W, H = V.H, R = P.cmR, S = R * 2.38, bw = R * 0.38, lw = Math.max(0.25, R * 0.035), D = Doc();
          const fill = { steel: '#b4bac1', brass: '#d4b25a', copper: '#c87f4f', line: WHITE }[P.cmMetal] || '#b4bac1', shine = P.cmMetal === 'line' ? null : shade(fill, 0.6);
          const ex = P.cmMode === 'exercise', cut = ex ? H * 0.38 : H + 2 * S;
          const ringD = (x, y) => circD(x, y, R);
          const ring = (x, y) => { D.tube(ringD(x, y), bw, lw, fill); if (shine) D.path(`M${F(x + (R + bw * 0.2) * Math.cos(-2.2))} ${F(y + (R + bw * 0.2) * Math.sin(-2.2))}A${F(R + bw * 0.2)} ${F(R + bw * 0.2)} 0 0 1 ${F(x + (R + bw * 0.2) * Math.cos(-1.4))} ${F(y + (R + bw * 0.2) * Math.sin(-1.4))}`, { s: shine, w: bw * 0.2, cap: 'round', abs: 1 }); };
          const As = [], Bs = [];
          for (let i = -1; i <= Math.ceil(W / S) + 1; i++) for (let j = -1; j <= Math.ceil(H / S) + 1; j++) { As.push([i * S, j * S]); Bs.push([i * S + S / 2, j * S + S / 2]); }
          const drawn = p => p[1] < cut;
          As.filter(drawn).forEach(p => ring(p[0], p[1]));
          Bs.filter(drawn).forEach(p => ring(p[0], p[1]));
          // put each A ring back over its B neighbour at one of their two crossings
          As.filter(drawn).forEach(a => Bs.filter(drawn).forEach(b => {
            const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
            if (d > 2 * R || d < 1) return;
            const h = Math.sqrt(R * R - d * d / 4), px = a[0] + dx / 2 - h * dy / d, py = a[1] + dy / 2 + h * dx / d;
            const th = Math.atan2(py - a[1], px - a[0]), e = 0.45;
            D.tube(`M${F(a[0] + R * Math.cos(th - e))} ${F(a[1] + R * Math.sin(th - e))}A${F(R)} ${F(R)} 0 0 1 ${F(a[0] + R * Math.cos(th + e))} ${F(a[1] + R * Math.sin(th + e))}`, bw, lw, fill);
          }));
          if (ex) {
            let d = '';
            As.concat(Bs).filter(p => !drawn(p) && p[1] - R - bw < H).forEach(p => { d += circD(p[0], p[1], R + bw / 2) + circD(p[0], p[1], R - bw / 2); });
            D.path(d, { s: '#a0a0a0', w: 0.25, dash: [1, 1] });
          }
          render(g, D, V);
        });

      /* ---------- 706 Spirolaterals ---------- */
      function spiro(n, ang) {
        let x = 0, y = 0, h = 0, rounds = 0, closed = false; const pts = [[0, 0]];
        for (let cyc = 0; cyc < 24; cyc++) {
          for (let i = 1; i <= n; i++) { x += i * Math.cos(h * PI / 180); y += i * Math.sin(h * PI / 180); pts.push([x, y]); h = (h + ang) % 360; }
          rounds++;
          if (Math.hypot(x, y) < 1e-6 && Math.abs(h % 360) < 1e-6) { closed = true; break; }
        }
        return { pts, rounds, closed };
      }
      const SPIRO_COLS = [RED, '#2457a6', '#3c8d5a', '#7b4fa0', '#b0812a', '#c0601e'];
      defTemplate(706, 'spirolaterals', 'Spirolaterals', CAT,
        'From recreational mathematics (Odds, 1973): walk 1, 2, 3 … n steps, turning the same angle after each, and start again from 1 until the path comes home. Choose n and the angle; print one big, a page of them, or a worksheet on dot paper.',
        HEADP('Spirolaterals').concat([pInt('slN', 'Longest walk n', 7, 1, 15), pSel('slAng', 'Turn', '90', [['90', '90° (square dots)'], ['60', '60°'], ['120', '120° (triangle dots)'], ['72', '72°'], ['144', '144°'], ['108', '108°']]),
          pSel('slMode', 'Print', 'grid', [['one', 'One big'], ['grid', 'A page of nine'], ['sheet', 'A worksheet on dot paper']]), pBool('slFill', 'Tint inside', true), pLen('slW', 'Line weight', 0.6, 0.2, 2)]),
        (g, P, A0) => {
          const ang = +P.slAng || 90, n = Math.round(P.slN), D = Doc();
          const drawFig = (nn, c, col, k0) => {
            const { pts } = spiro(nn, ang), bb = bbOf(pts), s = Math.min(c.w / Math.max(1, bb[2] - bb[0]), (c.h - 6) / Math.max(1, bb[3] - bb[1])), k = k0 || s;
            const ox = c.x + c.w / 2 - (bb[0] + bb[2]) / 2 * k, oy = c.y + (c.h - 6) / 2 - (bb[1] + bb[3]) / 2 * k, Q = pts.map(p => [ox + p[0] * k, oy + p[1] * k]);
            if (P.slFill) D.path(polyD(Q), { f: col, fa: 0.13 });
            D.path(polyD(Q), { s: col, w: P.slW, join: 'round' });
            D.circle(Q[0][0], Q[0][1], 0.9, { f: INK });
            D.text(TX('1 to {1}, turn {2}°', nn, ang), c.x + c.w / 2, c.y + c.h - 1, { size: 3, align: 'center', c: P.textCol });
          };
          if (P.slMode === 'one') { drawFig(n, A0, RED); render(g, D, { k: 1, W: 1e4, H: 1e4, x0: 0, y0: 0 }, { clip: false }); return spiro(n, ang).closed ? I18N.T('Comes home after {1} rounds.', spiro(n, ang).rounds) : I18N.T('This one never comes home: it wanders off.'); }
          if (P.slMode === 'grid') {
            // nine that come home (some never do, such as 4 and 8 with square turns)
            const ns = []; for (let k = 2; ns.length < 9 && k < 40; k++) if (spiro(k, ang).closed) ns.push(k);
            const cells = fitCells(A0, ns.length, 1, 4);
            cells.forEach((c, i) => drawFig(ns[i], c, SPIRO_COLS[i % SPIRO_COLS.length]));
            render(g, D, { k: 1, W: 1e4, H: 1e4, x0: 0, y0: 0 }, { clip: false });
            return;
          }
          // worksheet: rules, an example, then dot paper with the start and first two steps
          const A = top(g, P, A0);
          let y = A.y + say(g, P, TX('Start at the dot. Walk 1 step, turn {1}° to the right, walk 2 steps, turn, and so on up to {2} steps. Then start again at 1. Stop when you are back at the start, facing the first way.', ang, n), A.x, A.y, A.w * 0.62, 3.1);
          drawFig(Math.min(3, n), { x: A.x + A.w * 0.66, y: A.y, w: A.w * 0.34, h: 34 }, RED);
          y = Math.max(y, A.y + 36);
          const tri = ang % 60 === 0, room = { x: A.x, y, w: A.w, h: A.y + A.h - y }, { pts } = spiro(n, ang), bb = bbOf(pts);
          const span = Math.max(bb[2] - bb[0], (bb[3] - bb[1]) / (tri ? 0.866 : 1), 6), sp = Math.max(4, Math.min(12, Math.min(room.w, room.h) / (span + 2)));
          const rows = Math.floor(room.h / (sp * (tri ? 0.866 : 1))), cols = Math.floor(room.w / sp), gx = room.x + (room.w - cols * sp) / 2;
          let d = '';
          for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) d += circD(gx + i * sp + (tri && j % 2 ? sp / 2 : 0), room.y + j * sp * (tri ? 0.866 : 1), 0.45);
          D.path(d, { f: '#7a7a7a' });
          // start where the whole figure fits
          const sx0 = gx + Math.round((-bb[0] + (cols - (bb[2] - bb[0])) / 2)) * sp, syi = Math.round(((-bb[1]) / (tri ? 0.866 : 1) + (rows - (bb[3] - bb[1]) / (tri ? 0.866 : 1)) / 2));
          const sy0 = room.y + syi * sp * (tri ? 0.866 : 1), sx = sx0 + (tri && syi % 2 ? sp / 2 : 0);
          D.circle(sx, sy0, 1.5, { f: RED });
          D.path(lineD(pts.slice(0, 3).map(p => [sx + p[0] * sp, sy0 + p[1] * sp])), { s: RED, w: 0.7, cap: 'round', join: 'round' });
          render(g, D, { k: 1, W: 1e4, H: 1e4, x0: 0, y0: 0 }, { clip: false });
        });

      /* ---------- 707 Bargello flame stitch ---------- */
      const BG_PROF = { flame: [0, 1, 2, 3, 4, 5, 6, 7, 6, 5, 4, 3, 4, 5, 4, 3, 2, 1], peaks: [0, 2, 4, 6, 8, 6, 4, 2], waves: [0, 1, 2, 3, 3, 4, 4, 4, 3, 3, 2, 1, 0, 0], steps: [0, 0, 2, 2, 4, 4, 6, 6, 4, 4, 2, 2] };
      const BG_PALS = { fire: ['#4a1616', '#7e2420', '#b03b2c', '#d8643f', '#eb9a6c', '#f5d2ae', '#c9dccf', '#8fb5a6', '#4f8577', '#2c544c'], sea: ['#0b3954', '#1f5f7a', '#3c91a3', '#7fb7be', '#bfd7ea', '#f2f5ea', '#e8d9b5', '#c9a66b'], forest: ['#23392a', '#4f7a43', '#7fa05a', '#b7c98a', '#e9e4b8', '#d9b77a', '#a8743f', '#6e4524'], rainbow: ['#e63946', '#f4a261', '#e9c46a', '#90be6d', '#2a9d8f', '#457b9d', '#9b5de5', '#f15bb5'] };
      defTemplate(707, 'bargello', 'Bargello flame stitch', CAT,
        'From needlepoint in Florence, Italy (also called flame stitch or Florentine work): upright stitches stepped into flame peaks in shaded bands. Choose the peak shape, the colour bands and the stitch size; also a graph-paper worksheet with the first band to copy.',
        HEADP('Bargello flame stitch').concat([pSel('bgProf', 'Peak shape', 'flame', [['flame', 'Flames'], ['peaks', 'Sharp peaks'], ['waves', 'Waves'], ['steps', 'Steps']]), pSel('bgPal', 'Colour bands', 'fire', [['fire', 'Fire'], ['sea', 'Sea'], ['forest', 'Forest'], ['rainbow', 'Rainbow']]),
          pLen('bgU', 'Grid square', 2.5, 1.5, 8), pSel('bgMode', 'Print', 'pattern', [['pattern', 'The pattern'], ['sheet', 'A worksheet on graph paper']]), MONO]),
        (g, P, A0) => {
          const sheet = P.bgMode === 'sheet', A = sheet ? top(g, P, A0) : A0, u = P.bgU, prof = BG_PROF[P.bgProf] || BG_PROF.flame, pal = BG_PALS[P.bgPal] || BG_PALS.fire;
          const seq = pal.concat(pal.slice(1, -1).reverse()), st = 4, D = Doc();
          let room = A;
          if (sheet) { const h = say(g, P, 'Each stitch covers four squares. Every stitch starts one square higher or lower than the one beside it. Colour the first band, then copy it in the next colour underneath.', A.x, A.y, A.w, 3.1); room = below(A, h + 1); }
          const cols = Math.floor(room.w / u), rows = Math.floor(room.h / u), x0 = (room.w - cols * u) / 2, V = { k: 1, W: room.w, H: room.h, x0: room.x, y0: room.y };
          if (sheet) { let d = ''; for (let i = 0; i <= cols; i++) d += segD(x0 + i * u, 0, x0 + i * u, rows * u); for (let j = 0; j <= rows; j++) d += segD(x0, j * u, x0 + cols * u, j * u); D.path(d, { s: '#b9c7d6', w: 0.15 }); }
          const maxP = Math.max(...prof), bands = sheet ? 2 : Math.ceil(rows / st) + maxP / st + 2;
          for (let c = 0; c < cols; c++) {
            const off = prof[c % prof.length];
            for (let k = sheet ? 0 : -Math.ceil(maxP / st) - 1; k < bands; k++) {
              const yy = (k * st - off + maxP + (sheet ? 1 : 0)) * u;
              if (yy > rows * u || yy + st * u < 0) continue;
              const col = seq[((k % seq.length) + seq.length) % seq.length];
              const y1 = Math.max(0, yy), y2 = Math.min(rows * u, yy + st * u);
              if (sheet && k === 1) D.rect(x0 + c * u + 0.15, y1 + 0.15, u - 0.3, y2 - y1 - 0.3, { s: INK, w: 0.3 });
              else D.rect(x0 + c * u + 0.15, y1 + 0.15, u - 0.3, y2 - y1 - 0.3, P.mono ? { f: WHITE, s: INK, w: 0.3 } : { f: col, s: shade(col, -0.25), w: 0.15 });
            }
          }
          render(g, D, V);
        });

      /* ---------- 708 Paper doily ---------- */
      const DOILY_FOLD = { '8': 'Fold it in half three times, to make a thin wedge.', '12': 'Fold it in half, then in three, then in half again.', '16': 'Fold it in half four times, to make a very thin wedge.' };
      function cutShape(kind, s) {
        // a shape centred at 0,0 pointing along +x, about s across
        if (kind === 'hearts') return `M${F(-0.5 * s)} 0C${F(-0.5 * s)} ${F(-0.55 * s)} ${F(0.05 * s)} ${F(-0.55 * s)} ${F(0.05 * s)} ${F(-0.15 * s)}L${F(0.5 * s)} 0L${F(0.05 * s)} ${F(0.15 * s)}C${F(0.05 * s)} ${F(0.55 * s)} ${F(-0.5 * s)} ${F(0.55 * s)} ${F(-0.5 * s)} 0Z`;
        if (kind === 'diamonds') return `M${F(-0.5 * s)} 0L0 ${F(-0.3 * s)}L${F(0.5 * s)} 0L0 ${F(0.3 * s)}Z`;
        if (kind === 'circles') return circD(0, 0, 0.32 * s);
        return `M${F(-0.5 * s)} 0C${F(-0.5 * s)} ${F(-0.45 * s)} ${F(0.1 * s)} ${F(-0.4 * s)} ${F(0.5 * s)} 0C${F(0.1 * s)} ${F(0.4 * s)} ${F(-0.5 * s)} ${F(0.45 * s)} ${F(-0.5 * s)} 0Z`;
      }
      function doilyCuts(P, R, n) {
        // the cut-outs of one repeat (from angle 0 to 2π/n), as [path, x, y, angleDeg]
        const r = rng(P.seed, 708), w = 2 * PI / n, out = [], kind = P.dyCut, ss = R * Math.min(0.22, 1.2 / n * 1.2);
        const at = (rad, a, size, k, rot) => out.push([cutShape(k || kind, size), rad * Math.cos(a), rad * Math.sin(a), a * 180 / PI + (rot || 0)]);
        at(R * (0.78 + 0.04 * r()), w / 2, ss * (0.9 + 0.2 * r()));
        at(R * (0.56 + 0.05 * r()), 0, ss * (0.7 + 0.2 * r()), 'diamonds', 0);
        at(R * (0.36 + 0.04 * r()), w / 2, ss * (0.55 + 0.15 * r()), kind === 'circles' ? 'petals' : 'circles');
        at(R * 0.925, 0, ss * 0.5, 'circles');
        return out;
      }
      defTemplate(708, 'paper-doily', 'Paper doily', CAT,
        'A fold-and-cut paper craft: a scalloped lace circle of cut-outs repeated round the centre. Choose the number of folds and the cut shapes; prints the finished doily, a cutting guide for one folded wedge, or both.',
        [pSel('dyFold', 'Repeats round the circle', '8', [['8', '8'], ['12', '12'], ['16', '16']]), pSel('dyCut', 'Cut shapes', 'hearts', [['hearts', 'Hearts'], ['petals', 'Petals'], ['diamonds', 'Diamonds'], ['circles', 'Circles']]),
          pSel('dyMode', 'Print', 'both', [['look', 'The finished doily'], ['guide', 'The cutting guide'], ['both', 'Both (two pages)']]), pSel('dyBg', 'Background', 'blue', [['blue', 'Blue'], ['red', 'Red'], ['green', 'Green'], ['none', 'None (white)']]), SEED],
        (g, P, A, local, { pageIdx }) => {
          const n = +P.dyFold || 8, guide = P.dyMode === 'guide' || (P.dyMode === 'both' && pageIdx % 2 === 1), D = Doc();
          const bg = { blue: '#4f6f86', red: '#9c3b2e', green: '#4f7a5a', none: WHITE }[P.dyBg] || '#4f6f86', hole = P.dyBg === 'none' ? WHITE : bg;
          if (!guide) {
            const R = Math.min(A.w, A.h) / 2 - Math.min(A.w, A.h) * 0.08, cx = A.w / 2, cy = A.h / 2, cuts = doilyCuts(P, R, n), sc = Math.max(n * 2, 24);
            if (P.dyBg !== 'none') D.rect(0, 0, A.w, A.h, { f: bg });
            const edge = P.dyBg === 'none' ? { s: INK, w: 0.4 } : {};
            let paper = circD(cx, cy, R);
            for (let i = 0; i < sc; i++) { const a = i * 2 * PI / sc; paper += circD(cx + R * Math.cos(a), cy + R * Math.sin(a), R * PI / sc * 1.15); }
            if (P.dyBg !== 'none') D.group({ t: [0.9, 1.1] }, () => D.path(paper, { f: shade(bg, -0.25) }));
            else D.path(paper, { s: INK, w: 0.8 }); // a wide line under the paper: only its outer half shows
            D.path(paper, { f: '#fbf8f0' });
            for (let k = 0; k < n; k++) for (const [d, x, y, a] of cuts) {
              for (const m of [1, -1]) D.group({ t: [cx, cy], r: k * 360 / n, s: [1, m] }, () => D.group({ t: [x, y], r: a }, () => D.path(d, Object.assign({ f: hole }, P.dyBg === 'none' ? { s: INK, w: 0.3 } : {}))));
            }
            D.circle(cx, cy, R * 0.07, Object.assign({ f: hole }, P.dyBg === 'none' ? { s: INK, w: 0.3 } : {}));
            render(g, D, mmView(A));
            return;
          }
          // cutting guide: one folded wedge, drawn big, the grey shapes cut away
          const A2 = top(g, Object.assign({}, P, { sheetTitle: TX('Paper doily: cutting guide'), nameLine: false }), A);
          const steps = [TX('1. Cut out a paper circle as big as the guide.'), TX(DOILY_FOLD[n] || DOILY_FOLD['8']), TX('3. Lay the guide on the wedge, point at the centre. Draw the grey shapes and cut them out through every layer.'), TX('4. Cut the scallops along the curved edge, then unfold.')];
          let y = A2.y; steps.forEach(s => { y += say(g, P, s, A2.x, y, A2.w, 3.2); });
          const w = 2 * PI / n, room = below(A2, y - A2.y + 2), R = Math.min(room.h * 0.86, room.w * 0.9 / (2 * Math.sin(w / 2) * 1.1)), cuts = doilyCuts(P, R, n);
          // the wedge points up from the bottom centre
          const ox = room.x + room.w / 2, oy = room.y + room.h - 2, rot = -90 - w / 2 * 180 / PI;
          const sc = Math.max(n * 2, 24), half = sc / n;
          D.group({ t: [ox, oy], r: rot }, () => {
            let ring = '';
            for (let i = 0; i <= half; i++) { const a = i * 2 * PI / sc; ring += circD(R * Math.cos(a), R * Math.sin(a), R * PI / sc * 1.15); }
            const wedge = `M0 0L${F(R * 1.2)} 0A${F(R * 1.2)} ${F(R * 1.2)} 0 0 1 ${F(R * 1.2 * Math.cos(w))} ${F(R * 1.2 * Math.sin(w))}Z`;
            D.group({ clip: wedge }, () => { D.path(circD(0, 0, R) + ring, { s: INK, w: 0.9 }); D.path(circD(0, 0, R) + ring, { f: '#fbf8f0' }); });
            D.group({ clip: wedge }, () => {
              for (const [d, x, y2, a] of cuts) {
                D.group({ t: [x, y2], r: a }, () => D.path(d, { f: '#b9b9b9', s: INK, w: 0.35 }));
                // the mirror copy in the same repeat (fold lines are mirrors)
                const ang = Math.atan2(y2, x), rr = Math.hypot(x, y2), ma = w - ang;
                D.group({ t: [rr * Math.cos(ma), rr * Math.sin(ma)], r: ma * 180 / PI, s: [1, -1] }, () => D.path(d, { f: '#b9b9b9', s: INK, w: 0.35 }));
              }
              D.circle(0, 0, R * 0.07, { f: '#b9b9b9', s: INK, w: 0.35 });
            });
            D.path(segD(0, 0, R * 1.08, 0) + segD(0, 0, R * 1.08 * Math.cos(w), R * 1.08 * Math.sin(w)), { s: INK, w: 0.4, dash: [2, 1.4] });
          });
          D.text(TX('fold'), ox - R * 0.5 * Math.tan(w / 2) - 5, oy - R * 0.5, { size: 3, italic: true, c: P.textCol, align: 'center' });
          render(g, D, { k: 1, W: 1e4, H: 1e4, x0: 0, y0: 0 }, { clip: false });
        }, { pages: P => P.dyMode === 'both' ? 2 : 1 });

      /* ---------- 709 Paper snowflake ---------- */
      function flakeWedge(P) {
        // one twelfth of a six-armed snowflake, angle 0 (the middle of an arm) to 30 degrees, radius 46
        const r = rng(P.seed, 709), style = P.sfStyle, pol = [[0, 0]];
        const notch = (r0, depth, wid, t0, dir) => { pol.push([r0 - wid / 2, t0], [r0, t0 + dir * depth], [r0 + wid / 2, t0]); };
        // cuts into the middle of the arm (holes once unfolded)
        const nh = style === 'simple' ? 1 : style === 'lace' ? 3 : 2;
        let rr = 7 + r() * 3;
        for (let i = 0; i < nh && rr < 36; i++) { const wd = 3 + r() * 3; pol.push([rr, 0]); notch(rr + wd / 2 + 1, 4 + r() * (style === 'lace' ? 8 : 5), wd, 0, 1); rr += wd + 3 + r() * 6; }
        pol.push([46, 0]);
        // the outline from the tip back to the hub, with side branches
        const branches = style === 'simple' ? 1 : style === 'fern' ? 3 : 2, tipW = style === 'star' ? 2.5 : 4;
        pol.push([43, tipW]);
        let R = 42;
        for (let b = 0; b < branches; b++) {
          const len = (style === 'fern' ? 18 : 14) + r() * 6, base = R - 3 - r() * 4;
          pol.push([base + 1, tipW + 2 + b], [base + 5, Math.min(26, tipW + len * 0.9)], [base - 1, Math.min(28, tipW + len)], [base - 4, tipW + 3 + b]);
          R = base - 8 - r() * 3;
          if (R < 18) break;
        }
        const hub = Math.max(10, Math.min(R, 20));
        pol.push([hub + 2, 10], [hub, 30]);
        // cuts into the edge between arms
        if (style !== 'simple') notch(hub * 0.55, 6 + r() * 6, 3 + r() * 2, 30, -1);
        pol.push([0, 0]);
        return pol.map(([q, t]) => [q * Math.cos(t * PI / 180), q * Math.sin(t * PI / 180)]);
      }
      const sfOwn = p => Object.assign({}, p, { show: P => P.sfMode !== 'blank' });
      const sfMode = Object.assign(pSel('sfMode', 'Print', 'both', [['look', 'The finished snowflake'], ['guide', 'The fold-and-cut template'], ['both', 'Both (two pages)'], ['blank', 'A blank wedge for your own cuts']]), { rebuild: true });
      defTemplate(709, 'paper-snowflake', 'Paper snowflake', CAT,
        'A fold-and-cut paper craft: six-armed cut paper, one wedge of cuts mirrored and repeated, as real snow crystals have six arms. Choose the style of cuts (each design number gives another flake); prints the finished flake, a fold-and-cut template, or both. Or print blank wedges and draw your own cuts.',
        [sfMode, sfOwn(pSel('sfStyle', 'Style', 'star', [['star', 'Star'], ['fern', 'Fern'], ['lace', 'Lace'], ['simple', 'Simple (for small hands)']])),
          sfOwn(pSel('sfBg', 'Background', 'blue', [['blue', 'Winter blue'], ['night', 'Night'], ['none', 'None (white)']])), sfOwn(SEED)].concat(LENT.snow.params.map(p => Object.assign(p, { show: P => P.sfMode === 'blank' }))),
        (g, P, A, local, { pageIdx }) => {
          if (P.sfMode === 'blank') return LENT.snow.draw(g, P, A);
          const guide = P.sfMode === 'guide' || (P.sfMode === 'both' && pageIdx % 2 === 1), wedge = flakeWedge(P), D = Doc();
          if (!guide) {
            const bg = { blue: '#4f7ca8', night: '#1f2d4a', none: WHITE }[P.sfBg] || '#4f7ca8', S = Math.min(A.w, A.h) / 100 * 0.98, cx = A.w / 2, cy = A.h / 2;
            if (P.sfBg !== 'none') D.rect(0, 0, A.w, A.h, { f: bg });
            const flake = (dx, dy, st) => { for (let k = 0; k < 6; k++) for (const m of [1, -1]) D.group({ t: [cx + dx, cy + dy], r: k * 60 + 90, s: [S, S * m] }, () => D.poly(wedge, st)); };
            if (P.sfBg !== 'none') flake(1.2, 1.5, { f: shade(bg, -0.25), s: shade(bg, -0.25), w: 0.3, abs: 1 });
            if (P.sfBg === 'none') flake(0, 0, { s: INK, w: 0.8 / S, abs: 1, join: 'round' }); // a wide line under the paper: only its outer half shows
            flake(0, 0, { f: WHITE, s: WHITE, w: 0.4 / S, abs: 1 });
            render(g, D, mmView(A));
            return;
          }
          const A2 = top(g, Object.assign({}, P, { sheetTitle: TX('Paper snowflake: fold-and-cut template'), nameLine: false }), A);
          const steps = [TX('1. Fold a square of thin paper corner to corner into a triangle, then in half again.'), TX('2. Fold the triangle into three, like a paper fan, so the sides overlap; trim the bottom straight.'), TX('3. Lay the template on top, point at the folded corner. Cut away the grey parts through every layer.'), TX('4. Unfold gently.')];
          let y = A2.y; steps.forEach(s => { y += say(g, P, s, A2.x, y, A2.w, 3.2); });
          // the folded wedge stands on its point, its middle line upright
          const room = below(A2, y - A2.y + 2), R = Math.min(room.h * 0.94 / 56, room.w * 0.9 / 28);
          const ox = room.x + room.w / 2 - 1 * R, oy = room.y + room.h - 1, tri = [[0, 0], [50, 0], [50, 50 * Math.tan(PI / 6)]];
          D.group({ t: [ox, oy], r: -105, s: [R, R] }, () => {
            D.poly(tri, { f: '#c4c4c4', s: INK, w: 0.4 / R, abs: 1 });
            D.poly(wedge, { f: WHITE, s: INK, w: 0.4 / R, abs: 1 });
            D.path(segD(0, 0, 52, 0), { s: INK, w: 0.35 / R, dash: [2 / R, 1.4 / R], abs: 1 });
            D.path(segD(0, 0, 52 * Math.cos(PI / 6), 52 * Math.sin(PI / 6)), { s: INK, w: 0.35 / R, dash: [2 / R, 1.4 / R], abs: 1 });
          });
          D.text(TX('fold'), ox - 9 * R, oy - 22 * R, { size: 3, italic: true, c: P.textCol, align: 'center' });
          render(g, D, { k: 1, W: 1e4, H: 1e4, x0: 0, y0: 0 }, { clip: false });
        }, { pages: P => P.sfMode === 'both' ? 2 : 1 });

      /* ---------- 710 Isometric doodle grid ---------- */
      const ISO_SHAPES = [
        [[0, 0, 0]],
        [[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [0, 2, 0], [0, 0, 1]],
        [[0, 0, 0], [0, 1, 0], [1, 0, 0], [1, 1, 0], [0, 0, 1], [0, 1, 1], [1, 0, 1], [1, 1, 1], [0, 0, 2], [0, 1, 2], [1, 0, 2], [1, 1, 2]],
        [[2, 0, 0], [2, 1, 0], [1, 0, 0], [1, 1, 0], [1, 0, 1], [1, 1, 1], [0, 0, 0], [0, 1, 0], [0, 0, 1], [0, 1, 1], [0, 0, 2], [0, 1, 2]],
        [[0, 0, 0], [0, 0, 1], [0, 0, 2], [1, 0, 2], [2, 0, 2], [2, 0, 1], [2, 0, 0]],
        [[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]],
        [[1, 1, 0], [0, 1, 0], [2, 1, 0], [1, 0, 0], [1, 2, 0], [1, 1, 1]],
        [[0, 0, 0], [1, 0, 0], [1, 1, 0], [1, 1, 1], [2, 1, 1]]
      ];
      const ISO_COLS = ['#c8553d', '#3f6fb0', '#4f9a5e', '#e3a937', '#8a5fb0', '#2f8a8a'];
      function isoFaces(vox, Pt, colOf, mono) {
        const D = [], set = new Set(vox.map(v => v.slice(0, 3).join(',')));
        const has = (x, y, z) => set.has(x + ',' + y + ',' + z);
        vox.slice().sort((a, b) => (a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2])).forEach(([x, y, z, c]) => {
          const col = colOf(c);
          if (!has(x, y + 1, z)) D.push([[Pt(x, y + 1, z), Pt(x + 1, y + 1, z), Pt(x + 1, y + 1, z + 1), Pt(x, y + 1, z + 1)], mono ? WHITE : shade(col, -0.05)]);
          if (!has(x + 1, y, z)) D.push([[Pt(x + 1, y, z), Pt(x + 1, y + 1, z), Pt(x + 1, y + 1, z + 1), Pt(x + 1, y, z + 1)], mono ? WHITE : shade(col, -0.35)]);
          if (!has(x, y, z + 1)) D.push([[Pt(x, y, z + 1), Pt(x + 1, y, z + 1), Pt(x + 1, y + 1, z + 1), Pt(x, y + 1, z + 1)], mono ? WHITE : shade(col, 0.45)]);
        });
        return D;
      }
      defTemplate(710, 'isometric-doodle', 'Isometric doodle grid', CAT,
        'From technical drawing and classroom doodling: cubes and blocks drawn on isometric dots. Print blocks to copy on the dots beside them, a page of finished doodles to colour, or blank dot paper (template 189 has other isometric papers).',
        HEADP('Copy the blocks').concat([pSel('idMode', 'Print', 'copy', [['copy', 'Blocks to copy beside them'], ['doodle', 'A page of blocks'], ['dots', 'Blank dot paper']]), pLen('idSp', 'Dot spacing', 9, 4, 15), MONO, SEED]),
        (g, P, A0) => {
          const copy = P.idMode === 'copy', A = copy ? top(g, P, A0) : A0, sz = P.idSp, c = 0.866 * sz, r = rng(P.seed, 710), D = Doc();
          let room = A;
          if (copy) { const h = say(g, P, 'Copy each block on the dots to its right. Start with the edge nearest you, then draw the top.', A.x, A.y, A.w, 3.2); room = below(A, h + 1); }
          const V = mmView(room), W = V.W, H = V.H;
          // dot lattice: columns every c, rows every sz/2, alternate rows offset
          let d = '';
          const ncol = Math.floor(W / c), nrow = Math.floor(H / (sz / 2)), gx = (W - ncol * c) / 2, gy = (H - nrow * sz / 2) / 2;
          for (let j = 0; j <= nrow; j++) for (let i = 0; i <= ncol; i++) if ((i + j) % 2 === 0) d += circD(gx + i * c, gy + j * sz / 2, 0.45);
          D.path(d, { f: '#9d9484' });
          if (P.idMode !== 'dots') {
            const Pt0 = (ox, oy) => (x, y, z) => [ox + (x - y) * c, oy + (x + y) * sz / 2 - z * sz];
            // snap a place to a lattice dot
            const snap = (x, y) => { let i = Math.round((x - gx) / c), j = Math.round((y - gy) / (sz / 2)); if ((i + j) % 2) j++; return [gx + i * c, gy + j * sz / 2]; };
            const order = ISO_SHAPES.map((s, i) => i).sort(() => r() - 0.5);
            if (copy) {
              const rows = Math.max(1, Math.min(5, Math.floor(H / (sz * 5.5))));
              for (let k = 0; k < rows; k++) {
                const sh = ISO_SHAPES[order[k % order.length]], col = ISO_COLS[k % ISO_COLS.length];
                const [ox, oy] = snap(W * 0.22, gy + (k + 0.5) * H / rows - sz * 1.2);
                isoFaces(sh.map(v => v.concat([col])), Pt0(ox, oy), cc => cc, P.mono).forEach(([pts, f]) => D.poly(pts, { f, s: INK, w: 0.5, join: 'round' }));
                // the start of the copy: the nearest vertical edge
                const [qx, qy] = snap(W * 0.7, gy + (k + 0.5) * H / rows - sz * 1.2), Q = Pt0(qx, qy);
                const p1 = Q(1, 1, 0), p2 = Q(1, 1, 1); D.path(segD(p1[0], p1[1], p2[0], p2[1]), { s: RED, w: 0.6, cap: 'round' });
              }
            } else {
              const placed = [], n = Math.max(3, Math.round(W * H / 2600));
              for (let t = 0; t < n * 30 && placed.length < n; t++) {
                const x = W * (0.12 + 0.76 * r()), y = H * (0.1 + 0.8 * r());
                if (placed.some(p => Math.hypot(p[0] - x, p[1] - y) < sz * 5.5)) continue;
                placed.push([x, y]);
              }
              placed.sort((a, b) => a[1] - b[1]).forEach((p, k) => {
                const sh = ISO_SHAPES[order[k % order.length]], col = ISO_COLS[k % ISO_COLS.length], [ox, oy] = snap(p[0], p[1]);
                isoFaces(sh.map(v => v.concat([col])), Pt0(ox, oy), cc => cc, P.mono).forEach(([pts, f]) => D.poly(pts, { f, s: INK, w: 0.5, join: 'round' }));
              });
            }
          }
          render(g, D, V);
        });

      /* ---------- 711 Paper-weaving mat ---------- */
      const PW_COLS = { redgold: ['#b0412e', '#f1d58a'], bluewhite: ['#2e5e8c', '#f4f1ea'], greenpink: ['#3c8d5a', '#f2a7b8'], rainbow: ['#3a2a22', null] };
      defTemplate(711, 'paper-weaving', 'Paper-weaving mat', CAT,
        'A classroom craft: paper strips woven over and under through a slit mat. Choose the number of strips and the colours; prints the finished look, the mat with its slits to cut, and a page of strips to cut, or all three.',
        [pInt('pwN', 'Strips across', 8, 4, 16), pSel('pwCol', 'Colours', 'redgold', [['redgold', 'Red mat, gold strips'], ['bluewhite', 'Blue mat, white strips'], ['greenpink', 'Green mat, pink strips'], ['rainbow', 'Dark mat, rainbow strips']]),
          pSel('pwMode', 'Print', 'all', [['look', 'The finished mat'], ['sheets', 'The cutting sheets (two pages)'], ['all', 'All three pages']]), pBool('pwTint', 'Tint the cutting sheets', false)],
        (g, P, A, local, { pageIdx }) => {
          const pages = P.pwMode === 'look' ? ['look'] : P.pwMode === 'sheets' ? ['mat', 'strips'] : ['look', 'mat', 'strips'], which = pages[pageIdx % pages.length];
          const n = Math.round(P.pwN), [MAT, WEFT0] = PW_COLS[P.pwCol] || PW_COLS.redgold, RB = ['#e63946', '#f4a261', '#e9c46a', '#90be6d', '#2a9d8f', '#457b9d', '#9b5de5'];
          const weft = j => WEFT0 || RB[j % RB.length], D = Doc(), V = mmView(A), W = V.W, H = V.H;
          const m = Math.min(18, W * 0.09), w = (W - 2 * m) / n, rows = Math.max(2, Math.floor((H - 2 * m) / w)), mh = rows * w, top0 = (H - mh) / 2;
          if (which === 'look') {
            const GAP = '#3a2a22', g2 = Math.min(1.8, w * 0.12);
            D.rect(0, top0 - m, W, mh + 2 * m, { f: MAT });
            D.rect(m, top0, W - 2 * m, mh, { f: GAP });
            const warp = (i, y0, h) => D.rect(m + i * w + g2 / 2, y0, w - g2, h, { f: MAT });
            for (let i = 0; i < n; i++) warp(i, top0 - 0.5, mh + 1);
            for (let j = 0; j < rows; j++) D.rect(m * 0.3, top0 + j * w + g2 / 2, W - 0.6 * m, w - g2, { f: weft(j) });
            for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) {
              const x = m + i * w, y = top0 + j * w, WD = shade(weft(j), -0.3), MD = shade(MAT, -0.35);
              if ((i + j) % 2) { warp(i, y - g2 / 2, w + g2); D.rect(x + g2 / 2, y - g2 / 2, w - g2, w * 0.1, { f: MD }); D.rect(x + g2 / 2, y + w + g2 / 2 - w * 0.1, w - g2, w * 0.1, { f: MD }); }
              else { D.rect(x - g2 / 2, y + g2 / 2, w * 0.1, w - g2, { f: WD }); D.rect(x + w + g2 / 2 - w * 0.1, y + g2 / 2, w * 0.1, w - g2, { f: WD }); }
            }
            render(g, D, V);
            return;
          }
          if (which === 'mat') {
            D.rect(0, 0, W, H, P.pwTint ? { f: shade(MAT, 0.55), s: INK, w: 0.4 } : { s: INK, w: 0.4 });
            let d = ''; for (let i = 0; i <= n; i++) d += segD(m + i * w, m, m + i * w, H - m);
            D.path(d, { s: INK, w: 0.5 });
            D.rect(m, m, W - 2 * m, H - 2 * m, { s: '#9a9a9a', w: 0.2, dash: [1, 1.5] });
            D.text(TX('Mat: cut along each solid line between the dotted edges. Do not cut the border.'), W / 2, m * 0.6, { size: 3, align: 'center', c: P.textCol });
            render(g, D, V, { clip: false });
            return;
          }
          // strips: as long as the mat is wide, all the strips the woven mat needs
          const sw = w, cnt = Math.floor(H / sw);
          if (P.pwTint) for (let j = 0; j < cnt; j++) D.rect(0, j * sw, W, sw, { f: shade(weft(j), 0.5) });
          let d = ''; for (let j = 0; j <= cnt; j++) d += segD(0, j * sw, W, j * sw);
          D.path(d, { s: INK, w: 0.4 });
          D.rect(0, 0, W, cnt * sw, { s: INK, w: 0.4 });
          D.text(TX('Strips: cut along the lines. You need {1} strips for one mat.', rows), W / 2, Math.min(H - 1, cnt * sw + 5), { size: 3, align: 'center', c: P.textCol });
          render(g, D, V, { clip: false });
        }, { pages: P => P.pwMode === 'look' ? 1 : P.pwMode === 'sheets' ? 2 : 3 });

      /* ======================= Penrose and aperiodic patterns ======================= */
      // Robinson triangles [colour, A, B, C].
      // Rhombs (P3): colour 0 = half thin rhomb (apex A 36°), colour 1 = half thick rhomb (apex A 108°); halves share BC.
      // Kites and darts (P2): colour 0 = half kite (A nose), colour 1 = half dart (A the inner corner, B nose); halves share AB.
      const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      const dist = (a, b) => Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]));
      const polar = (r, t) => [r * Math.cos(t), r * Math.sin(t)];
      const pkey = p => Math.round(p[0] * 1e5) + ',' + Math.round(p[1] * 1e5);
      const cen = pts => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
      function wheel() {
        const T = [];
        for (let i = 0; i < 10; i++) { let B = polar(1, (2 * i - 1) * PI / 10), C = polar(1, (2 * i + 1) * PI / 10); if (i % 2 === 0) [B, C] = [C, B]; T.push([0, [0, 0], B, C]); }
        return T;
      }
      function starOfDarts() { // five darts meeting at their noses, scaled to the wheel's size
        const T = [], s = 1 / PHI;
        for (let k = 0; k < 5; k++) { const a = k * 2 * PI / 5; for (const sg of [1, -1]) T.push([1, polar(s, a), [0, 0], polar(PHI * s, a + sg * PI / 5)]); }
        return T;
      }
      function subP3(T) { const o = []; for (const [c, A, B, C] of T) { if (c === 0) { const Pp = lerp(A, B, 1 / PHI); o.push([0, C, Pp, B], [1, Pp, C, A]); } else { const Q = lerp(B, A, 1 / PHI), R = lerp(B, C, 1 / PHI); o.push([1, R, C, A], [1, Q, R, B], [0, R, Q, A]); } } return o; }
      function subP2(T) { const o = []; for (const [c, A, B, C] of T) { if (c === 0) { const D = lerp(A, B, 1 / PHI), E = lerp(C, A, 1 / PHI); o.push([0, C, D, B], [0, C, D, E], [1, E, A, D]); } else { const Fp = lerp(B, C, 1 / PHI); o.push([0, B, A, Fp], [1, Fp, C, A]); } } return o; }
      // subdivide n times, dropping triangles far outside the window box [x0, y0, x1, y1] (tiling units) as it goes
      function deep(T, p2, n, box) {
        for (let i = 0; i < n; i++) {
          T = (p2 ? subP2 : subP3)(T);
          if (box) {
            const sz = Math.pow(1 / PHI, i + 1) * 2.2;
            T = T.filter(([c, A, B, C]) => !(Math.max(A[0], B[0], C[0]) < box[0] - sz || Math.min(A[0], B[0], C[0]) > box[2] + sz || Math.max(A[1], B[1], C[1]) < box[1] - sz || Math.min(A[1], B[1], C[1]) > box[3] + sz));
          }
        }
        return T;
      }
      // pair the halves into whole tiles. Rhombs: pts [B, A, C, A'] (B and C are corners 0 and 2).
      // Kites and darts: pts [A, C, B, C'] (kite: nose, side, tail, side; dart: inner corner, wing, nose, wing).
      function pairTiles(T, p2) {
        const m = new Map(), out = [];
        T.forEach(t => { const [i, j] = p2 ? [1, 2] : [2, 3], k = t[0] + '|' + [pkey(t[i]), pkey(t[j])].sort().join('|'); let v = m.get(k); if (!v) m.set(k, v = []); v.push(t); });
        for (const v of m.values()) { if (v.length !== 2) continue; const [s, u] = v; out.push({ c: s[0], pts: p2 ? [s[1], s[3], s[2], u[3]] : [s[2], s[1], s[3], u[1]] }); }
        return out;
      }
      // A tiling over the area A with tiles of about `edge` mm (the long edge of a kite, the edge of a rhomb).
      // Returns tiles in mm (relative to A) and the scale; `seed` moves the window around the tiling.
      function penroseIn(A, p2, edge, seed, opts) {
        opts = opts || {};
        const r = rng(seed, 712), R0 = 0.9;
        // the window, in tiling units, must sit inside the wheel; the seed moves it a little off centre
        const asp = A.w / A.h, sy0 = R0 / Math.sqrt(1 + asp * asp) * (opts.centre ? 1 : 0.8), sx0 = sy0 * asp;
        const off = opts.centre ? [0, 0] : polar((R0 - Math.hypot(sx0, sy0)) * r(), r() * 2 * PI);
        let d = Math.max(1, Math.ceil(Math.log(A.h / (2 * sy0) / edge) / Math.log(PHI)));
        d = Math.min(d, opts.maxDepth || 11);
        const k = edge * Math.pow(PHI, d), sx = A.w / 2 / k, sy = A.h / 2 / k;
        const box = [off[0] - sx, off[1] - sy, off[0] + sx, off[1] + sy];
        const T = deep(opts.star ? starOfDarts() : wheel(), p2, d, box);
        const map = p => [A.w / 2 + (p[0] - off[0]) * k, A.h / 2 + (p[1] - off[1]) * k];
        const inWin = pts => pts.some(p => p[0] > box[0] - 1e-9 && p[0] < box[2] && p[1] > box[1] && p[1] < box[3]) || (Math.min(...pts.map(p => p[0])) < box[2] && Math.max(...pts.map(p => p[0])) > box[0] && Math.min(...pts.map(p => p[1])) < box[3] && Math.max(...pts.map(p => p[1])) > box[1]);
        const all = pairTiles(T, p2), tiles = all.filter(t => inWin(t.pts)).map(t => ({ c: t.c, pts: t.pts.map(map) }));
        return { tiles, all: all.map(t => ({ c: t.c, pts: t.pts.map(map) })), k, depth: d, tri: T.map(t => [t[0], map(t[1]), map(t[2]), map(t[3])]), map, box };
      }
      // an arc round corner ci of a tile, radius rad, inside the tile
      function cornerArc(pts, ci, rad) {
        const c = pts[ci], pv = pts[(ci + pts.length - 1) % pts.length], nx = pts[(ci + 1) % pts.length];
        const a1 = Math.atan2(pv[1] - c[1], pv[0] - c[0]), a2 = Math.atan2(nx[1] - c[1], nx[0] - c[0]);
        const dd = ((a2 - a1) % (2 * PI) + 2 * PI) % (2 * PI), mid = polar(rad * 0.5, a1 + dd / 2), ok = inPoly(c[0] + mid[0], c[1] + mid[1], pts);
        const span = ok ? dd : 2 * PI - dd, p1 = [c[0] + rad * Math.cos(a1), c[1] + rad * Math.sin(a1)], p2 = [c[0] + rad * Math.cos(a2), c[1] + rad * Math.sin(a2)];
        return `M${F(p1[0])} ${F(p1[1])}A${F(rad)} ${F(rad)} 0 ${span > PI ? 1 : 0} ${ok ? 1 : 0} ${F(p2[0])} ${F(p2[1])}`;
      }
      // the matching arcs: rhombs (edge e): first colour at corner B, thin e/φ², thick e/φ; second at C, e/φ³.
      // kites and darts (short edge e): kite nose e and tail e/φ; dart nose e/φ and inner corner e/φ².
      function arcsP3(tl) { let d1 = '', d2 = ''; tl.forEach(t => { const e = dist(t.pts[0], t.pts[1]); d1 += cornerArc(t.pts, 0, e * (t.c ? 1 / PHI : 1 / PHI / PHI)); d2 += cornerArc(t.pts, 2, e / PHI / PHI / PHI); }); return [d1, d2]; }
      function arcsP2(tl) { let d1 = '', d2 = ''; tl.forEach(t => { const e = t.c ? dist(t.pts[0], t.pts[1]) : dist(t.pts[1], t.pts[2]); if (t.c === 0) { d1 += cornerArc(t.pts, 0, e); d2 += cornerArc(t.pts, 2, e / PHI); } else { d1 += cornerArc(t.pts, 2, e / PHI); d2 += cornerArc(t.pts, 0, e / PHI / PHI); } }); return [d1, d2]; }
      // de Bruijn's multigrid: n families of parallel lines; each crossing gives one rhomb
      function multigrid(n, gam, N, Rmax) {
        const E = []; for (let j = 0; j < n; j++) E.push(polar(1, (n % 2 ? 2 : 1) * PI * j / n));
        const out = [];
        for (let j = 0; j < n; j++) for (let k = j + 1; k < n; k++) {
          const ej = E[j], ek = E[k], det = ej[0] * ek[1] - ej[1] * ek[0];
          for (let a = -N; a <= N; a++) for (let b = -N; b <= N; b++) {
            const cj = a + gam[j], ck = b + gam[k], x = [(cj * ek[1] - ck * ej[1]) / det, (ej[0] * ck - ek[0] * cj) / det];
            if (Math.abs(x[0]) > Rmax[0] || Math.abs(x[1]) > Rmax[1]) continue;
            const K = E.map((e, m) => m === j ? a : m === k ? b : Math.ceil(e[0] * x[0] + e[1] * x[1] - gam[m]));
            const vert = (dj, dk) => { let v0 = 0, v1 = 0; E.forEach((e, m) => { const km = K[m] + (m === j ? dj : m === k ? dk : 0); v0 += km * e[0]; v1 += km * e[1]; }); return [v0, v1]; };
            out.push({ j, k, x, pts: [vert(0, 0), vert(1, 0), vert(1, 1), vert(0, 1)] });
          }
        }
        return { E, tiles: out };
      }
      const gridShift = (seed, n) => { const r = rng(seed, 715), gm = []; for (let i = 0; i < n; i++) gm.push(0.1 + 0.8 * r()); if (n === 5) { const s = gm.reduce((a, b) => a + b, 0); gm[4] += Math.round(s) - s; } return gm; };
      const PSIZE = (def, lo, hi) => pLen('pnSize', 'Tile size (longest edge)', def, lo || 5, hi || 80);
      const PSEED = pInt('seed', 'Part of the tiling (each number shows another part)', 1, 1, 9999);
      const pathsOf = tl => tl.map(t => polyD(t.pts)).join('');
      const PNCOLS = { redblue: [RED, BLUE], copper: ['#c0601e', '#2f6b4f'], gold: ['#d9a23a', '#7a4f9c'], ink: [INK, '#8a8a8a'] };
      const PNARC = pSel('pnArcCol', 'Curve colours', 'redblue', [['redblue', 'Red and blue'], ['copper', 'Copper and green'], ['gold', 'Gold and purple'], ['ink', 'Black and grey']]);

      /* ---------- 712 Penrose rhombs with matching curves ---------- */
      defTemplate(712, 'penrose-arcs-rhombs', 'Penrose rhombs with matching curves', CAT,
        'From mathematics (Penrose, 1974; Conway, 1970s): the thin and thick rhomb tiling never repeats; each rhomb carries two arcs that join across every edge into long curves and closed loops. Choose the tile size, the two curve colours and widths, and whether the rhombs are tinted; prints as a colouring sheet too.',
        [PSIZE(16), PNARC, pLen('pnArcW', 'Curve width', 1.2, 0.2, 6), pBool('pnTint', 'Tint the rhombs', true), MONO, PSEED],
        (g, P, A) => {
          const T = penroseIn(A, false, P.pnSize, P.seed), D = Doc(), cols = PNCOLS[P.pnArcCol] || PNCOLS.redblue, [d1, d2] = arcsP3(T.tiles);
          if (P.pnTint && !P.mono) { D.path(pathsOf(T.tiles.filter(t => t.c)), { f: '#f1e2c2' }); D.path(pathsOf(T.tiles.filter(t => !t.c)), { f: '#dce8e6' }); }
          D.path(pathsOf(T.tiles), { s: INK, w: P.mono ? 0.5 : 0.35, a: P.mono ? 1 : 0.55, join: 'round' });
          D.path(d1, { s: P.mono ? INK : cols[0], w: P.mono ? 0.5 : P.pnArcW }); D.path(d2, { s: P.mono ? INK : cols[1], w: P.mono ? 0.5 : P.pnArcW });
          render(g, D, mmView(A));
          return I18N.T('{1} tiles.', T.tiles.length);
        });

      /* ---------- 713 Kites and darts with Conway's curves ---------- */
      defTemplate(713, 'penrose-arcs-kites', 'Kites and darts with Conway’s curves', CAT,
        'From mathematics (Penrose, 1974; Conway, 1970s): the kite-and-dart tiling with its matching arcs, which meet up into flowing bands and rings that never repeat. Choose the tile size, the curve colours and band width; the tile edges can be faint, bold or rubbed out.',
        [PSIZE(22), PNARC, pLen('pnArcW', 'Curve width', 2, 0.2, 8), pSel('pnEdges', 'Tile edges', 'faint', [['faint', 'Faint'], ['bold', 'Bold'], ['none', 'Rubbed out']]), pBool('pnTint', 'Tint the darts', true), MONO, PSEED],
        (g, P, A) => {
          const T = penroseIn(A, true, P.pnSize, P.seed), D = Doc(), cols = PNCOLS[P.pnArcCol] || PNCOLS.redblue, [d1, d2] = arcsP2(T.tiles);
          if (P.pnTint && !P.mono) D.path(pathsOf(T.tiles.filter(t => t.c)), { f: '#efe6d2' });
          if (P.pnEdges !== 'none') D.path(pathsOf(T.tiles), { s: INK, w: P.pnEdges === 'bold' ? 0.6 : 0.3, a: P.pnEdges === 'bold' ? 1 : 0.45, join: 'round' });
          if (P.mono) { D.tube(d1, Math.max(1.2, P.pnArcW), 0.35); D.tube(d2, Math.max(1.2, P.pnArcW), 0.35); }
          else { D.path(d1, { s: cols[0], w: P.pnArcW }); D.path(d2, { s: cols[1], w: P.pnArcW }); }
          render(g, D, mmView(A));
          return I18N.T('{1} tiles.', T.tiles.length);
        });

      /* ---------- 714 The seven vertex stars ---------- */
      const VX_TYPE = { '5,0': 0, '0,5': 1, '2,1': 2, '2,2': 3, '3,2': 4, '4,1': 5, '2,3': 6 };
      const VX_NAME = ['Sun', 'Star', 'Ace', 'Deuce', 'Jack', 'Queen', 'King'];
      const VX_COL = ['#e9b949', '#9c2f1e', '#7fa7c9', '#a8c38b', '#d98b5f', '#8f79b5', '#4f8c86'];
      defTemplate(714, 'penrose-vertex-stars', 'The seven vertex stars', CAT,
        'From mathematics (Penrose; the names are John Conway’s): every corner of a kite-and-dart tiling is one of seven kinds, sun, star, ace, deuce, jack, queen and king; shading each its own colour shows the hidden structure. Choose the tile size and whether to add a key, or print it as a find-and-colour worksheet.',
        HEADP('Find the seven vertex stars').concat([PSIZE(20), pSel('vxMode', 'Print', 'shaded', [['shaded', 'Shaded'], ['sheet', 'A worksheet: find and colour']]), pBool('vxKey', 'Add a key', true), MONO, PSEED]),
        (g, P, A0) => {
          const sheet = P.vxMode === 'sheet', key = P.vxKey || sheet;
          let A = sheet ? top(g, P, A0) : A0;
          if (sheet) { const h = say(g, P, 'Every corner where tiles meet looks like one of the seven in the key. Find each kind in the tiling and colour the tiles round it to match the key.', A.x, A.y, A.w, 3.1); A = below(A, h + 1); }
          const keyH = key ? Math.min(32, A.w / 7 + 7) : 0, TA = { x: A.x, y: A.y, w: A.w, h: A.h - keyH };
          const T = penroseIn(TA, true, P.pnSize, P.seed), D = Doc();
          // count kites and darts round every corner (from the half-triangles, so the edges of the window count right)
          const around = new Map();
          T.all.forEach(t => t.pts.forEach(p => { const k = pkey(p); let v = around.get(k); if (!v) around.set(k, v = [0, 0]); v[t.c]++; }));
          const typeAt = p => { const v = around.get(pkey(p)); return v ? VX_TYPE[v[0] + ',' + v[1]] : undefined; };
          const inside = p => p[0] > -P.pnSize && p[1] > -P.pnSize && p[0] < TA.w + P.pnSize && p[1] < TA.h + P.pnSize;
          const by = VX_COL.map(() => ''), first = VX_COL.map(() => null);
          T.all.forEach(t => {
            const m = cen(t.pts), shown = t.pts.some(p => p[0] > -P.pnSize && p[1] > -P.pnSize && p[0] < TA.w + P.pnSize && p[1] < TA.h + P.pnSize);
            t.pts.forEach((p, i) => {
              const ty = typeAt(p); if (ty === undefined) return;
              const q = [p, lerp(p, t.pts[(i + 1) % 4], 0.5), m, lerp(p, t.pts[(i + 3) % 4], 0.5)];
              if (!sheet && !P.mono && shown) by[ty] += polyD(q);
              if (inside(p) && (!first[ty] || dist(p, [TA.w / 2, TA.h / 2]) < dist(first[ty], [TA.w / 2, TA.h / 2]))) first[ty] = p;
            });
          });
          by.forEach((d, i) => D.path(d, { f: VX_COL[i], s: VX_COL[i], w: 0.15, abs: 1 }));
          D.path(pathsOf(T.tiles), { s: INK, w: 0.5, join: 'round' });
          if (sheet) { let d = ''; around.forEach((v, k) => { const [x, y] = k.split(',').map(n => n / 1e5); if (x > 0 && y > 0 && x < TA.w && y < TA.h && VX_TYPE[v[0] + ',' + v[1]] !== undefined) d += circD(x, y, 0.6); }); D.path(d, { f: INK }); }
          render(g, D, { k: 1, W: TA.w, H: TA.h, x0: TA.x, y0: TA.y });
          if (key) {
            // the key: each kind drawn from a real corner of this tiling
            const ky = TA.y + TA.h + 3, cw = A.w / 7, s = Math.min(cw - 2, keyH - 8), K = Doc();
            VX_NAME.forEach((nm, i) => {
              const cx = A.x + cw * (i + 0.5), cy = ky + s / 2, p = first[i];
              if (p) {
                const near = T.all.filter(t => t.pts.some(q => dist(q, p) < 1e-6)), zoom = s / 2 / (P.pnSize * 1.05);
                const tr = q => [cx + (q[0] - p[0]) * zoom, cy + (q[1] - p[1]) * zoom];
                near.forEach(t => { const q = t.pts.map(tr); if (!P.mono && !sheet) K.poly(q, { f: VX_COL[i] }); else if (sheet) K.poly(q, { f: VX_COL[i] }); K.poly(q, { s: INK, w: 0.35, join: 'round' }); });
                K.circle(cx, cy, 0.7, { f: INK });
              }
              K.text(TX(nm), cx, ky + s + 4, { size: 3, bold: true, align: 'center', c: P.textCol });
            });
            render(g, K, { k: 1, W: 1e4, H: 1e4, x0: 0, y0: 0 }, { clip: false, layer: 'Key' });
          }
        });

      /* ---------- 715 Pentagrid to Penrose: a worksheet ---------- */
      const PG_COL = ['#9c2f1e', '#1f4e8c', '#2f7a4f', '#c0762a', '#7a4f9c'];
      defTemplate(715, 'pentagrid-worksheet', 'Pentagrid to Penrose: a worksheet', CAT,
        'From mathematics (de Bruijn, 1981): five families of parallel lines (a pentagrid); every crossing becomes one rhomb of the Penrose tiling, and each family turns into a chain of rhombs with edges of its colour. Some crossings are lettered; pupils find their rhombs. Choose the grid shift and how many crossings to match, with an answer key.',
        HEADP('From pentagrid to Penrose').concat([pInt('pgShift', 'Grid shift (each number moves the lines)', 11, 1, 999), pInt('pgN', 'Crossings to match', 4, 1, 8), pLen('pgSize', 'Rhomb edge', 9, 4, 20), pBool('pgKey', 'Add an answer-key page', true)]),
        (g, P, A0, local, { pageIdx }) => {
          const key = P.pgKey && pageIdx % 2 === 1, A = top(g, P, A0, key ? '(answer key)' : '');
          const h = say(g, P, 'Each crossing of two lines on the left makes one rhomb on the right, with its edges in the colours of the two lines. The yellow crossing and rhomb are done for you. Find the rhomb for each lettered crossing and write the letter in it.', A.x, A.y, A.w, 3.1);
          const room = below(A, h + 2), side = room.w > room.h * 1.1, gap = 6;
          const pa = side ? { x: room.x, y: room.y, w: (room.w - gap) / 2, h: room.h } : { x: room.x, y: room.y, w: room.w, h: (room.h - gap) / 2 };
          const pb = side ? { x: room.x + pa.w + gap, y: room.y, w: pa.w, h: room.h } : { x: room.x, y: room.y + pa.h + gap, w: room.w, h: pa.h };
          const e = P.pgSize, gam = gridShift(P.pgShift, 5);
          // tile vertices lie about 2.5 times as far out as their crossings: the grid panel is drawn 2.5 times larger
          const kT = e, kG = e * 2.5, Rx = pb.w / 2 / kT / 2.5 + 0.4, Ry = pb.h / 2 / kT / 2.5 + 0.4, MG = multigrid(5, gam, Math.ceil(Math.max(Rx, Ry) * 1.2) + 3, [Rx, Ry]);
          // centre the tiling picture on the tile made by the crossing nearest the middle
          const near = MG.tiles.slice().sort((a, b) => Math.hypot(a.x[0], a.x[1]) - Math.hypot(b.x[0], b.x[1]));
          const c0 = cen(near[0].pts), mapT = p => [pb.w / 2 + (p[0] - c0[0]) * kT, pb.h / 2 + (p[1] - c0[1]) * kT], mapG = p => [pa.w / 2 + (p[0] - near[0].x[0]) * kG, pa.h / 2 + (p[1] - near[0].x[1]) * kG];
          const okG = p => p[0] > 4 && p[1] > 4 && p[0] < pa.w - 4 && p[1] < pa.h - 4;
          const tilesIn = MG.tiles.filter(t => t.pts.map(mapT).some(q => q[0] > -2 && q[0] < pb.w + 2 && q[1] > -2 && q[1] < pb.h + 2));
          const okT = t => t.pts.map(mapT).every(q => q[0] > 1 && q[1] > 1 && q[0] < pb.w - 1 && q[1] < pb.h - 1);
          // the lettered crossings: spread out, inside both panels
          const pick = [near[0]];
          for (const t of near) { if (pick.length > P.pgN) break; if (!okG(mapG(t.x)) || !okT(t)) continue; if (pick.every(q => Math.hypot(q.x[0] - t.x[0], q.x[1] - t.x[1]) > Math.min(Rx, Ry) * 0.45)) pick.push(t); }
          const GA = Doc(), GB = Doc();
          GA.rect(0, 0, pa.w, pa.h, { f: WHITE, s: INK, w: 0.4 }); GB.rect(0, 0, pb.w, pb.h, { f: WHITE, s: INK, w: 0.4 });
          MG.E.forEach((ev, j) => {
            let d = ''; const N = Math.ceil(Math.max(pa.w, pa.h) / kG) + 3;
            for (let a = -N - 3; a <= N + 3; a++) { const o = a + gam[j], p = [ev[0] * o, ev[1] * o], dir = [-ev[1], ev[0]], L = N + 4; const q1 = mapG([p[0] - dir[0] * L, p[1] - dir[1] * L]), q2 = mapG([p[0] + dir[0] * L, p[1] + dir[1] * L]); d += segD(q1[0], q1[1], q2[0], q2[1]); }
            GA.path(d, { s: PG_COL[j], w: 0.45 });
          });
          GB.path(polyD(pick[0].pts.map(mapT)), { f: '#f3d36b' });
          const edges = PG_COL.map(() => '');
          tilesIn.forEach(t => { const q = t.pts.map(mapT); q.forEach((p, i) => { const r2 = q[(i + 1) % 4], fam = i % 2 === 0 ? t.j : t.k; edges[fam] += segD(p[0], p[1], r2[0], r2[1]); }); });
          edges.forEach((d, j) => GB.path(d, { s: PG_COL[j], w: 0.5, cap: 'round' }));
          pick.forEach((t, i) => {
            const q = mapG(t.x), L = i === 0 ? '' : String.fromCharCode(64 + i);
            GA.circle(q[0], q[1], i === 0 ? 2.2 : 2.6, { f: i === 0 ? '#f3d36b' : WHITE, s: INK, w: 0.4 });
            if (L) GA.text(L, q[0], q[1] + 1.1, { size: 3.2, bold: true, align: 'center', c: INK, free: true });
            if (L && key) { const m = cen(t.pts.map(mapT)); GB.text(L, m[0], m[1] + 1.1, { size: 3.2, bold: true, align: 'center', c: RED, free: true }); }
          });
          render(g, GA, { k: 1, W: pa.w, H: pa.h, x0: pa.x, y0: pa.y }, { layer: 'Pentagrid' });
          render(g, GB, { k: 1, W: pb.w, H: pb.h, x0: pb.x, y0: pb.y }, { layer: 'Tiling' });
        }, { pages: P => P.pgKey ? 2 : 1 });

      /* ---------- 716 Penrose rhombs shaded as 3-D blocks ---------- */
      const BLK_PALS = { wood: ['#3e3328', '#6b5440', '#9c7a55', '#c9a571', '#ead3a0', '#fbf0d4'], stone: ['#2f3136', '#545861', '#7d828c', '#a7abb3', '#cfd2d6', '#f1f2f3'], sea: ['#0b2a3c', '#1f4e6e', '#3c7fa3', '#7fb0c9', '#bfdbe6', '#eef7fa'], rose: ['#3c1f2a', '#6e3346', '#a35468', '#d08a95', '#ebc1c3', '#fbeceb'] };
      defTemplate(716, 'penrose-3d-blocks', 'Penrose rhombs shaded as 3-D blocks', CAT,
        'From mathematics (de Bruijn, 1981; cut-and-project): the rhomb tiling is really the shadow of a stepped surface in higher dimensions; shading each rhomb by the way its face would tilt makes it look like stacked blocks. Choose 5-fold (Penrose) or 4, 7 or 8-fold, the light direction, the shades and the tile size.',
        [pSel('blN', 'Symmetry', '5', [['5', '5-fold (Penrose)'], ['4', '8-fold star from 4 directions (Ammann–Beenker)'], ['7', '7-fold'], ['8', '16-fold star from 8 directions']]), pSel('blLight', 'Light from', 'ul', [['ul', 'Upper left'], ['ur', 'Upper right'], ['top', 'Above']]),
          pSel('blPal', 'Shades', 'wood', [['wood', 'Wood'], ['stone', 'Stone'], ['sea', 'Sea'], ['rose', 'Rose']]), pInt('blShades', 'Number of shades', 6, 3, 6), pLen('blSize', 'Rhomb edge', 9, 4, 30), MONO, PSEED],
        (g, P, A) => {
          const n = +P.blN || 5, gam = gridShift(P.seed, n), e = P.blSize, spread = n / 2;
          const Rx = A.w / 2 / e / spread + 0.6, Ry = A.h / 2 / e / spread + 0.6, MG = multigrid(n, gam, Math.ceil(Math.max(Rx, Ry) * 1.3) + 3, [Rx, Ry]);
          const U = MG.E.map((ev, j) => [ev[0], ev[1], 0.95 * Math.cos(2 * 2 * PI * j / n + 0.6)]);
          const Lt = { ul: [-0.45, -0.55, 0.7], ur: [0.45, -0.55, 0.7], top: [0, -0.7, 0.7] }[P.blLight] || [-0.45, -0.55, 0.7], ln = Math.hypot(Lt[0], Lt[1], Lt[2]);
          const pal = (BLK_PALS[P.blPal] || BLK_PALS.wood), ns = Math.round(P.blShades), SH = []; for (let i = 0; i < ns; i++) SH.push(ramp(pal, ns === 1 ? 0.5 : i / (ns - 1)));
          const by = SH.map(() => ''), D = Doc(), map = p => [A.w / 2 + p[0] * e, A.h / 2 + p[1] * e];
          MG.tiles.forEach(t => {
            const q = t.pts.map(map); if (!q.some(p => p[0] > -e && p[0] < A.w + e && p[1] > -e && p[1] < A.h + e)) return;
            const a = U[t.j], b = U[t.k]; let N = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
            if (N[2] < 0) N = N.map(v => -v);
            const br = Math.max(0, (N[0] * Lt[0] + N[1] * Lt[1] + N[2] * Lt[2]) / Math.hypot(N[0], N[1], N[2]) / ln);
            by[Math.min(ns - 1, Math.floor(br * ns))] += polyD(q);
          });
          by.forEach((d, i) => D.path(d, P.mono ? { f: WHITE, s: INK, w: 0.45, join: 'round' } : { f: SH[i], s: INK, w: 0.4, join: 'round' }));
          render(g, D, mmView(A));
        });

      /* ---------- 717 Penrose colouring sheets ---------- */
      const PC_LEVEL = { young: [45, 1.2], simple: [28, 0.9], medium: [18, 0.7], fine: [11, 0.5], super: [7, 0.4] };
      defTemplate(717, 'penrose-colouring-sheet', 'Penrose colouring sheets, simple to super detailed', CAT,
        'From mathematics (Penrose, 1974): line art only, at the level of detail you pick, from big rhombs for young children to a very fine tiling with curves and inner outlines for adults. Choose the detail, the tiles, the decorations and the line weight.',
        [pSel('pcLevel', 'Detail', 'medium', [['young', 'Big shapes (young children)'], ['simple', 'Simple'], ['medium', 'Medium'], ['fine', 'Detailed'], ['super', 'Super detailed']]), pSel('pcTiles', 'Tiles', 'rhombs', [['rhombs', 'Rhombs'], ['kites', 'Kites and darts']]),
          pSel('pcDeco', 'Decorations', 'arcs', [['none', 'None'], ['arcs', 'Matching curves'], ['inner', 'Inner outlines'], ['both', 'Curves and inner outlines']]), pLen('pcW', 'Line weight', 0.6, 0.3, 2), PSEED],
        (g, P, A) => {
          const [edge, wDef] = PC_LEVEL[P.pcLevel] || PC_LEVEL.medium, p2 = P.pcTiles === 'kites', T = penroseIn(A, p2, edge * (p2 ? 1.25 : 1), P.seed), D = Doc();
          const w = Math.max(P.pcW * wDef / 0.6, P.pcLevel === 'young' ? 0.8 : 0.35); // the weight scales with the detail
          let d = pathsOf(T.tiles);
          if (P.pcDeco === 'arcs' || P.pcDeco === 'both') { const [a1, a2] = p2 ? arcsP2(T.tiles) : arcsP3(T.tiles); d += a1 + a2; }
          if (P.pcDeco === 'inner' || P.pcDeco === 'both') T.tiles.forEach(t => { const m = cen(t.pts); d += polyD(t.pts.map(p => lerp(m, p, 0.5))); });
          D.path(d, { s: INK, w, join: 'round', abs: 1 });
          D.rect(0, 0, A.w, A.h, { s: INK, w: w * 1.2, abs: 1 });
          render(g, D, mmView(A));
        });

      /* ---------- 718 How kites and darts grow: a worksheet ---------- */
      function startTile(kind) {
        if (kind === 'kite') { const A = [0, 0], B = [0, PHI]; return [[0, A, B, polar(PHI, PI / 2 - PI / 5)], [0, A, B, polar(PHI, PI / 2 + PI / 5)]]; }
        if (kind === 'dart') { const A = [0, 0], B = [0, -1]; return [[1, A, B, polar(1, -PI / 2 + 3 * PI / 5)], [1, A, B, polar(1, -PI / 2 - 3 * PI / 5)]]; }
        if (kind === 'thick') { const h = Math.sqrt(1 - PHI * PHI / 4), B = [-PHI / 2, 0], C = [PHI / 2, 0]; return [[1, [0, h], B, C], [1, [0, -h], C, B]]; }
        const h = Math.sqrt(1 - 0.25 / (PHI * PHI)), B = [-0.5 / PHI, 0], C = [0.5 / PHI, 0]; return [[0, [0, h], B, C], [0, [0, -h], C, B]];
      }
      defTemplate(718, 'robinson-worksheet', 'How kites and darts grow: a worksheet', CAT,
        'From mathematics (Robinson triangles; Penrose, 1974): one kite and one dart (or one thick and one thin rhomb) cut into half-tiles and cut again step by step, so pupils see the tiling grow and count the half-tiles at each step (the counts follow the Fibonacci numbers). Choose the tiles and the number of steps; with an answer key.',
        HEADP('How the tiles grow').concat([pSel('rbKind', 'Tiles', 'kites', [['kites', 'Kites and darts'], ['rhombs', 'Thick and thin rhombs']]), pInt('rbSteps', 'Steps', 3, 1, 5), pBool('rbTint', 'Colour the half-tiles', true), pBool('rbKey', 'Add an answer-key page', true)]),
        (g, P, A0, local, { pageIdx }) => {
          const key = P.rbKey && pageIdx % 2 === 1, A = top(g, P, A0, key ? '(answer key)' : ''), p2 = P.rbKind !== 'rhombs', steps = Math.round(P.rbSteps);
          const h = say(g, P, p2 ? 'Each picture cuts every half-tile of the one before into smaller half-tiles. Count the half-kites (yellow) and half-darts (blue) in each picture and write the numbers in the boxes. What pattern do the numbers make?' : 'Each picture cuts every half-tile of the one before into smaller half-tiles. Count the half-thick rhombs (yellow) and half-thin rhombs (blue) in each picture and write the numbers in the boxes. What pattern do the numbers make?', A.x, A.y, A.w, 3.1);
          const room = below(A, h + 2), cols = steps + 1, cw = room.w / cols, rh = room.h / 2, D = Doc();
          const starts = p2 ? ['kite', 'dart'] : ['thick', 'thin'], names = p2 ? ['Half-kites', 'Half-darts'] : ['Half-thick', 'Half-thin'];
          starts.forEach((kind, row) => {
            let T = startTile(kind);
            const bb = bbOf(T.flatMap(t => t.slice(1))), bw = bb[2] - bb[0], bh = bb[3] - bb[1];
            for (let s = 0; s <= steps; s++) {
              const cx = room.x + cw * (s + 0.5), y0 = room.y + rh * row, ph = rh - 20, k = Math.min((cw - 4) / bw, ph / bh), ox = cx - (bb[0] + bb[2]) / 2 * k, oy = y0 + 2 + ph / 2 - (bb[1] + bb[3]) / 2 * k;
              const tr = p => [ox + p[0] * k, oy + p[1] * k];
              let ink = '', ax = '';
              T.forEach(([c, Aa, B, C]) => {
                const a = tr(Aa), b = tr(B), cc = tr(C);
                if (P.rbTint) D.poly([a, b, cc], { f: c ? '#a9c4cf' : '#ecd5a6' });
                ink += lineD([a, cc, b]); ax += segD(a[0], a[1], b[0], b[1]);
              });
              if (!p2) { ink = ''; ax = ''; T.forEach(([c, Aa, B, C]) => { const a = tr(Aa), b = tr(B), cc = tr(C); ink += lineD([b, a, cc]); ax += segD(b[0], b[1], cc[0], cc[1]); }); }
              D.path(ax, { s: RED, w: Math.max(0.2, Math.min(0.5, k * 0.02)), dash: [1.2, 0.9] });
              D.path(ink, { s: INK, w: Math.max(0.25, Math.min(0.7, k * 0.03)), join: 'round' });
              // the counting boxes
              const n0 = T.filter(t => t[0] === (p2 ? 0 : 1)).length, n1 = T.length - n0, by = y0 + rh - 15;
              [[names[0], n0], [names[1], n1]].forEach(([nm, nn], i) => {
                const yy = by + i * 7;
                D.text(TX(nm), cx - 2, yy + 4, { size: 2.6, align: 'right', c: P.textCol });
                D.rect(cx, yy, Math.min(14, cw / 2 - 2), 5.5, { s: INK, w: 0.3 });
                if (key) D.text(String(nn), cx + Math.min(14, cw / 2 - 2) / 2, yy + 4.2, { size: 3.2, bold: true, align: 'center', c: RED, free: true });
              });
              D.text(TX('Step {1}', s), cx, y0 + 3, { size: 2.8, bold: true, align: 'center', c: P.textCol });
              T = p2 ? subP2(T) : subP3(T);
            }
          });
          D.path(segD(room.x, room.y + rh, room.x + room.w, room.y + rh), { s: '#d8ccb0', w: 0.4 });
          render(g, D, { k: 1, W: 1e4, H: 1e4, x0: 0, y0: 0 }, { clip: false });
        }, { pages: P => P.rbKey ? 2 : 1 });

      /* ---------- 719 Penrose sun mandala ---------- */
      const MD_PALS = { rose: [['#e9b949', '#d98b5f', '#9c2f1e', '#f3e3bd', '#c9a571'], ['#1f4e8c', '#2f6b4f', '#7fa7c9', '#4f8c86', '#8f79b5']], sea: [['#bfe3e0', '#7fb7be', '#e9d8a6', '#94d2bd', '#f2f5ea'], ['#005f73', '#0a9396', '#ee9b00', '#ca6702', '#3d405b']], spring: [['#f8c8d4', '#fde2b8', '#fff1b6', '#c8ecd4', '#f6d1c1'], ['#7a4f9c', '#3c8d5a', '#e98aa0', '#457b9d', '#e9b44c']] };
      defTemplate(719, 'penrose-mandala', 'Penrose sun mandala', CAT,
        'From mathematics (Penrose, 1974): a kite-and-dart patch grown out from a five-fold sun (five kites) or star (five darts) at the centre, coloured like a rose window: tiles that match under the five-fold turns and mirrors share a colour. Choose sun or star, the number of rings and the colours; prints as a colouring sheet too.',
        [pSel('mdCentre', 'Centre', 'sun', [['sun', 'Sun (five kites)'], ['star', 'Star (five darts)']]), pInt('mdRings', 'Rings (finer as it grows)', 4, 2, 7), pSel('mdPal', 'Colours', 'rose', [['rose', 'Rose window'], ['sea', 'Sea'], ['spring', 'Spring']]), MONO],
        (g, P, A) => {
          const S = Math.min(A.w, A.h), R = S / 2 - 1, cx = A.w / 2, cy = A.h / 2, depth = Math.round(P.mdRings);
          const T = pairTiles(deep(P.mdCentre === 'star' ? starOfDarts() : wheel(), true, depth), true), D = Doc(), [KC, DC] = MD_PALS[P.mdPal] || MD_PALS.rose, by = {};
          const lim = P.mdCentre === 'star' ? 0.9 : 0.93;
          T.forEach(t => {
            const m = cen(t.pts), r = Math.hypot(m[0], m[1]); if (r > lim + 0.1) return;
            let a = ((Math.atan2(m[1], m[0]) * 180 / PI - 90) % 72 + 72) % 72; if (a > 36) a = 72 - a;
            const ring = Math.min(9, Math.floor(r * (depth + 3))), cl = (t.c ? DC : KC)[(ring + (a > 18 ? 1 : 0)) % 5];
            const key = P.mono ? 'w' : cl;
            (by[key] = by[key] || []).push(polyD(t.pts.map(p => [cx + p[0] * R / lim, cy - p[1] * R / lim])));
          });
          D.group({ clipC: [cx, cy, R] }, () => Object.keys(by).forEach(c => D.path(by[c].join(''), { f: P.mono ? WHITE : c, s: INK, w: P.mono ? 0.5 : 0.4, join: 'round' })));
          D.circle(cx, cy, R, { s: INK, w: 1 });
          render(g, D, mmView(A), { clip: false });
        });

      /* ---------- 720 Penrose birds and fish ---------- */
      const BF_CURVE = { gentle: [0.09, 0.14], wavy: [0.13, 0.2], bold: [0.17, 0.26] };
      const BF_COLS = { classic: [['#e9b949', '#d98b3a', '#f0cf7a'], ['#5f93b8', '#3f6f9a', '#8fb8d4']], autumn: [['#c0601e', '#9c2f1e', '#e0a13a'], ['#4f7a43', '#2f5a3a', '#8fae6a']], pastel: [['#f8c8d4', '#fde2b8', '#f6d1c1'], ['#c4dcf4', '#c8ecd4', '#dccdf2']] };
      defTemplate(720, 'penrose-birds', 'Penrose birds and fish (Escher-style)', CAT,
        'From mathematics and art (after the bird-shaped “chickens” Penrose drew in the 1970s, in the spirit of Escher): the kite and dart edges are bent into curves that still fit together, so the kites become birds and the darts fish, and the pattern never repeats. Choose the curve shapes, the colours and the size; prints as a colouring sheet too.',
        [pSel('bfCurve', 'Curves', 'wavy', [['gentle', 'Gentle'], ['wavy', 'Wavy'], ['bold', 'Bold']]), pSel('bfCol', 'Colours', 'classic', [['classic', 'Gold birds, blue fish'], ['autumn', 'Autumn'], ['pastel', 'Pastel']]), pLen('bfSize', 'Bird size', 34, 15, 90), pBool('bfFaces', 'Eyes, wings and fins', true), MONO, PSEED],
        (g, P, A) => {
          const T = penroseIn(A, true, P.bfSize, P.seed), D = Doc(), [ampL, ampS] = BF_CURVE[P.bfCurve] || BF_CURVE.wavy, [KC, DC] = BF_COLS[P.bfCol] || BF_COLS.classic;
          // corner colours (Penrose's matching rule): kite nose, side, tail, side = 0,1,0,1; dart inner corner, wing, nose, wing = 1,0,1,0
          const CC = [[0, 1, 0, 1], [1, 0, 1, 0]], longest = Math.max(...T.tiles.map(t => dist(t.pts[0], t.pts[1])));
          const bent = (p, q) => {
            // every edge runs from its 0-corner to its 1-corner, so the two tiles on it bend it the same way
            const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, longE = L > 0.8 * longest, pts = [];
            for (let i = 1; i <= 12; i++) { const t = i / 12, o = longE ? ampL * L * Math.sin(2 * PI * t) : ampS * L * Math.sin(PI * t); pts.push([p[0] + dx * t + nx * o, p[1] + dy * t + ny * o]); }
            return pts;
          };
          const outline = t => { const cc = CC[t.c], pts = [t.pts[0]]; for (let i = 0; i < 4; i++) { const a = t.pts[i], b = t.pts[(i + 1) % 4]; if (cc[i] === 0) pts.push(...bent(a, b)); else pts.push(...bent(b, a).reverse().slice(1), b); } return pts; };
          const by = {}, lw = Math.max(0.5, Math.min(0.9, P.bfSize * 0.022));
          let feat = '', eyesW = '', eyesB = '', beaks = '';
          T.tiles.forEach(t => {
            const pts = outline(t), m = cen(t.pts), dir = Math.atan2(t.pts[t.c ? 2 : 0][1] - m[1], t.pts[t.c ? 2 : 0][0] - m[0]);
            // three shades by the way the tile points, as in Escher's prints
            const shadeIdx = ((Math.round(dir / (PI / 5)) % 3) + 3) % 3, col = P.mono ? WHITE : (t.c ? DC : KC)[shadeIdx];
            (by[col] = by[col] || []).push(polyD(pts));
            if (!P.bfFaces) return;
            const e = dist(t.pts[0], t.pts[2]);
            const nose = t.pts[t.c ? 2 : 0], L0 = dist(nose, m), u = [(nose[0] - m[0]) / L0, (nose[1] - m[1]) / L0];
            let v = [-u[1], u[0]]; if ((t.pts[1][0] - m[0]) * v[0] + (t.pts[1][1] - m[1]) * v[1] < 0) v = [-v[0], -v[1]];
            const at = (back, side) => [nose[0] - u[0] * back * e + v[0] * side * e, nose[1] - u[1] * back * e + v[1] * side * e];
            if (t.c === 0) { // bird: the nose is the head, with a beak; the side corners are the wings
              const tail = t.pts[2], eye = at(0.37, 0.065), er = e * 0.05;
              beaks += polyD([at(0.17, 0), at(0.3, 0.05), at(0.3, -0.05)]);
              eyesW += circD(eye[0], eye[1], er); eyesB += circD(eye[0] + u[0] * er * 0.3, eye[1] + u[1] * er * 0.3, er * 0.5);
              // a wing: a curve from the back towards the tail, and feather lines
              const w0 = lerp(m, nose, 0.1), w1 = lerp(lerp(m, tail, 0.55), t.pts[3], 0.25), wc = lerp(lerp(m, t.pts[3], 0.45), tail, 0.15);
              feat += `M${F(w0[0])} ${F(w0[1])}Q${F(wc[0])} ${F(wc[1])} ${F(w1[0])} ${F(w1[1])}`;
              for (let k = 1; k <= 2; k++) { const s0 = lerp(w0, w1, 0.35 + k * 0.2), s1 = lerp(s0, t.pts[3], 0.12); feat += segD(s0[0], s0[1], s1[0], s1[1]); }
            } else { // fish: the nose is the head, the two wings are the tail fins
              const eye = at(0.2, 0.045), er = e * 0.055, mo = at(0.05, -0.02), mo2 = at(0.1, -0.035);
              eyesW += circD(eye[0], eye[1], er); eyesB += circD(eye[0] + u[0] * er * 0.3, eye[1] + u[1] * er * 0.3, er * 0.5);
              feat += segD(mo[0], mo[1], mo2[0], mo2[1]);
              // a gill and stripes on the tail fins
              const g0 = at(0.3, 0.09), g1 = at(0.3, -0.09), gc = at(0.24, 0);
              feat += `M${F(g0[0])} ${F(g0[1])}Q${F(gc[0])} ${F(gc[1])} ${F(g1[0])} ${F(g1[1])}`;
              [t.pts[1], t.pts[3]].forEach(w => { for (const f of [-0.06, 0.06]) { const q0 = lerp(m, w, 0.45), q1 = lerp(m, w, 0.75), o = [(t.pts[0][0] - m[0]) * f, (t.pts[0][1] - m[1]) * f]; feat += segD(q0[0] + o[0], q0[1] + o[1], q1[0] + o[0], q1[1] + o[1]); } });
            }
          });
          Object.keys(by).forEach(c => D.path(by[c].join(''), { f: c, s: INK, w: lw, join: 'round' }));
          D.path(feat, { s: INK, w: lw * 0.7, cap: 'round' });
          D.path(beaks, { f: P.mono ? WHITE : '#c0601e', s: INK, w: lw * 0.6, join: 'round' });
          D.path(eyesW, { f: WHITE, s: INK, w: lw * 0.6 }); D.path(eyesB, { f: INK });
          render(g, D, mmView(A));
        });

      /* ---------- 721 Tiles within tiles ---------- */
      defTemplate(721, 'penrose-within', 'Tiles within tiles (two generations)', CAT,
        'From mathematics (Penrose, 1974): the rhomb tiling drawn at two sizes at once, small rhombs and over them the larger rhombs they come from, which shows that the tiling is made of copies of itself. Choose how many steps apart the two sizes are, the size of the small tiles, the colours and which outline is bold.',
        [pSel('twGap', 'Steps between the sizes', '2', [['1', 'One'], ['2', 'Two'], ['3', 'Three']]), PSIZE(10, 4, 40), pSel('twBold', 'Bold outline', 'big', [['big', 'The big tiles'], ['small', 'The small tiles']]),
          pSel('twCol', 'Colours', 'warm', [['warm', 'Cream and gold'], ['cool', 'Blues'], ['red', 'Red outlines on cream']]), MONO, PSEED],
        (g, P, A) => {
          const gap = +P.twGap || 2, T = penroseIn(A, false, P.pnSize, P.seed), D = Doc();
          // the big tiles: the same triangles, subdivided `gap` fewer times
          const bigT = deep(wheel(), false, Math.max(0, T.depth - gap), T.box.map((v, i) => v + (i < 2 ? -2 : 2) * Math.pow(PHI, gap - T.depth)));
          const big = pairTiles(bigT, false).map(t => ({ c: t.c, pts: t.pts.map(T.map) })).filter(t => t.pts.some(p => p[0] > -60 && p[0] < A.w + 60 && p[1] > -60 && p[1] < A.h + 60));
          const FILL = { warm: [['#f6e7c7', '#e7c98f'], ['#dde9ea', '#a9c4cf']], cool: [['#e3ecef', '#a8c0cc'], ['#c9d6e8', '#6f8fa8']], red: [['#fbf5e8', '#f1e2c2'], ['#fbf5e8', '#f1e2c2']] }[P.twCol] || [['#f6e7c7', '#e7c98f'], ['#dde9ea', '#a9c4cf']];
          const by = {};
          T.tiles.forEach(t => { const m = cen(t.pts), host = big.find(b => inPoly(m[0], m[1], b.pts)), c = P.mono ? WHITE : FILL[host ? host.c : 0][t.c]; (by[c] = by[c] || []).push(polyD(t.pts)); });
          const boldBig = P.twBold === 'big', bigCol = P.mono ? INK : RED;
          Object.keys(by).forEach(c => D.path(by[c].join(''), { f: c, s: INK, w: boldBig ? 0.35 : 0.8, a: boldBig ? 0.75 : 1, join: 'round' }));
          D.path(pathsOf(big), { s: bigCol, w: boldBig ? 1.6 : 0.5, a: boldBig ? 1 : 0.8, join: 'round', dash: boldBig ? null : [2, 1.5] });
          render(g, D, mmView(A));
        });


      // @@TEMPLATES
      return { K: { Doc, render, mmView, pageView, fitView, pathTo, flatten, circD, polyD, lineD, segD, cr, starPts, inPoly, bbOf, clipHP, shade, mix, ramp, pat, fillWith, KINDS, rng, top, say, wrapText, below, cutStyle, sitesIn, gridRuns, gridEdges, isoD, INK, RED, BLUE, WHITE, PALS, PAL, palOf, SEED, MONO, HEADP, F, PI, PHI } };
    })(Math);
