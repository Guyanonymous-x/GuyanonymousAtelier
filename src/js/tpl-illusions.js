    /**
     * V7: optical illusions (the gallery Dave approved on 17 December 2026: "yes, add the proposed patterns, colouring
     * sheets, and illusions"). Templates 760 to 817, one for each card of the eight illusion families in the gallery,
     * plus the five new ones Dave took (upside-down face, cylinder mirror drawing, moiré overlays, red-filter secret
     * message, fading blobs). Every figure is our own drawing. Where an illusion depends on equal lengths or equal
     * greys, the two parts are drawn with the very same numbers and colour, and the sheet says how to check.
     */
    const ILLUSIONS = (() => {
      const CAT = 'Optical illusions';
      const K = '#1b1713', RED = '#c0392b', GREY = '#8a8a8a', WHITE = '#ffffff';
      const D2R = Math.PI / 180;
      const HEAD = def => [pText('sheetTitle', 'Title', def), pBool('nameLine', 'Name and date line', true), pBool('instr', 'Instructions on the sheet', true)];
      const LOOK = pSel('look', 'Print as', 'colour', [['colour', 'In colour'], ['outline', 'Colouring sheet, fine lines'], ['thick', 'Colouring sheet, thick lines (young children)']]);
      const SEED = pInt('seed', 'Shuffle number (new pattern)', 1, 1, 9999);
      const ANS = pBool('answer', 'Answer upside down at the bottom', true);
      const CUT = pSel('cut', 'Cut lines', 'dashed', [['dashed', 'Dashed'], ['solid', 'Solid']]);
      const EXTRA = (label, def) => pBool('extra', label, def == null ? true : def);
      const outline = P => P.look === 'outline' || P.look === 'thick';
      const OW = P => (P.look === 'thick' ? 0.9 : 0.5);
      const fillC = (P, c) => (outline(P) ? WHITE : c);
      const inkO = (P, w) => ({ c: K, w: outline(P) ? Math.max(OW(P), w || 0) : (w || 0.35), join: 'round', cap: 'round' });
      const cutO = P => ({ c: '#9a9a9a', w: 0.2, dash: P.cut === 'solid' ? null : [1.6, 1.2] });
      const FOLD = { c: RED, w: 0.3, dash: [2.4, 1.2] };
      const U = A => clamp(Math.min(A.w / 190, A.h / 270), 0.5, 1.6);
      const lerp = (a, b, t) => a + (b - a) * t;
      const hex = c => { const m = /^#?([0-9a-f]{6})$/i.exec(c || ''); const v = m ? parseInt(m[1], 16) : 0; return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; };
      const rgb = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
      const mix = (c1, c2, t) => { const a = hex(c1), b = hex(c2); return rgb([0, 1, 2].map(i => lerp(a[i], b[i], t))); };
      const greyOf = v => rgb([v, v, v]);
      const unitOf = P => (P.units === 'in' ? 'in' : 'mm');
      const lenTxt = (mm, P) => (P.units === 'in' ? `${+(mm / IN_MM).toFixed(2)} in` : `${+mm.toFixed(1)} mm`);

      /* ---------- text ---------- */
      const wrapT = I18N.wrapper(function (g, str, maxW, size) {
        const out = []; let cur = '';
        String(str || '').split(/\n/).forEach(par => {
          par.split(/\s+/).filter(Boolean).forEach(t => { const s = cur ? cur + ' ' + t : t; if (g.textWidth(s, size) > maxW && cur) { out.push(cur); cur = t; } else cur = s; });
          if (cur) { out.push(cur); cur = ''; }
        });
        return out;
      }, 1);
      // a paragraph from (x, y) down; returns the height it took
      function para(g, P, str, x, y, w, size, o) {
        o = o || {};
        const ls = wrapT(g, o.free ? I18N.mark(String(str)) : str, w, size), lh = size * 1.3;
        ls.forEach((l, i) => g.text(l, o.align === 'center' ? x + w / 2 : x, y + size * 0.85 + i * lh, { size, c: o.c || P.textCol, align: o.align || 'left', bold: o.bold, free: o.free }));
        return ls.length * lh + size * 0.3;
      }
      // the worksheet frame: name line, title, instructions at the top; "how to check" and the answer (upside down) at
      // the bottom. Returns the area left for the picture.
      function sheet(g, P, A, o) {
        o = o || {};
        const u = U(A), s = 3.3 * u;
        let y = A.y, yb = A.y + A.h;
        if (P.nameLine) {
          const w = A.w, ty = y + 4.5 * u;
          g.text('Name:', A.x, ty, { size: 3 * u, bold: true, c: P.textCol }); g.line(A.x + 12 * u, ty + 0.6, A.x + w * 0.62, ty + 0.6, { c: GREY, w: 0.2 });
          g.text('Date:', A.x + w * 0.66, ty, { size: 3 * u, bold: true, c: P.textCol }); g.line(A.x + w * 0.66 + 11 * u, ty + 0.6, A.x + w, ty + 0.6, { c: GREY, w: 0.2 });
          y += 8 * u;
        }
        if (P.sheetTitle) { g.text(P.sheetTitle + (o.sub ? ' ' + TX(o.sub) : ''), A.x + A.w / 2, y + 6 * u, { size: 6 * u, bold: true, align: 'center', c: P.textCol, free: true }); y += 9.5 * u; }
        if (P.instr && o.say) y += para(g, P, o.say, A.x, y, A.w, s) + 1.5 * u;
        if (o.answer && P.answer) {
          const as = 2.8 * u, ls = wrapT(g, o.answer, A.w * 0.9, as), lh = as * 1.3;
          ls.forEach((l, i) => g.text(l, A.x + A.w / 2, yb - as * 0.2 - (ls.length - 1 - i) * lh, { size: as, align: 'center', rot: 180, c: '#6b6b6b' }));
          yb -= ls.length * lh + 1.5 * u;
        }
        if (P.instr && o.check) {
          const ls = wrapT(g, o.check, A.w, s * 0.95), lh = s * 0.95 * 1.3, h = ls.length * lh;
          ls.forEach((l, i) => g.text(l, A.x, yb - h + s * 0.8 + i * lh, { size: s * 0.95, c: P.textCol, italic: true }));
          yb -= h + 1.5 * u;
        }
        return { x: A.x, y: y + 1.5 * u, w: A.w, h: Math.max(10, yb - y - 3 * u) };
      }
      // answer blanks: "label ______ mm" in a row
      function blanks(g, P, R, labels, unit) {
        const u = clamp(R.w / 190, 0.5, 1.6), n = labels.length, w = R.w / n, s = 3.2 * u;
        labels.forEach((lb, i) => {
          const x = R.x + i * w;
          g.text(lb, x, R.y + s, { size: s, c: P.textCol });
          const lx = x + g.textWidth(lb, s) + 2;
          g.line(lx, R.y + s + 0.6, x + w - 6 * u - (unit ? 4 * u : 0), R.y + s + 0.6, { c: GREY, w: 0.2 });
          if (unit) g.text(unit, x + w - 6 * u - 3 * u, R.y + s, { size: s, c: P.textCol, free: true });
        });
        return s + 3 * u;
      }

      /* ---------- geometry ---------- */
      const fitBox = (R, aspect) => { let w = R.w, h = R.w / aspect; if (h > R.h) { h = R.h; w = h * aspect; } return { x: R.x + (R.w - w) / 2, y: R.y + (R.h - h) / 2, w, h }; };
      const inset = (R, m) => ({ x: R.x + m, y: R.y + m, w: R.w - 2 * m, h: R.h - 2 * m });
      // a square box of side 100 units in R: thumbnail coordinates to mm
      function sq(R, aspect) { const B = fitBox(R, aspect || 1); const k = B.w / 100; return { B, k, p: (x, y) => [B.x + x * k, B.y + y * k], ps: a => a.map(q => [B.x + q[0] * k, B.y + q[1] * k]) }; }
      const pol = (cx, cy, r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
      function arcPts(cx, cy, r, a0, a1, n) { const out = []; n = n || Math.max(8, Math.ceil(Math.abs(a1 - a0) * r / 1.2)); for (let i = 0; i <= n; i++) out.push(pol(cx, cy, r, a0 + (a1 - a0) * i / n)); return out; }
      function sector(cx, cy, r0, r1, a0, a1, n) { const o = arcPts(cx, cy, r1, a0, a1, n); return r0 > 0 ? o.concat(arcPts(cx, cy, r0, a1, a0, n)) : o.concat([[cx, cy]]); }
      // smooth curve through points (Catmull-Rom), sampled
      function smooth(a, closed, per) {
        per = per || 8;
        const n = a.length, gp = i => (closed ? a[(i + n) % n] : a[Math.max(0, Math.min(n - 1, i))]), out = [];
        const m = closed ? n : n - 1;
        for (let i = 0; i < m; i++) {
          const p0 = gp(i - 1), p1 = gp(i), p2 = gp(i + 1), p3 = gp(i + 2);
          for (let k = 0; k < per; k++) {
            const t = k / per, t2 = t * t, t3 = t2 * t;
            out.push([0, 1].map(j => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)));
          }
        }
        if (!closed) out.push(a[n - 1].slice());
        return out;
      }
      const rot2 = (v, t) => [v[0] * Math.cos(t) - v[1] * Math.sin(t), v[0] * Math.sin(t) + v[1] * Math.cos(t)];
      const add2 = (a, b) => [a[0] + b[0], a[1] + b[1]];
      // dot grid filling R
      function squareDots(g, R, step, col, r) {
        const nx = Math.floor(R.w / step + 1e-6), ny = Math.floor(R.h / step + 1e-6), x0 = R.x + (R.w - nx * step) / 2, y0 = R.y + (R.h - ny * step) / 2, pts = [];
        for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) pts.push([x0 + i * step, y0 + j * step]);
        g.dots(pts, r || 0.35, col || '#7a7a7a');
        return { x0, y0, nx, ny };
      }
      function squareGrid(g, R, n, m, col) {
        const segs = [];
        for (let i = 0; i <= n; i++) segs.push([R.x + R.w * i / n, R.y, R.x + R.w * i / n, R.y + R.h]);
        for (let j = 0; j <= m; j++) segs.push([R.x, R.y + R.h * j / m, R.x + R.w, R.y + R.h * j / m]);
        g.lines(segs, { c: col || '#9fb3c8', w: 0.2 });
      }
      // a picture area with a light square grid on top, and an empty grid of the same size: copy one onto the other
      function copyGrid(g, P, R, aspect, cells, draw) {
        const gap = 6 * U(R), half = { x: R.x, y: R.y, w: R.w, h: (R.h - gap) / 2 };
        const B1 = fitBox(half, aspect), B2 = Object.assign({}, B1, { y: B1.y + half.h + gap });
        draw(B1);
        const n = cells, m = Math.max(1, Math.round(cells / aspect));
        squareGrid(g, B1, n, m); squareGrid(g, B2, n, m);
        g.rect(B1.x, B1.y, B1.w, B1.h, { c: '#6f8aa8', w: 0.3 }); g.rect(B2.x, B2.y, B2.w, B2.h, { c: '#6f8aa8', w: 0.3 });
      }

      /* ---------- 3-D blocks in the rotated isometric view: whole numbers land on a triangle-dot grid ---------- */
      const projL = (x, y, z) => [(x + y) / 2 - z, (y - x) * 0.8660254];
      function box3(b, which, ci) {
        const [x0, y0, z0, x1, y1, z1] = b, o = [];
        which = which || 'txy';
        if (which.includes('t')) o.push({ p: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], ci: 0 });
        if (which.includes('x')) o.push({ p: [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], ci: 1 });
        if (which.includes('y')) o.push({ p: [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], ci: 2 });
        return o;
      }
      // draws faces (painter's order) fitted to R. mode: colour | outline | thick | trace (white, grey dashed)
      function drawFaces(g, P, faces, R, cols, mode, m) {
        const Q = faces.map(F => F.p.map(q => projL(...q)));
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        Q.forEach(a => a.forEach(([x, y]) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }));
        m = m == null ? 0.06 : m;
        const s = Math.min(R.w * (1 - 2 * m) / (x1 - x0), R.h * (1 - 2 * m) / (y1 - y0)), ox = R.x + R.w / 2 - s * (x0 + x1) / 2, oy = R.y + R.h / 2 - s * (y0 + y1) / 2;
        const st = mode === 'trace' ? { c: '#9a9a9a', w: 0.35, dash: [1.4, 1], join: 'round' } : mode === 'colour' ? { c: K, w: 0.45, join: 'round', cap: 'round' } : { c: K, w: mode === 'thick' ? 0.9 : 0.5, join: 'round', cap: 'round' };
        Q.forEach((a, i) => {
          const F = faces[i], pts = a.map(([x, y]) => [ox + s * x, oy + s * y]);
          if (F.line) g.poly(pts, st, false);
          else g.poly(pts, F.ns ? null : st, true, mode === 'colour' ? cols[F.ci] : WHITE);
        });
        return { s, ox, oy };
      }
      function latticeDots(g, R, T, sub, col) {
        const d = T.s / sub, h = d * 0.8660254, pts = [];
        const b0 = Math.floor((R.y - T.oy) / h) - 1, b1 = Math.ceil((R.y + R.h - T.oy) / h) + 1;
        for (let b = b0; b <= b1; b++) {
          const y = T.oy + b * h; if (y < R.y - 1e-6 || y > R.y + R.h + 1e-6) continue;
          const a0 = Math.floor((R.x - T.ox) / d - b / 2) - 1, a1 = Math.ceil((R.x + R.w - T.ox) / d - b / 2) + 1;
          for (let a = a0; a <= a1; a++) { const x = T.ox + (a + b / 2) * d; if (x >= R.x - 1e-6 && x <= R.x + R.w + 1e-6) pts.push([x, y]); }
        }
        g.dots(pts, 0.4, col || '#7a7a7a');
      }

      /* ================= Impossible figures ================= */

      /* ---------- 760 Penrose triangle ---------- */
      function tribarFaces(L) {
        const h = L / 2;
        return [].concat(box3([0, 0, 0, L, 1, 1]), box3([L - 1, 1, 0, L, L, 1]), box3([L - 1, L - 1, 1, L, L, L]),
          box3([0, 0, 0, h, 1, 1], 'ty').map(F => Object.assign(F, { ns: true })),
          [[[h, 0, 1], [0, 0, 1], [0, 1, 1], [h, 1, 1]], [[0, 1, 1], [0, 1, 0], [h, 1, 0]]].map(p => ({ p, line: true })));
      }
      defTemplate(760, 'penrose-triangle', 'Penrose triangle', CAT,
        'From Sweden and Britain (Oscar Reutersvärd 1934; Lionel and Roger Penrose 1958): a triangle of three square bars that cannot be built. Look at it and ask which corner is in front, or draw it on a triangle-dot grid and shade its three faces. Choose the bar length and colours.',
        HEAD('Penrose triangle').concat([pSel('ptView', 'Sheet', 'look', [['look', 'Look at it: which corner is in front?'], ['trace', 'Draw it: trace it on dots, then draw your own']]),
          pInt('ptLen', 'Bar length (in bar widths)', 5, 3, 9), LOOK, pBool('ptDots', 'Triangle-dot grid behind the figure', false),
          pCol('c1', 'Top faces', '#efe3c8'), pCol('c2', 'Light side faces', '#c79a5b'), pCol('c3', 'Dark side faces', '#6e4a2c'), ANS]),
        (g, P, A) => {
          const cols = [P.c1, P.c2, P.c3], fs = tribarFaces(P.ptLen), sub = Math.max(1, Math.round(8 / P.ptLen * 2));
          if (P.ptView === 'trace') {
            const R = sheet(g, P, A, { say: 'Go over the grey lines with a sharp pencil and a ruler. Then shade the faces: every top face light, the faces on one side middle, the faces on the other side dark. Last, draw your own on the empty dots below: start with one bar, then turn the corner.' });
            const gap = 5 * U(A), R1 = { x: R.x, y: R.y, w: R.w, h: (R.h - gap) * 0.58 }, R2 = { x: R.x, y: R1.y + R1.h + gap, w: R.w, h: R.h - R1.h - gap };
            const T = drawFaces(g, P, fs, R1, cols, 'trace', 0.04);
            latticeDots(g, R1, T, sub);
            g.rect(R2.x, R2.y, R2.w, R2.h, { c: '#c8c8c8', w: 0.2 });
            latticeDots(g, inset(R2, 2), T, sub);
            return '';
          }
          const R = sheet(g, P, A, { say: 'This triangle is made of three square bars. Follow each bar with your finger, all the way round. Which corner is in front?', answer: 'None of them, and all of them! Each corner makes sense on its own, but the whole shape could never be built.' });
          const T = drawFaces(g, P, fs, R, cols, outline(P) ? P.look : 'colour', 0.07);
          if (P.ptDots) latticeDots(g, R, T, sub, '#b0b0b0');
          return '';
        });

      /* ---------- 761 impossible staircase ---------- */
      function stairFaces(A_, B_) {
        const W = 2, ph = 50 * D2R, Sv = Math.sin(ph), Cz = Math.cos(ph), kk = Math.SQRT2 * Sv / Cz, A = A_, B = B_;
        const st = [], push = (x0, y0, x1, y1, gr) => st.push({ fp: [x0, y0, x1, y1], g: gr, cn: (x1 - x0) === (y1 - y0) });
        for (let i = 0; i < A; i++) push(i, 0, i + 1, W, 0); push(A, 0, A + W, W, 0);
        for (let i = 0; i < A; i++) push(A, W + i, A + W, W + i + 1, 1); push(A, A + W, A + W, A + 2 * W, 1);
        for (let i = 0; i < B; i++) push(A - 1 - i, A + W, A - i, A + 2 * W, 2); push(A - B - W, A + W, A - B, A + 2 * W, 2);
        for (let i = 0; i < B; i++) push(A - B - W, A + W - 1 - i, A - B, A + W - i, 3); push(A - B - W, A - B, A - B, A - B + W, 3);
        const N = st.length, sz = kk * (A - B) / N, Zb = -60;
        st.forEach((c, j) => { c.z = j * sz; });
        const key = c => (c.fp[0] + c.fp[1] + c.fp[2] + c.fp[3]) / 2 - (c.g === 3 ? 2 * (A - B) : 0);
        const srt = a => a.sort((p, q) => key(p) - key(q));
        const list = srt(st.filter(c => c.g === 0 || c.g === 3)).concat(srt(st.filter(c => c.g === 1 || c.g === 2)));
        const pr = (x, y, z) => [(x - y) * 0.7071, (x + y) * 0.7071 * Sv - z * Cz];
        const faces = [];
        list.forEach(c => {
          const [x0, y0, x1, y1] = c.fp, z = c.z;
          if (!(c.g === 0 && !c.cn)) faces.push({ p: [[x1, y0, Zb], [x1, y1, Zb], [x1, y1, z], [x1, y0, z]], ci: 1 });
          if (!(c.g === 1 && !c.cn)) faces.push({ p: [[x0, y1, Zb], [x1, y1, Zb], [x1, y1, z], [x0, y1, z]], ci: 2 });
          faces.push({ p: [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], ci: 0, top: 1 });
        });
        return faces.map(F => Object.assign(F, { q: F.p.map(q => pr(...q)) }));
      }
      defTemplate(761, 'impossible-staircase', 'Impossible staircase', CAT,
        'After the Penrose stairs (Lionel and Roger Penrose, Britain 1958): put a finger on any step and climb clockwise, one step up each time; four flights later you are back where you started. Choose the number of steps and the colours; a colouring version to trace and colour.',
        HEAD('Impossible staircase').concat([pInt('stLong', 'Steps on the two long flights', 5, 3, 8), pInt('stShort', 'Steps on the two short flights', 2, 1, 5), LOOK,
          pCol('c1', 'Tops of the steps', '#f6ead0'), pCol('c2', 'Light walls', '#c3965e'), pCol('c3', 'Dark walls', '#8a5e38'), ANS]),
        (g, P, A) => {
          const R = sheet(g, P, A, { say: 'Put your finger on any step. Climb clockwise, one step up each time, and count the steps. Where do you end up?', answer: 'Back where you started, though you climbed all the way! The flights only seem to join: this staircase could not be built.' });
          const a = P.stLong, b = Math.max(1, Math.min(P.stShort, a - 2)), fs = stairFaces(a, b), cols = [P.c1, P.c2, P.c3];
          let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
          fs.forEach(F => { if (!F.top) return; F.q.forEach(([x, y]) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }); });
          y1 += (y1 - y0) * 0.12;
          const s = Math.min(R.w * 0.94 / (x1 - x0), R.h * 0.94 / (y1 - y0)), ox = R.x + R.w / 2 - s * (x0 + x1) / 2, oy = R.y + R.h / 2 - s * (y0 + y1) / 2;
          const box = { x: ox + s * x0 - 2, y: oy + s * y0 - 2, w: s * (x1 - x0) + 4, h: s * (y1 - y0) + 2 };
          g.clip(box.x, box.y, box.w, box.h, () => {
            fs.forEach(F => {
              const pts = F.q.map(([x, y]) => [ox + s * x, oy + s * y]);
              if (outline(P)) g.poly(pts, { c: K, w: F.top ? OW(P) : OW(P) * 0.7, join: 'round' }, true, WHITE);
              else if (F.top) g.poly(pts, { c: K, w: 0.3, join: 'round' }, true, cols[0]);
              else g.poly(pts, { c: cols[F.ci], w: 0.4, join: 'round' }, true, cols[F.ci]);
            });
          });
          return '';
        });

      /* ---------- blivets: devil's fork (762), impossible table (763), four-pronged fork (766) ---------- */
      // a column of cells that fades: f(u, v) gives the colour of the cell at (u, v) in 0..1, or null
      function cells(g, x, y, w, h, nx, ny, f) {
        const dx = w / nx, dy = h / ny;
        for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
          const c = f((i + 0.5) / nx, (j + 0.5) / ny); if (!c) continue;
          if (Array.isArray(c)) g.fillRect(x + i * dx, y + j * dy, dx, dy, c[0], c[1]); // see-through cells do not overlap (no darker seams)
          else g.rect(x + i * dx - 0.06, y + j * dy - 0.06, dx + 0.12, dy + 0.12, null, c);
        }
      }
      const cyl = (c, u) => { const t = Math.cos((u - 0.3) * Math.PI * 1.05); return t > 0 ? mix(c, '#ffffff', t * 0.55) : mix(c, '#000000', -t * 0.55); };
      // the table: 8 upright lines; six run the full height, two only the lower half. stage 1..4 for the how-to page
      function tableArt(g, P, B, stage, shade) {
        const Q = sq(B), p = Q.p, k = Q.k, lw = outline(P) || !shade ? Math.max(0.5, OW(P)) : 0.45;
        const xs = [20, 28, 34, 43, 57, 66, 72, 80], top = 27, foot = 88, mid = 57, o = { c: K, w: lw, cap: 'round', join: 'round' };
        const wood = shade && !outline(P);
        if (wood && stage >= 4) {
          [[0, 2], [3, 4], [5, 7]].forEach(([i, j]) => { const [X, Y] = p(xs[i], top); cells(g, X, Y, (xs[j] - xs[i]) * k, 38 * k, 16, 18, (u, v) => { const yy = top + v * 38, fade = clamp((yy - 46) / 18, 0, 1); return mix(cyl(P.c2, u), '#ffffff', fade); }); });
          [[0, 1], [2, 3], [4, 5], [6, 7]].forEach(([i, j]) => { const [X, Y] = p(xs[i], 48); cells(g, X, Y, (xs[j] - xs[i]) * k, (foot - 48) * k, 1, 20, (u, v) => { const yy = 48 + v * (foot - 48), t = clamp((yy - 48) / 20, 0, 1); return t <= 0.02 ? null : [P.c2, t]; }); });
        }
        if (stage >= 2) [0, 2, 3, 4, 5, 7].forEach(i => g.line(...p(xs[i], top), ...p(xs[i], foot), o));
        if (stage >= 3) [1, 6].forEach(i => g.line(...p(xs[i], mid), ...p(xs[i], foot), o));
        if (stage >= 4) [[0, 1], [2, 3], [4, 5], [6, 7]].forEach(([i, j]) => g.line(...p(xs[i], foot), ...p(xs[j], foot), o));
        g.poly(Q.ps([[16, 7], [84, 7], [94, 20], [6, 20]]), o, true, wood ? P.c1 : WHITE);
        g.poly(Q.ps([[6, 20], [94, 20], [94, top], [6, top]]), o, true, wood ? P.c3 : WHITE);
      }
      function forkArt(g, P, B, stage, shade) {
        const Q = sq(B), p = Q.p, k = Q.k, lw = outline(P) || !shade ? Math.max(0.5, OW(P)) : 0.45;
        const ys = [24, 31.5, 37, 44.5, 55.5, 63, 68.5, 76], xb = 40, xm = 63, xt = 91, o = { c: K, w: lw, cap: 'round', join: 'round' };
        const metal = shade && !outline(P);
        if (metal && stage >= 4) {
          [[0, 1], [2, 3], [4, 5], [6, 7]].forEach(([i, j]) => { const [X, Y] = p(xm - 12, ys[i]); cells(g, X, Y, (xt - xm + 12) * k, (ys[j] - ys[i]) * k, 16, 8, (u, v) => { const xx = xm - 12 + u * (xt - xm + 12), fade = clamp((xm + 6 - xx) / 16, 0, 1); return mix(cyl(P.c2, v), '#ffffff', fade); }); });
          [[0, 2], [3, 4], [5, 7]].forEach(([i, j]) => { const [X, Y] = p(xb, ys[i]); cells(g, X, Y, (xm + 10 - xb) * k, (ys[j] - ys[i]) * k, 20, 1, (u) => { const xx = xb + u * (xm + 10 - xb), t = clamp((xm + 10 - xx) / 16, 0, 1); return t <= 0.02 ? null : [P.c2, t]; }); });
        }
        if (stage >= 1) g.poly(smooth([[xb, ys[0]], [xb, ys[7]], [34, ys[7]], [28, 57], [23, 56], [10, 55.5], [6, 50], [10, 44.5], [23, 44], [28, 43], [34, ys[0]]], true, 6).map(q => p(q[0], q[1])), o, true, metal ? P.c3 : WHITE);
        if (stage >= 2) [0, 2, 3, 4, 5, 7].forEach(i => g.line(...p(xb, ys[i]), ...p(xt, ys[i]), o));
        if (stage >= 3) [1, 6].forEach(i => g.line(...p(xm, ys[i]), ...p(xt, ys[i]), o));
        if (stage >= 4) [[0, 1], [2, 3], [4, 5], [6, 7]].forEach(([i, j]) => g.ellipse(...p(xt, (ys[i] + ys[j]) / 2), 1.9 * k, (ys[j] - ys[i]) / 2 * k, 0, o, metal ? mix(P.c2, '#ffffff', 0.4) : WHITE));
      }
      // the devil's fork: three round prongs at one end, two square ones at the other
      function devilArt(g, P, B, shade) {
        const Q = sq(B), p = Q.p, k = Q.k, o = { c: K, w: outline(P) || !shade ? Math.max(0.5, OW(P)) : 0.45, cap: 'round', join: 'round' };
        const metal = shade && !outline(P), x0 = 14, x1 = 86, xm = 50;
        if (metal) {
          [[23, 37], [43, 57], [63, 77]].forEach(([a, b]) => { const [X, Y] = p(x0, a); cells(g, X, Y, (xm + 4 - x0) * k, (b - a) * k, 14, 8, (u, v) => { const xx = x0 + u * (xm + 4 - x0), fade = clamp((xx - 36) / 16, 0, 1); return mix(cyl(P.c2, v), '#ffffff', fade); }); });
          [[23, 43], [57, 77]].forEach(([a, b]) => { const [X, Y] = p(40, a); cells(g, X, Y, (x1 - 40) * k, (b - a) * k, 20, 1, (u) => { const xx = 40 + u * (x1 - 40), t = clamp((xx - 40) / 18, 0, 1); return t <= 0.02 ? null : [P.c2, t]; }); });
        }
        [23, 43, 57, 77].forEach(y => g.line(...p(x0, y), ...p(x1, y), o));
        [37, 63].forEach(y => g.line(...p(x0, y), ...p(xm, y), o));
        g.line(...p(x1, 23), ...p(x1, 43), o); g.line(...p(x1, 57), ...p(x1, 77), o);
        [30, 50, 70].forEach(c => g.ellipse(...p(x0, c), 3.6 * k, 7 * k, 0, o, metal ? mix(P.c2, '#ffffff', 0.35) : WHITE));
      }
      function howTo(g, P, R, steps, art) {
        const cellsR = fitCells(R, 4, 1, 5 * U(R), 2), u = U(R);
        cellsR.forEach((c, i) => {
          const s = 3.1 * u;
          g.rect(c.x, c.y, c.w, c.h, { c: '#c8c8c8', w: 0.2 });
          const h = para(g, P, `${i + 1}. ` + TX(steps[i]), c.x + 2, c.y + 1.5, c.w - 4, s, { free: true });
          art(inset({ x: c.x, y: c.y + h + 1, w: c.w, h: c.h - h - 1 }, 2), i + 1);
        });
      }
      const BLIV = (n, id, name, desc, def, extraLabel, page1, page2) => defTemplate(n, id, name, CAT, desc,
        HEAD(def).concat([LOOK, pCol('c1', 'Top colour', '#dcb67e'), pCol('c2', 'Wood or metal colour', '#c99a5e'), pCol('c3', 'Dark colour', '#a8763f'), EXTRA(extraLabel), ANS]),
        (g, P, A, local) => (local === 1 ? page2(g, P, A) : page1(g, P, A)), { pages: P => (P.extra ? 2 : 1) });

      BLIV(762, 'devils-fork', "Devil's fork (blivet)",
        'A popular puzzle drawing (1964): three round prongs at one end, two square ones at the other. Cover each end with a card to see both; then copy it square by square on the grid provided.',
        "Devil's fork", 'Add a page to copy it on a grid',
        (g, P, A) => { const R = sheet(g, P, A, { say: 'Count the prongs at the left end. Now count them at the right end. Lay a card over the right half, then over the left half: each half makes sense on its own.', answer: 'Three round prongs turn into two square ones. The middle lines stop half-way, so your eye cannot decide.' }); devilArt(g, P, fitBox(R, 1), true); return ''; },
        (g, P, A) => { const R = sheet(g, P, A, { say: 'Copy the fork square by square into the empty grid. Start with the four long lines, then the two short ones, then the round ends.', sub: '(copy it)' }); copyGrid(g, P, R, 1.6, 16, B => devilArt(g, P, { x: B.x, y: B.y - (B.w - B.h) / 2, w: B.w, h: B.w }, false)); return ''; });

      BLIV(763, 'impossible-table', 'Impossible table (3 legs or 4?)',
        'A blivet-style puzzle drawing, after the devil\'s fork: count the round legs under the top (three), then the square feet on the floor (four). Cover each half with a card. A second page shows how to draw it with two lines that stop half-way.',
        'Three legs or four?', 'Add the how-to-draw-it page',
        (g, P, A) => { const R = sheet(g, P, A, { say: 'How many legs does this table have? Count the round legs under the top. Now count the square feet on the floor. Cover the top half with a card, then the bottom half.', answer: 'Three round legs at the top, four square feet at the bottom: two of the lines stop half-way, so the legs change on the way down.' }); tableArt(g, P, fitBox(R, 1), 4, true); return ''; },
        (g, P, A) => { const R = sheet(g, P, A, { say: 'Draw your own impossible table in four steps. Use a ruler and keep the lines evenly spaced.', sub: '(how to draw it)' }); howTo(g, P, R, ['Draw the table top.', 'Draw six long lines down from it.', 'Draw two short lines up from the floor, stopping half-way.', 'Close the four square feet. Shade the round legs at the top.'], (B, st) => tableArt(g, P, fitBox(B, 1), st, false)); return ''; });

      /* ---------- 764 impossible cube ---------- */
      function beamCube(g, P, B, kind, bw, col) {
        const Q = sq(B), F = [[20, 40], [60, 40], [60, 80], [20, 80]].map(q => [q[0] + 2, q[1] + 1]), Bk = F.map(q => [q[0] + 20, q[1] - 22]);
        const k = Q.k, w1 = bw * k, w2 = Math.max(0.2, (bw - (outline(P) ? 2 * OW(P) / k : 1.2)) * k), fill = outline(P) ? WHITE : col;
        const back = [[Bk[0], Bk[1]], [Bk[1], Bk[2]], [Bk[2], Bk[3]], [Bk[3], Bk[0]], [F[0], Bk[0]], [F[1], Bk[1]], [F[2], Bk[2]], [F[3], Bk[3]]];
        const front = [[F[0], F[1]], [F[1], F[2]], [F[2], F[3]], [F[3], F[0]]];
        if (kind === 'wire') { const o = { c: K, w: 0.5, cap: 'round' }; back.concat(front).forEach(([a, b]) => g.line(...Q.p(...a), ...Q.p(...b), o)); return; }
        const bar = (segs, cap) => { segs.forEach(([a, b]) => g.line(...Q.p(...a), ...Q.p(...b), { c: K, w: w1, cap, abs: true })); segs.forEach(([a, b]) => g.line(...Q.p(...a), ...Q.p(...b), { c: fill, w: w2, cap, abs: true })); };
        bar(back, 'square'); bar(front, 'square');
        if (kind === 'impossible') {
          // the back bottom beam crosses the front right beam at (F1x, Bk3y): put a piece of it in front there
          const c = [F[1][0], Bk[3][1]], hl = bw * 1.3;
          bar([[[c[0] - hl, c[1]], [c[0] + hl, c[1]]]], 'butt');
        }
        return Q.p(F[1][0], Bk[3][1]);
      }
      defTemplate(764, 'impossible-cube', 'Impossible cube', CAT,
        'A classic impossible object of the 20th century: a cube of square beams where one back beam passes in front. Step-by-step panels show how: draw a wire cube, thicken it into beams, then swap which beam is in front at one crossing. Choose the beam width; a colour-in version too.',
        HEAD('Impossible cube').concat([pNum('icBeam', 'Beam width (in % of the cube)', 7, 4, 12, 0.5), LOOK, pCol('c1', 'Beam colour', '#ead7ad'), pBool('icSteps', 'Step-by-step panels', true), ANS]),
        (g, P, A) => {
          const R = sheet(g, P, A, { say: 'Look at the beam that crosses the front right corner. Follow it with your finger: where does it start, and where does it end? Then try drawing one yourself, following the three steps.', answer: 'The back bottom beam comes out in front of the front beam: in a real cube it would have to go behind.' });
          const u = U(A), stepsH = P.icSteps ? Math.min(R.h * 0.3, R.w / 3 + 8 * u) : 0;
          const big = { x: R.x, y: R.y, w: R.w, h: R.h - stepsH };
          const c = beamCube(g, P, fitBox(big, 1), 'impossible', P.icBeam, P.c1);
          if (!outline(P) && c) g.circle(c[0], c[1], P.icBeam * fitBox(big, 1).w / 100 * 1.9, { c: RED, w: 0.5, dash: [1.5, 1] });
          if (P.icSteps) {
            const row = { x: R.x, y: R.y + R.h - stepsH + 2 * u, w: R.w, h: stepsH - 2 * u }, cw = (row.w - 8 * u) / 3;
            ['1. A wire cube', '2. Thicken every edge', '3. Swap one crossing'].forEach((t, i) => {
              const C = { x: row.x + i * (cw + 4 * u), y: row.y, w: cw, h: row.h };
              g.rect(C.x, C.y, C.w, C.h, { c: '#c8c8c8', w: 0.2 });
              g.text(t, C.x + 2, C.y + 4 * u, { size: 3 * u, c: P.textCol, bold: true });
              beamCube(g, P, fitBox(inset({ x: C.x, y: C.y + 5 * u, w: C.w, h: C.h - 5 * u }, 2), 1), ['wire', 'normal', 'impossible'][i], P.icBeam, P.c1);
            });
          }
          return '';
        });

      /* ---------- 765 impossible triangle of cubes ---------- */
      defTemplate(765, 'impossible-cubes-triangle', 'Impossible triangle of cubes', CAT,
        'After Oscar Reutersvärd (Sweden, 1934): cubes stacked in a loop that cannot exist, on an isometric dot grid. Colour it in, or build your own on the blank grid. Choose the number of cubes on each side.',
        HEAD('Impossible triangle of cubes').concat([pSel('tcView', 'Sheet', 'figure', [['figure', 'The figure, to look at or colour'], ['grid', 'Blank dot grid with a small example']]),
          pInt('tcN', 'Cubes on each side', 6, 4, 10), LOOK, pBool('tcDots', 'Dot grid behind the figure', true),
          pCol('c1', 'Top faces', '#f2d9a0'), pCol('c2', 'Light side faces', '#c0553a'), pCol('c3', 'Dark side faces', '#6d2a1c'), ANS]),
        (g, P, A) => {
          const L = P.tcN, cols = [P.c1, P.c2, P.c3];
          const cube = (x, y, z) => box3([x, y, z, x + 1, y + 1, z + 1]);
          let fs = [];
          for (let i = 1; i < L; i++) fs = fs.concat(cube(i, 0, 0));
          for (let j = 1; j < L; j++) fs = fs.concat(cube(L - 1, j, 0));
          for (let k = 1; k < L; k++) fs = fs.concat(cube(L - 1, L - 1, k));
          fs = fs.concat(cube(1, 0, 0));
          if (P.tcView === 'grid') {
            const R = sheet(g, P, A, { say: 'Build your own impossible triangle on the dots. Draw one cube at a time: a diamond on top, then the two sides. Stack them in three rows, then hide the last cube behind the first one.' });
            const u = U(A), ex = { x: R.x + R.w * 0.68, y: R.y, w: R.w * 0.32, h: R.w * 0.32 };
            const T0 = drawFaces(g, P, fs, ex, cols, outline(P) ? P.look : 'colour', 0.04);
            const T = { s: T0.s, ox: T0.ox, oy: T0.oy }, G = { x: R.x, y: R.y + ex.h + 3 * u, w: R.w, h: R.h - ex.h - 3 * u };
            g.rect(G.x, G.y, G.w, G.h, { c: '#c8c8c8', w: 0.2 });
            latticeDots(g, inset(G, 2), T, 1);
            return '';
          }
          const R = sheet(g, P, A, { say: 'Follow the cubes round the triangle with your finger. Does each corner make sense? Does the whole loop? Colour the tops light, one side middle and the other side dark.', answer: 'Every corner looks right, but the loop cannot exist: the last cube would have to be in front of and behind the first one at once.' });
          const T = drawFaces(g, P, fs, R, cols, outline(P) ? P.look : 'colour', 0.05);
          if (P.tcDots) latticeDots(g, R, T, 1, '#b5b5b5');
          return '';
        });

      BLIV(766, 'four-prong-fork', 'Impossible four-pronged fork', 'A variation on the devil\'s fork (1960s): count the round tines at the tip (four), then the square prongs by the handle (three). Cover each end with a card; a second page shows how to draw it.',
        'How many prongs?', 'Add the how-to-draw-it page',
        (g, P, A) => { const R = sheet(g, P, A, { say: 'How many prongs does this fork have? Count the round tines at the tip. Now count the square prongs by the handle. Cover each end with a card.', answer: 'Four round tines at the tip, three square prongs by the handle: two lines stop half-way.' }); forkArt(g, P, fitBox(R, 1), 4, true); return ''; },
        (g, P, A) => { const R = sheet(g, P, A, { say: 'Draw your own impossible fork in four steps. Use a ruler and keep the lines evenly spaced.', sub: '(how to draw it)' }); howTo(g, P, R, ['Draw the handle.', 'Draw six long lines from it.', 'Draw two short lines back from the tip, stopping half-way.', 'Add the four round ends.'], (B, st) => forkArt(g, P, fitBox(B, 1), st, false)); return ''; });

      /* ---------- small SVG path reader (M L H V C Q Z, absolute and relative): thumbnail drawings to point lists ---------- */
      function svgPath(d, per) {
        per = per || 10;
        const tk = d.match(/[MmLlHhVvCcQqZz]|-?\d*\.?\d+/g) || [], subs = [];
        let cur = null, x = 0, y = 0, cmd = 'M', i = 0;
        const num = () => +tk[i++];
        while (i < tk.length) {
          if (/[a-zA-Z]/.test(tk[i])) cmd = tk[i++];
          const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase();
          if (C === 'Z') { if (cur) { cur.closed = true; x = cur.pts[0][0]; y = cur.pts[0][1]; } cur = null; continue; }
          if (C === 'M') { let nx = num(), ny = num(); if (rel) { nx += x; ny += y; } x = nx; y = ny; cur = { pts: [[x, y]], closed: false }; subs.push(cur); cmd = rel ? 'l' : 'L'; continue; }
          if (!cur) { cur = { pts: [[x, y]], closed: false }; subs.push(cur); }
          if (C === 'L') { let nx = num(), ny = num(); if (rel) { nx += x; ny += y; } x = nx; y = ny; cur.pts.push([x, y]); }
          else if (C === 'H') { let nx = num(); if (rel) nx += x; x = nx; cur.pts.push([x, y]); }
          else if (C === 'V') { let ny = num(); if (rel) ny += y; y = ny; cur.pts.push([x, y]); }
          else if (C === 'C' || C === 'Q') {
            const n = C === 'C' ? 6 : 4, a = []; for (let k = 0; k < n; k++) a.push(num() + (rel ? (k % 2 ? y : x) : 0));
            const p0 = [x, y];
            for (let s = 1; s <= per; s++) {
              const t = s / per, u = 1 - t;
              if (C === 'C') cur.pts.push([0, 1].map(j => u * u * u * p0[j] + 3 * u * u * t * a[j] + 3 * u * t * t * a[2 + j] + t * t * t * a[4 + j]));
              else cur.pts.push([0, 1].map(j => u * u * p0[j] + 2 * u * t * a[j] + t * t * a[2 + j]));
            }
            x = a[n - 2]; y = a[n - 1];
          } else i++;
        }
        return subs;
      }
      // draws an SVG-style path given in the 100-unit box Q
      function drawPath(g, Q, d, o, fill) {
        svgPath(d).forEach(sp => g.poly(Q.ps(sp.pts), o, sp.closed || !!fill, fill));
      }
      function arrow(g, x1, y1, x2, y2, col, w) {
        const a = Math.atan2(y2 - y1, x2 - x1), h = 2.2 + w * 2;
        g.line(x1, y1, x2 - Math.cos(a) * h * 0.6, y2 - Math.sin(a) * h * 0.6, { c: col, w, cap: 'round' });
        g.poly([[x2, y2], pol(x2, y2, h, a + Math.PI - 0.38), pol(x2, y2, h, a + Math.PI + 0.38)], null, true, col);
      }

      /* ================= Two pictures in one ================= */

      /* ---------- 767 young woman or old woman ---------- */
      function youngOld(g, P, Q) {
        const ol = outline(P), I = K, lw = ol ? OW(P) : 0.55, k = Q.k, o = w => ({ c: I, w: (w || 1) * lw * (ol ? 1 : k / 1.4), join: 'round', cap: 'round' });
        const solid = ol ? WHITE : I;
        // fur collar (the old woman's coat) with a ragged top edge
        const fr = makeRng(55), fur = [];
        const furTop = [[8, 100], [20, 92], [30, 86.5], [38, 83.5], [45, 82.6], [54, 81.8], [64, 79.5], [76, 76.5], [88, 73.5], [100, 71]];
        for (let i = 0; i < furTop.length - 1; i++) { const [ax, ay] = furTop[i], [bx, by] = furTop[i + 1]; for (let t = 0; t < 1; t += 0.25) { const j = (t === 0.5 ? -2.2 : 0) - fr() * 1.2; fur.push([ax + (bx - ax) * t, ay + (by - ay) * t + j]); } }
        fur.push([100, 71], [100, 100]);
        g.poly(Q.ps(fur), o(0.6), true, ol ? WHITE : I);
        if (ol) for (let i = 0; i < 26; i++) { const t = (i + 0.5) / 26, x = 12 + t * 86, y = 100 - (100 - 71) * t * 0.92 - 2; g.line(...Q.p(x, y + 3), ...Q.p(x + 1.2, y + 7 + (i % 3)), o(0.5)); }
        // hair down the back of the head
        g.poly(Q.ps(smooth([[37.4, 26.4], [41.4, 27.4], [45.2, 27.6], [48.6, 28.8], [51.2, 30.2], [55.6, 30.2], [58.4, 35], [58.4, 44], [56, 52], [54.6, 60], [56, 70], [60, 78.4], [73, 77], [81.5, 71], [88, 58], [90, 43], [87.5, 30], [80, 21], [70, 16.4], [56, 15.6], [46, 17.4], [39.6, 21.6]], true)), o(0.8), true, solid);
        drawPath(g, Q, 'M62,24 C72,29 79,43 76,62 C75,67 72,71 69,74 M68,20 C80,27 86,42 83,60 M61,37 C62,48 59,60 62,74 M44,22 C49,22.6 54,24.6 57.6,29', { c: ol ? I : '#6e5c4a', w: (ol ? 0.6 * lw : 0.35 * k / 1.4), cap: 'round', join: 'round' });
        // cheek, eyelashes and tiny nose of the girl = the old woman's big hooked nose and its wart
        g.poly(Q.ps(smooth([[37.6, 26.4], [35.4, 30.6], [34, 35], [33.4, 39.4], [33.4, 43.6], [33.2, 47.6], [31.8, 51.4], [29.6, 54.6], [28.8, 56.8], [30.6, 58.6], [34.2, 58.9]])), o(1.3), false);
        drawPath(g, Q, 'M35.6,30.4 Q33.2,28.4 30.8,28.6 M34.9,32.4 Q32.2,31.4 29.8,32.2 M34.4,34.4 Q32,34.2 30.1,35.6', o(0.9));
        drawPath(g, Q, 'M33.5,40.6 C31,40.8 30.6,43.2 33.4,44.2', o(1.3));
        // the girl's jaw back to her ear = underside of the old woman's nose
        g.poly(Q.ps(smooth([[34.2, 58.9], [39.6, 57.4], [45, 54], [49.4, 49.4], [52.2, 44.6]])), o(1.3), false);
        // the girl's throat = the old woman's lip and jutting chin
        g.poly(Q.ps(smooth([[39.4, 57.5], [40.6, 60], [40.9, 62.6]])), o(1.3), false);
        g.poly(Q.ps(smooth([[40.9, 65.6], [38.6, 67.6], [35.4, 70.6], [34.4, 74.4], [36.4, 78.2], [41, 81], [45, 82.6]])), o(1.3), false);
        // choker = the old woman's mouth
        drawPath(g, Q, 'M40.9,62.4 C45,63.1 50,63 55.2,61.8 L55.2,64.8 C50.2,66 45,66.3 40.9,65.8 Z', o(0.6), solid);
        // the girl's ear = the old woman's eye
        drawPath(g, Q, 'M50.8,31.6 C54.6,30.6 57.2,33.4 56.8,37.4 C56.4,41.2 54.6,43.6 52.2,44.2', o(1.3));
        drawPath(g, Q, 'M50.4,35.4 C52.6,34.4 54.4,36 53.6,38.2', o(1.1));
        drawPath(g, Q, 'M49.6,37.2 Q51.4,36.2 52.6,37.4 Q51.2,38.8 49.6,37.2Z', o(0.5), I);
        // hat with a feather
        g.poly(Q.ps(smooth([[38.5, 21.5], [41, 15.5], [49, 10.5], [61, 8.5], [73, 10], [81, 14.5], [84.5, 20], [76, 18.6], [66, 16.4], [56, 16.2], [47, 18], [41, 21.6]], true)), o(1.3), true, ol ? WHITE : '#f3ead6');
        drawPath(g, Q, 'M44,17 C52,13.2 64,12.6 76,15.6', o(0.9));
        drawPath(g, Q, 'M66,10.5 C74,2 86,-0.5 97,4 C90,5 83,8 77,13', o(1.1), ol ? WHITE : '#f3ead6');
        drawPath(g, Q, 'M69,9 C77,4.4 86,3 94,4.2 M74,6.2 L76,10 M79,4.6 L80.6,8.6 M84,3.8 L85,7.6 M89,3.6 L89.4,6.6', o(0.7));
      }
      defTemplate(767, 'young-old-woman', 'Young woman or old woman', CAT,
        'After a German postcard (1888) and W. E. Hill (1915): a young woman turned away from you, or an old woman in profile looking down to the left? Arrows ask: is this an ear or an eye? A necklace or a mouth? A chin or a nose? Our own redrawing.',
        HEAD('Young woman or old woman?').concat([LOOK, pBool('ywArrows', 'Arrows with questions', true), ANS]),
        (g, P, A) => {
          const R = sheet(g, P, A, { say: 'Do you see a young woman looking away from you, or an old woman with a big nose looking down to the left? Once you find one, look for the other.', answer: 'Both are there. The young woman\'s ear is the old woman\'s eye, her necklace is the old woman\'s mouth, and her chin and jaw are the old woman\'s big nose.' });
          const u = U(A), side = P.ywArrows ? Math.min(R.w * 0.27, 52 * u) : 0, pic = { x: R.x + side, y: R.y, w: R.w - 2 * side, h: R.h };
          const Q = sq(pic), B = Q.B;
          g.clip(B.x, B.y, B.w, B.h, () => {
            if (!outline(P)) g.rect(B.x, B.y, B.w, B.h, null, '#f8f0dc');
            youngOld(g, P, Q);
          });
          g.rect(B.x, B.y, B.w, B.h, { c: K, w: 0.4 });
          if (P.ywArrows) {
            const s = 3.4 * u, aw = 0.45;
            [['An ear or an eye?', 54.5, 37.4, 1, 30], ['A chin or a nose?', 29.5, 56.2, -1, 52], ['A necklace or a mouth?', 41.5, 64.2, -1, 70]].forEach(([t, px, py, side2, ly]) => {
              const X = B.x + px * Q.k, Y = B.y + py * Q.k, yy = B.y + ly * Q.k;
              const tx = side2 > 0 ? B.x + B.w + 3 : B.x - 3, lines = wrapT(g, t, side - 5, s);
              lines.forEach((l, i) => g.text(l, tx, yy - (lines.length - 1) * s * 0.65 + i * s * 1.3 + s * 0.35, { size: s, bold: true, c: RED, align: side2 > 0 ? 'left' : 'right' }));
              arrow(g, side2 > 0 ? B.x + B.w + 1.5 : B.x - 1.5, yy, X, Y, RED, aw);
            });
          }
          return '';
        });

      /* ---------- 768 duck or rabbit ---------- */
      const DR_PTS = [[7, 37.5], [20, 31], [35, 30.5], [48, 35], [60, 33], [73, 38], [80, 50], [81, 57], [78.5, 60], [80.5, 63], [78, 71], [67, 78], [53, 77], [44, 70], [30, 61.5], [16, 56], [12.5, 52.5], [17, 50], [31, 49.2], [46, 47.6], [31, 45.6], [14, 42.2], [8, 40.5]];
      function duckRabbit(g, P, R, fill, lw) {
        // the figure spans x 7..81, y 30..78 of the 100 box: fit that part to R
        const B = fitBox(R, 74 / 48), k = B.w / 76, p = (x, y) => [B.x + (x - 6) * k, B.y + (y - 29.5) * k];
        g.poly(smooth(DR_PTS, true).map(q => p(...q)), { c: K, w: lw, join: 'round' }, true, fill);
        const [ex, ey] = p(57, 48);
        g.circle(ex, ey, 2.6 * k, null, K); g.circle(ex + 0.8 * k, ey - 0.7 * k, 0.7 * k, null, WHITE);
      }
      defTemplate(768, 'duck-rabbit', 'Duck or rabbit', CAT,
        'From the German magazine Fliegende Blätter (1892): is it a duck looking left or a rabbit looking right? Colour one copy as a duck and one as a rabbit. Our own redrawing.',
        HEAD('Duck or rabbit?').concat([LOOK, pCol('c1', 'Animal colour', '#efe1bf'), pBool('drTwo', 'Two copies to colour, one as each animal', true), ANS]),
        (g, P, A) => {
          const R = sheet(g, P, A, { say: 'Is this a duck looking to the left, or a rabbit looking to the right? Find both. Then colour one copy as a duck and the other as a rabbit.', answer: 'Both: the duck\'s bill is the rabbit\'s two ears, and the bump at the back of the duck\'s head is the rabbit\'s mouth.' });
          const u = U(A), lw = outline(P) ? OW(P) : 0.6;
          if (!P.drTwo) { duckRabbit(g, P, inset(R, 4), fillC(P, P.c1), lw); return ''; }
          const top = { x: R.x, y: R.y, w: R.w, h: R.h * 0.5 }, gap = 6 * u;
          duckRabbit(g, P, inset(top, 3), fillC(P, P.c1), lw);
          const bw = (R.w - gap) / 2, by = R.y + top.h + gap, bh = R.h - top.h - gap - 7 * u;
          ['Colour me as a duck.', 'Colour me as a rabbit.'].forEach((t, i) => {
            const B = { x: R.x + i * (bw + gap), y: by, w: bw, h: bh };
            g.rect(B.x, B.y, B.w, B.h + 7 * u, { c: '#c8c8c8', w: 0.2 });
            duckRabbit(g, P, inset(B, 3), WHITE, Math.max(0.6, OW(P)));
            g.text(t, B.x + B.w / 2, B.y + B.h + 4.5 * u, { size: 3.4 * u, align: 'center', c: P.textCol, bold: true });
          });
          return '';
        });

      /* ---------- 769 faces or vase ---------- */
      const RUBIN = [[30, -2], [31, 10], [33, 20], [34.5, 28], [32.5, 33], [35, 38], [41.5, 45], [36, 49], [37.5, 52.5], [34.5, 55.5], [37.5, 58.5], [34.5, 63], [36.5, 69], [31, 75], [28, 83], [30, 92], [34, 102]];
      defTemplate(769, 'rubin-vase', 'Faces or vase', CAT,
        'From Edgar Rubin (Denmark, 1915): two faces looking at each other, or a vase? A second page shows how to make your own: fold the paper, draw a profile along the fold and cut, so your own face makes the vase. Choose the colours of faces and vase.',
        HEAD('Faces or vase?').concat([LOOK, pCol('c1', 'Faces colour', '#1b1713'), pCol('c2', 'Vase colour', '#f3e6c4'), EXTRA('Add the make-your-own page'), ANS]),
        (g, P, A, local) => {
          if (local === 1) {
            const R = sheet(g, P, A, { say: '1. Fold this sheet (or a sheet of black paper) along the red dashed line. 2. Against the fold, draw the side view of a face: forehead, nose, lips and chin; or go over the grey one. 3. Cut along your line through both layers. 4. Open it out: the hole is a vase, and the two cut edges are two faces. Glue it on white paper.', sub: '(make your own)' });
            const B = fitBox(R, 0.72), cx = B.x + B.w / 2, k = B.h / 104;
            g.rect(B.x, B.y, B.w, B.h, { c: '#b0b0b0', w: 0.25 });
            g.line(cx, B.y, cx, B.y + B.h, FOLD);
            const pts = smooth(RUBIN.slice(1, -1), false).map(([x, y]) => [cx - (50 - x) * k, B.y + (y + 2) * k]);
            g.poly(pts, { c: '#9a9a9a', w: 0.5, dash: [2, 1.2] }, false);
            g.text('Fold', cx + 2, B.y + 6, { size: 3.2 * U(A), c: RED });
            return '';
          }
          const R = sheet(g, P, A, { say: 'Do you see a vase, or two faces looking at each other? Stare at it: the picture keeps flipping between the two. You can only see one at a time.', answer: 'Both! The edge of the vase is the edge of the two faces. Your brain picks which colour is the shape and which is the background.' });
          const B = fitBox(R, 1), k = B.w / 100, ol = outline(P);
          const map = ([x, y]) => [B.x + clamp(x, 0, 100) * k, B.y + clamp(y, 0, 100) * k];
          const prof = smooth(RUBIN, false);
          g.rect(B.x, B.y, B.w, B.h, null, fillC(P, P.c2));
          const st = ol ? { c: K, w: OW(P), join: 'round' } : null;
          g.poly(prof.map(map).concat([[B.x, B.y + B.h], [B.x, B.y]]), st, true, ol ? WHITE : P.c1);
          g.poly(prof.map(([x, y]) => map([100 - x, y])).concat([[B.x + B.w, B.y + B.h], [B.x + B.w, B.y]]), st, true, ol ? WHITE : P.c1);
          g.rect(B.x, B.y, B.w, B.h, { c: K, w: ol ? OW(P) : 0.4 });
          return '';
        }, { pages: P => (P.extra ? 2 : 1) });

      /* ---------- 770 Necker cube ---------- */
      function necker(g, R, mode, P) {
        const Q = sq(R), F = [[22, 42], [62, 42], [62, 82], [22, 82]], Bk = F.map(q => [q[0] + 17, q[1] - 22]), lw = Math.max(0.6, OW(P));
        const o = { c: K, w: lw, join: 'round', cap: 'round' }, ol = outline(P);
        const face = (a, col) => g.poly(Q.ps(a), o, true, ol ? WHITE : col);
        if (mode === 'wire') {
          g.poly(Q.ps(F), o, true); g.poly(Q.ps(Bk), o, true); F.forEach((q, i) => g.line(...Q.p(...q), ...Q.p(...Bk[i]), o));
          if (!ol) { g.circle(...Q.p(39, 42), 1.8 * Q.k, null, RED); g.circle(...Q.p(62, 60), 1.8 * Q.k, null, RED); }
          return;
        }
        if (mode === 'above') { face([F[0], F[1], Bk[1], Bk[0]], '#e8dcc0'); face([F[1], F[2], Bk[2], Bk[1]], '#b49a6c'); face(F, '#d8c49a'); }
        else { face([F[3], F[2], Bk[2], Bk[3]], '#8f7a55'); face([F[0], F[3], Bk[3], Bk[0]], '#b49a6c'); face(Bk, '#d8c49a'); }
      }
      defTemplate(770, 'necker-cube', 'Necker cube', CAT,
        'From Louis Albert Necker (Switzerland, 1832): which square is at the front? Watch it flip. Two shaded versions fix it one way and the other, and dots let you draw your own.',
        HEAD('Necker cube').concat([LOOK, pBool('nkShaded', 'Shaded versions and a place to draw', true), ANS]),
        (g, P, A) => {
          const R = sheet(g, P, A, { say: 'Which red dot is on the front of the cube? Keep looking: the cube flips, and the other dot comes to the front. The two shaded cubes below are fixed, one each way. Draw your own cube on the dots.', answer: 'Either one! The drawing has no clues about which edges are nearer, so your brain keeps switching between the two answers.' });
          const u = U(A);
          if (!P.nkShaded) { necker(g, fitBox(R, 1), 'wire', P); return ''; }
          const topH = R.h * 0.55, gap = 5 * u;
          necker(g, fitBox({ x: R.x, y: R.y, w: R.w, h: topH }, 1), 'wire', P);
          const bw = (R.w - 2 * gap) / 3, by = R.y + topH + gap, bh = R.h - topH - gap;
          [['Seen from above', 'above'], ['Seen from below', 'below']].forEach(([t, m], i) => {
            const B = { x: R.x + i * (bw + gap), y: by, w: bw, h: bh };
            necker(g, fitBox(inset({ x: B.x, y: B.y + 5 * u, w: B.w, h: B.h - 5 * u }, 1), 1), m, P);
            g.text(t, B.x + B.w / 2, B.y + 3.5 * u, { size: 3.2 * u, align: 'center', bold: true, c: P.textCol });
          });
          const D = { x: R.x + 2 * (bw + gap), y: by, w: bw, h: bh };
          g.text('Draw your own', D.x + D.w / 2, D.y + 3.5 * u, { size: 3.2 * u, align: 'center', bold: true, c: P.textCol });
          g.rect(D.x, D.y + 5 * u, D.w, D.h - 5 * u, { c: '#c8c8c8', w: 0.2 });
          squareDots(g, inset({ x: D.x, y: D.y + 5 * u, w: D.w, h: D.h - 5 * u }, 3), Math.max(4, D.w / 10));
          return '';
        });

      /* ---------- 771 Schröder stairs ---------- */
      function schroder(g, P, R, stage, shade) {
        const Q = sq(R), z = [[12, 82]];
        for (let i = 0; i < 5; i++) { const p = z[z.length - 1]; z.push([p[0], p[1] - 11]); z.push([p[0] + 11, p[1] - 11]); }
        z.forEach(p => { p[0] += 14; p[1] += 6; }); const z2 = z.map(p => add2(p, [-12, -9]));
        const o = { c: K, w: Math.max(0.6, OW(P)), join: 'round', cap: 'round' };
        if (stage >= 4 && shade && !outline(P)) for (let i = 1; i < z.length - 1; i += 2) g.poly(Q.ps([z[i], z[i + 1], z2[i + 1], z2[i]]), null, true, P.c1);
        if (stage >= 1) g.poly(Q.ps(z), o, false);
        if (stage >= 2) g.poly(Q.ps(z2), o, false);
        if (stage >= 3) z.forEach((p, i) => g.line(...Q.p(...p), ...Q.p(...z2[i]), o));
        if (stage >= 4) { const e = z[z.length - 1]; g.poly(Q.ps([z[0], [e[0], z[0][1]], e]), o, false); }
      }
      defTemplate(771, 'schroder-stairs', 'Schröder stairs', CAT,
        'From Heinrich Schröder (Germany, 1858): are you looking down on a staircase, or up at its underside? Turn the page upside down. A draw-it-yourself page builds it from two zigzags.',
        HEAD('Schröder stairs').concat([LOOK, pCol('c1', 'Step colour', '#e9dcc0'), EXTRA('Add the draw-it-yourself page'), ANS]),
        (g, P, A, local) => {
          if (local === 1) {
            const R = sheet(g, P, A, { say: 'Build the stairs from two zigzags. Use a ruler.', sub: '(draw it yourself)' });
            howTo(g, P, R, ['Draw a zigzag: up, across, up, across.', 'Draw the same zigzag again, up and to the left.', 'Join each corner to the matching corner.', 'Draw the floor and the wall. Shade the steps.'], (B, st) => schroder(g, P, fitBox(B, 1), st, false));
            return '';
          }
          const R = sheet(g, P, A, { say: 'Are you looking down on a staircase, or up at the underside of one? Turn the page upside down and look again.', answer: 'It is both. The drawing fits stairs seen from above and from below, so your brain switches between them.' });
          schroder(g, P, fitBox(R, 1), 4, true);
          return '';
        }, { pages: P => (P.extra ? 2 : 1) });

      /* ---------- 772 Mach's folded card ---------- */
      defTemplate(772, 'mach-card', "Mach's folded card", CAT,
        'From Ernst Mach (Austria, 1866): print, cut out and fold the card down the middle, stand it on the table like a tent and stare at it with one eye closed until it flips into an open book. Includes a drawn version.',
        HEAD("Mach's folded card").concat([LOOK, pLen('mcW', 'Card width', 120, 60, 180, 1), pLen('mcH', 'Card height', 80, 40, 140, 1), pCol('c1', 'Card colour (left half)', '#c9b48a'), pCol('c2', 'Card colour (right half)', '#f4ead2'), CUT, ANS]),
        (g, P, A) => {
          const R = sheet(g, P, A, { say: 'Cut out the card and fold it along the red line. Stand it on the table like a little tent, with light from one side. Close one eye and stare at the fold: after a while the tent flips into an open book standing on its edge. The drawing above flips too.', answer: 'Your one eye cannot tell which way the fold points, so your brain guesses, and sometimes changes its mind. The shading then looks wrong, and the card can seem to stand up oddly.' });
          const u = U(A), gap = 6 * u;
          const cw = Math.min(P.mcW, R.w), ch = Math.min(P.mcH, R.h * 0.5), cx = R.x + (R.w - cw) / 2, cy = R.y + R.h - ch;
          const D = fitBox({ x: R.x, y: R.y, w: R.w, h: R.h - ch - gap }, 80 / 46), kk = D.w / 80, Q = { p: (x, y) => [D.x + (x - 10) * kk, D.y + (y - 28) * kk] };
          const a = [[10, 40], [50, 29], [90, 40]], b = [[10, 62], [50, 73], [90, 62]], o = { c: K, w: Math.max(0.5, OW(P)), join: 'round' };
          g.poly([a[0], a[1], b[1], b[0]].map(q => Q.p(...q)), o, true, fillC(P, P.c1));
          g.poly([a[1], a[2], b[2], b[1]].map(q => Q.p(...q)), o, true, fillC(P, P.c2));
          g.line(...Q.p(50, 29), ...Q.p(50, 73), { c: K, w: 0.8 });
          g.rect(cx, cy, cw / 2, ch, null, fillC(P, P.c1)); g.rect(cx + cw / 2, cy, cw / 2, ch, null, fillC(P, P.c2));
          g.rect(cx, cy, cw, ch, cutO(P));
          g.line(cx + cw / 2, cy, cx + cw / 2, cy + ch, FOLD);
          return '';
        });

      /* ---------- 773 upside-down face (the Thatcher effect) ---------- */
      // a cartoon face of our own; face units: head about 100 tall, centred on (0, 0), y down
      function cartoonFace(g, P, cx, cy, s, flipped) {
        const ol = outline(P), lw = ol ? OW(P) : 0.45, o = { c: K, w: lw, join: 'round', cap: 'round' };
        // the whole face is printed upside down: face (x, y) -> page (cx - s x, cy - s y)
        const T = (x, y) => [cx - s * x, cy - s * y], Ts = a => a.map(q => T(...q));
        const feat = (pts, c0) => (flipped ? pts.map(([x, y]) => [2 * c0[0] - x, 2 * c0[1] - y]) : pts);
        const ell = (x, y, rx, ry, n) => { const a = []; n = n || 40; for (let i = 0; i < n; i++) { const t = i / n * 2 * Math.PI; a.push([x + rx * Math.cos(t), y + ry * Math.sin(t)]); } return a; };
        const skin = fillC(P, P.c1), hair = fillC(P, P.c2), lip = fillC(P, '#c2584a'), iris = fillC(P, P.c3);
        // neck and shoulders
        g.poly(Ts([[-16, 40], [-17, 58], [-46, 66], [-56, 82], [56, 82], [46, 66], [17, 58], [16, 40]]), o, true, fillC(P, '#6f8fb8'));
        g.poly(Ts([[-16, 40], [-16, 58], [0, 64], [16, 58], [16, 40]]), o, true, skin);
        // ears and head
        [-1, 1].forEach(sd => g.poly(Ts(ell(sd * 37, 2, 7, 11)), o, true, skin));
        g.poly(Ts(ell(0, 0, 37, 47, 60)), o, true, skin);
        // hair: a cap with a fringe
        const cap = []; for (let i = 0; i <= 30; i++) { const t = Math.PI + i / 30 * Math.PI; cap.push([39 * Math.cos(t), -6 + 46 * Math.sin(t) * 1.02]); }
        const fringe = [[37, -6], [30, -20], [22, -16], [14, -26], [4, -19], [-6, -27], [-16, -18], [-26, -24], [-34, -12], [-39, -6]];
        g.poly(Ts(cap.concat(fringe)), o, true, hair);
        // eyebrows and eyes (turned over as one piece each in the flipped face)
        [-1, 1].forEach(sd => {
          const c0 = [sd * 15, -5];
          const brow = feat([[sd * 7, -14], [sd * 14, -17.5], [sd * 23, -14.5]], c0);
          g.poly(Ts(brow), { c: K, w: ol ? lw * 1.6 : s * 2.2, cap: 'round', join: 'round', abs: true }, false);
          const eye = feat([[sd * 6, -5], [sd * 10, -9], [sd * 16, -10], [sd * 22, -7.5], [sd * 25, -5], [sd * 21, -2], [sd * 15, -1], [sd * 9, -2.4]], c0);
          g.poly(Ts(smooth(eye, true, 5)), o, true, WHITE);
          const ic = feat([[sd * 15.5, -5.5]], c0)[0];
          g.circle(...T(...ic), s * 4, o, iris);
          g.circle(...T(...ic), s * 1.9, null, K);
          const hl = feat([[sd * 15.5 + 1.3, -7]], c0)[0];
          g.circle(...T(...hl), s * 0.8, null, WHITE);
        });
        // nose
        g.poly(Ts(smooth([[1, -2], [-1, 8], [-5, 14], [-2, 17], [3, 16.5]], false, 5)), o, false);
        // mouth: a smile with lips, turned over in the flipped face
        const m0 = [0, 27];
        const lipU = feat([[-14, 25], [-7, 22.5], [0, 24], [7, 22.5], [14, 25], [7, 27], [0, 27.5], [-7, 27]], m0);
        const lipL = feat([[-14, 25], [-7, 27], [0, 27.5], [7, 27], [14, 25], [8, 31.5], [0, 33], [-8, 31.5]], m0);
        g.poly(Ts(smooth(lipL, true, 4)), o, true, lip);
        g.poly(Ts(smooth(lipU, true, 4)), o, true, lip);
        g.poly(Ts(smooth(feat([[-14, 25], [-7, 27], [0, 27.5], [7, 27], [14, 25]], m0), false, 4)), o, false);
        if (!ol) g.dots([T(-24, 14), T(24, 14)], s * 5, '#f2a99a', 0.45);
      }
      defTemplate(773, 'upside-down-face', 'Upside-down face', CAT,
        'Two pictures in one, after the "Thatcher effect" (Peter Thompson, Britain 1980): two cartoon faces of our own, printed upside down. They look almost the same; turn the page over and one is very strange, because its eyes and mouth were drawn upside down. Choose the colours.',
        HEAD('Upside-down faces').concat([LOOK, pCol('c1', 'Skin colour', '#f1c9a5'), pCol('c2', 'Hair colour', '#6b4226'), pCol('c3', 'Eye colour', '#4f86b8'), ANS]),
        (g, P, A) => {
          const R = sheet(g, P, A, { say: 'These two faces are upside down. Do they look alike? Which one looks happier? Now turn the page round and look again.', answer: 'Surprise! In face B the eyes and the mouth are drawn upside down. We see upside-down faces as a whole and hardly notice the parts, so the change only shows when the face is the right way up.' });
          const u = U(A), gap = 6 * u, cw = (R.w - gap) / 2, s = Math.min(cw / 120, (R.h - 10 * u) / 150);
          ['A', 'B'].forEach((t, i) => {
            const cx = R.x + cw / 2 + i * (cw + gap), cy = R.y + R.h / 2 + (29 * s + 8 * u) / 2;
            cartoonFace(g, P, cx, cy, s, i === 1);
            g.text(t, cx, cy - 82 * s - 2 - 4.8 * u, { size: 6 * u, bold: true, align: 'center', rot: 180, c: P.textCol, free: true });
          });
          return '';
        });

      /* ================= Size and length ================= */
      // every length on these sheets is drawn from one number, so the parts that look different are equal on paper
      const MEASURE = 'How to check: measure them with a ruler.';

      /* ---------- 774 Müller-Lyer arrows ---------- */
      function mlFigure(g, x, y, len, fin, ang, out, o) {
        const dx = fin * Math.cos(ang * D2R), dy = fin * Math.sin(ang * D2R), s = out ? -1 : 1;
        g.line(x, y, x + len, y, o);
        g.lines([[x, y, x + s * dx, y - dy], [x, y, x + s * dx, y + dy], [x + len, y, x + len - s * dx, y - dy], [x + len, y, x + len - s * dx, y + dy]], o);
      }
      defTemplate(774, 'muller-lyer', 'Müller-Lyer arrows', CAT,
        'From Franz Müller-Lyer (Germany, 1889): which line is longer? Then measure both with a ruler: they are exactly equal. Choose the line length, fin length and fin angle; a draw-your-own page has dots to join.',
        HEAD('Which line is longer?').concat([pLen('mlLen', 'Line length', 100, 30, 180, 1), pLen('mlFin', 'Fin length', 22, 6, 45, 1), pDeg('mlAng', 'Fin angle', 35, 15, 70, 1),
          pCol('c1', 'Line colour', '#1b1713'), EXTRA('Add the draw-your-own page with dots'), ANS]),
        (g, P, A, local) => {
          const u = U(A);
          if (local === 1) {
            const R = sheet(g, P, A, { say: 'Join each pair of dots with a ruler. On the first line of each pair, draw fins pointing in at both ends; on the second, fins pointing out. Which line looks longer now? Measure them.', sub: '(draw your own)' });
            const rows = 4, rh = R.h / rows, o = { c: K, w: 0.4 };
            for (let r = 0; r < rows; r++) {
              const len = Math.min(R.w * 0.6, [60, 90, 120, 75][r]), x = R.x + (R.w - len) / 2;
              [0.33, 0.72].forEach(f => { const y = R.y + r * rh + rh * f; g.dots([[x, y], [x + len, y]], 0.9, K); });
              g.line(R.x, R.y + (r + 1) * rh - 1, R.x + R.w, R.y + (r + 1) * rh - 1, { c: '#d0d0d0', w: 0.2 });
            }
            return '';
          }
          const len0 = P.mlLen, cs = Math.cos(P.mlAng * D2R);
          // shorten everything to fit narrow pages; the answer gives the length actually printed
          const k = Math.min(1, (A.w - 12) / (len0 + 2 * P.mlFin * cs)), len = len0 * k, fin = P.mlFin * k;
          const R = sheet(g, P, A, { say: 'Look at the two lines between the arrow ends. Which line is longer, A or B? Write your guess, then measure each line from the tip at one end to the tip at the other.', check: MEASURE, answer: TX('Both lines are {1} long. The fins pointing out make line B look longer.', lenTxt(len, P)) });
          const x = R.x + (R.w - len) / 2, o = { c: P.c1, w: 0.7, cap: 'round' }, fs = 6 * u;
          const ys = [R.y + R.h * 0.25, R.y + R.h * 0.6];
          mlFigure(g, x, ys[0], len, fin, P.mlAng, false, o); mlFigure(g, x, ys[1], len, fin, P.mlAng, true, o);
          ['A', 'B'].forEach((t, i) => g.text(t, R.x + 2, ys[i] + fs * 0.35, { size: fs, bold: true, c: RED, free: true }));
          blanks(g, P, { x: R.x, y: R.y + R.h - 16 * u, w: R.w, h: 8 * u }, ['My guess: the longer line is', 'A:', 'B:'], null);
          return '';
        }, { pages: P => (P.extra ? 2 : 1) });

      /* ---------- 775 Ebbinghaus circles ---------- */
      defTemplate(775, 'ebbinghaus', 'Ebbinghaus circles', CAT,
        'From Hermann Ebbinghaus (Germany, 1890s): which centre circle is bigger? Measure the diameters: they are the same. Choose the circle sizes and colours.',
        HEAD('Which middle circle is bigger?').concat([pLen('ebD', 'Middle circle diameter', 22, 8, 50, 1), pLen('ebBig', 'Big circles diameter', 44, 20, 90, 1), pLen('ebSmall', 'Small circles diameter', 9, 3, 20, 0.5),
          pCol('c1', 'Middle circles', '#d9822b'), pCol('c2', 'Circles around', '#9aa5b1'), LOOK, ANS]),
        (g, P, A) => {
          const u = U(A), R0 = { x: A.x, y: A.y, w: A.w, h: A.h };
          // cluster sizes (radius of the whole group) before fitting
          const d = P.ebD, gB = d * 0.28, gS = d * 0.22, rB = Math.max(d / 2 + gB, P.ebBig * 0.53 / Math.sin(Math.PI / 6) - P.ebBig / 2) + P.ebBig, rS = Math.max(d / 2 + gS, P.ebSmall * 0.53 / Math.sin(Math.PI / 8) - P.ebSmall / 2) + P.ebSmall;
          const R1 = { x: R0.x, y: R0.y + 40 * u, w: R0.w, h: R0.h - 80 * u };
          const side = R1.w >= R1.h, need = side ? [2 * rB + 2 * rS + 10, 2 * Math.max(rB, rS)] : [2 * Math.max(rB, rS), 2 * rB + 2 * rS + 10];
          const k = Math.min(1, R1.w / need[0], R1.h / need[1]), dd = d * k;
          const R = sheet(g, P, A, { say: 'Look at the two orange circles in the middle. Which one is bigger? Write your guess, then measure across each one.', check: 'How to check: measure straight across each middle circle, through its centre.', answer: TX('Both middle circles are {1} across. Big neighbours make a circle look small; small neighbours make it look big.', lenTxt(dd, P)) });
          const ol = outline(P), o = ol ? { c: K, w: OW(P) } : null;
          const H = R.h - 10 * u, gx = (side ? R.w : H) - 2 * (rB + rS) * k, g3 = gx / 3;
          const c1 = side ? [R.x + g3 + rB * k, R.y + H / 2] : [R.x + R.w / 2, R.y + g3 + rB * k];
          const c2 = side ? [R.x + 2 * g3 + (2 * rB + rS) * k, R.y + H / 2] : [R.x + R.w / 2, R.y + 2 * g3 + (2 * rB + rS) * k];
          const ring = (c, n, rr, dist) => { dist = Math.max(dist, rr * 1.06 / Math.sin(Math.PI / n)); for (let i = 0; i < n; i++) { const q = pol(c[0], c[1], dist, i * 2 * Math.PI / n + Math.PI / n); g.circle(q[0], q[1], rr, o, fillC(P, P.c2)); } };
          ring(c1, 6, P.ebBig * k / 2, (d / 2 + gB + P.ebBig / 2) * k);
          ring(c2, 8, P.ebSmall * k / 2, (d / 2 + gS + P.ebSmall / 2) * k);
          [c1, c2].forEach(c => g.circle(c[0], c[1], dd / 2, o, fillC(P, P.c1)));
          blanks(g, P, { x: R.x, y: R.y + R.h - 8 * u, w: R.w, h: 8 * u }, ['My guess:', 'Left or top:', 'Right or bottom:'], null);
          return '';
        });

      /* ---------- 776 Ponzo railway ---------- */
      defTemplate(776, 'ponzo', 'Ponzo railway lines', CAT,
        'From Mario Ponzo (Italy, 1911): two equal logs lie across a railway running into the distance. Which is longer? Measure them. Choose the track, the log length and the colours.',
        HEAD('Which log is longer?').concat([pLen('pzLen', 'Log length', 45, 15, 100, 1), pSel('pzTrack', 'Track', 'rails', [['rails', 'Railway with sleepers'], ['lines', 'Two plain lines']]), pCol('c1', 'Log colour', '#b5532f'), pCol('c2', 'Sleeper colour', '#cdbb98'), ANS]),
        (g, P, A) => {
          const u = U(A);
          const R = sheet(g, P, A, { say: 'Two logs lie across the railway. Which log is longer, the one far away or the one close to you? Guess first, then measure.', check: MEASURE, answer: TX('The two logs are the same length: {1}. The lines running together make the far log seem bigger.', lenTxt(Math.min(P.pzLen, A.w * 0.4), P)) });
          const len = Math.min(P.pzLen, A.w * 0.4), vx = R.x + R.w / 2, vy = R.y + 2, yb = R.y + R.h, hw = R.w * 0.36;
          const X = (s, y) => vx + s * hw * (y - vy) / (yb - vy);
          if (P.pzTrack === 'rails') {
            for (let t = 0; t < 40; t++) {
              const y = vy + (yb - vy) * Math.pow(0.86, t); if (y < vy + 6) break;
              const th = Math.max(0.4, 3.2 * Math.pow(0.86, t));
              g.poly([[X(-1.25, y), y], [X(1.25, y), y], [X(1.25, y), y - th], [X(-1.25, y), y - th]].map(([a, b]) => [a, b]), null, true, P.c2);
            }
          }
          const o = { c: K, w: 0.8, cap: 'round' };
          g.line(X(-1, yb), yb, vx, vy, o); g.line(X(1, yb), yb, vx, vy, o);
          const lw = Math.max(2, len * 0.09);
          [R.y + R.h * 0.3, R.y + R.h * 0.82].forEach(y => g.rect(vx - len / 2, y - lw / 2, len, lw, { c: K, w: 0.3 }, P.c1));
          return '';
        });

      /* ---------- 777 Delboeuf rings ---------- */
      defTemplate(777, 'delboeuf', 'Delboeuf rings', CAT,
        'From Joseph Delboeuf (Belgium, 1865): two equal dots, one in a tight ring and one in a wide ring. Which dot is bigger? Measure them. Choose the ring gaps and colours.',
        HEAD('Which dot is bigger?').concat([pLen('dbD', 'Dot diameter', 30, 10, 60, 1), pLen('dbTight', 'Gap to the tight ring', 3, 1, 12, 0.5), pLen('dbWide', 'Gap to the wide ring', 22, 8, 50, 1), pCol('c1', 'Dot colour', '#c0392b'), LOOK, ANS]),
        (g, P, A) => {
          const u = U(A), need = 2 * (P.dbD / 2 + P.dbTight) + 2 * (P.dbD / 2 + P.dbWide) + 20, k = Math.min(1, (A.w - 6) / need), d = P.dbD * k;
          const R = sheet(g, P, A, { say: 'Which red dot is bigger: the one in the tight ring or the one in the wide ring? Guess, then measure across each dot.', check: 'How to check: measure straight across each dot, through its centre.', answer: TX('Both dots are {1} across. A tight ring makes a dot look bigger; a wide ring makes it look smaller.', lenTxt(d, P)) });
          const rT = d / 2 + P.dbTight * k, rW = d / 2 + P.dbWide * k, cy = R.y + R.h * 0.45, gap = (R.w - 2 * rT - 2 * rW) / 3;
          const c1 = R.x + gap + rT, c2 = R.x + 2 * gap + 2 * rT + rW, o = outline(P) ? { c: K, w: OW(P) } : null;
          g.circle(c1, cy, d / 2, o, fillC(P, P.c1)); g.circle(c2, cy, d / 2, o, fillC(P, P.c1));
          g.circle(c1, cy, rT, { c: K, w: 0.6 }); g.circle(c2, cy, rW, { c: K, w: 0.6 });
          blanks(g, P, { x: R.x, y: R.y + R.h - 8 * u, w: R.w, h: 8 * u }, ['Left dot:', 'Right dot:'], unitOf(P));
          return '';
        });

      /* ---------- 778 Jastrow arcs ---------- */
      defTemplate(778, 'jastrow', 'Jastrow arcs', CAT,
        'From Joseph Jastrow (USA, 1889): print, cut and compare two identical curved pieces; the lower one always looks bigger. Cut them out and swap them over. Choose the size and colours.',
        HEAD('Which piece is bigger?').concat([pLen('jaR', 'Outer radius', 90, 40, 160, 1), pLen('jaW', 'Width of the band', 28, 10, 60, 1), pDeg('jaAng', 'Angle of each piece', 64, 40, 100, 1), pCol('c1', 'Piece A colour', '#d9a441'), pCol('c2', 'Piece B colour', '#c0392b'), LOOK, CUT, ANS]),
        (g, P, A) => {
          const u = U(A);
          const R = sheet(g, P, A, { say: 'Which piece is bigger, A or B? Cut them out along the dashed lines. Lay A on top of B, then swap them over: the one at the bottom always looks bigger.', check: 'How to check: put one piece exactly on top of the other.', answer: 'They are exactly the same size. The short inner edge of the top piece sits next to the long outer edge of the bottom piece, and we compare those edges.' });
          const th = P.jaAng * D2R, a0 = -Math.PI / 2 - th / 2, a1 = -Math.PI / 2 + th / 2;
          let ro = P.jaR, w = Math.min(P.jaW, ro * 0.6), shift = w * 1.55;
          // the pair's size: width = chord of the outer arc, height = from the top of A to the bottom of B
          const wid = 2 * ro * Math.sin(th / 2), hgt = shift + ro - (ro - w) * Math.cos(th / 2);
          const k = Math.min(1, (R.w - 6) / wid, (R.h - 6) / (hgt * 2 + 10)); ro *= k; w *= k; shift *= k;
          const cx = R.x + R.w / 2, top = R.y + (R.h - (shift + ro - (ro - w) * Math.cos(th / 2))) / 2, cy = top + ro;
          [[cy, P.c1, 'A'], [cy + shift, P.c2, 'B']].forEach(([c, col, t]) => {
            const pts = sector(cx, c, ro - w, ro, a0, a1);
            g.poly(pts, outline(P) ? { c: K, w: OW(P) } : null, true, fillC(P, col));
            g.poly(pts, cutO(P), true);
            g.text(t, cx, c - ro + w / 2 + 2.2 * u, { size: 6 * u, bold: true, align: 'center', c: outline(P) ? K : WHITE, free: true });
          });
          return '';
        });

      /* ---------- 779 vertical-horizontal ---------- */
      defTemplate(779, 'vertical-horizontal', 'Vertical–horizontal', CAT,
        'After Fick (1851) and Wilhelm Wundt (1858): is the upright line longer than the flat one? They are equal. Choose T or L shapes and the line length.',
        HEAD('Which line is longer?').concat([pSel('vhShape', 'Shape', 'both', [['T', 'Upside-down T'], ['L', 'L'], ['both', 'Both']]), pLen('vhLen', 'Line length', 90, 30, 160, 1), pCol('c1', 'Line colour', '#1b1713'), ANS]),
        (g, P, A) => {
          const u = U(A), both = P.vhShape === 'both', L = Math.min(P.vhLen, both ? Math.min(A.w * 0.42, A.h * 0.3) : Math.min(A.w - 10, A.h * 0.55));
          const R = sheet(g, P, A, { say: 'Which line is longer: the one standing up or the one lying flat? Guess, then measure both.', check: MEASURE, answer: TX('Both lines are {1} long. We see upright lines as longer than flat ones.', lenTxt(L, P)) });
          const o = { c: P.c1, w: 1, cap: 'butt' }, shapes = both ? ['T', 'L'] : [P.vhShape];
          shapes.forEach((s, i) => {
            const cx = both ? R.x + R.w * (0.27 + 0.48 * i) : R.x + R.w / 2, by = R.y + (R.h - 12 * u + L) / 2;
            if (s === 'T') { g.line(cx - L / 2, by, cx + L / 2, by, o); g.line(cx, by, cx, by - L, o); }
            else { g.line(cx - L / 2, by, cx + L / 2, by, o); g.line(cx - L / 2, by, cx - L / 2, by - L, o); }
          });
          blanks(g, P, { x: R.x, y: R.y + R.h - 8 * u, w: R.w, h: 8 * u }, ['Upright line:', 'Flat line:'], unitOf(P));
          return '';
        });

      /* ---------- 780 Sander parallelogram ---------- */
      defTemplate(780, 'sander', 'Sander parallelogram', CAT,
        'From Friedrich Sander (Germany, 1926): the red diagonal in the big box looks much longer than the one in the small box. Measure them: they are equal. Choose the slant and the size.',
        HEAD('Which red line is longer?').concat([pLen('saH', 'Height of the boxes', 60, 25, 120, 1), pLen('saA', 'Width of the small box', 32, 12, 80, 1), pDeg('saAng', 'Slant', 24, 10, 50, 1), pCol('c1', 'Box colour', '#f1e7d0'), pCol('c2', 'Diagonal colour', '#c0392b'), ANS]),
        (g, P, A) => {
          const u = U(A), sl0 = P.saH * Math.tan(P.saAng * D2R), W0 = 2 * P.saA + 3 * sl0, k = Math.min(1, (A.w - 6) / W0, (A.h * 0.5) / P.saH);
          const h = P.saH * k, a = P.saA * k, sl = sl0 * k, b = a + 2 * sl, diag = Math.hypot(sl + a, h);
          const R = sheet(g, P, A, { say: 'Look at the two red lines. Which is longer: the one in the small box on the left, or the one in the big box on the right? Guess, then measure.', check: MEASURE, answer: TX('Both red lines are {1} long. The big box makes its diagonal look longer.', lenTxt(diag, P)) });
          const x = R.x + (R.w - (a + b + sl)) / 2, y = R.y + (R.h - h) / 2 - 6 * u;
          const TL = [x + sl, y], P1 = [x + sl + a, y], TR = [x + sl + a + b, y], BL = [x, y + h], Q = [x + a, y + h], BR = [x + a + b, y + h];
          g.poly([TL, TR, BR, BL], { c: K, w: 0.6, join: 'round' }, true, P.c1);
          g.line(...P1, ...Q, { c: K, w: 0.6 });
          g.line(...BL, ...P1, { c: P.c2, w: 1, cap: 'round' }); g.line(...P1, ...BR, { c: P.c2, w: 1, cap: 'round' });
          blanks(g, P, { x: R.x, y: R.y + R.h - 8 * u, w: R.w, h: 8 * u }, ['Small box:', 'Big box:'], unitOf(P));
          return '';
        });

      /* ---------- 781 same-size tabletops ---------- */
      function tableTop(g, P, o, e1, e2, k, legs, col) {
        const c = [o, add2(o, e1), add2(add2(o, e1), e2), add2(o, e2)], cx = (c[0][0] + c[2][0]) / 2, cy = (c[0][1] + c[2][1]) / 2;
        const ol = outline(P), lo = { c: K, w: ol ? OW(P) : 0.35, join: 'round' }, lh = 19 * k, lw = (legs === 'thin' ? 1.4 : 2.6) * k;
        c.forEach(p => g.rect(p[0] - lw / 2, p[1], lw, lh, lo, fillC(P, '#6e4a2c')));
        c.forEach((p, i) => {
          const n = c[(i + 1) % 4], mx = (p[0] + n[0]) / 2, my = (p[1] + n[1]) / 2, ex = n[0] - p[0], ey = n[1] - p[1];
          let nx = ey, ny = -ex; if (nx * (mx - cx) + ny * (my - cy) < 0) { nx = -nx; ny = -ny; }
          if (ny > 0.01) g.poly([p, n, [n[0], n[1] + 2.6 * k], [p[0], p[1] + 2.6 * k]], lo, true, fillC(P, mix(col, '#000000', 0.35)));
        });
        g.poly(c, lo, true, fillC(P, col));
        return c;
      }
      defTemplate(781, 'same-tabletops', 'Same-size tabletops', CAT,
        'Our own design, after the "turning the tables" effect: a long thin table and a short wide one. Trace one top on tracing paper, or cut out the copy, and lay it on the other: they are identical. Choose the table colour and the legs.',
        HEAD('Which table top is bigger?').concat([pCol('c1', 'Table top colour', '#c0392b'), pSel('stLegs', 'Legs', 'square', [['square', 'Square legs'], ['thin', 'Thin legs']]), LOOK, EXTRA('A copy of the table top to cut out'), CUT, ANS]),
        (g, P, A) => {
          const R = sheet(g, P, A, { say: 'One table looks long and thin, the other short and wide. Which top is bigger? Cut out the grey copy below (or trace one top on tracing paper) and lay it on each table.', check: 'How to check: the copy fits each top exactly when you turn it.', answer: 'The two table tops are exactly the same shape and size; one is only turned. Our brain reads them as tables going back into the distance, so it stretches the long one.' });
          const Q = sq(R), k = Q.k, e1 = [24.6 * k, -17.2 * k], e2 = [14 * k, 0], t = 35 * D2R;
          tableTop(g, P, Q.p(8, 76), e1, e2, k, P.stLegs, P.c1);
          tableTop(g, P, Q.p(54, 47), rot2(e1, t), rot2(e2, t), k, P.stLegs, P.c1);
          if (P.extra) {
            const c = [[0, 0], e1, add2(e1, e2), e2];
            const minx = Math.min(...c.map(q => q[0])), miny = Math.min(...c.map(q => q[1]));
            const [ox, oy] = Q.p(6, 6), pts = c.map(q => [ox + q[0] - minx, oy + q[1] - miny]);
            g.poly(pts, null, true, outline(P) ? WHITE : '#d9d9d9');
            g.poly(pts, cutO(P), true);
          }
          return '';
        });

      /* ================= Straight lines that look bent ================= */
      const RULER = 'How to check: lay a ruler along the lines.';

      /* ---------- 782 café wall ---------- */
      defTemplate(782, 'cafe-wall', 'Café wall', CAT,
        'After the tiles of a café in Bristol, England (Gregory and Heard, 1979): are the grey lines between the rows straight? Lay a ruler along them. Choose the tile size, the shift and the colours; or print a colour-it-in grid with dots on the tiles to colour black.',
        HEAD('Café wall').concat([pSel('cwView', 'Sheet', 'look', [['look', 'The illusion, printed'], ['grid', 'A grid to colour in yourself']]), pLen('cwTile', 'Tile size', 14, 5, 40, 0.5), pNum('cwShift', 'Shift of each row (% of a tile)', 30, 0, 50, 1, '%'), pLen('cwMortar', 'Grey line width', 1.2, 0.3, 4, 0.1),
          pCol('c1', 'Dark tiles', '#1f1b17'), pCol('c2', 'Light tiles', '#ffffff'), pCol('c3', 'Grey lines', '#8c8c8c'), ANS]),
        (g, P, A) => {
          const grid = P.cwView === 'grid';
          const R = sheet(g, P, A, grid ? { say: 'Colour every tile with a dot black. Use a dark felt pen and stay inside the lines. Then look: are the long grey lines straight or sloping?', answer: 'The lines are straight. Where a dark tile meets a light one across a thin grey line, the line seems to tilt.' } : { say: 'Are the long grey lines between the rows of tiles straight, or do they slope? Look first, then check.', check: RULER, answer: 'Every grey line is perfectly straight and level. The shifted dark and light tiles make them seem to tilt.' });
          const w = P.cwTile, m = P.cwMortar, sh = P.cwShift / 100 * w, pat = [0, sh, 2 * sh, sh], rows = Math.max(2, Math.floor((R.h + m) / (w + m))), cols = Math.ceil(R.w / w) + 3;
          const H = rows * (w + m) - m, y0 = R.y + (R.h - H) / 2;
          g.clip(R.x, y0 - m, R.w, H + 2 * m, () => {
            if (!grid) g.rect(R.x, y0 - m, R.w, H + 2 * m, null, P.c3);
            for (let r = 0; r < rows; r++) {
              const y = y0 + r * (w + m), off = pat[r % 4];
              if (!grid) g.rect(R.x, y, R.w, w, null, P.c2);
              for (let i = -2; i < cols; i++) {
                const x = R.x + off + i * w;
                if (grid) { g.rect(x, y, w, w, { c: '#7a7a7a', w: 0.25 }); if (((i % 2) + 2) % 2 === 0) g.dots([[x + w / 2, y + w / 2]], Math.max(0.6, w * 0.06), '#7a7a7a'); }
                else if (((i % 2) + 2) % 2 === 0) g.rect(x, y, w, w, null, P.c1);
              }
            }
          });
          return '';
        });

      /* ---------- 783 Zöllner lines ---------- */
      defTemplate(783, 'zollner', 'Zöllner lines', CAT,
        'From Johann Zöllner (Germany, 1860): are the long lines parallel? Measure the gap between two of them at both ends. Choose the number of lines and the hatch angle; a draw-your-own page too.',
        HEAD('Are the lines parallel?').concat([pInt('zoN', 'Long lines', 7, 3, 14), pDeg('zoAng', 'Hatch angle', 45, 20, 70, 1), pLen('zoStep', 'Space between hatches', 6, 3, 15, 0.5), pCol('c1', 'Line colour', '#1b1713'), EXTRA('Add the draw-your-own page'), ANS]),
        (g, P, A, local) => {
          const draw = local === 1;
          const R = sheet(g, P, A, draw ? { say: 'Go over the long grey lines with a ruler. Then on every other line draw short lines across it sloping one way, and on the others sloping the other way. Do the long lines still look parallel?', sub: '(draw your own)' } : { say: 'Are the long lines parallel, or do they lean towards each other? Measure the gap between two neighbouring lines at both ends.', check: 'How to check: measure the gap between two long lines at the top and at the bottom.', answer: 'They are parallel: the gap is the same all the way along. The short slanted lines make each long line seem to tilt.' });
          const n = P.zoN, th = -45 * D2R, dir = [Math.cos(th), Math.sin(th)], nor = [-dir[1], dir[0]], cx = R.x + R.w / 2, cy = R.y + R.h / 2;
          const span = Math.abs(R.w * nor[0]) + Math.abs(R.h * nor[1]), sp = span / (n + 0.5), Lh = Math.hypot(R.w, R.h);
          const hl = Math.min(sp * 0.42, 6), o = { c: draw ? '#a0a0a0' : P.c1, w: 0.6 }, oh = { c: P.c1, w: 0.45 };
          g.clip(R.x, R.y, R.w, R.h, () => {
            for (let i = 0; i < n; i++) {
              const off = (i - (n - 1) / 2) * sp, px = cx + nor[0] * off, py = cy + nor[1] * off;
              g.line(px - dir[0] * Lh, py - dir[1] * Lh, px + dir[0] * Lh, py + dir[1] * Lh, o);
              if (draw) continue;
              const a = th + (i % 2 ? 1 : -1) * P.zoAng * D2R, hd = [Math.cos(a) * hl, Math.sin(a) * hl], segs = [];
              for (let t = -Lh; t <= Lh; t += P.zoStep) { const x = px + dir[0] * t, y = py + dir[1] * t; if (x < R.x - 5 || x > R.x + R.w + 5 || y < R.y - 5 || y > R.y + R.h + 5) continue; segs.push([x - hd[0], y - hd[1], x + hd[0], y + hd[1]]); }
              g.lines(segs, oh);
            }
          });
          return '';
        }, { pages: P => (P.extra ? 2 : 1) });

      /* ---------- 784 Hering lines ---------- */
      defTemplate(784, 'hering', 'Hering lines', CAT,
        'From Ewald Hering (Germany, 1861): two straight red lines seem to bow outwards over a fan of rays. Lay a ruler on them. Choose the number of rays and the line colour.',
        HEAD('Are the red lines straight?').concat([pInt('heN', 'Rays', 36, 12, 72), pCol('c1', 'Ray colour', '#1b1713'), pCol('c2', 'Straight line colour', '#c0392b'), ANS]),
        (g, P, A) => {
          const R = sheet(g, P, A, { say: 'Look at the two red lines. Are they straight, or do they bend outwards in the middle?', check: RULER, answer: 'Both red lines are perfectly straight. The rays crossing them make them seem to bulge.' });
          const cx = R.x + R.w / 2, cy = R.y + R.h / 2, L = Math.hypot(R.w, R.h), segs = [];
          for (let i = 0; i < P.heN; i++) { const a = i * Math.PI / P.heN; segs.push([cx - Math.cos(a) * L, cy - Math.sin(a) * L, cx + Math.cos(a) * L, cy + Math.sin(a) * L]); }
          g.clip(R.x, R.y, R.w, R.h, () => g.lines(segs, { c: P.c1, w: 0.35 }));
          const dx = Math.min(R.w, R.h) * 0.2;
          [cx - dx, cx + dx].forEach(x => g.line(x, R.y, x, R.y + R.h, { c: P.c2, w: 1.1 }));
          return '';
        });

      /* ---------- 785 Wundt lines ---------- */
      defTemplate(785, 'wundt', 'Wundt lines', CAT,
        'From Wilhelm Wundt (Germany, 1898): the reverse of the Hering lines; two straight red lines seem to bend inwards. Choose the fan angle and colours.',
        HEAD('Are the red lines straight?').concat([pDeg('wuStep', 'Angle between rays', 8, 4, 16, 1), pCol('c1', 'Ray colour', '#1b1713'), pCol('c2', 'Straight line colour', '#c0392b'), ANS]),
        (g, P, A) => {
          const R = sheet(g, P, A, { say: 'Look at the two red lines. Are they straight, or do they bend inwards in the middle?', check: RULER, answer: 'Both red lines are perfectly straight. The fans of rays make them seem to bend in.' });
          const cy = R.y + R.h / 2, L = Math.hypot(R.w, R.h), segs = [];
          [[R.x, 1], [R.x + R.w, -1]].forEach(([vx, s]) => { for (let a = -84; a <= 84; a += P.wuStep) segs.push([vx, cy, vx + s * Math.cos(a * D2R) * L, cy + Math.sin(a * D2R) * L]); });
          g.clip(R.x, R.y, R.w, R.h, () => g.lines(segs, { c: P.c1, w: 0.35 }));
          const dy = Math.min(R.h, R.w) * 0.16;
          [cy - dy, cy + dy].forEach(y => g.line(R.x, y, R.x + R.w, y, { c: P.c2, w: 1.1 }));
          return '';
        });

      /* ---------- 786 Poggendorff ---------- */
      defTemplate(786, 'poggendorff', 'Poggendorff', CAT,
        'From Johann Poggendorff (Germany, 1860): which line on the right, a or b, carries on the line on the left? Check with a ruler. Choose the bar width and the angle.',
        HEAD('Which line carries on?').concat([pLen('poBar', 'Bar width', 40, 10, 90, 1), pDeg('poAng', 'Angle of the line', 30, 15, 60, 1), pCol('c1', 'Bar colour', '#b8aa90'), pBool('poSwap', 'Put the right answer on line b', false), ANS]),
        (g, P, A) => {
          const R = sheet(g, P, A, { say: 'The black line on the left goes behind the bar. Which line comes out on the right: a or b? Guess, then lay a ruler along the left line.', check: RULER, answer: TX('Line {1} carries on the left line. The bar makes the line seem to jump.', P.poSwap ? 'b' : 'a') });
          const u = U(A), bw = Math.min(P.poBar, R.w * 0.4), m = -Math.tan(P.poAng * D2R), x0 = R.x + 4, x1 = R.x + (R.w - bw) / 2, x2 = x1 + bw, x3 = R.x + R.w - 8 * u;
          const rise = (x3 - x0) * -m, k = Math.min(1, R.h * 0.8 / rise), yb = R.y + R.h / 2 + rise * k / 2, mm = m * k, yAt = x => yb + mm * (x - x0);
          const gap = Math.max(6, bw * 0.3) * k, o = { c: K, w: 0.7, cap: 'round' };
          const lineA = P.poSwap ? gap : 0, lineB = P.poSwap ? 0 : gap;
          g.line(x0, yAt(x0), x1, yAt(x1), o);
          g.line(x2, yAt(x2) + lineA, x3, yAt(x3) + lineA, o); g.line(x2, yAt(x2) + lineB, x3, yAt(x3) + lineB, o);
          g.rect(x1, R.y, bw, R.h, null, P.c1);
          g.text('a', x3 + 2, yAt(x3) + lineA + 1.5 * u, { size: 5 * u, bold: true, c: RED, free: true });
          g.text('b', x3 + 2, yAt(x3) + lineB + 1.5 * u, { size: 5 * u, bold: true, c: RED, free: true });
          return '';
        });

      /* ---------- 787 Fraser spiral ---------- */
      defTemplate(787, 'fraser-spiral', 'Fraser spiral', CAT,
        'From James Fraser (Britain, 1908): it looks like a spiral, but trace a ring with your finger: they are circles. Choose the number of rings, the twist and the colours.',
        HEAD('Spiral or circles?').concat([pInt('frN', 'Rings', 8, 4, 14), pNum('frTwist', 'Twist of the cord', 0.7, 0.3, 1, 0.05), pCol('c1', 'Background', '#d9c89a'), pCol('c2', 'Background pattern', '#9db7a5'), pCol('c3', 'Dark cord', '#1f1b17'), pCol('c4', 'Light cord', '#fffaf0'), ANS]),
        (g, P, A) => {
          const R = sheet(g, P, A, { say: 'Is this a spiral? Put your finger on one of the twisted cords and follow it round.', check: 'How to check: follow one cord with your finger, or with the point of a compass set on the centre.', answer: 'Every cord is a circle: your finger comes back to where it started. The twist in the cord and the background make them look like a spiral.' });
          const B = fitBox(R, 1), cx = B.x + B.w / 2, cy = B.y + B.h / 2, Rm = B.w / 2, n = P.frN, step = Rm / (n + 0.4);
          g.clipCircle(cx, cy, Rm, () => {
            g.rect(B.x, B.y, B.w, B.h, null, P.c1);
            let prev = 0;
            for (let k = 1; k <= n + 1; k++) {
              const r = k * step, cnt = 4 * Math.round(r / step * 2.2) + 8, da = 2 * Math.PI / cnt;
              for (let i = 0; i < cnt; i += 2) { const a = i * da, tw = da * 0.9; g.poly([pol(cx, cy, prev, a - tw), pol(cx, cy, prev, a + da - tw), pol(cx, cy, r, a + da), pol(cx, cy, r, a)], null, true, P.c2); }
              prev = r;
            }
            for (let k = 1; k <= n; k++) {
              const r = k * step, cnt = 2 * Math.round(Math.PI * r / (step * 0.36)), da = 2 * Math.PI / cnt, hw = step * 0.2, tw = da * P.frTwist;
              for (let i = 0; i < cnt; i++) { const a = i * da; g.poly([pol(cx, cy, r + hw, a), pol(cx, cy, r + hw, a + da), pol(cx, cy, r - hw, a + da + tw), pol(cx, cy, r - hw, a + tw)], null, true, i % 2 ? P.c4 : P.c3); }
            }
          });
          return '';
        });

      /* ---------- 788 Orbison squares ---------- */
      defTemplate(788, 'orbison', 'Orbison squares', CAT,
        'From William Orbison (USA, 1939): a true square on a background of rings looks pinched. Check the sides with a ruler. Choose a square or a circle, and the ring spacing.',
        HEAD('Is the square square?').concat([pSel('orShape', 'Shape', 'square', [['square', 'Square'], ['circle', 'Circle'], ['both', 'Both']]), pLen('orStep', 'Ring spacing', 5, 2, 12, 0.5), pCol('c1', 'Ring colour', '#1b1713'), pCol('c2', 'Shape colour', '#c0392b'), ANS]),
        (g, P, A) => {
          const sqr = P.orShape !== 'circle';
          const R = sheet(g, P, A, { say: sqr ? 'Is the red square really square, or are its sides bent in? Look, then check.' : 'Is the red circle really round? Look, then check.', check: sqr ? RULER : 'How to check: set a compass on the centre and go round the circle.', answer: 'The shape is perfect: straight sides and square corners (or a true circle). The rings behind it bend it in our eyes.' });
          const B = fitBox(R, 1), cx = B.x + B.w / 2, cy = B.y + B.h / 2, list = [];
          for (let r = P.orStep; r < B.w * 0.72; r += P.orStep) list.push([cx, cy, r]);
          g.clip(B.x, B.y, B.w, B.h, () => g.circles(list, { c: P.c1, w: 0.35 }));
          const o = { c: P.c2, w: 1.2, join: 'miter' }, s = B.w * 0.5;
          if (P.orShape !== 'circle') g.rect(cx - s / 2, cy - s / 2, s, s, o);
          if (P.orShape !== 'square') g.circle(cx, cy, P.orShape === 'both' ? s * 0.32 : s / 2, o);
          return '';
        });

      /* ================= Light, shade and colour ================= */
      const SAMEGREY = 'How to check: cut two small holes in a sheet of paper and lay it over the page so that only the two parts show.';

      /* ---------- 789 Hermann grid and 790 scintillating grid ---------- */
      function gridIll(g, P, R, scint) {
        const s = P.hgSize, st = P.hgStreet, step = s + st, nx = Math.max(2, Math.floor((R.w + st) / step)), ny = Math.max(2, Math.floor((R.h + st) / step));
        const W = nx * step - st, H = ny * step - st, x0 = R.x + (R.w - W) / 2, y0 = R.y + (R.h - H) / 2;
        g.rect(x0 - st, y0 - st, W + 2 * st, H + 2 * st, null, P.c2);
        for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) g.rect(x0 + i * step, y0 + j * step, s, s, null, P.c1);
        if (scint) {
          const pts = [];
          for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) pts.push([x0 - st / 2 + i * step, y0 - st / 2 + j * step]);
          g.dots(pts, st * P.hgDot / 100 / 2 * 1.0, P.c3);
        }
      }
      defTemplate(789, 'hermann-grid', 'Hermann grid', CAT,
        'From Ludimar Hermann (Germany, 1870): grey smudges appear where the white streets cross, but never at the crossing you look straight at. Choose the square size, the street width and the colours.',
        HEAD('Hermann grid').concat([pLen('hgSize', 'Square size', 16, 6, 40, 0.5), pLen('hgStreet', 'Street width', 3.5, 1, 10, 0.1), pCol('c1', 'Squares', '#111111'), pCol('c2', 'Streets', '#ffffff'), ANS]),
        (g, P, A) => {
          const R = sheet(g, P, A, { say: 'Look at the white crossings between the black squares. Do you see grey smudges? Now look straight at one crossing: is its smudge still there?', answer: 'There are no grey spots: the streets are plain white all the way. The smudges are made by your eye, and they vanish at the crossing you look at.' });
          gridIll(g, P, R, false);
          return '';
        });
      defTemplate(790, 'scintillating-grid', 'Scintillating grid', CAT,
        'From Elke Lingelbach (Germany, 1994): grey streets with white dots at the crossings; black dots seem to flash in the white ones as your eyes move. Choose the sizes and colours.',
        HEAD('Scintillating grid').concat([pLen('hgSize', 'Square size', 14, 6, 40, 0.5), pLen('hgStreet', 'Street width', 3, 1, 10, 0.1), pNum('hgDot', 'Dot size (% of the street)', 150, 100, 200, 5, '%'), pCol('c1', 'Squares', '#111111'), pCol('c2', 'Streets', '#8a8a8a'), pCol('c3', 'Dots', '#ffffff'), ANS]),
        (g, P, A) => {
          const R = sheet(g, P, A, { say: 'Let your eyes wander over the grid. Do black dots flash inside the white dots? Try to count the black dots.', answer: 'There are no black dots at all: every dot is white. The flashing black dots are made by your eye.' });
          gridIll(g, P, R, true);
          return '';
        });

      /* ---------- 791 checker shadow ---------- */
      // board cells (i, j) 0..4; the same layout on page 1 and on the peep-hole card of page 2, from the page area alone
      function checkerGeo(A) {
        const s = Math.min(A.w * 0.088, A.h * 0.085), cx = A.x + A.w / 2 - 0.5 * s, y0 = A.y + A.h * 0.3;
        const p = (u, v) => [cx + (u - v) * s, y0 + (u + v) * s * 0.58];
        return { s, p, cell: (i, j) => [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)] };
      }
      const CS_A = [1, 2], CS_B = [3, 3];
      defTemplate(791, 'checker-shadow', 'Checker shadow', CAT,
        'After Edward Adelson (USA, 1995): square A looks dark and square B, in the shadow of a can, looks light, yet they are printed in exactly the same grey. A second page is a card with two holes to lay over the board and check.',
        HEAD('Checker shadow').concat([EXTRA('Add the peep-hole card to check'), ANS]),
        (g, P, A, local) => {
          const G = checkerGeo(A), u = U(A), L = 200, D = greyOf(120);
          if (local === 1) {
            g.text(TX('Checker shadow') + ' ' + TX('(peep-hole card)'), A.x + A.w / 2, A.y + 6 * u, { size: 5 * u, bold: true, align: 'center', c: P.textCol, free: true });
            para(g, P, 'Cut out the two holes along the dashed lines. Lay this sheet on the board so the corner marks meet the corners of the board, and hold both sheets up to a window. Now compare A and B through the holes.', A.x, A.y + A.h * 0.8, A.w, 3.3 * u);
            [[0, 0], [5, 0], [5, 5], [0, 5]].forEach(([i, j]) => { const [x, y] = G.p(i, j); g.lines([[x - 4, y, x + 4, y], [x, y - 4, x, y + 4]], { c: K, w: 0.25 }); });
            [CS_A, CS_B].forEach(([i, j], n) => {
              const c = G.cell(i, j), m = c.map(q => [q[0] * 0.6 + (c[0][0] + c[2][0]) / 2 * 0.4, q[1] * 0.6 + (c[0][1] + c[2][1]) / 2 * 0.4]);
              g.poly(m, cutO(P), true);
              g.text(n ? 'B' : 'A', m[1][0] + 2, m[1][1], { size: 4 * u, bold: true, c: RED, free: true });
            });
            return '';
          }
          sheet(g, P, A, { say: 'Which square is darker, A or B? B is in the shadow of the can.', check: SAMEGREY, answer: 'A and B are printed in exactly the same grey. Your brain knows that shadows make things darker, so it makes B look lighter than it is.' });
          // shadow strength by distance from the line between the can and square B
          const C0 = [4.4, 1.4], C1 = [3.5, 3.6];
          const shade = (x, y) => {
            const vx = C1[0] - C0[0], vy = C1[1] - C0[1], t = clamp(((x - C0[0]) * vx + (y - C0[1]) * vy) / (vx * vx + vy * vy), 0, 1);
            const d = Math.hypot(x - C0[0] - vx * t, y - C0[1] - vy * t);
            return 0.4 * clamp((1.35 - d) / 0.7, 0, 1);
          };
          for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) {
            const light = (i + j) % 2 === 0, base = light ? L : 120;
            let col = greyOf(base * (1 - shade(i + 0.5, j + 0.5)));
            if (i === CS_B[0] && j === CS_B[1]) col = D; // exactly the same string as square A
            if (i === CS_A[0] && j === CS_A[1]) col = D;
            g.poly(G.cell(i, j), null, true, col);
          }
          g.poly([G.p(0, 0), G.p(5, 0), G.p(5, 5), G.p(0, 5)], { c: '#555555', w: 0.3 }, true);
          // the board's edge, thick, shaded
          g.poly([G.p(0, 5), G.p(5, 5), add2(G.p(5, 5), [0, G.s * 0.35]), add2(G.p(0, 5), [0, G.s * 0.35])], { c: '#555555', w: 0.3 }, true, '#9a9a9a');
          g.poly([G.p(5, 0), G.p(5, 5), add2(G.p(5, 5), [0, G.s * 0.35]), add2(G.p(5, 0), [0, G.s * 0.35])], { c: '#555555', w: 0.3 }, true, '#6e6e6e');
          // the can (a green cylinder) standing at C0
          const [bx, by] = G.p(...C0), r = G.s * 0.62, h = G.s * 2.4, ry = r * 0.45;
          const n = 24;
          for (let k = 0; k < n; k++) {
            const a0 = Math.PI - k * Math.PI / n, a1 = Math.PI - (k + 1) * Math.PI / n - (k < n - 1 ? 0.02 : 0), uu = (k + 0.5) / n;
            const q = [[bx + r * Math.cos(a0), by + ry * Math.sin(a0)], [bx + r * Math.cos(a1), by + ry * Math.sin(a1)]];
            g.poly([q[0], q[1], [q[1][0], q[1][1] - h], [q[0][0], q[0][1] - h]], null, true, cyl('#4f8a4f', 1 - uu));
          }
          g.ellipse(bx, by - h, r, ry, 0, { c: '#2f5a2f', w: 0.3 }, '#7fb07f');
          [CS_A, CS_B].forEach(([i, j], k) => { const c = G.cell(i, j), x = (c[0][0] + c[2][0]) / 2, y = (c[0][1] + c[2][1]) / 2; g.text(k ? 'B' : 'A', x, y + 2.2 * u, { size: 6 * u, bold: true, align: 'center', c: k ? K : WHITE, free: true }); });
          return '';
        }, { pages: P => (P.extra ? 2 : 1) });

      /* ---------- 792 White's illusion ---------- */
      defTemplate(792, 'whites', "White's illusion", CAT,
        "From Michael White (Australia, 1979): grey bars on the black stripes look lighter than grey bars on the white stripes, but they are the same grey. Choose the number of stripes and the grey.",
        HEAD('Which grey bars are lighter?').concat([pInt('whN', 'Stripes', 16, 8, 40), pCol('c1', 'Grey bars', '#8c8c8c'), pCol('c2', 'Dark stripes', '#111111'), ANS]),
        (g, P, A) => {
          const R = sheet(g, P, A, { say: 'Which grey bars are lighter: the ones on the left or the ones on the right?', check: SAMEGREY, answer: 'All the grey bars are printed in the same grey. On the left they sit on black stripes, on the right on white stripes, and each bar takes on a little of its neighbours above and below.' });
          const B = fitBox(R, 1.3), n = P.whN, h = B.h / n, bw = B.w * 0.18;
          g.rect(B.x, B.y, B.w, B.h, { c: '#9a9a9a', w: 0.2 }, WHITE);
          for (let i = 0; i < n; i += 2) g.rect(B.x, B.y + i * h, B.w, h, null, P.c2);
          for (let i = Math.floor(n * 0.3); i < Math.ceil(n * 0.7); i++) {
            const x = i % 2 === 0 ? B.x + B.w * 0.16 : B.x + B.w * 0.66;
            g.rect(x, B.y + i * h, bw, h, null, P.c1);
          }
          return '';
        });

      /* ---------- 793 simultaneous contrast ---------- */
      defTemplate(793, 'simultaneous-contrast', 'Simultaneous contrast', CAT,
        'A grey square on a dark background looks lighter than the same grey on a light one, and a grey bar across a shaded background seems to change from end to end. Choose the colours and the number of steps.',
        HEAD('Same grey?').concat([pSel('scMode', 'Pictures', 'both', [['squares', 'Two squares'], ['bar', 'Bar on a shaded background'], ['both', 'Both']]), pInt('scSteps', 'Steps in the shading', 24, 6, 60), pCol('c1', 'Middle grey', '#8c8c8c'), pCol('c2', 'Dark background', '#262626'), pCol('c3', 'Light background', '#ececec'), ANS]),
        (g, P, A) => {
          const R = sheet(g, P, A, { say: 'Is the small square on the left the same as the one on the right? Does the long bar change from one end to the other?', check: SAMEGREY, answer: 'Both small squares, and the whole long bar, are one and the same grey. Its surroundings make it look lighter or darker.' });
          const two = P.scMode !== 'bar', bar = P.scMode !== 'squares', gap = 8 * U(A);
          const top = two && bar ? { x: R.x, y: R.y, w: R.w, h: (R.h - gap) * 0.55 } : R, bot = two && bar ? { x: R.x, y: R.y + top.h + gap, w: R.w, h: R.h - top.h - gap } : R;
          if (two) {
            const B = fitBox(top, 2), s = B.h * 0.32;
            g.rect(B.x, B.y, B.w / 2, B.h, null, P.c2); g.rect(B.x + B.w / 2, B.y, B.w / 2, B.h, null, P.c3);
            [0.25, 0.75].forEach(f => g.rect(B.x + B.w * f - s / 2, B.y + B.h / 2 - s / 2, s, s, null, P.c1));
          }
          if (bar) {
            const B = fitBox(bot, 2.4), n = P.scSteps, w = B.w / n;
            for (let i = 0; i < n; i++) g.rect(B.x + i * w, B.y, w + (i < n - 1 ? 0.05 : 0), B.h, null, mix(P.c2, P.c3, i / (n - 1)));
            g.rect(B.x + B.w * 0.06, B.y + B.h * 0.4, B.w * 0.88, B.h * 0.2, null, P.c1);
          }
          return '';
        });

      /* ---------- 794 Mach bands ---------- */
      defTemplate(794, 'mach-bands', 'Mach bands', CAT,
        'From Ernst Mach (Austria, 1865): a row of flat grey bands, yet each looks lighter at one edge and darker at the other. Choose the number of bands and the two end colours.',
        HEAD('Mach bands').concat([pInt('mbN', 'Bands', 8, 4, 16), pCol('c1', 'Darkest band', '#1e1e1e'), pCol('c2', 'Lightest band', '#f0f0f0'), ANS]),
        (g, P, A) => {
          const R = sheet(g, P, A, { say: 'Look at one band. Is it darker at one edge and lighter at the other?', check: 'How to check: cover all the bands but one with two sheets of paper.', answer: 'Each band is one flat grey from edge to edge. Your eye sharpens the edges between bands and makes the light and dark stripes.' });
          const B = fitBox(R, 1.4), n = P.mbN, w = B.w / n;
          for (let i = 0; i < n; i++) g.rect(B.x + i * w, B.y, w + (i < n - 1 ? 0.05 : 0), B.h, null, mix(P.c1, P.c2, i / (n - 1)));
          return '';
        });

      /* ---------- 795 afterimage flags ---------- */
      const LEAF = (() => {
        const r = [[0, -0.5], [0.07, -0.37], [0.14, -0.41], [0.11, -0.17], [0.24, -0.31], [0.27, -0.24], [0.4, -0.27], [0.35, -0.12], [0.42, -0.08], [0.22, 0.08], [0.25, 0.17], [0.03, 0.14], [0.03, 0.32]];
        return r.concat(r.slice(1).reverse().map(([x, y]) => [-x, y]));
      })();
      const FLAGS = {
        canada: { name: 'Canada', draw: (g, B, c) => { g.rect(B.x, B.y, B.w, B.h, null, c('#ffffff')); g.rect(B.x, B.y, B.w / 4, B.h, null, c('#d52b1e')); g.rect(B.x + B.w * 0.75, B.y, B.w / 4, B.h, null, c('#d52b1e')); g.poly(LEAF.map(([x, y]) => [B.x + B.w / 2 + x * B.h * 0.92, B.y + B.h * 0.52 + y * B.h * 0.92]), null, true, c('#d52b1e')); } },
        japan: { name: 'Japan', aspect: 1.5, draw: (g, B, c) => { g.rect(B.x, B.y, B.w, B.h, null, c('#ffffff')); g.circle(B.x + B.w / 2, B.y + B.h / 2, B.h * 0.3, null, c('#bc002d')); } },
        france: { name: 'France', aspect: 1.5, draw: (g, B, c) => ['#0055a4', '#ffffff', '#ef4135'].forEach((k, i) => g.rect(B.x + i * B.w / 3, B.y, B.w / 3 + 0.05, B.h, null, c(k))) },
        italy: { name: 'Italy', aspect: 1.5, draw: (g, B, c) => ['#009246', '#ffffff', '#ce2b37'].forEach((k, i) => g.rect(B.x + i * B.w / 3, B.y, B.w / 3 + 0.05, B.h, null, c(k))) },
        ireland: { name: 'Ireland', draw: (g, B, c) => ['#169b62', '#ffffff', '#ff883e'].forEach((k, i) => g.rect(B.x + i * B.w / 3, B.y, B.w / 3 + 0.05, B.h, null, c(k))) },
        ukraine: { name: 'Ukraine', aspect: 1.5, draw: (g, B, c) => ['#0057b7', '#ffd700'].forEach((k, i) => g.rect(B.x, B.y + i * B.h / 2, B.w, B.h / 2 + 0.05, null, c(k))) },
        germany: { name: 'Germany', aspect: 5 / 3, draw: (g, B, c) => ['#000000', '#dd0000', '#ffce00'].forEach((k, i) => g.rect(B.x, B.y + i * B.h / 3, B.w, B.h / 3 + 0.05, null, c(k))) },
        sweden: { name: 'Sweden', aspect: 1.6, draw: (g, B, c) => { g.rect(B.x, B.y, B.w, B.h, null, c('#006aa7')); const t = B.h * 0.2; g.rect(B.x, B.y + B.h * 0.4, B.w, t, null, c('#fecc00')); g.rect(B.x + B.w * 0.3125, B.y, t, B.h, null, c('#fecc00')); } },
      };
      const inv = col => rgb(hex(col).map(v => 255 - v));
      defTemplate(795, 'afterimage-flag', 'Afterimage flag', CAT,
        'A flag printed in the "wrong" colours: stare at its centre dot for 30 seconds, then look at the dot in the empty box, and the flag appears in its true colours. Canada, Japan, France, Italy, Ireland, Ukraine, Germany or Sweden.',
        HEAD('Afterimage flag').concat([pSel('afFlag', 'Flag', 'canada', Object.keys(FLAGS).map(k => [k, FLAGS[k].name])), pLen('afW', 'Flag width', 120, 50, 200, 1), ANS]),
        (g, P, A) => {
          const F = FLAGS[P.afFlag] || FLAGS.canada;
          const R = sheet(g, P, A, { say: 'Stare at the black dot in the middle of the flag and count slowly to 30 without moving your eyes. Then look quickly at the dot in the empty box below. What do you see?', answer: TX('You see the real flag of {1} for a few seconds. Staring tires the parts of your eye that see each colour, so on white paper you see the opposite colours.', TX(F.name)) });
          const asp = F.aspect || 2, u = U(A), gap = 10 * u;
          const w = Math.min(P.afW, R.w, (R.h - gap) / 2 * asp), h = w / asp, x = R.x + (R.w - w) / 2, y1 = R.y + (R.h - 2 * h - gap) / 2, y2 = y1 + h + gap;
          F.draw(g, { x, y: y1, w, h }, inv);
          g.rect(x, y1, w, h, { c: '#9a9a9a', w: 0.25 });
          g.rect(x, y2, w, h, { c: '#9a9a9a', w: 0.25 });
          [y1, y2].forEach((y, i) => g.circle(x + w / 2, y + h / 2, 1.3, null, i || F !== FLAGS.japan ? K : WHITE));
          return '';
        });

      /* ---------- 796 Kanizsa shapes ---------- */
      function pacman(g, cx, cy, r, a0, span, o, fill) { g.poly(sector(cx, cy, 0, r, a0 + span, a0 + 2 * Math.PI), o, true, fill); }
      defTemplate(796, 'kanizsa', 'Kanizsa shapes', CAT,
        'From Gaetano Kanizsa (Italy, 1955): a bright white triangle or square that is not there, made only by the gaps in three or four black discs. A second page has discs to cut out and arrange yourself.',
        HEAD('A shape that is not there').concat([pSel('kzShape', 'Shape', 'triangle', [['triangle', 'Triangle'], ['square', 'Square']]), pCol('c1', 'Disc colour', '#111111'), pBool('kzOutline', 'Add the outline triangle', true), EXTRA('Add the cut-out page'), CUT, ANS]),
        (g, P, A, local) => {
          const tri = P.kzShape === 'triangle', n = tri ? 3 : 4;
          if (local === 1) {
            const R = sheet(g, P, A, { say: 'Cut out the discs. Lay them on a sheet of paper with their gaps facing in, and move them apart and together. When does the shape appear? When does it vanish?', sub: '(cut and make)' });
            const per = n * 2, cols = R.w > R.h ? 4 : 2, rows = Math.ceil(per / cols), cw = R.w / cols, ch = R.h / rows, r = Math.min(cw, ch) * 0.4;
            for (let k = 0; k < per; k++) {
              const cx = R.x + (k % cols + 0.5) * cw, cy = R.y + (Math.floor(k / cols) + 0.5) * ch, span = tri ? Math.PI / 3 : Math.PI / 2;
              pacman(g, cx, cy, r, -span / 2, span, null, P.c1);
              g.circle(cx, cy, r + 1.5, cutO(P));
            }
            return '';
          }
          const R = sheet(g, P, A, { say: tri ? 'Do you see a bright white triangle? Is it whiter than the paper around it? Trace its edges with your finger.' : 'Do you see a bright white square? Is it whiter than the paper around it?', answer: 'There is no shape: only black discs with a slice cut out. Your brain joins the gaps and fills in a shape, and even makes it look whiter than the paper.' });
          const B = fitBox(R, 1), cx = B.x + B.w / 2, cy = B.y + B.h * (tri ? 0.55 : 0.5), Rr = B.w * (tri ? 0.34 : 0.3), r = Rr * (tri ? 0.32 : 0.36);
          const pts = []; for (let i = 0; i < n; i++) pts.push(pol(cx, cy, Rr, -Math.PI / 2 + (tri ? 0 : Math.PI / 4) + i * 2 * Math.PI / n));
          if (tri && P.kzOutline) {
            const inv3 = pts.map(([x, y]) => [2 * cx - x, 2 * cy - y]);
            g.poly(inv3, { c: K, w: 0.9, join: 'miter' }, true);
            g.poly(pts, null, true, WHITE);
          }
          pts.forEach(([x, y]) => { const toC = Math.atan2(cy - y, cx - x), span = tri ? Math.PI / 3 : Math.PI / 2; pacman(g, x, y, r, toC - span / 2, span, null, P.c1); });
          return '';
        }, { pages: P => (P.extra ? 2 : 1) });

      /* ---------- 797 Ehrenstein and 798 neon spreading ---------- */
      function ehren(g, P, R, kind, inner) {
        if (kind === 'radial') {
          const B = fitBox(R, 1), cx = B.x + B.w / 2, cy = B.y + B.h / 2, r0 = B.w * 0.13, r1 = B.w * 0.48, n = P.ehN, outer = [], inn = [];
          for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n, c = Math.cos(a), s = Math.sin(a); outer.push([cx + c * r0, cy + s * r0, cx + c * r1, cy + s * r1]); inn.push([cx, cy, cx + c * r0, cy + s * r0]); }
          g.lines(outer, { c: P.c1, w: 0.7 });
          if (inner) g.lines(inn, { c: inner, w: 0.7 });
          return;
        }
        const st = P.ehStep, gap = st * 0.2, nx = Math.max(2, Math.floor(R.w / st)), ny = Math.max(2, Math.floor(R.h / st)), x0 = R.x + (R.w - (nx - 1) * st) / 2, y0 = R.y + (R.h - (ny - 1) * st) / 2;
        const segs = [], inn = [];
        for (let j = 0; j < ny; j++) for (let i = 0; i < nx - 1; i++) { const y = y0 + j * st, xa = x0 + i * st, xb = xa + st; segs.push([xa + gap, y, xb - gap, y]); inn.push([xa, y, xa + gap, y], [xb - gap, y, xb, y]); }
        for (let i = 0; i < nx; i++) for (let j = 0; j < ny - 1; j++) { const x = x0 + i * st, ya = y0 + j * st, yb = ya + st; segs.push([x, ya + gap, x, yb - gap]); inn.push([x, ya, x, ya + gap], [x, yb - gap, x, yb]); }
        g.lines(segs, { c: P.c1, w: 0.8, cap: 'butt' });
        if (inner) g.lines(inn, { c: inner, w: 0.8, cap: 'butt' });
      }
      defTemplate(797, 'ehrenstein', 'Ehrenstein illusion', CAT,
        'From Walter Ehrenstein (Germany, 1941): bright discs that are not there, where lines stop short. Choose rays round one centre or a grid of lines.',
        HEAD('Bright circles that are not there').concat([pSel('ehKind', 'Pattern', 'grid', [['grid', 'Grid of lines'], ['radial', 'Rays round a centre']]), pInt('ehN', 'Rays', 32, 12, 72), pLen('ehStep', 'Grid spacing', 14, 8, 30, 0.5), pCol('c1', 'Line colour', '#1b1713'), ANS]),
        (g, P, A) => {
          const R = sheet(g, P, A, { say: 'Where the lines stop, do you see bright round patches, brighter than the rest of the paper? Do they have edges?', answer: 'There are no circles; the paper is the same white everywhere. Your brain fills in a bright disc where the lines end.' });
          ehren(g, P, R, P.ehKind, null);
          return '';
        });
      defTemplate(798, 'neon-spreading', 'Neon colour spreading', CAT,
        'After Dario Varin (Italy, 1971) and Harrie van Tuijl (1975): where black lines turn coloured, a glowing disc of colour spreads into the white paper between them. Choose the pattern and the colour.',
        HEAD('Glowing colour').concat([pSel('ehKind', 'Pattern', 'grid', [['grid', 'Grid of lines'], ['radial', 'Rays round a centre']]), pInt('ehN', 'Rays', 40, 12, 72), pLen('ehStep', 'Grid spacing', 14, 8, 30, 0.5), pCol('c1', 'Line colour', '#1b1713'), pCol('c2', 'Glow colour', '#d0342c'), ANS]),
        (g, P, A) => {
          const R = sheet(g, P, A, { say: 'Look at the coloured parts. Do you see a faint glowing disc of colour, even between the lines?', answer: 'Only the lines are coloured; the paper between them is white. Your brain spreads the colour into a glowing disc.' });
          ehren(g, P, R, P.ehKind, P.c2);
          return '';
        });

      /* ---------- 799 red-filter secret message ---------- */
      function wrapPlain(g, str, w, size) {
        const out = []; let cur = '';
        String(str).split(/\s+/).filter(Boolean).forEach(wd => { const t = cur ? cur + ' ' + wd : wd; if (cur && pdfTextWidth(t) * size / 1000 * 1.07 > w) { out.push(cur); cur = wd; } else cur = t; });
        if (cur) out.push(cur);
        return out;
      }
      defTemplate(799, 'red-filter-message', 'Red-filter secret message', CAT,
        'Type a secret message: it is printed in light blue under a thick tangle of red and pink scribbles. Look through a red filter (red cellophane, a red sweet wrapper or a red plastic folder) and the scribbles vanish while the message turns dark.',
        HEAD('Secret message').concat([pText('rfMsg', 'Secret message', 'MEET ME BY THE BIG TREE AT LUNCH'), pInt('rfDensity', 'Scribble density', 6, 2, 10), pCol('c1', 'Message colour', '#7fb3e0'), pCol('c2', 'Scribble colour 1', '#e3463a'), pCol('c3', 'Scribble colour 2', '#f49bb0'), SEED, ANS]),
        (g, P, A) => {
          const R = sheet(g, P, A, { say: 'There is a secret message hidden under the scribbles. Look at it through something red and see-through: red cellophane, a red sweet wrapper or a red plastic folder.', answer: 'The red filter lets red light through, so red and pink look the same as white paper and vanish. Blue is stopped by the filter, so the message looks dark.' });
          const msg = String(P.rfMsg || '').toUpperCase().slice(0, 200);
          let size = Math.min(R.h / 3, 40), lines = [];
          for (; size > 6; size *= 0.92) { lines = wrapPlain(g, msg, R.w * 0.92, size); if (lines.length * size * 1.25 <= R.h * 0.9) break; }
          const y0 = R.y + (R.h - lines.length * size * 1.25) / 2;
          lines.forEach((l, i) => g.text(l, R.x + R.w / 2, y0 + (i + 0.8) * size * 1.25, { size, bold: true, align: 'center', c: P.c1, free: true }));
          const rng = makeRng(P.seed), n = Math.min(900, Math.round(R.w * R.h / 1000 * P.rfDensity)), L = Math.min(40, R.w / 4);
          const sets = [[], []];
          for (let i = 0; i < n; i++) {
            let x = R.x + rng() * R.w, y = R.y + rng() * R.h, a = rng() * 2 * Math.PI; const pts = [[x, y]];
            for (let k = 0; k < 7; k++) { a += (rng() - 0.5) * 2.4; x = clamp(x + Math.cos(a) * L / 7, R.x, R.x + R.w); y = clamp(y + Math.sin(a) * L / 7, R.y, R.y + R.h); pts.push([x, y]); }
            sets[i % 2].push(smooth(pts, false, 4));
          }
          sets.forEach((s, k) => s.forEach(pts => g.poly(pts, { c: k ? P.c3 : P.c2, w: 0.55, cap: 'round', join: 'round' }, false)));
          return '';
        });

      /* ---------- 800 fading blobs ---------- */
      defTemplate(800, 'fading-blobs', 'Fading blobs', CAT,
        'After Ignaz Troxler (Switzerland, 1804): soft pale blobs around a centre cross slowly fade to white while you stare at the cross without moving your eyes. Choose the number, size and colour of the blobs.',
        HEAD('Fading blobs').concat([pInt('fbN', 'Blobs', 6, 1, 12), pLen('fbSize', 'Blob size', 34, 12, 70, 1), pCol('c1', 'Blob colour', '#e9a0bd'), pBool('fbMixed', 'Blobs in different colours', true), SEED, ANS]),
        (g, P, A) => {
          const R = sheet(g, P, A, { say: 'Hold the sheet still and stare at the black cross in the middle. Do not move your eyes at all. Count slowly to 30. What happens to the blobs? Blink, and look again.', answer: 'The blobs fade away because your eyes stop reporting things that do not change. A blink or the smallest eye movement brings them back.' });
          const B = fitBox(R, 1), cx = B.x + B.w / 2, cy = B.y + B.h / 2, rng = makeRng(P.seed), n = P.fbN;
          const rad = Math.min(P.fbSize, B.w * 0.3) / 2, Rr = Math.max(rad * 1.5, B.w / 2 - rad - 2), steps = 14;
          const pal = [P.c1, '#a8c8ec', '#b8e0b0', '#f4d28a', '#c9b3e6', '#f2b08f'];
          const a0 = rng() * 2 * Math.PI;
          for (let i = 0; i < n; i++) {
            const a = a0 + i * 2 * Math.PI / n + (rng() - 0.5) * 0.4, d = Rr * (0.75 + rng() * 0.25), [x, y] = pol(cx, cy, d, a), col = P.fbMixed ? pal[i % pal.length] : P.c1;
            for (let s = 0; s < steps; s++) { const t = s / steps; g.circle(x, y, rad * (1 - t * 0.85), null, mix('#ffffff', col, Math.pow((s + 1) / steps, 0.8))); }
          }
          const c = 2.6; g.lines([[cx - c, cy, cx + c, cy], [cx, cy - c, cx, cy + c]], { c: K, w: 0.6 });
          return '';
        });

      /* ================= Pictures that seem to move ================= */

      /* ---------- 801 peripheral drift (rotating rings) ---------- */
      defTemplate(801, 'peripheral-drift', 'Rotating rings', CAT,
        'After the peripheral drift illusion (Fraser and Wilcox 1979, Akiyoshi Kitaoka 2003): rings of dark, light and coloured steps seem to turn slowly when you look around the page, and stop where you look. Our own pattern; choose the number of discs and the colours.',
        HEAD('Rotating rings').concat([pInt('pdCols', 'Discs across', 3, 1, 6), pInt('pdRings', 'Rings in each disc', 4, 2, 7), pCol('c1', 'Colour step 1', '#1f4fbf'), pCol('c2', 'Colour step 2', '#f2cf1d'), pCol('c3', 'Background', '#2e8b57'), ANS]),
        (g, P, A) => {
          const R = sheet(g, P, A, { say: 'Let your eyes wander slowly around the page, or look at the page out of the corner of your eye. Do the rings turn? Now look straight at one ring.', answer: 'Nothing moves: this is a still picture. The steps from black to colour to white to colour are seen at slightly different speeds by the edge of your eye, and that feels like turning.' });
          const nc = P.pdCols, d = R.w / nc, nr = Math.max(1, Math.floor(R.h / d)), y0 = R.y + (R.h - nr * d) / 2;
          g.rect(R.x, y0, R.w, nr * d, null, P.c3);
          const steps = [[K, 0.36], [P.c1, 0.14], [WHITE, 0.36], [P.c2, 0.14]];
          for (let j = 0; j < nr; j++) for (let i = 0; i < nc; i++) {
            const cx = R.x + (i + 0.5) * d, cy = y0 + (j + 0.5) * d, Rm = d * 0.47, dir = (i + j) % 2 ? 1 : -1;
            for (let k = 0; k < P.pdRings; k++) {
              const r1 = Rm * (1 - k / P.pdRings), r0 = Rm * (1 - (k + 0.82) / P.pdRings), m = Math.max(8, Math.round(r1 / Rm * 26)), off = k % 2 ? Math.PI / m : 0;
              for (let s = 0; s < m; s++) {
                let a = off + s * 2 * Math.PI / m;
                steps.forEach(([col, f]) => { const da = dir * f * 2 * Math.PI / m; g.poly(sector(cx, cy, r0, r1, a, a + da * 1.02, 4), null, true, col); a += da; });
              }
            }
          }
          return '';
        });

      /* ---------- 802 Ouchi ---------- */
      defTemplate(802, 'ouchi', 'Ouchi illusion', CAT,
        'From Hajime Ouchi (Japan, 1977): a disc of upright bricks on a background of flat bricks seems to slide about when you move the page. Choose the brick size and colours.',
        HEAD('Sliding disc').concat([pLen('ouL', 'Brick length', 9, 4, 20, 0.5), pNum('ouRatio', 'Brick length : width', 4, 2, 6, 0.5), pCol('c1', 'Brick colour', '#111111'), pCol('c2', 'Paper colour', '#ffffff'), ANS]),
        (g, P, A) => {
          const R = sheet(g, P, A, { say: 'Hold the sheet and move it gently in small circles, or move your eyes around it. Does the round middle seem to float and slide over the background?', answer: 'The whole page is printed still. Your eyes judge the movement of the upright and the flat bricks separately, so the disc seems to slide.' });
          const L = P.ouL, W = L / P.ouRatio, B = R, cx = B.x + B.w / 2, cy = B.y + B.h / 2, rad = Math.min(B.w, B.h) * 0.27;
          const bricks = (vert, x0, y0, x1, y1) => {
            const cw = vert ? W : L, ch = vert ? L : W, nx = Math.ceil((x1 - x0) / cw), ny = Math.ceil((y1 - y0) / ch);
            for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if ((i + j) % 2 === 0) g.rect(x0 + i * cw, y0 + j * ch, cw, ch, null, P.c1);
          };
          g.clip(B.x, B.y, B.w, B.h, () => { g.rect(B.x, B.y, B.w, B.h, null, P.c2); bricks(false, B.x, B.y, B.x + B.w, B.y + B.h); });
          g.clipCircle(cx, cy, rad, () => { g.rect(cx - rad, cy - rad, 2 * rad, 2 * rad, null, P.c2); bricks(true, cx - rad, cy - rad, cx + rad, cy + rad); });
          return '';
        });

      /* ---------- 803 Pinna rings ---------- */
      defTemplate(803, 'pinna-rings', 'Pinna rings', CAT,
        'From Baingio Pinna (Italy, 1990s): two rings of small squares; move your head towards the page and back, and the rings seem to turn against each other. Choose the number of squares and the grey.',
        HEAD('Turning rings').concat([pInt('piN', 'Squares in the outer ring', 48, 24, 80), pCol('c1', 'Background grey', '#9a9a9a'), ANS]),
        (g, P, A) => {
          const R = sheet(g, P, A, { say: 'Look at the dot in the middle. Keep looking at it while you move your head slowly towards the page and away again. What do the rings do?', answer: 'The rings do not move. The light and dark edges of each square are tilted, and as the picture grows and shrinks in your eye, they make the rings seem to turn.' });
          const B = fitBox(R, 1), cx = B.x + B.w / 2, cy = B.y + B.h / 2, Rm = B.w / 2;
          g.rect(B.x, B.y, B.w, B.h, null, P.c1);
          [[0.82, P.piN, 1], [0.58, Math.round(P.piN * 0.72), -1]].forEach(([f, n, tilt]) => {
            const r = Rm * f, e = Math.min(2 * Math.PI * r / n * 0.6, Rm * 0.1);
            for (let i = 0; i < n; i++) {
              const a = i * 2 * Math.PI / n, [x, y] = pol(cx, cy, r, a), t = a + tilt * Math.PI / 4, h = e / 2;
              const cs = [[-h, -h], [h, -h], [h, h], [-h, h]].map(v => add2([x, y], rot2(v, t)));
              g.poly(cs, null, true, P.c1);
              g.poly([cs[3], cs[0], cs[1]], { c: K, w: e * 0.16, abs: true, join: 'miter' }, false);
              g.poly([cs[1], cs[2], cs[3]], { c: WHITE, w: e * 0.16, abs: true, join: 'miter' }, false);
            }
          });
          g.circle(cx, cy, 1.4, null, K);
          return '';
        });

      /* ---------- 804 moiré overlays ---------- */
      function moire(g, P, R, page) {
        const kind = P.moKind, cx = R.x + R.w / 2, cy = R.y + R.h / 2, st = P.moStep * (page ? 1 + P.moDiff / 100 : 1), lw = st * 0.5;
        const o = { c: K, w: lw, abs: true, cap: 'butt' };
        g.clip(R.x, R.y, R.w, R.h, () => {
          if (kind === 'lines') { const segs = []; for (let x = R.x + lw / 2; x < R.x + R.w; x += st) segs.push([x, R.y, x, R.y + R.h]); g.lines(segs, o); }
          else if (kind === 'circles') { const list = [], ox = page ? st * 0 : 0; for (let r = st; r < Math.hypot(R.w, R.h) / 2; r += st) list.push([cx + ox, cy, r]); g.circles(list, o); }
          else { const n = P.moRays, L = Math.hypot(R.w, R.h); for (let i = 0; i < n; i++) { const a0 = i * 2 * Math.PI / n; g.poly([[cx, cy], pol(cx, cy, L, a0), pol(cx, cy, L, a0 + Math.PI / n)], null, true, K); } }
        });
        g.rect(R.x, R.y, R.w, R.h, { c: '#9a9a9a', w: 0.2 });
        [[R.x, R.y], [R.x + R.w, R.y], [R.x, R.y + R.h], [R.x + R.w, R.y + R.h]].forEach(([x, y]) => g.lines([[x - 4, y, x + 4, y], [x, y - 4, x, y + 4]], { c: RED, w: 0.25 }));
      }
      defTemplate(804, 'moire-overlays', 'Moiré overlays', CAT,
        'Two pages of fine lines, circles or rays. Print the second page on clear film (or thin paper held to a window), lay it on the first and slide or turn it slowly: large wavy patterns sweep across. Choose the pattern and the spacing.',
        HEAD('Moiré patterns').concat([pSel('moKind', 'Pattern', 'circles', [['lines', 'Straight lines'], ['circles', 'Circles'], ['rays', 'Rays']]), pLen('moStep', 'Line spacing', 2.4, 1, 6, 0.1), pNum('moDiff', 'Second page spacing larger by', 0, 0, 20, 1, '%'), pInt('moRays', 'Rays', 120, 36, 240), ANS]),
        (g, P, A, local) => {
          const R = sheet(g, P, A, local ? { say: 'Print this page on clear film, or on thin paper. Lay it on page 1 so the red corner marks meet, then slide it a few millimetres or turn it a little.', sub: '(page to lay on top)' } : { say: 'Lay page 2 on this page and slide or turn it slowly. Watch the large patterns that sweep across. Where do they come from?', answer: 'The big patterns are not printed anywhere. Where the lines of the two pages fall on top of each other, light gets through; where they fall in the gaps, it is dark. Those light and dark zones make the moving patterns.' });
          moire(g, P, R, local);
          return '';
        }, { pages: () => 2 });

      /* ================= Print, cut and make ================= */
      const holeMark = (g, x, y) => { g.circle(x, y, 1.2, { c: K, w: 0.25 }); g.lines([[x - 2.5, y, x + 2.5, y], [x, y - 2.5, x, y + 2.5]], { c: K, w: 0.2 }); };
      const SPIN = 'Cut out the disc, glue it on thin card and cut it out again. Ask an adult to push a sharp pencil or a toothpick through the centre. Spin it like a top.';

      /* ---------- 805 Benham's top ---------- */
      defTemplate(805, 'benham-top', "Benham's top", CAT,
        "From Charles Benham (Britain, 1894): a black-and-white disc that shows faint colours when it spins. Cut out, push a pencil through the middle and spin. Choose the size.",
        HEAD("Benham's top").concat([pLen('btD', 'Disc diameter', 110, 50, 180, 1), pInt('btN', 'Discs on the page', 1, 1, 4), CUT, ANS]),
        (g, P, A) => {
          const R = sheet(g, P, A, { say: SPIN + ' What colours do you see in the rings? Do they change if it spins the other way?', answer: 'The disc is only black and white. The parts of your eye that see colour react at different speeds to the flashing black and white, and you see faint colours. Nobody fully knows why!' });
          const n = P.btN, cols = n > 1 ? 2 : 1, rows = Math.ceil(n / cols), cw = R.w / cols, ch = R.h / rows, r = Math.min(P.btD / 2, cw / 2 - 3, ch / 2 - 3);
          for (let k = 0; k < n; k++) {
            const cx = R.x + (k % cols + 0.5) * cw, cy = R.y + (Math.floor(k / cols) + 0.5) * ch;
            g.poly(sector(cx, cy, 0, r, Math.PI, 2 * Math.PI), null, true, K);
            for (let s = 0; s < 4; s++) for (let a = 0; a < 3; a++) {
              const r0 = r * (0.22 + s * 0.18 + a * 0.05), w = r * 0.025, a0 = s * Math.PI / 4, a1 = a0 + Math.PI / 4;
              g.poly(sector(cx, cy, r0, r0 + w, a0, a1), null, true, K);
            }
            g.circle(cx, cy, r, { c: K, w: 0.3 }); g.circle(cx, cy, r + 1.5, cutO(P));
            holeMark(g, cx, cy);
          }
          return '';
        });

      /* ---------- 806 Newton's colour spinner ---------- */
      const SPECTRUM = ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#3949ab', '#8e24aa'];
      defTemplate(806, 'newton-spinner', "Newton's colour spinner", CAT,
        'After Isaac Newton (England, 1704): a disc of rainbow colours that turns pale grey-white as it spins. Choose the number of sectors and the size; or print it as a colouring sheet with colour names.',
        HEAD("Newton's colour spinner").concat([pLen('nsD', 'Disc diameter', 110, 50, 180, 1), pInt('nsRep', 'Times round the rainbow', 2, 1, 4), LOOK, CUT, ANS]),
        (g, P, A) => {
          const R = sheet(g, P, A, { say: SPIN + ' Spin it fast. What colour is it now?', answer: 'The colours mix in your eye and the disc looks pale grey, nearly white. White light is a mix of all the colours of the rainbow.' });
          const r = Math.min(P.nsD / 2, R.w / 2 - 3, R.h / 2 - 3), cx = R.x + R.w / 2, cy = R.y + R.h / 2, n = 7 * P.nsRep, ol = outline(P), u = U(A);
          const names = ['Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Indigo', 'Violet'];
          for (let i = 0; i < n; i++) {
            const a0 = -Math.PI / 2 + i * 2 * Math.PI / n, a1 = a0 + 2 * Math.PI / n;
            g.poly(sector(cx, cy, 0, r, a0, a1), ol ? { c: K, w: OW(P) } : null, true, ol ? WHITE : SPECTRUM[i % 7]);
            if (ol) { const am = (a0 + a1) / 2, [x, y] = pol(cx, cy, r * 0.68, am); g.text(names[i % 7], x, y, { size: Math.min(3.4 * u, r * 0.09), align: 'center', rot: am * 180 / Math.PI + 90, c: P.textCol }); }
          }
          g.circle(cx, cy, r + 1.5, cutO(P)); holeMark(g, cx, cy);
          return '';
        });

      /* ---------- 807 thaumatrope ---------- */
      // little pictures in a disc of radius r; both halves are drawn upright
      const THAU = {
        bird: [(g, P, cx, cy, r, ol) => {
          const o = { c: K, w: ol ? OW(P) : 0.45, join: 'round' }, f = c => (ol ? WHITE : c);
          g.ellipse(cx, cy + r * 0.12, r * 0.3, r * 0.22, 0, o, f('#f2c230'));
          g.circle(cx + r * 0.26, cy - r * 0.1, r * 0.15, o, f('#f2c230'));
          g.poly([[cx + r * 0.4, cy - r * 0.12], [cx + r * 0.52, cy - r * 0.06], [cx + r * 0.39, cy - r * 0.02]], o, true, f('#e07b1a'));
          g.circle(cx + r * 0.3, cy - r * 0.13, r * 0.03, null, K);
          g.ellipse(cx - r * 0.04, cy + r * 0.1, r * 0.17, r * 0.1, -0.3, o, f('#e3a91f'));
          g.poly([[cx - r * 0.28, cy + r * 0.1], [cx - r * 0.5, cy], [cx - r * 0.46, cy + r * 0.2]], o, true, f('#e3a91f'));
          g.lines([[cx - r * 0.05, cy + r * 0.33, cx - r * 0.05, cy + r * 0.45], [cx + r * 0.08, cy + r * 0.33, cx + r * 0.08, cy + r * 0.45]], o);
        }, (g, P, cx, cy, r, ol) => {
          const o = { c: K, w: ol ? OW(P) : 0.6 }, top = cy - r * 0.62, base = cy + r * 0.47, w = r * 0.62;
          g.poly(arcPts(cx, top + w, w, Math.PI, 2 * Math.PI, 30), o, false);
          const segs = []; for (let i = 0; i <= 8; i++) { const x = cx - w + i * 2 * w / 8, dy = Math.sqrt(Math.max(0, w * w - (x - cx) ** 2)); segs.push([x, top + w - dy, x, base]); }
          g.lines(segs, o);
          g.rect(cx - w - r * 0.05, base, 2 * w + r * 0.1, r * 0.08, o, ol ? WHITE : '#8d6e63');
          g.line(cx - w * 0.85, cy + r * 0.33, cx + w * 0.85, cy + r * 0.33, o);
          g.circle(cx, top - r * 0.06, r * 0.06, o);
        }],
        fish: [(g, P, cx, cy, r, ol) => {
          const o = { c: K, w: ol ? OW(P) : 0.45, join: 'round' }, f = c => (ol ? WHITE : c);
          g.poly([[cx - r * 0.18, cy + r * 0.05], [cx - r * 0.38, cy - r * 0.1], [cx - r * 0.38, cy + r * 0.2]], o, true, f('#f08a24'));
          g.ellipse(cx + r * 0.04, cy + r * 0.05, r * 0.25, r * 0.15, 0, o, f('#f08a24'));
          g.circle(cx + r * 0.17, cy + r * 0.01, r * 0.03, null, K);
        }, (g, P, cx, cy, r, ol) => {
          const o = { c: K, w: ol ? OW(P) : 0.6 }, br = r * 0.55;
          if (!ol) g.poly(arcPts(cx, cy, br, 0.2, Math.PI - 0.2, 30), null, true, '#cfe9f7');
          g.poly(arcPts(cx, cy, br, -0.95, Math.PI + 0.95, 50), o, false);
          g.line(...pol(cx, cy, br, 0.2), ...pol(cx, cy, br, Math.PI - 0.2), { c: '#3a87c8', w: 0.4 });
          g.ellipse(cx, cy + br * 0.98, br * 0.5, br * 0.08, 0, o, ol ? WHITE : '#d7ccc8');
        }],
        flower: [(g, P, cx, cy, r, ol) => {
          const o = { c: K, w: ol ? OW(P) : 0.45 }, f = c => (ol ? WHITE : c), hy = cy - r * 0.35;
          g.line(cx, hy, cx, cy + r * 0.05, { c: ol ? K : '#2e7d32', w: ol ? OW(P) : 0.9 });
          g.ellipse(cx + r * 0.1, cy - r * 0.12, r * 0.1, r * 0.04, -0.5, o, f('#43a047'));
          for (let i = 0; i < 6; i++) { const [x, y] = pol(cx, hy, r * 0.12, i * Math.PI / 3); g.circle(x, y, r * 0.09, o, f('#ec407a')); }
          g.circle(cx, hy, r * 0.07, o, f('#fdd835'));
        }, (g, P, cx, cy, r, ol) => {
          const o = { c: K, w: ol ? OW(P) : 0.5, join: 'round' };
          const pts = smooth([[cx - r * 0.12, cy + r * 0.02], [cx - r * 0.26, cy + r * 0.2], [cx - r * 0.24, cy + r * 0.42], [cx - r * 0.14, cy + r * 0.55], [cx + r * 0.14, cy + r * 0.55], [cx + r * 0.24, cy + r * 0.42], [cx + r * 0.26, cy + r * 0.2], [cx + r * 0.12, cy + r * 0.02]], false);
          g.poly(pts, o, true, ol ? WHITE : '#5c6bc0');
          g.line(cx - r * 0.2, cy + r * 0.3, cx + r * 0.2, cy + r * 0.3, { c: ol ? K : '#c5cae9', w: 0.5 });
        }],
        blank: [() => {}, () => {}],
      };
      defTemplate(807, 'thaumatrope', 'Thaumatrope', CAT,
        'A Victorian toy (John Paris, England, 1825): a disc with a picture on each side; spin it on two strings and the two pictures become one: the bird is in its cage. Bird and cage, fish and bowl, flower and vase, or blank discs to draw your own.',
        HEAD('Thaumatrope').concat([pSel('thPair', 'Pictures', 'bird', [['bird', 'Bird and cage'], ['fish', 'Fish and bowl'], ['flower', 'Flower and vase'], ['blank', 'Blank, draw your own']]), pLen('thD', 'Disc diameter', 80, 40, 120, 1), LOOK, CUT, ANS]),
        (g, P, A) => {
          const R = sheet(g, P, A, { say: 'Cut out the shape around both discs. Fold it along the red line so the pictures are on the outside, and glue the halves together. Make a hole at each black dot and tie a string through each. Twirl the strings between your fingers so the disc spins fast.', answer: 'Your eye keeps each picture for a moment after it has gone, so when the two sides flash by quickly, you see both at once.' });
          const pair = THAU[P.thPair] || THAU.bird, r = Math.min(P.thD / 2, R.h / 4 - 2, R.w / 2 - 12), cx = R.x + R.w / 2, fy = R.y + R.h / 2, ol = outline(P);
          [fy - r, fy + r].forEach((cy, i) => {
            g.circle(cx, cy, r, { c: K, w: 0.3 }, WHITE);
            pair[i](g, P, cx, cy, r, ol);
            if (P.thPair === 'blank') g.text(i ? 'Picture 1' : 'Picture 2', cx, cy - r * 0.8, { size: 3 * U(A), align: 'center', c: '#9a9a9a' });
          });
          // the outline to cut: both discs and the string tabs
          const cutPts = arcPts(cx, fy - r, r + 1.5, Math.PI * 0.75, Math.PI * 2.25, 60).concat(arcPts(cx, fy + r, r + 1.5, -Math.PI * 0.25, Math.PI * 1.25, 60));
          g.poly(cutPts, cutO(P), true);
          g.line(cx - r * 0.72, fy, cx + r * 0.72, fy, FOLD);
          [-1, 1].forEach(s => { g.dots([[cx + s * r * 0.85, fy - r * 0.2], [cx + s * r * 0.85, fy + r * 0.2]], 0.8, K); });
          return '';
        });

      /* ---------- animation frames shared by the phenakistiscope, zoetrope and flip book ---------- */
      // draws frame t (0..1) of an animation in the box (x, y, w, h)
      function animFrame(g, P, kind, t, x, y, w, h, ol) {
        const o = { c: K, w: ol ? OW(P) : 0.45, cap: 'round', join: 'round' }, s = Math.min(w, h);
        if (kind === 'ball') {
          const ground = y + h * 0.92, hgt = Math.abs(Math.cos(Math.PI * t)), rad = s * 0.13, sq = hgt < 0.15 ? 1 - (0.15 - hgt) * 2 : 1;
          g.line(x + w * 0.1, ground, x + w * 0.9, ground, { c: K, w: 0.3 });
          g.ellipse(x + w / 2, ground - rad * sq - (h * 0.84 - 2 * rad) * hgt, rad / sq, rad * sq, 0, o, ol ? WHITE : '#e53935');
          return;
        }
        if (kind === 'jumper') {
          const ph = Math.sin(2 * Math.PI * t), up = Math.max(0, ph), crouch = Math.max(0, -ph), ground = y + h * 0.93, u = h * 0.2;
          const hip = [x + w / 2, ground - u * (2 - 0.7 * crouch) - up * u * 1.4], knee = [hip[0] + u * 0.45 * crouch, hip[1] + u * (1 - 0.25 * crouch)];
          const foot = [x + w / 2, Math.min(ground, hip[1] + u * 2)], neck = [hip[0] - u * 0.25 * crouch, hip[1] - u * 1.4], head = [neck[0], neck[1] - u * 0.45];
          const arm = up > 0 ? [[neck[0] - u * 0.7, neck[1] - u * 0.6 * up], [neck[0] + u * 0.7, neck[1] - u * 0.6 * up]] : [[neck[0] - u * 0.5, neck[1] + u * 0.7], [neck[0] + u * 0.6, neck[1] + u * 0.6]];
          g.line(x + w * 0.1, ground, x + w * 0.9, ground, { c: K, w: 0.3 });
          g.lines([[...hip, ...knee], [...knee, foot[0] - u * 0.2, foot[1]], [...hip, knee[0] - u * 0.2, knee[1]], [knee[0] - u * 0.2, knee[1], foot[0] + u * 0.15, foot[1]], [...hip, ...neck], [...neck, ...arm[0]], [...neck, ...arm[1]]], { c: K, w: Math.max(0.6, s * 0.03), cap: 'round', abs: true });
          g.circle(...head, u * 0.36, o, ol ? WHITE : '#f1c9a5');
          return;
        }
      }
      const ANIM = pSel('anim', 'Animation', 'ball', [['ball', 'Bouncing ball'], ['jumper', 'Jumping person'], ['blank', 'Blank frames, draw your own']]);

      /* ---------- 808 phenakistiscope ---------- */
      defTemplate(808, 'phenakistiscope', 'Phenakistiscope', CAT,
        'From Joseph Plateau (Belgium, 1832): a spinning disc with slits; look through the slits at a mirror and the pictures move. A bouncing ball, a jumping person, or blank frames to draw your own.',
        HEAD('Phenakistiscope').concat([ANIM, pInt('phN', 'Frames', 12, 8, 16), pLen('phD', 'Disc diameter', 170, 100, 200, 1), LOOK, CUT, ANS]),
        (g, P, A) => {
          const R = sheet(g, P, A, { say: 'Glue the disc on black card and cut it out, slits too. Push a pencil through the centre. Stand in front of a mirror with the pictures facing the mirror, look through the slits and spin the disc.', answer: 'Each slit shows you one picture for a moment; the next slit shows the next picture in the same place. Your brain joins them into movement.' });
          const r = Math.min(P.phD / 2, R.w / 2 - 2, R.h / 2 - 2), cx = R.x + R.w / 2, cy = R.y + R.h / 2, n = P.phN, ol = outline(P), fr = r * Math.sin(Math.PI / n) * 0.62;
          g.circle(cx, cy, r, { c: K, w: 0.3 }, ol ? WHITE : '#fbf6ea');
          for (let i = 0; i < n; i++) {
            const a = -Math.PI / 2 + i * 2 * Math.PI / n, [fx, fy] = pol(cx, cy, r * 0.56, a);
            g.c.save(); g.c.translate(fx, fy); g.c.rotate(a + Math.PI / 2);
            if (P.anim === 'blank') g.rect(-fr, -r * 0.24, 2 * fr, r * 0.46, { c: '#9a9a9a', w: 0.25 });
            else animFrame(g, P, P.anim, i / n, -fr, -r * 0.24, 2 * fr, r * 0.46, ol);
            g.c.restore();
            const sa = a + Math.PI / n, w = 1.6 / r;
            g.poly(sector(cx, cy, r * 0.82, r, sa - w, sa + w, 3), { c: K, w: 0.25 }, true, '#555555');
          }
          g.circle(cx, cy, r + 1.5, cutO(P)); holeMark(g, cx, cy);
          return '';
        });

      /* ---------- 809 zoetrope ---------- */
      defTemplate(809, 'zoetrope', 'Zoetrope', CAT,
        'After William Horner (England, 1834): a picture strip inside a slotted paper drum; spin the drum and look through the slots. A bouncing ball, a jumping person or blank frames; two pages: drum band and base, then the picture strip.',
        HEAD('Zoetrope').concat([ANIM, pInt('zoN', 'Frames', 12, 8, 16), pLen('zoC', 'Drum round (length of the strip)', 300, 200, 420, 5), LOOK, CUT, ANS]),
        (g, P, A, local) => {
          const n = P.zoN, C = P.zoC, u = U(A), ol = outline(P);
          const R = sheet(g, P, A, local ? { say: 'Cut out the picture strips and glue them end to end. Put the strip inside the drum, pictures facing in, at the bottom. Cut out the base from card and fold up its tabs.', sub: '(picture strip and base)' } : { say: 'Cut out the band pieces, slits too, and glue them end to end into a ring. Glue the ring around the base from page 2, using its tabs. Push a pencil through the centre, spin the drum and look through the slits.', answer: 'Through each slit you see one picture for an instant, then the next one in the same place; your brain joins them into movement.' });
          const pieces = Math.max(1, Math.ceil(C / (R.w - 12))), L = C / pieces, fw = C / n;
          if (local) {
            const fh = Math.min(fw * 0.9, 34), gap = 6;
            for (let p = 0; p < pieces; p++) {
              const x = R.x, y = R.y + p * (fh + gap + 4);
              g.rect(x, y, L, fh, cutO(P));
              for (let f = 0; f < n; f++) {
                const fx = f * fw - p * L; if (fx < -0.01 || fx >= L - 0.01) continue;
                g.line(x + fx, y, x + fx, y + fh, { c: '#c8c8c8', w: 0.15 });
                if (P.anim !== 'blank') animFrame(g, P, P.anim, f / n, x + fx + 1, y + 1, fw - 2, fh - 2, ol);
              }
              if (p < pieces - 1) g.rect(x + L, y, 8, fh, { c: '#b0b0b0', w: 0.2, dash: [1, 1] });
            }
            const by = R.y + pieces * (fh + gap + 4) + 4, dr = C / Math.PI / 2, rest = R.y + R.h - by;
            if (dr + 8 < rest / 2) {
              const cx = R.x + R.w / 2, cy = by + rest / 2;
              g.circle(cx, cy, dr, { c: K, w: 0.3 }, ol ? WHITE : '#dddddd');
              const tabs = 16; for (let i = 0; i < tabs; i++) { const a0 = i * 2 * Math.PI / tabs, a1 = a0 + 2 * Math.PI / tabs * 0.8; g.poly([pol(cx, cy, dr, a0), pol(cx, cy, dr + 7, a0 + 0.04), pol(cx, cy, dr + 7, a1 - 0.04), pol(cx, cy, dr, a1)], cutO(P), false); }
              holeMark(g, cx, cy);
            } else g.text(TX('Base: a circle {1} across, cut from card.', lenTxt(2 * dr, P)), R.x, by + 4 * u, { size: 3.2 * u, c: P.textCol, free: true });
            return '';
          }
          const bh = Math.min(60, fw * 1.6 + 40), slitW = 2.2, sh = bh * 0.45;
          for (let p = 0; p < pieces; p++) {
            const x = R.x, y = R.y + p * (bh + 6);
            g.rect(x, y, L, bh, { c: K, w: 0.3 }, ol ? WHITE : '#222222');
            for (let f = 0; f < n; f++) { const sx = f * fw + fw / 2 - p * L; if (sx < 0 || sx > L) continue; g.rect(x + sx - slitW / 2, y + 3, slitW, sh, null, WHITE); }
            g.rect(x, y, L, bh, cutO(P));
            if (p < pieces - 1) { g.rect(x + L, y, 8, bh, { c: '#b0b0b0', w: 0.2, dash: [1, 1] }); g.text('Glue', x + L + 4, y + bh / 2, { size: 2.6 * u, align: 'center', rot: 90, c: '#9a9a9a' }); }
          }
          return '';
        }, { pages: () => 2 });

      /* ---------- 810 flip book ---------- */
      defTemplate(810, 'flip-book', 'Flip book', CAT,
        'Numbered frames of a ready-made animation, or blank frames to draw your own. Cut out the frames, stack them in order and staple along the shaded edge, then flip. More frames run over more pages.',
        HEAD('Flip book').concat([ANIM, pInt('fbFrames', 'Frames', 24, 8, 72), pLen('fbW', 'Frame width', 60, 35, 90, 1), LOOK, CUT, ANS]),
        (g, P, A, local) => {
          const u = U(A), R = sheet(g, P, A, local ? {} : { say: 'Cut out the frames along the dashed lines. Stack them with frame 1 on top and the numbers lined up, and staple through the grey edge. Hold the stapled edge and flip the pages with your thumb.', answer: 'Each page is a little different from the one before. When they flash past quickly, your brain joins them into one moving picture.' });
          const W = Math.min(P.fbW, R.w), H = W * 0.62, gap = 2.5, cols = Math.max(1, Math.floor((R.w + gap) / (W + gap))), rows = Math.max(1, Math.floor((R.h + gap) / (H + gap))), per = cols * rows, ol = outline(P);
          const x0 = R.x + (R.w - cols * (W + gap) + gap) / 2;
          for (let k = 0; k < per; k++) {
            const f = local * per + k; if (f >= P.fbFrames) break;
            const x = x0 + (k % cols) * (W + gap), y = R.y + Math.floor(k / cols) * (H + gap), sw = W * 0.22;
            g.rect(x, y, sw, H, null, '#e6e6e6');
            g.text(String(f + 1), x + sw / 2, y + H - 2.5, { size: 3 * u, align: 'center', c: '#6b6b6b', free: true });
            if (P.anim !== 'blank') animFrame(g, P, P.anim, f / P.fbFrames * 2 % 1, x + sw + 1, y + 1, W - sw - 2, H - 2, ol);
            g.rect(x, y, W, H, cutO(P));
          }
          return '';
        }, {
          pages: P => {
            // same layout sums as the drawing, on a typical page: worked out from the frame count and size (A4 portrait)
            const W = P.fbW, H = W * 0.62, cols = Math.max(1, Math.floor((182 + 2.5) / (W + 2.5))), rows = Math.max(1, Math.floor((215 + 2.5) / (H + 2.5)));
            return Math.max(1, Math.min(9, Math.ceil(P.fbFrames / (cols * rows))));
          }
        });

      /* ---------- 811 barrier grid (scanimation) ---------- */
      function bgFrame(g, P, f, n, B) {
        const cx = B.x + B.w / 2, cy = B.y + B.h / 2, s = Math.min(B.w, B.h) * 0.4, t = f / n;
        if (P.bgPic === 'wheel') {
          g.circle(cx, cy, s, { c: K, w: s * 0.08, abs: true });
          const segs = []; for (let i = 0; i < 4; i++) { const a = t * Math.PI / 4 + i * Math.PI / 4; segs.push([...pol(cx, cy, s, a), ...pol(cx, cy, s, a + Math.PI)]); }
          g.lines(segs, { c: K, w: s * 0.07, abs: true }); g.circle(cx, cy, s * 0.15, null, K);
        } else if (P.bgPic === 'heart') {
          const k = s * (0.75 + 0.25 * Math.sin(2 * Math.PI * t)), pts = [];
          for (let i = 0; i < 60; i++) { const a = i / 60 * 2 * Math.PI, x = 16 * Math.sin(a) ** 3, y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a); pts.push([cx + x / 17 * k, cy - y / 17 * k]); }
          g.poly(pts, null, true, K);
        } else {
          const hgt = Math.abs(Math.cos(Math.PI * t)), r = s * 0.25;
          g.circle(cx, cy + s - r - (2 * s - 2 * r) * hgt, r, null, K);
          g.rect(cx - s, cy + s, 2 * s, s * 0.06, null, K);
        }
      }
      defTemplate(811, 'barrier-grid', 'Barrier-grid animation', CAT,
        'Scanimation, after Rufus Seder (USA, 2000s): a striped picture and a clear sheet of black bars. Slide the bars across the picture and it moves. A turning wheel, a beating heart or a bouncing ball.',
        HEAD('Barrier-grid animation').concat([pSel('bgPic', 'Picture', 'wheel', [['wheel', 'Turning wheel'], ['heart', 'Beating heart'], ['ball', 'Bouncing ball']]), pInt('bgN', 'Frames', 4, 3, 6), pLen('bgSlit', 'Slit width', 1, 0.6, 2, 0.1), ANS]),
        (g, P, A, local) => {
          const R = sheet(g, P, A, local ? { say: 'Print this page on clear film (an overhead transparency). Lay it on the picture with the red marks together, and slide it slowly sideways.', sub: '(bars to print on film)' } : { say: 'Print page 2 on clear film and lay it on this picture. Slide it slowly sideways and the picture moves.', answer: 'The picture holds several frames cut into thin stripes. The bars hide all of them but one; as you slide the bars, the next frame shows through, then the next.' });
          const n = P.bgN, w = P.bgSlit, per = n * w, side = Math.min(R.w, R.h, A.h * 0.6), B = { x: R.x + (R.w - side) / 2, y: R.y + (R.h - side) / 2, w: side, h: side }, cnt = Math.floor(B.w / per);
          if (local) {
            for (let k = 0; k < cnt; k++) g.rect(B.x + k * per + w, B.y, per - w, B.h, null, K);
          } else {
            for (let f = 0; f < n; f++) {
              g.c.save(); g.c.beginPath();
              for (let k = 0; k < cnt; k++) g.c.rect(B.x + k * per + f * w, B.y, w, B.h);
              g.c.clip(); bgFrame(g, P, f, n, B); g.c.restore();
            }
          }
          g.rect(B.x, B.y, cnt * per, B.h, { c: '#9a9a9a', w: 0.2 });
          [[B.x, B.y], [B.x + cnt * per, B.y], [B.x, B.y + B.h], [B.x + cnt * per, B.y + B.h]].forEach(([x, y]) => g.lines([[x - 4, y, x + 4, y], [x, y - 4, x, y + 4]], { c: RED, w: 0.25 }));
          return '';
        }, { pages: () => 2 });

      /* ================= Depth and 3-D ================= */
      const v3 = {
        sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
        dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
        norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
      };
      const inPoly = (x, y, pts) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };

      /* ---------- 812 anamorphic hole or step ---------- */
      defTemplate(812, 'anamorphic-hole', 'Hole in the page', CAT,
        'An anamorphic drawing: a pit in the page, or a block standing on it, drawn for one eye at one spot. Lay the sheet on a table and look from the point given on the sheet. A finished version, or one to trace and colour.',
        HEAD('Hole in the page').concat([pSel('ahKind', 'Picture', 'hole', [['hole', 'A pit in the page'], ['step', 'A block standing on the page']]), pSel('ahMode', 'Version', 'finished', [['finished', 'Finished, shaded'], ['trace', 'Outlines to colour']]), pLen('ahEyeH', 'Eye height above the table', 260, 150, 450, 5), pLen('ahEyeD', 'Eye in front of the drawing', 140, 60, 300, 5), pCol('c1', 'Colour', '#d98c3a'), ANS]),
        (g, P, A) => {
          const u = U(A), hole = P.ahKind === 'hole', W = 60, Dp = hole ? 60 : 30, y0 = 8;
          // scene in mm at scale 1: x right, y up the page from the bottom of the drawing, z up; eye at (0, -d, h)
          let eh = P.ahEyeH, ed = P.ahEyeD;
          const prj = ([x, y, z]) => { const t = eh / (eh - z); return [x * t, -ed + t * (y + ed)]; };
          const box = [];
          for (const x of [-W / 2, W / 2]) for (const y of [y0, y0 + W]) for (const z of [0, hole ? -Dp : Dp]) box.push(prj([x, y, z]));
          const maxX = Math.max(...box.map(p => Math.abs(p[0]))), maxY = Math.max(...box.map(p => p[1]));
          const k = Math.min(A.w / 2 / (maxX + 6), (A.h * 0.55) / (maxY + 6));
          const R0 = sheet(g, P, A, {
            say: TX('Lay the sheet flat on a table, the bottom edge towards you. Close one eye and look from {1} above the table and {2} in front of the star. Move your head slowly until the picture stands out.', lenTxt(Math.round(eh * k / 5) * 5, P), lenTxt(Math.round(ed * k / 5) * 5, P)),
            answer: 'The drawing is flat. It is stretched so that, from that one spot, it gives your eye exactly the picture a real pit or block would. From anywhere else it looks strange.'
          });
          const ox = R0.x + R0.w / 2, oy = R0.y + R0.h - 4, map = ([x, y]) => [ox + x * k, oy - y * k], P3 = p => map(prj(p));
          const tr = P.ahMode === 'trace', o = { c: K, w: tr ? 0.5 : 0.3, join: 'round' };
          const fc = c => (tr ? null : c), col = P.c1;
          // the star: where the viewer's eye is in front of
          g.poly(Array.from({ length: 10 }, (_, i) => pol(ox, oy + 1, i % 2 ? 1.2 : 3, -Math.PI / 2 + i * Math.PI / 5)), null, true, RED);
          const xs = [-W / 2, W / 2], ya = y0, yb = y0 + W;
          if (hole) {
            const top = [[-W / 2, ya, 0], [W / 2, ya, 0], [W / 2, yb, 0], [-W / 2, yb, 0]].map(P3);
            g.c.save(); g.c.beginPath(); g.c.moveTo(...top[0]); top.slice(1).forEach(p => g.c.lineTo(...p)); g.c.closePath(); g.c.clip();
            const z = -Dp, n = 6;
            // floor checker
            for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
              const x0 = -W / 2 + i * W / n, x1 = x0 + W / n, q0 = ya + j * W / n, q1 = q0 + W / n;
              g.poly([[x0, q0, z], [x1, q0, z], [x1, q1, z], [x0, q1, z]].map(P3), tr ? { c: K, w: 0.3 } : null, true, tr ? null : ((i + j) % 2 ? mix(col, '#000000', 0.35) : mix(col, '#ffffff', 0.25)));
            }
            // far wall and the two side walls, with brick lines
            const walls = [[[[-W / 2, yb, 0], [W / 2, yb, 0], [W / 2, yb, z], [-W / 2, yb, z]], mix(col, '#ffffff', 0.1)], [[[-W / 2, ya, 0], [-W / 2, yb, 0], [-W / 2, yb, z], [-W / 2, ya, z]], mix(col, '#000000', 0.2)], [[[W / 2, ya, 0], [W / 2, yb, 0], [W / 2, yb, z], [W / 2, ya, z]], mix(col, '#000000', 0.45)]];
            walls.forEach(([q, c]) => {
              g.poly(q.map(P3), o, true, fc(c));
              const segs = []; for (let s = 1; s < 6; s++) { const zz = z * s / 6, a = v3.add(q[0], v3.mul(v3.sub(q[3], q[0]), s / 6)), b = v3.add(q[1], v3.mul(v3.sub(q[2], q[1]), s / 6)); segs.push([...P3(a), ...P3(b)]); void zz; }
              g.lines(segs, { c: tr ? '#9a9a9a' : mix(c, '#000000', 0.3), w: 0.25 });
            });
            g.c.restore();
            g.poly(top, { c: K, w: 0.6 }, true);
          } else {
            const z = Dp, B = [[-W / 2, ya, 0], [W / 2, ya, 0], [W / 2, yb, 0], [-W / 2, yb, 0]], T = B.map(p => [p[0], p[1], z]);
            if (!tr) g.poly([B[1], [W / 2 + Dp * 0.8, ya + Dp * 0.4, 0], [W / 2 + Dp * 0.8, yb + Dp * 0.4, 0], B[2]].map(P3), null, true, '#d6d6d6');
            g.poly([B[0], B[1], T[1], T[0]].map(P3), o, true, fc(mix(col, '#000000', 0.15)));
            g.poly([B[1], B[2], T[2], T[1]].map(P3), o, true, fc(mix(col, '#000000', 0.4)));
            g.poly([B[0], B[3], T[3], T[0]].map(P3), o, true, fc(mix(col, '#000000', 0.25)));
            g.poly(T.map(P3), o, true, fc(mix(col, '#ffffff', 0.3)));
          }
          return '';
        });

      /* ---------- 813 random-dot stereogram ---------- */
      const RDS_SHAPES = {
        square: (x, y) => Math.abs(x) < 0.32 && Math.abs(y) < 0.32,
        circle: (x, y) => x * x + y * y < 0.14,
        heart: (x, y) => { const X = x * 2.4, Y = -y * 2.4 + 0.25; return (X * X + Y * Y - 1) ** 3 - X * X * Y ** 3 < 0; },
        star: (() => { const pts = Array.from({ length: 10 }, (_, i) => pol(0, 0.03, i % 2 ? 0.18 : 0.45, -Math.PI / 2 + i * Math.PI / 5)); return (x, y) => inPoly(x, y, pts); })(),
      };
      defTemplate(813, 'random-dot-stereogram', 'Random-dot stereogram', CAT,
        'After Béla Julesz (1959) and Christopher Tyler (1979): a page of random dots with a shape hidden in depth. Look "through" the page until the two dots on top become three, and a square, circle, heart or star floats up. Choose the shape, dot size and pattern number.',
        HEAD('Hidden in the dots').concat([pSel('rdShape', 'Hidden shape', 'heart', [['square', 'Square'], ['circle', 'Circle'], ['heart', 'Heart'], ['star', 'Star']]), pLen('rdDot', 'Dot size', 0.9, 0.6, 2, 0.1), pLen('rdPeriod', 'Repeat width', 24, 16, 32, 0.5), SEED, ANS]),
        (g, P, A) => {
          const R = sheet(g, P, A, { say: 'Hold the page close to your nose and let your eyes relax, as if looking through it. Move it slowly away. When the two black dots at the top turn into three, keep looking: a shape floats up out of the dots.', answer: 'Each eye sees a slightly different part of the pattern. Where the repeat is a little shorter, your brain puts those dots nearer, and the hidden shape stands out. It can take a few tries; some people cannot see it at all.' });
          const ds = P.rdDot, u = U(A), top = 9 * u, nx = Math.min(240, Math.floor(R.w / ds)), ny = Math.min(300, Math.floor((R.h - top) / ds));
          const p = Math.max(8, Math.round(P.rdPeriod / ds)), sh = Math.max(2, Math.round(p * 0.12)), fn = RDS_SHAPES[P.rdShape] || RDS_SHAPES.heart;
          const x0 = R.x + (R.w - nx * ds) / 2, y0 = R.y + top + (R.h - top - ny * ds) / 2, rng = makeRng(P.seed), row = new Uint8Array(nx);
          const aspect = nx / ny;
          for (let j = 0; j < ny; j++) {
            for (let i = 0; i < nx; i++) {
              const xn = (i / nx - 0.5) * aspect, yn = j / ny - 0.5, sep = p - (fn(xn, yn) ? sh : 0);
              row[i] = i < sep ? (rng() < 0.5 ? 1 : 0) : row[i - sep];
            }
            for (let i = 0; i < nx;) { if (!row[i]) { i++; continue; } let e = i; while (e < nx && row[e]) e++; g.rect(x0 + i * ds, y0 + j * ds, (e - i) * ds + 0.02, ds + 0.02, null, K); i = e; }
          }
          const cx = x0 + nx * ds / 2;
          g.dots([[cx - p * ds / 2, y0 - top / 2], [cx + p * ds / 2, y0 - top / 2]], 1.6, K);
          return '';
        });

      /* ---------- 814 Ames room ---------- */
      // the room as you see it: a box x -60..60, y 100..190 (away from the eye), z -40..40 (floor to top), eye at the origin.
      // Every point is moved along its line of sight by f(p) = p / (1 + n.p): the eye sees exactly the same picture.
      const AMES = (() => {
        const n = 1 / 180, f = ([x, y, z]) => { const s = 1 / (1 + n * x); return [x * s, y * s, z * s]; };
        const X0 = -60, X1 = 60, Y0 = 100, Y1 = 190, Z0 = -40, Z1 = 40;
        // faces: corners in the order that unfolds them seen from inside the room
        const faces = {
          floor: [[X0, Y1, Z0], [X1, Y1, Z0], [X1, Y0, Z0], [X0, Y0, Z0]],
          back: [[X0, Y1, Z1], [X1, Y1, Z1], [X1, Y1, Z0], [X0, Y1, Z0]],
          left: [[X0, Y0, Z1], [X0, Y1, Z1], [X0, Y1, Z0], [X0, Y0, Z0]],
          right: [[X1, Y1, Z1], [X1, Y0, Z1], [X1, Y0, Z0], [X1, Y1, Z0]],
        };
        // unfold a face: 2-D coordinates (right, down) as seen from inside
        const frame = c => {
          const C = c.map(f), o = C[0], uu = v3.norm(v3.sub(C[1], C[0])), nn = v3.norm(v3.cross(v3.sub(C[1], C[0]), v3.sub(C[3], C[0]))), dd = v3.cross(nn, uu);
          return q => { const d = v3.sub(f(q), o); return [v3.dot(d, uu), v3.dot(d, dd)]; };
        };
        // the eye, measured from the floor as it stands on the table
        const F = faces.floor.map(f), fn = v3.norm(v3.cross(v3.sub(F[1], F[0]), v3.sub(F[3], F[0]))), hgt = Math.abs(v3.dot(F[0], fn));
        const foot = v3.add([0, 0, 0], v3.mul(fn, -v3.dot([0, 0, 0], fn) + v3.dot(F[0], fn))), mid = v3.mul(v3.add(F[2], F[3]), 0.5);
        const ff = frame(faces.floor), fm = ff([0, Y0, Z0]), fo = (() => { const d = v3.sub(foot, F[0]); const C = F, uu = v3.norm(v3.sub(C[1], C[0])), dd = v3.cross(fn, uu); return [v3.dot(d, uu), v3.dot(d, dd)]; })();
        void mid; void fm;
        // the eye is found from its distances to the two front corners of the floor (marked 1 and 2)
        const ea = ff([X0, Y0, Z0]), eb = ff([X1, Y0, Z0]);
        return { n, f, faces, frame, X0, X1, Y0, Y1, Z0, Z1, eyeH: hgt, eyeA: Math.hypot(fo[0] - ea[0], fo[1] - ea[1]), eyeB: Math.hypot(fo[0] - eb[0], fo[1] - eb[1]), cornA: ea, cornB: eb, eyeAt: fo };
      })();
      function amesPiece(g, P, which, ox, oy, k, tabs) {
        const M = AMES, fr = M.frame(M.faces[which]), T = q => { const [a, b] = fr(q); return [ox + a * k, oy + b * k]; }, c = M.faces[which];
        const o = { c: K, w: 0.35, join: 'round' }, ol = outline(P);
        const corners = c.map(T);
        g.poly(corners, o, true, ol ? WHITE : (which === 'floor' ? WHITE : P.c2));
        // apparent grid: floor checker, walls a skirting line and a window
        const lerp3 = (a, b, t) => v3.add(a, v3.mul(v3.sub(b, a), t));
        const at = (s, t) => lerp3(lerp3(c[0], c[1], s), lerp3(c[3], c[2], s), t);
        if (which === 'floor') {
          const nx = 8, ny = 6;
          for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if ((i + j) % 2 === 0) g.poly([at(i / nx, j / ny), at((i + 1) / nx, j / ny), at((i + 1) / nx, (j + 1) / ny), at(i / nx, (j + 1) / ny)].map(T), ol ? { c: K, w: 0.3 } : null, true, ol ? null : P.c1);
          { const cx0 = (M.cornA[0] + M.cornB[0]) / 2, cy0 = (M.cornA[1] + M.cornB[1]) / 2;
            [[M.cornA, '1'], [M.cornB, '2']].forEach(([m, t]) => { const X = ox + m[0] * k, Y = oy + m[1] * k, dx = m[0] - cx0, dy = m[1] - cy0 + (M.eyeAt[1] - cy0) * 0.3, l = Math.hypot(dx, dy) || 1;
              g.circle(X, Y, 1.1, null, RED); g.text(t, X + dx / l * 3.5, Y + dy / l * 3.5 + 1.3, { size: 3.6, align: 'center', bold: true, c: RED, free: true }); }); }
          if (ol) { for (let i = 1; i < nx; i++) g.line(...T(at(i / nx, 0)), ...T(at(i / nx, 1)), { c: K, w: 0.3 }); for (let j = 1; j < ny; j++) g.line(...T(at(0, j / ny)), ...T(at(1, j / ny)), { c: K, w: 0.3 }); }
        } else {
          g.poly([at(0, 0.9), at(1, 0.9), at(1, 1), at(0, 1)].map(T), { c: K, w: 0.25 }, true, ol ? WHITE : mix(P.c2, '#000000', 0.3));
          if (which === 'back') g.poly([at(0.35, 0.2), at(0.65, 0.2), at(0.65, 0.55), at(0.35, 0.55)].map(T), { c: K, w: 0.4 }, true, ol ? WHITE : '#cfe8f7');
          if (which === 'back') { g.line(...T(at(0.5, 0.2)), ...T(at(0.5, 0.55)), { c: K, w: 0.3 }); g.line(...T(at(0.35, 0.375)), ...T(at(0.65, 0.375)), { c: K, w: 0.3 }); }
        }
        // glue tabs on the given edges (index i: edge from corner i to i+1), drawn outwards
        const cx = corners.reduce((s, p) => s + p[0], 0) / 4, cy = corners.reduce((s, p) => s + p[1], 0) / 4;
        tabs.forEach(i => {
          const a = corners[i], b = corners[(i + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
          let nx = -uy, ny = ux; if (nx * ((a[0] + b[0]) / 2 - cx) + ny * ((a[1] + b[1]) / 2 - cy) < 0) { nx = -nx; ny = -ny; }
          const t = 6, ins = Math.min(t, L * 0.2);
          g.poly([a, [a[0] + ux * ins + nx * t, a[1] + uy * ins + ny * t], [b[0] - ux * ins + nx * t, b[1] - uy * ins + ny * t], b], { c: '#8a8a8a', w: 0.25 }, false, null);
          g.line(...a, ...b, { c: RED, w: 0.25, dash: [2, 1.2] });
        });
        g.poly(corners, cutO(P), true);
        return corners;
      }
      const amesBox = (which, tabs) => { const fr = AMES.frame(AMES.faces[which]), pts = AMES.faces[which].map(fr); const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); return { x0: Math.min(...xs) - (tabs ? 7 : 1), y0: Math.min(...ys) - (tabs ? 7 : 1), w: Math.max(...xs) - Math.min(...xs) + (tabs ? 14 : 2), h: Math.max(...ys) - Math.min(...ys) + (tabs ? 14 : 2) }; };
      function personFig(g, P, x, by, h, col) {
        const u = h / 10, o = { c: K, w: 0.35, join: 'round', cap: 'round' }, ol = outline(P);
        g.poly([[x - 1.6 * u, by], [x - 1.1 * u, by - 4.4 * u], [x - 1.9 * u, by - 4.6 * u], [x - 1.6 * u, by - 7.6 * u], [x + 1.6 * u, by - 7.6 * u], [x + 1.9 * u, by - 4.6 * u], [x + 1.1 * u, by - 4.4 * u], [x + 1.6 * u, by]], o, true, ol ? WHITE : col);
        g.circle(x, by - 8.6 * u, 1.1 * u, o, ol ? WHITE : '#f1c9a5');
        g.rect(x - 2.2 * u, by, 4.4 * u, 1.6 * u, { c: '#8a8a8a', w: 0.25 }, null);
        g.line(x - 2.2 * u, by, x + 2.2 * u, by, { c: RED, w: 0.25, dash: [2, 1.2] });
        g.poly([[x - 2.2 * u, by + 1.6 * u], [x - 2.2 * u, by - 10 * u], [x + 2.2 * u, by - 10 * u], [x + 2.2 * u, by + 1.6 * u]], cutO(P), true);
      }
      defTemplate(814, 'ames-room', 'Ames room', CAT,
        'After Adelbert Ames Jr. (USA, 1946): a model room that looks like an ordinary box through the peep hole, but is really a strange slanting shape, so two equal people look giant and tiny. Two pages of pieces with glue tabs, a checkerboard floor and two figures.',
        HEAD('Ames room').concat([pCol('c1', 'Floor squares', '#2c2c2c'), pCol('c2', 'Wall colour', '#f2e3c0'), pCol('c3', 'Figure colour', '#c0392b'), LOOK, CUT, ANS]),
        (g, P, A, local) => {
          const u = U(A), M = AMES;
          const R = sheet(g, P, A, local ? { say: 'Cut out the side walls and the two people. Glue the walls to the floor and to the back wall (grey tabs, red dashed fold lines). Fold the tab under each person and stand one in each back corner.', sub: '(page 2)' } : { say: 'Cut out the floor and the back wall. Fold the grey tabs along the red dashed lines.', answer: 'The room is not a box: the left corner is twice as far from you as the right corner, and the walls slope to match. From the peep hole the slanting shapes look square, so your brain decides the people must be different sizes.' });
          // one scale for both pages, from the biggest pieces
          const bF = amesBox('floor', false), bB = amesBox('back', true), bL = amesBox('left', true), bR = amesBox('right', true);
          const k = Math.min(R.w / Math.max(bF.w + 4, bB.w, bL.w + bR.w + 6), (R.h - 4) / (bF.h + bB.h + 8), (R.h - 30 * u) / (Math.max(bL.h, bR.h) + 34));
          if (!local) {
            const fx = R.x + (R.w - bF.w * k) / 2 - bF.x0 * k, fy = R.y + 2 - bF.y0 * k;
            amesPiece(g, P, 'floor', fx, fy, k, []);
            const by0 = R.y + bF.h * k + 8, bx = R.x + (R.w - bB.w * k) / 2 - bB.x0 * k;
            amesPiece(g, P, 'back', bx, by0 - bB.y0 * k, k, [1, 2, 3]);
            return '';
          }
          const lx = R.x - bL.x0 * k, rx = R.x + bL.w * k + 6 - bR.x0 * k, wy = R.y + 2;
          amesPiece(g, P, 'left', lx, wy - bL.y0 * k, k, [2]);
          amesPiece(g, P, 'right', rx, wy - bR.y0 * k, k, [2]);
          const fy = R.y + Math.max(bL.h, bR.h) * k + 6, fh = Math.min(30, (M.Z1 - M.Z0) * 0.75 * 0.55 * k);
          [0, 1].forEach(i => personFig(g, P, R.x + 15 + i * 25, fy + fh * 1.05, fh, P.c3));
          para(g, P, TX('The peep hole: in front of the open front of the room, {1} above the table, {2} from red corner 1 of the floor and {3} from red corner 2. Cut a small hole in a card, stand it there and look in with one eye.', lenTxt(Math.round(M.eyeH * k), P), lenTxt(Math.round(M.eyeA * k), P), lenTxt(Math.round(M.eyeB * k), P)), R.x + 70, fy, R.w - 70, 3.2 * u);
          return '';
        }, { pages: () => 2 });

      /* ---------- 815 hollow-face dragon ---------- */
      defTemplate(815, 'hollow-dragon', 'Hollow-face dragon', CAT,
        'After the paper dragon of Jerry Andrus (USA): our own net. Fold the face so it points away from you, stand it on a table and walk past with one eye closed: the dragon turns its head to follow you. Fold legend included; colour it in or print it coloured.',
        HEAD('Hollow-face dragon').concat([pCol('c1', 'Dragon colour', '#4caf50'), pCol('c2', 'Eye colour', '#fdd835'), LOOK, CUT, ANS]),
        (g, P, A) => {
          const u = U(A), ol = outline(P);
          const R = sheet(g, P, A, { say: 'Cut out along the dashed line. Fold the middle line as a valley fold so the face makes a V pointing away from you, and fold the two side flaps back as mountain folds so the dragon stands up. Put it on a table, stand back, close one eye and move your head slowly from side to side.', answer: 'The face is hollow, but your brain is sure that faces bulge outwards, so it sees the nose pointing at you. When you move, the picture changes the wrong way for a bulging face, so the head seems to turn and follow you.' });
          const legend = 10 * u, B = fitBox({ x: R.x, y: R.y, w: R.w, h: R.h - legend }, 1.5), k = B.w / 150, p = (x, y) => [B.x + x * k, B.y + y * k];
          const o = { c: K, w: ol ? OW(P) : 0.45, join: 'round', cap: 'round' }, f = c => (ol ? WHITE : c), dk = mix(P.c1, '#000000', 0.3);
          // the net: side flaps 0..35 and 115..150, face 35..115; horns on top of the face
          const outlinePts = [[0, 30], [35, 25], [42, 2], [52, 22], [75, 18], [98, 22], [108, 2], [115, 25], [150, 30], [150, 98], [115, 100], [75, 100], [35, 100], [0, 98]];
          g.poly(outlinePts.map(q => p(...q)), null, true, f(P.c1));
          if (!ol) { g.poly([[0, 30], [35, 25], [35, 100], [0, 98]].map(q => p(...q)), null, true, dk); g.poly([[115, 25], [150, 30], [150, 98], [115, 100]].map(q => p(...q)), null, true, dk); }
          // scales
          const sc = []; for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) { const x = 4 + i * 16 + (j % 2) * 8, y = 36 + j * 9; if (x > 32 && x < 118) continue; sc.push([x, y]); }
          sc.forEach(([x, y]) => g.poly(arcPts(...p(x, y), 3.2 * k, 0, Math.PI, 8), { c: ol ? K : mix(P.c1, '#000000', 0.5), w: 0.3 }, false));
          [[42, 2], [108, 2]].forEach(([x], i) => g.poly([[x - 3, 18], [x, 4], [x + 3, 18]].map(q => p(...q)), o, true, f('#f3ead6')));
          // eyes either side of the middle crease, nostrils and mouth
          [-1, 1].forEach(s => {
            const ex = 75 + s * 15, ey = 44;
            g.ellipse(...p(ex, ey), 9 * k, 6 * k, 0, o, f(P.c2));
            g.ellipse(...p(ex, ey), 2.2 * k, 5.4 * k, 0, null, K);
            g.poly([[ex - s * 12, 33], [ex + s * 2, 30], [ex + s * 11, 35]].map(q => p(...q)), { c: K, w: ol ? OW(P) : 0.9, cap: 'round' }, false);
            g.ellipse(...p(75 + s * 6, 70), 2.4 * k, 1.4 * k, 0, null, K);
          });
          g.poly(smooth([[48, 82], [60, 88], [75, 90], [90, 88], [102, 82]], false).map(q => p(...q)), o, false);
          for (let i = 0; i < 7; i++) { const x = 54 + i * 7, y = 85 + Math.sin(i / 6 * Math.PI) * 4; g.poly([[x - 2, y], [x, y + 3.5], [x + 2, y]].map(q => p(...q)), { c: K, w: 0.3 }, true, WHITE); }
          // folds
          const VALLEY = { c: RED, w: 0.4, dash: [2.4, 1.2] }, MOUNT = { c: RED, w: 0.4, dash: [3, 1, 0.6, 1] };
          g.line(...p(75, 18), ...p(75, 100), VALLEY);
          g.line(...p(35, 25), ...p(35, 100), MOUNT); g.line(...p(115, 25), ...p(115, 100), MOUNT);
          g.poly(outlinePts.map(q => p(...q)), cutO(P), true);
          // legend
          const ly = B.y + B.h + 6 * u, s = 3 * u;
          g.line(R.x, ly, R.x + 14, ly, VALLEY); g.text('Valley fold (folds towards you)', R.x + 17, ly + s * 0.35, { size: s, c: P.textCol });
          g.line(R.x + R.w / 2, ly, R.x + R.w / 2 + 14, ly, MOUNT); g.text('Mountain fold (folds away)', R.x + R.w / 2 + 17, ly + s * 0.35, { size: s, c: P.textCol });
          return '';
        });

      /* ---------- 816 3-D hand drawing ---------- */
      const HAND = smooth([[30, 100], [27, 72], [22, 62], [10, 50], [6, 42], [10, 37], [18, 41], [29, 51], [32, 44], [31, 20], [33, 10], [37, 8], [41, 10], [43, 22], [44, 40], [44, 14], [46, 4], [50, 2], [54, 4], [56, 14], [56, 40], [58, 17], [60, 9], [64, 8], [67, 11], [67, 22], [66, 43], [70, 30], [73, 24], [77, 23], [80, 27], [78, 40], [75, 56], [73, 74], [70, 100]], true, 4);
      function handArt(g, P, B, stage, colourful) {
        const Q = sq(B, 0.9), k = Q.k, hand = HAND.map(([x, y]) => [x * 0.9 + 5, y]), pts = Q.ps(hand), x0 = Q.B.x, x1 = Q.B.x + Q.B.w;
        const pal = ["#e53935", "#fb8c00", "#fdd835", "#43a047", "#1e88e5", "#8e24aa"], step = 4.6 * k, amp = 4.5 * k;
        if (stage === 1 || stage === 2 || stage === 3) g.poly(pts, { c: stage === 1 ? K : '#9a9a9a', w: 0.4, dash: stage === 1 ? null : [1.2, 1] }, true);
        if (stage < 2) return;
        let li = 0;
        for (let y = Q.B.y + step / 2; y < Q.B.y + Q.B.h; y += step, li++) {
          const col = colourful ? pal[li % pal.length] : K, segs = [];
          let cur = [], inside = false, start = 0;
          const N = Math.ceil((x1 - x0) / 0.6);
          // find the runs inside the hand
          const runs = []; for (let i = 0; i <= N; i++) { const x = x0 + i * (x1 - x0) / N, ins = inPoly(x, y, pts); if (ins && !inside) start = x; if (!ins && inside) runs.push([start, x]); inside = ins; }
          if (inside) runs.push([start, x1]);
          let x = x0;
          runs.forEach(([a, b]) => { segs.push([[x, y], [a, y]]); if (stage >= 3) { const arc = []; for (let t = 0; t <= 1.0001; t += 0.05) arc.push([a + (b - a) * t, y - Math.min(amp, (b - a) * 0.45) * Math.sin(Math.PI * t)]); segs.push(arc); } x = b; });
          segs.push([[x, y], [x1, y]]);
          segs.forEach(s => g.poly(s, { c: col, w: colourful ? 1 : 0.4, cap: 'round', join: 'round' }, false));
          void cur;
        }
      }
      // i18n-skip-start
      const HAND_ID = '3d-hand';
      // i18n-skip-end
      defTemplate(816, HAND_ID, '3-D hand drawing', CAT,
        'A favourite art-class trick: trace your hand, then draw lines across the page that hump up over the hand, and the hand seems to rise out of the paper. A finished example and four steps to follow.',
        HEAD('3-D hand drawing').concat([pBool('hdColour', 'Rainbow lines in the example', true), ANS]),
        (g, P, A) => {
          const u = U(A);
          const R = sheet(g, P, A, { say: 'Follow the steps on a sheet of your own paper, with a ruler and felt pens.', answer: 'The lines bend upwards over the hand just as they would over a real bump, so your brain reads the flat drawing as a raised hand.' });
          const topH = R.h * 0.5, gap = 4 * u;
          handArt(g, P, { x: R.x, y: R.y, w: R.w, h: topH }, 4, P.hdColour);
          howTo(g, P, { x: R.x, y: R.y + topH + gap, w: R.w, h: R.h - topH - gap }, ['Trace round your hand lightly in pencil.', 'Draw straight lines across with a ruler, stopping at the hand.', 'Inside the hand, join the lines with curves that hump upwards.', 'Rub out the pencil outline and go over the lines in colour.'], (B, st) => handArt(g, P, B, st, st === 4));
          return '';
        });

      /* ---------- 817 cylinder mirror drawing ---------- */
      const CM_PICS = {
        heart: ['__________', '_RR____RR_', 'RRRR__RRRR', 'RRRRRRRRRR', 'RRRRRRRRRR', '_RRRRRRRR_', '__RRRRRR__', '___RRRR___', '____RR____', '__________'],
        smiley: ['___YYYY___', '__YYYYYY__', '_YYKYYKYY_', '_YYKYYKYY_', '_YYYYYYYY_', '_YKYYYYKY_', '_YYKKKKYY_', '__YYYYYY__', '___YYYY___', '__________'],
        house: ['____RR____', '___RRRR___', '__RRRRRR__', '_RRRRRRRR_', 'RRRRRRRRRR', '_WWWWWWWW_', '_WBBWWBBW_', '_WBBWWBBW_', '_WWWKKWWW_', '_WWWKKWWW_'],
        boat: ['____K_____', '____KR____', '____KRR___', '____KRRR__', '____KRRRR_', '____K_____', 'WWWWWWWWWW', '_WWWWWWWW_', '__WWWWWW__', 'BBBBBBBBBB'],
      };
      const CM_COL = { R: '#e53935', Y: '#fdd835', K: '#1b1713', B: '#1e88e5', W: '#8d5a3b', G: '#43a047' };
      function cmDraw(g, P, R, pic, fillSquare, fillPolar) {
        const u = U(R), rc = P.cmD / 2, gap = 3, span = 160 * D2R;
        const sqS = Math.min(R.w * 0.42, R.h * 0.3), sqX = R.x + (R.w - sqS) / 2, sqY = R.y;
        const availH = R.h - sqS - 8 * u, ringMax = Math.min(R.w / 2 - 2, availH - rc - 4) - rc - gap, dr = Math.max(2, ringMax / 10);
        const rOut = rc + gap + 10 * dr, cx = R.x + R.w / 2, cy = sqY + sqS + 6 * u + rc;
        const c = sqS / 10, thin = { c: '#8a8a8a', w: 0.2 };
        for (let j = 0; j < 10; j++) for (let i = 0; i < 10; i++) {
          const ch = pic ? pic[j][i] : '_';
          if (fillSquare && ch !== '_') g.rect(sqX + i * c, sqY + j * c, c, c, null, CM_COL[ch]);
          const th0 = 90 * D2R + span / 2 - i * span / 10, th1 = th0 - span / 10, r1 = rOut - j * dr, r0 = r1 - dr;
          if (fillPolar && ch !== '_') g.poly(sector(cx, cy, r0, r1, th1, th0, 10), null, true, CM_COL[ch]);
        }
        const gl = []; for (let i = 0; i <= 10; i++) gl.push([sqX + i * c, sqY, sqX + i * c, sqY + sqS], [sqX, sqY + i * c, sqX + sqS, sqY + i * c]); g.lines(gl, thin);
        for (let j = 0; j <= 10; j++) g.poly(arcPts(cx, cy, rc + gap + j * dr, 90 * D2R - span / 2, 90 * D2R + span / 2, 40), thin, false);
        const rl = []; for (let i = 0; i <= 10; i++) { const th = 90 * D2R + span / 2 - i * span / 10; rl.push([...pol(cx, cy, rc + gap, th), ...pol(cx, cy, rOut, th)]); } g.lines(rl, thin);
        g.circle(cx, cy, rc, { c: K, w: 0.5 });
        g.text('A', sqX - 3, sqY + c * 0.7, { size: 3 * u, bold: true, c: RED, align: 'right', free: true });
        g.text('A', ...pol(cx, cy, rOut + 3, 90 * D2R + span / 2 + 0.03), { size: 3 * u, bold: true, c: RED, align: 'center', free: true });
      }
      defTemplate(817, 'cylinder-mirror', 'Cylinder mirror drawing', CAT,
        'Mirror anamorphosis, popular since the 1600s: a picture stretched round a circle that comes right in a shiny can standing on it. A square-grid picture and its stretched copy (a heart, smiley, house or boat), then a blank pair to make your own: copy each square into the matching curved square.',
        HEAD('Cylinder mirror drawing').concat([pSel('cmPic', 'Picture', 'heart', [['heart', 'Heart'], ['smiley', 'Smiley face'], ['house', 'House'], ['boat', 'Boat']]), pSel('cmMode', 'First page', 'done', [['done', 'Both grids coloured in'], ['task', 'Colour the curved grid yourself']]), pLen('cmD', 'Can diameter', 66, 40, 100, 1), EXTRA('Add a blank pair to draw your own'), ANS]),
        (g, P, A, local) => {
          const pic = CM_PICS[P.cmPic] || CM_PICS.heart;
          const R = sheet(g, P, A, local ? { say: 'Draw your own picture in the square grid. Then copy each square into the matching curved square: the top row goes on the outside, and square A is in the corner marked A.', sub: '(draw your own)' } : { say: P.cmMode === 'task' ? 'Colour the curved grid: copy each square of the picture into the matching curved square. The top row goes on the outside; start at A. Then stand a shiny can on the circle and look into it from the front.' : 'Stand a shiny drinks can, or a tube of mirror card, on the circle. Look into it from the bottom edge of the page: the stretched picture comes right in the mirror.', answer: 'A curved mirror squeezes and bends what it reflects. The picture on the paper is stretched round the circle in exactly the opposite way, so the mirror puts it back.' });
          if (local) cmDraw(g, P, R, null, false, false);
          else cmDraw(g, P, R, pic, true, P.cmMode !== 'task');
          return '';
        }, { pages: P => (P.extra ? 2 : 1) });

      alsoIn('Art & design', ['mach-card', 'benham-top', 'newton-spinner', 'thaumatrope', 'phenakistiscope', 'zoetrope', 'flip-book', 'barrier-grid', 'ames-room', 'hollow-dragon', HAND_ID, 'cylinder-mirror', 'anamorphic-hole', 'moire-overlays']);
      return { CAT };
    })();
