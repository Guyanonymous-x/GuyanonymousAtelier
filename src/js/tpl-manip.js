    /**
     * V6.1 (helper C, 17 December 2026): things to cut out and handle when students have none of their own.
     * 417 Canadian play money and 418 US play money (friendly cartoon drawings in the right colours, every piece
     * marked PLAY MONEY, printed on one side; notes under 75% or over 150% of real size, never at real size; coins at
     * real size or bigger), 419 postage stamps to design (ten shapes with the classic perforated edge) and 420
     * envelopes in standard sizes (five folds, Letter or Tabloid, gang printing).
     * No portraits of real people anywhere: symbols, animals and landmarks only.
     */
    const MANIP = (() => {
      const CAT_M = 'Maths, science & technical', CAT_ART = 'Art & design', CAT_NET = 'Paper models & nets';
      const NB = ' ';
      const lang = () => (typeof I18N !== 'undefined' && I18N.cur) || 'en';
      const fw = (s, size, bold) => pdfTextWidth(String(s)) * size / 1000 * (bold ? 1.07 : 1);   // width of text drawn as it is
      const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
      // text set at the size that fits the width: translated (fitT) or drawn as it is (fitF)
      function fitT(g, s, x, y, w, o) { let size = o.size || 3; const k = g.textWidth(s, 1) * (o.bold ? 1.07 : 1); if (k * size > w && k > 0) size = Math.max(0.6, w / k); g.text(s, x, y, Object.assign({}, o, { size })); return size; }
      function fitF(g, s, x, y, w, o) { let size = o.size || 3; const k = fw(s, 1, o.bold); if (k * size > w && k > 0) size = Math.max(0.6, w / k); g.text(s, x, y, Object.assign({}, o, { size, free: true })); return size; }
      function hex6(c) { c = String(c || '#777777'); return /^#[0-9a-f]{3}$/i.test(c) ? '#' + c.slice(1).split('').map(x => x + x).join('') : c; }
      function mixC(c, d, k) { const a = parseInt(hex6(c).slice(1), 16), b = parseInt(hex6(d).slice(1), 16); const f = s => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * k).toString(16).padStart(2, '0'); return '#' + f(16) + f(8) + f(0); }
      const tint = (c, k) => mixC(c, '#ffffff', k), shade = (c, k) => mixC(c, '#000000', k);
      // draws fn with the origin at (x, y), turned by rot (radians) and scaled by s
      function frame(g, x, y, s, rot, fn) { const c = g.c; c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (s !== 1) c.scale(s, s); try { fn(); } finally { c.restore(); } }
      // a small drawing kit in unit coordinates: (u, v) maps to (x + u·s, y + v·s); in black and white every fill is white
      function kit(g, x, y, s, K) {
        const lw = clampN(s * 0.045, 0.1, 0.5);
        const st = (w, c) => ({ c: c || K.line, w: (w || 1) * lw, join: 'round', cap: 'round', abs: true });
        const F = col => (col == null ? null : K.bw ? '#ffffff' : col);
        const M = q => [x + q[0] * s, y + q[1] * s];
        return {
          s, lw,
          e(cx, cy, rx, ry, col, rot, w) { g.ellipse(x + cx * s, y + cy * s, rx * s, ry * s, rot || 0, st(w), F(col)); },
          c(cx, cy, r, col, w) { g.circle(x + cx * s, y + cy * s, r * s, st(w), F(col)); },
          p(pts, col, w) { g.poly(pts.map(M), st(w), true, F(col)); },
          l(pts, w, col) { g.poly(pts.map(M), st(w, K.bw ? null : col), false); },
          dot(cx, cy, r, col) { g.circle(x + cx * s, y + cy * s, r * s, null, K.bw ? K.line : col); },
          r(x0, y0, w0, h0, col, w) { this.p([[x0, y0], [x0 + w0, y0], [x0 + w0, y0 + h0], [x0, y0 + h0]], col, w); }
        };
      }
      const LEAF = [[0, -1], [0.16, -0.68], [0.30, -0.76], [0.24, -0.38], [0.50, -0.62], [0.56, -0.50], [0.82, -0.56], [0.74, -0.30], [0.88, -0.22], [0.52, 0.08], [0.60, 0.24], [0.08, 0.18], [0.06, 0.62],
        [-0.06, 0.62], [-0.08, 0.18], [-0.60, 0.24], [-0.52, 0.08], [-0.88, -0.22], [-0.74, -0.30], [-0.82, -0.56], [-0.56, -0.50], [-0.50, -0.62], [-0.24, -0.38], [-0.30, -0.76], [-0.16, -0.68]];
      const leaf = (u, x, y, k, col) => u.p(LEAF.map(([a, b]) => [x + a * k, y + b * k]), col);
      function starPts(x, y, R, r, n) { const out = []; for (let i = 0; i < 2 * n; i++) { const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r : R; out.push([x + q * Math.cos(a), y + q * Math.sin(a)]); } return out; }
      const wave = (x0, x1, y, a) => { const out = []; for (let i = 0; i <= 8; i++) out.push([x0 + (x1 - x0) * i / 8, y + (i % 2 ? -a : a)]); return out; };
      // the part of a circle above the line y = yCut
      function cap(cx, cy, r, yCut) { const out = [], a0 = Math.asin(clampN((yCut - cy) / r, -1, 1)), a1 = Math.PI - a0, a2 = 2 * Math.PI + a0; for (let i = 0; i <= 30; i++) { const a = a1 + (a2 - a1) * i / 30; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return out; }

      /* ======================= pictures (unit coordinates, about −1 to 1) ======================= */
      const PIC = {
        beaver(u) {
          u.e(-0.52, 0.2, 0.3, 0.13, '#5c3a1c', -0.35);
          u.l([[-0.7, 0.2], [-0.36, 0.12]], 0.6); u.l([[-0.66, 0.3], [-0.4, 0.22]], 0.6);
          u.e(0.05, 0.1, 0.45, 0.3, '#9a6634');
          u.c(0.33, -0.3, 0.07, '#9a6634'); u.c(0.45, -0.12, 0.22, '#9a6634');
          u.e(0.62, -0.03, 0.1, 0.07, '#c58b5a'); u.r(0.56, 0.03, 0.08, 0.09, '#ffffff', 0.7);
          u.dot(0.69, -0.07, 0.04, '#222222'); u.dot(0.47, -0.17, 0.04, '#222222');
          u.l([[-0.8, 0.44], [0.8, 0.44]]);
        },
        schooner(u) {
          u.p([[-0.2, -0.72], [-0.2, 0.15], [-0.64, 0.15]], '#fbfbf7'); u.p([[0.22, -0.58], [0.22, 0.15], [-0.12, 0.15]], '#fbfbf7'); u.p([[0.26, -0.5], [0.26, 0.15], [0.7, 0.15]], '#fbfbf7');
          u.l([[-0.2, 0.2], [-0.2, -0.82]], 1.2); u.l([[0.22, 0.2], [0.22, -0.68]], 1.2);
          u.p([[-0.74, 0.17], [0.8, 0.17], [0.58, 0.42], [-0.56, 0.42]], '#2f3b4c');
          u.l(wave(-0.85, 0.85, 0.55, 0.05), 0.8);
        },
        caribou(u) {
          const side = m => {
            const M = pts => pts.map(([a, b]) => [a * m, b]);
            u.l(M([[0.08, -0.12], [0.28, -0.42], [0.36, -0.72], [0.22, -0.92]]), 1.6, '#7a5c3a');
            u.l(M([[0.28, -0.42], [0.58, -0.46]]), 1.4, '#7a5c3a'); u.l(M([[0.35, -0.64], [0.62, -0.8]]), 1.4, '#7a5c3a'); u.l(M([[0.33, -0.56], [0.14, -0.62]]), 1.4, '#7a5c3a');
            u.e(0.26 * m, -0.08, 0.13, 0.055, '#8a6a4a', 0.45 * m);
          };
          side(1); side(-1);
          u.e(0, 0.18, 0.17, 0.38, '#8a6a4a');
          u.e(0, 0.47, 0.11, 0.08, '#4e3626');
          u.dot(-0.08, 0.02, 0.035, '#222222'); u.dot(0.08, 0.02, 0.035, '#222222');
        },
        arms(u) { // a coat-of-arms style shield under a crown
          u.p([[-0.32, -0.5], [-0.32, -0.8], [-0.16, -0.64], [0, -0.88], [0.16, -0.64], [0.32, -0.8], [0.32, -0.5]], '#e0b84a');
          const sh = [[-0.45, -0.45], [0.45, -0.45], [0.45, 0.08], [0.3, 0.38], [0, 0.56], [-0.3, 0.38], [-0.45, 0.08]];
          u.p(sh, '#ffffff');
          u.r(-0.45, -0.45, 0.45, 0.24, '#d9534f', 0.6); u.r(0, -0.45, 0.45, 0.24, '#e8c547', 0.6); u.r(-0.45, -0.21, 0.45, 0.24, '#e8c547', 0.6); u.r(0, -0.21, 0.45, 0.24, '#4a78c2', 0.6);
          leaf(u, 0, 0.27, 0.2, '#d52b1e');
          u.p(sh, null);
        },
        loon(u, K) {
          u.l(wave(-0.85, 0.85, 0.4, 0.04), 0.8);
          u.p([[0.56, 0.06], [0.74, -0.05], [0.68, 0.15]], '#2a2a2a');
          u.e(0.08, 0.13, 0.52, 0.2, '#2a2a2a');
          if (!K.bw) [[-0.05, 0.05], [0.1, 0.02], [0.25, 0.05], [0.4, 0.08], [0.02, 0.15], [0.18, 0.12], [0.33, 0.15]].forEach(([a, b]) => u.dot(a, b, 0.025, '#ffffff'));
          u.c(-0.42, -0.13, 0.17, '#2a2a2a');
          u.p([[-0.56, -0.16], [-0.86, -0.09], [-0.56, -0.07]], '#3a3a3a');
          u.dot(-0.46, -0.17, 0.035, '#d33a2c');
          if (!K.bw) u.l([[-0.5, 0.03], [-0.34, 0.03]], 1, '#ffffff');
        },
        bear(u) {
          u.p([[-0.85, 0.38], [0.85, 0.38], [0.72, 0.52], [-0.72, 0.52]], '#dfeef7');
          [-0.32, -0.12, 0.22, 0.4].forEach(x => u.r(x, 0.16, 0.12, 0.22, '#fbfbf5'));
          u.e(0.05, 0.08, 0.5, 0.24, '#fbfbf5');
          u.c(-0.44, -0.18, 0.055, '#fbfbf5'); u.c(-0.48, -0.02, 0.17, '#fbfbf5');
          u.e(-0.64, 0.04, 0.09, 0.065, '#fbfbf5');
          u.dot(-0.72, 0.02, 0.035, '#222222'); u.dot(-0.5, -0.06, 0.03, '#222222');
        },
        penny(u) {
          u.l([[0, 0.6], [0, 0.02]], 1.2); u.l([[0, 0.06], [-0.25, -0.16]]); u.l([[0, 0.06], [0.25, -0.16]]);
          leaf(u, -0.32, -0.32, 0.32, '#8c4a2a'); leaf(u, 0.32, -0.32, 0.32, '#8c4a2a');
        },
        // ---- US coins ----
        shield(u) {
          const sh = [[-0.42, -0.5], [0.42, -0.5], [0.42, 0.1], [0.25, 0.38], [0, 0.52], [-0.25, 0.38], [-0.42, 0.1]];
          u.p(sh, '#f6e7d2'); u.r(-0.42, -0.5, 0.84, 0.2, '#8c4a2a', 0.7);
          for (let x = -0.3; x <= 0.31; x += 0.12) u.l([[x, -0.3], [x, 0.3 - Math.abs(x) * 0.5]], 0.7);
          u.p(sh, null);
        },
        monticello(u) {
          u.r(-0.75, 0.22, 1.5, 0.16, '#e7e2d6');
          const dome = []; for (let i = 0; i <= 16; i++) { const a = Math.PI + Math.PI * i / 16; dome.push([0.26 * Math.cos(a), -0.1 + 0.26 * Math.sin(a)]); }
          u.p(dome, '#e7e2d6');
          u.r(-0.6, -0.1, 1.2, 0.32, '#f3efe6');
          [-0.5, -0.38, 0.38, 0.5].forEach(x => u.r(x - 0.04, -0.02, 0.08, 0.12, '#9fb3c8', 0.6));
          u.p([[-0.27, -0.1], [0, -0.34], [0.27, -0.1]], '#f3efe6');
          [-0.2, -0.07, 0.07, 0.2].forEach(x => u.l([[x, -0.1], [x, 0.22]], 0.8));
        },
        torch(u) {
          const branch = (m, round) => {
            const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push([m * (0.18 + 0.42 * t + 0.1 * Math.sin(t * 3)), 0.55 - 0.85 * t]); }
            u.l(pts, 0.7, '#4f7a3a');
            for (let i = 2; i <= 10; i += 2) { const [a, b] = pts[i]; u.e(a + m * 0.07, b, round ? 0.09 : 0.11, round ? 0.06 : 0.04, '#6f9a52', m * (round ? 0.3 : 0.6)); }
          };
          branch(-1, false); branch(1, true);
          u.p([[-0.08, 0.6], [0.08, 0.6], [0.12, -0.1], [-0.12, -0.1]], '#d9dcdf');
          u.p([[-0.2, -0.1], [0.2, -0.1], [0.14, -0.26], [-0.14, -0.26]], '#c3c7cc');
          u.p([[-0.14, -0.26], [-0.18, -0.45], [-0.05, -0.6], [0, -0.84], [0.08, -0.6], [0.18, -0.45], [0.14, -0.26]], '#f2a33a');
        },
        eagle(u) {
          const wing = m => u.p([[-0.1, -0.05], [-0.86, -0.58], [-0.76, -0.3], [-0.84, -0.18], [-0.62, -0.02], [-0.68, 0.1], [-0.2, 0.16]].map(([a, b]) => [a * m, b]), '#6b4a2a');
          wing(1); wing(-1);
          u.p([[-0.12, 0.4], [0.12, 0.4], [0.2, 0.64], [-0.2, 0.64]], '#ffffff');
          u.e(0, 0.14, 0.17, 0.3, '#6b4a2a');
          u.c(0, -0.22, 0.14, '#ffffff');
          u.p([[0.08, -0.24], [0.26, -0.18], [0.08, -0.13]], '#e8b030');
          u.dot(0.04, -0.25, 0.03, '#222222');
        },
        seal(u, K) {
          for (let i = 0; i < 13; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / 13; u.p(starPts(0.68 * Math.cos(a), 0.68 * Math.sin(a), 0.1, 0.04, 5), '#5a6f8f', 0.5); }
          PIC.shield(kitSub(u, 0, -0.02, 0.85), K);
        },
        liberty(u) {
          for (let i = -3; i <= 3; i++) { const a = -Math.PI / 2 + i * 0.36, cx = -0.12, cy = 0.1; u.p([[cx + 0.24 * Math.cos(a - 0.12), cy + 0.24 * Math.sin(a - 0.12)], [cx + 0.6 * Math.cos(a), cy + 0.6 * Math.sin(a)], [cx + 0.24 * Math.cos(a + 0.12), cy + 0.24 * Math.sin(a + 0.12)]], '#7fb8a4'); }
          u.p([[0.2, 0.05], [0.32, 0.02], [0.46, -0.55], [0.36, -0.58]], '#7fb8a4');
          u.p([[0.32, -0.56], [0.5, -0.56], [0.47, -0.64], [0.35, -0.64]], '#7fb8a4');
          u.p([[0.35, -0.64], [0.33, -0.76], [0.41, -0.9], [0.49, -0.76], [0.47, -0.64]], '#f2a33a');
          u.c(-0.12, 0.12, 0.26, '#7fb8a4');
          u.p([[-0.4, 0.34], [0.16, 0.34], [0.3, 0.7], [-0.54, 0.7]], '#7fb8a4');
          u.dot(-0.2, 0.08, 0.03, '#222222'); u.dot(-0.04, 0.08, 0.03, '#222222');
        },
        // ---- Canadian notes ----
        space(u, K, acc) {
          u.p(cap(0, 1.75, 1.3, 0.9), '#7fb3e0');
          [[-0.8, 0.2], [-0.5, 0.45], [0.75, 0.35], [-0.2, 0.15], [0.55, -0.75]].forEach(([a, b]) => u.p(starPts(a, b, 0.07, 0.03, 4), '#f2d04a', 0.5));
          u.l([[-0.95, -0.42], [0.3, -0.42]], 2.2);
          [-0.98, -0.64].forEach(x => { u.r(x, -0.72, 0.28, 0.6, '#2c4f8a'); u.l([[x, -0.52], [x + 0.28, -0.52]], 0.5); u.l([[x, -0.32], [x + 0.28, -0.32]], 0.5); });
          u.r(0.05, -0.58, 0.35, 0.3, '#e8e8e8');
          u.l([[0.3, -0.28], [0.6, 0.12], [0.88, -0.32]], 3); if (!K.bw) u.l([[0.3, -0.28], [0.6, 0.12], [0.88, -0.32]], 1.6, '#ffffff');
          u.c(0.6, 0.12, 0.06, '#ffffff'); u.c(0.3, -0.28, 0.06, '#ffffff'); u.r(0.82, -0.46, 0.12, 0.12, acc);
        },
        train(u, K, acc) {
          u.l([[-1, 0.48], [1, 0.48]], 1.4);
          u.p([[-0.95, -0.32], [0.45, -0.32], [0.72, -0.2], [0.9, 0.05], [0.92, 0.36], [-0.95, 0.36]], '#d3d6da');
          u.r(-0.95, 0.12, 1.87, 0.08, acc, 0.6);
          for (let x = -0.85; x < 0.35; x += 0.22) u.r(x, -0.2, 0.15, 0.17, '#9fc3e6', 0.6);
          u.p([[0.48, -0.2], [0.68, -0.14], [0.8, 0.0], [0.48, 0.0]], '#9fc3e6', 0.6);
          [-0.75, -0.55, 0.4, 0.62].forEach(x => u.c(x, 0.4, 0.08, '#444444'));
        },
        vimy(u) {
          u.l([[-1, 0.5], [1, 0.5]]);
          u.r(-0.9, 0.3, 1.8, 0.18, '#e8e4d8'); u.r(-0.6, 0.15, 1.2, 0.15, '#efece3');
          u.p([[-0.34, 0.15], [-0.12, 0.15], [-0.16, -0.82], [-0.27, -0.82]], '#f4f1e8'); u.p([[0.34, 0.15], [0.12, 0.15], [0.16, -0.82], [0.27, -0.82]], '#f4f1e8');
          u.c(-0.215, -0.86, 0.045, '#f4f1e8'); u.c(0.215, -0.86, 0.045, '#f4f1e8');
        },
        ship(u, K, acc) {
          u.l(wave(-1, 1, 0.42, 0.04), 0.8);
          [[-0.95, 0.32, 0.25], [0.7, 0.34, 0.22]].forEach(([x, y, w]) => u.p([[x, y], [x + w, y - 0.02], [x + w * 0.8, y + 0.1], [x + 0.03, y + 0.08]], '#ffffff', 0.7));
          u.r(-0.72, -0.38, 0.16, 0.36, acc);
          u.r(-0.5, -0.42, 0.62, 0.42, '#ffffff'); u.r(-0.36, -0.58, 0.38, 0.16, '#ffffff');
          for (let x = -0.44; x < 0.08; x += 0.12) u.r(x, -0.3, 0.07, 0.07, '#3d4f66', 0.5);
          u.l([[0.28, -0.75], [0.28, 0]], 0.9);
          u.p([[-0.9, 0.0], [0.75, 0.0], [0.95, -0.14], [0.8, 0.3], [-0.8, 0.3]], acc);
        },
        microscope(u) {
          u.p([[-0.5, 0.58], [0.5, 0.58], [0.4, 0.44], [-0.4, 0.44]], '#5d6470');
          u.l([[0.22, 0.44], [0.28, -0.05], [0.1, -0.5]], 3);
          u.r(-0.42, 0.05, 0.64, 0.08, '#5d6470');
          u.p([[-0.14, -0.74], [0.04, -0.8], [0.22, -0.12], [0.04, -0.07]], '#d6d9de');
          u.p([[0.04, -0.07], [0.22, -0.12], [0.18, 0.0], [0.08, 0.02]], '#5d6470');
          u.r(-0.17, -0.86, 0.2, 0.08, '#5d6470');
          u.c(-0.08, 0.3, 0.07, '#e8e8e8');
        },
        // ---- US bills ----
        pyramid(u, K, acc) {
          for (let i = 0; i < 8; i++) { const a = -Math.PI * (0.1 + 0.8 * i / 7); u.l([[0.25 * Math.cos(a), -0.52 + 0.25 * Math.sin(a)], [0.85 * Math.cos(a), -0.52 + 0.55 * Math.sin(a)]], 0.6); }
          u.l([[-1, 0.5], [1, 0.5]]);
          u.p([[-0.85, 0.5], [0.85, 0.5], [0.28, -0.25], [-0.28, -0.25]], '#d9d2b4');
          [0.31, 0.12, -0.07].forEach(y => { const k = (0.5 - y) / 0.75, x = 0.85 - 0.57 * k; u.l([[-x, y], [x, y]], 0.6); });
          u.p([[-0.2, -0.36], [0.2, -0.36], [0, -0.66]], acc);
        },
        quill(u) {
          u.r(-0.75, -0.45, 1.1, 0.9, '#f6efd9');
          for (let y = -0.28; y < 0.36; y += 0.15) u.l([[-0.62, y], [0.22, y]], 0.6);
          u.e(-0.75, 0, 0.07, 0.45, '#efe4c4'); u.e(0.35, 0, 0.07, 0.45, '#efe4c4');
          u.p([[0.18, 0.52], [0.3, 0.38], [0.9, -0.78], [0.56, -0.6], [0.22, 0.3]], '#ffffff');
          u.l([[0.2, 0.5], [0.84, -0.72]], 0.7);
        },
        temple(u, K, acc, n, ped) {
          u.r(-0.92, 0.42, 1.84, 0.1, '#e9e6dc'); u.r(-0.82, 0.34, 1.64, 0.08, '#efece3');
          u.r(-0.75, -0.22, 1.5, 0.56, '#d8d4c8');
          for (let i = 0; i < n; i++) { const x = -0.7 + i * 1.4 / (n - 1); u.r(x - 0.035, -0.22, 0.07, 0.56, '#f7f5ee', 0.7); }
          u.r(-0.84, -0.36, 1.68, 0.14, '#efece3');
          if (ped) u.p([[-0.88, -0.36], [0.88, -0.36], [0, -0.68]], '#efece3'); else u.r(-0.7, -0.52, 1.4, 0.16, '#e4e0d4');
        },
        lincoln(u, K, acc) { PIC.temple(u, K, acc, 12, false); },
        treasury(u, K, acc) { PIC.temple(u, K, acc, 8, true); },
        whitehouse(u) {
          u.l([[-1, 0.4], [1, 0.4]]);
          u.r(-0.95, -0.15, 1.9, 0.55, '#fbfbf8');
          [-0.85, -0.68, -0.51, 0.45, 0.62, 0.79].forEach(x => { u.r(x, -0.06, 0.08, 0.12, '#9fb3c8', 0.5); u.r(x, 0.16, 0.08, 0.12, '#9fb3c8', 0.5); });
          u.r(-0.32, -0.2, 0.64, 0.6, '#fbfbf8');
          [-0.24, -0.08, 0.08, 0.24].forEach(x => u.l([[x, -0.2], [x, 0.4]], 0.8));
          u.p([[-0.38, -0.2], [0.38, -0.2], [0, -0.44]], '#fbfbf8');
          u.l([[0, -0.44], [0, -0.78]], 0.7); u.r(0, -0.78, 0.22, 0.13, '#c0392b', 0.6);
        },
        capitol(u) {
          u.r(-0.95, 0.0, 1.9, 0.4, '#f4f2ea');
          for (let x = -0.85; x < 0.9; x += 0.17) if (Math.abs(x) > 0.36) u.r(x, 0.12, 0.06, 0.12, '#9fb3c8', 0.5);
          u.r(-0.36, -0.16, 0.72, 0.56, '#f4f2ea');
          u.r(-0.25, -0.4, 0.5, 0.24, '#f4f2ea');
          [-0.18, -0.06, 0.06, 0.18].forEach(x => u.l([[x, -0.4], [x, -0.16]], 0.6));
          const d = []; for (let i = 0; i <= 16; i++) { const a = Math.PI + Math.PI * i / 16; d.push([0.27 * Math.cos(a), -0.4 + 0.3 * Math.sin(a)]); }
          u.p(d, '#f4f2ea'); u.r(-0.04, -0.8, 0.08, 0.1, '#f4f2ea'); u.c(0, -0.83, 0.03, '#f4f2ea');
        },
        hall(u) {
          u.l([[-1, 0.42], [1, 0.42]]);
          u.r(-0.92, 0.0, 1.84, 0.42, '#c97b5a');
          for (let x = -0.82; x < 0.85; x += 0.2) if (Math.abs(x) > 0.2) { u.r(x, 0.08, 0.08, 0.1, '#ffffff', 0.5); u.r(x, 0.25, 0.08, 0.1, '#ffffff', 0.5); }
          u.p([[-0.95, 0.0], [0.95, 0.0], [0.85, -0.1], [-0.85, -0.1]], '#7a6a5a');
          u.r(-0.16, -0.42, 0.32, 0.84, '#c97b5a');
          u.r(-0.12, -0.62, 0.24, 0.2, '#f4f2ea'); u.c(0, -0.3, 0.07, '#ffffff');
          u.p([[-0.1, -0.62], [0.1, -0.62], [0, -0.92]], '#f4f2ea');
        }
      };
      // a kit inside a kit: picture drawn at (x, y) in the parent's units, k times smaller
      function kitSub(u, x, y, k) { return { s: u.s * k, e: (cx, cy, rx, ry, col, rot, w) => u.e(x + cx * k, y + cy * k, rx * k, ry * k, col, rot, w), c: (cx, cy, r, col, w) => u.c(x + cx * k, y + cy * k, r * k, col, w), p: (pts, col, w) => u.p(pts.map(([a, b]) => [x + a * k, y + b * k]), col, w), l: (pts, w, col) => u.l(pts.map(([a, b]) => [x + a * k, y + b * k]), w, col), dot: (cx, cy, r, col) => u.dot(x + cx * k, y + cy * k, r * k, col), r(x0, y0, w0, h0, col, w) { this.p([[x0, y0], [x0 + w0, y0], [x0 + w0, y0 + h0], [x0, y0 + h0]], col, w); } }; }

      /* ======================= money ======================= */
      const METAL = { silver: ['#d9dcdf', '#9ea4ab'], gold: ['#e8c75a', '#a88626'], copper: ['#d9915f', '#9a5a32'] };
      const CA = {
        W: 152.4, H: 69.85, country: 'CANADA', noteWord: 'note',
        coins: [
          { id: 'c1', lab: '1¢', d: 19.05, metal: 'copper', pic: 'penny', optional: true, name: '1¢ penny (banks no longer hand it out)' },
          { id: 'c5', lab: '5¢', d: 21.2, metal: 'silver', pic: 'beaver', name: '5¢ nickel (beaver)' },
          { id: 'c10', lab: '10¢', d: 18.03, metal: 'silver', pic: 'schooner', name: '10¢ dime (schooner)' },
          { id: 'c25', lab: '25¢', d: 23.88, metal: 'silver', pic: 'caribou', name: '25¢ quarter (caribou)' },
          { id: 'c50', lab: '50¢', d: 27.13, metal: 'silver', pic: 'arms', name: '50¢ coin (coat of arms)' },
          { id: 'c100', lab: '$1', d: 26.5, metal: 'gold', sides: 11, pic: 'loon', name: '$1 loonie (loon)' },
          { id: 'c200', lab: '$2', d: 28, metal: 'bi', pic: 'bear', name: '$2 toonie (polar bear)' }],
        notes: [
          { id: 'n5', v: 5, col: '#2f6fb3', words: 'FIVE DOLLARS', pic: 'space', name: '$5 note (blue)' },
          { id: 'n10', v: 10, col: '#7a4fa8', words: 'TEN DOLLARS', pic: 'train', name: '$10 note (purple)' },
          { id: 'n20', v: 20, col: '#3d8b48', words: 'TWENTY DOLLARS', pic: 'vimy', name: '$20 note (green)' },
          { id: 'n50', v: 50, col: '#c8352f', words: 'FIFTY DOLLARS', pic: 'ship', name: '$50 note (red)' },
          { id: 'n100', v: 100, col: '#9a6a3a', words: 'ONE HUNDRED DOLLARS', pic: 'microscope', name: '$100 note (brown)' }]
      };
      const US = {
        W: 155.96, H: 66.29, country: 'UNITED STATES OF AMERICA', us: true,
        coins: [
          { id: 'c1', lab: '1¢', d: 19.05, metal: 'copper', pic: 'shield', name: '1¢ penny (shield)' },
          { id: 'c5', lab: '5¢', d: 21.21, metal: 'silver', pic: 'monticello', name: '5¢ nickel (Monticello)' },
          { id: 'c10', lab: '10¢', d: 17.91, metal: 'silver', pic: 'torch', name: '10¢ dime (torch)' },
          { id: 'c25', lab: '25¢', d: 24.26, metal: 'silver', pic: 'eagle', name: '25¢ quarter (eagle)' },
          { id: 'c50', lab: '50¢', d: 30.61, metal: 'silver', pic: 'seal', name: '50¢ half dollar (stars)' },
          { id: 'c100', lab: '$1', d: 26.49, metal: 'gold', pic: 'liberty', name: '$1 coin (golden, Statue of Liberty)' }],
        notes: [
          { id: 'n1', v: 1, a: ['#cfdac3', '#dfe6d4'], words: 'ONE DOLLAR', pic: 'pyramid', name: '$1 bill' },
          { id: 'n2', v: 2, a: ['#bfd6b6', '#e2e9d6'], words: 'TWO DOLLARS', pic: 'quill', name: '$2 bill' },
          { id: 'n5', v: 5, a: ['#c7b5df', '#e3dbef'], words: 'FIVE DOLLARS', pic: 'lincoln', name: '$5 bill (purple tint)' },
          { id: 'n10', v: 10, a: ['#f6bd88', '#f9dcc0'], words: 'TEN DOLLARS', pic: 'treasury', name: '$10 bill (orange tint)' },
          { id: 'n20', v: 20, a: ['#a9d8a4', '#f8d3b6'], words: 'TWENTY DOLLARS', pic: 'whitehouse', name: '$20 bill (green and peach tint)' },
          { id: 'n50', v: 50, a: ['#f4bfd1', '#b9d3ef'], words: 'FIFTY DOLLARS', pic: 'capitol', name: '$50 bill (pink and blue tint)' },
          { id: 'n100', v: 100, a: ['#a9d2f1', '#efd27a'], words: 'ONE HUNDRED DOLLARS', pic: 'hall', name: '$100 bill (blue and gold tint)' }]
      };
      // amounts as each language writes them: 25¢ and $1 in English, 25 ¢ and 1 $ in French
      const coinLab = lab => (lang() !== 'fr' ? lab : lab.replace(/^\$(\d+)$/, '$1' + NB + '$').replace(/^(\d+)¢$/, '$1' + NB + '¢'));

      function playBand(g, K, x, y, w, h, col) {
        g.rect(x, y, w, h, K.bw ? { c: K.line, w: 0.3, abs: true } : null, K.bw ? null : col);
        [0.25, 0.75].forEach(f => fitT(g, 'PLAY MONEY', x + w * f, y + h / 2 + 0.2, w * 0.4, { size: h * 0.6, bold: true, align: 'center', base: 'middle', c: K.bw ? '#222222' : '#ffffff' }));
      }
      // an ellipse kept inside the note (0, 0)–(W, H), and the fine wavy lines of a banknote's background
      function blob(cx, cy, rx, ry, W, H) { const out = []; for (let i = 0; i < 72; i++) { const a = i * Math.PI / 36; out.push([clampN(cx + rx * Math.cos(a), 0, W), clampN(cy + ry * Math.sin(a), 0, H)]); } return out; }
      function guilloche(W, H) { const out = []; for (let k = 0; k < 9; k++) { const pts = [], y0 = 7 + k * (H - 14) / 8; for (let i = 0; i <= 120; i++) { const x = 4 + (W - 8) * i / 120; pts.push([x, y0 + 1.6 * Math.sin(x * 0.21 + k * 0.9) + 0.9 * Math.sin(x * 0.07 + k)]); } out.push(pts); } return out; }
      // one note, drawn in its own real-size millimetres (the frame scales it)
      function drawNote(g, K, C, N) {
        const W = C.W, H = C.H, bw = K.bw;
        if (!C.us) {
          const col = N.col, dark = bw ? '#222222' : shade(col, 0.45), u = (x, y, s) => kit(g, x, y, s, K);
          if (!bw) g.rect(0, 0, W, H, null, tint(col, 0.8));
          if (!bw) g.polys(guilloche(W, H), { c: tint(col, 0.6), w: 0.2, abs: true });
          g.rect(2.2, 2.2, W - 4.4, H - 4.4, { c: bw ? K.line : col, w: 0.7, abs: true }); g.rect(3.6, 3.6, W - 7.2, H - 7.2, { c: bw ? K.line : col, w: 0.25, abs: true });
          // the window of a polymer note, with its small maple leaf
          g.rect(100, 3.6, 16, H - 15.2, { c: bw ? K.line : col, w: 0.3, abs: true }, bw ? '#ffffff' : '#eef6fb');
          leaf(u(108, 19, 5), 0, 0, 1, null); fitF(g, String(N.v), 108, 37, 13, { size: 6, bold: true, align: 'center', base: 'middle', c: dark });
          g.ellipse(28, 32, 15.5, 17, 0, { c: bw ? K.line : col, w: 0.5, abs: true }, '#ffffff'); g.ellipse(28, 32, 13.5, 15, 0, { c: bw ? K.line : tint(col, 0.4), w: 0.25, abs: true });
          leaf(u(28, 33, 12), 0, 0, 1, '#d52b1e');
          PIC[N.pic](u(71, 32, 17), K, col);
          fitT(g, C.country, W * 0.38, 12.5, 50, { size: 6.5, bold: true, align: 'center', c: dark });
          fitF(g, String(N.v), W - 18.5, 34, 30, { size: 22, bold: true, align: 'center', base: 'middle', c: dark });
          fitF(g, String(N.v), 7, 10.5, 14, { size: 5, bold: true, c: dark }); fitF(g, String(N.v), W - 7, 10.5, 14, { size: 5, bold: true, align: 'right', c: dark });
          fitT(g, N.words, W * 0.42, H - 14, 68, { size: 3.6, bold: true, align: 'center', c: dark });
          playBand(g, K, 3.6, H - 11.6, W - 7.2, 8, col);
          return;
        }
        const ink = bw ? K.line : '#3f5d3a', dark = bw ? '#222222' : '#2c4529', u = (x, y, s) => kit(g, x, y, s, K);
        if (!bw) {
          g.rect(0, 0, W, H, null, '#e6ebdf');
          g.poly(blob(W * 0.8, H * 0.45, 42, 34, W, H), null, true, mixC(N.a[0], '#e6ebdf', 0.25)); g.poly(blob(W * 0.2, H * 0.55, 40, 34, W, H), null, true, mixC(N.a[1], '#e6ebdf', 0.25));
          g.polys(guilloche(W, H), { c: '#c3cdb8', w: 0.2, abs: true });
        }
        g.rect(2.2, 2.2, W - 4.4, H - 4.4, { c: ink, w: 0.7, abs: true }); g.rect(3.6, 3.6, W - 7.2, H - 7.2, { c: ink, w: 0.25, abs: true });
        g.ellipse(W / 2, 32, 20, 16.5, 0, { c: ink, w: 0.5, abs: true }, '#f8f9f4'); g.ellipse(W / 2, 32, 18.2, 14.8, 0, { c: bw ? K.line : '#9fb093', w: 0.25, abs: true });
        PIC[N.pic](u(W / 2, 33, 12.5), K, N.a[0]);
        g.circle(28, 32, 11, { c: ink, w: 0.45, abs: true }, '#ffffff');
        const s2 = kit(g, 28, 32, 11, K); for (let i = 0; i < 13; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / 13; s2.p(starPts(0.78 * Math.cos(a), 0.78 * Math.sin(a), 0.11, 0.045, 5), N.a[0], 0.5); }
        s2.p(starPts(0, 0, 0.45, 0.19, 5), N.a[0]);
        fitT(g, C.country, W / 2, 11.5, W - 44, { size: 4.6, bold: true, align: 'center', c: dark });
        fitF(g, String(N.v), W - 28, 33, 38, { size: 20, bold: true, align: 'center', base: 'middle', c: dark });
        fitF(g, String(N.v), 7, 10.5, 14, { size: 5, bold: true, c: dark }); fitF(g, String(N.v), W - 7, 10.5, 14, { size: 5, bold: true, align: 'right', c: dark });
        fitT(g, N.words, W / 2, H - 14, 70, { size: 3.6, bold: true, align: 'center', c: dark });
        playBand(g, K, 3.6, H - 11.6, W - 7.2, 8, bw ? null : '#3f5d3a');
      }
      // one coin at (cx, cy), radius R in mm; o: its outline (the cut line unless square guides are on)
      function drawCoin(g, K, c, cx, cy, R, o) {
        const bw = K.bw, m = c.metal === 'bi' ? METAL.silver : METAL[c.metal];
        const out = c.sides ? Array.from({ length: c.sides }, (_, q) => { const a = -Math.PI / 2 + q * 2 * Math.PI / c.sides; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; }) : null;
        if (out) g.poly(out, o, true, bw ? '#ffffff' : m[0]); else g.circle(cx, cy, R, o, bw ? '#ffffff' : m[0]);
        const rimR = R * (c.sides ? 0.82 : 0.86);
        g.circle(cx, cy, rimR, { c: bw ? '#888888' : m[1], w: 0.2, abs: true });
        if (c.metal === 'bi') g.circle(cx, cy, R * 0.6, { c: bw ? '#888888' : METAL.gold[1], w: 0.25, abs: true }, bw ? '#ffffff' : METAL.gold[0]);
        const tc = '#333333';
        fitT(g, 'PLAY MONEY', cx, cy - R * 0.6, R * 1.12, { size: R * 0.16, bold: true, align: 'center', base: 'middle', c: tc });
        PIC[c.pic](kit(g, cx, cy - R * 0.04, R * (c.metal === 'bi' ? 0.42 : 0.47), K), K);
        fitF(g, coinLab(c.lab), cx, cy + R * 0.62, R * 0.95, { size: R * 0.3, bold: true, align: 'center', base: 'middle', c: tc });
      }
      const cutStyle = P => ({ c: '#7a7a7a', w: 0.25, abs: true, dash: P.mnCut === 'dashed' ? [2, 1.2] : null });
      function segsOf(rects) { // the edges of touching cells, each drawn once
        const seen = new Set(), out = [], key = v => v.map(n => Math.round(n * 100)).join(',');
        rects.forEach(([x, y, w, h]) => [[x, y, x + w, y], [x + w, y, x + w, y + h], [x, y + h, x + w, y + h], [x, y, x, y + h]].forEach(s => { const k = key(s); if (!seen.has(k)) { seen.add(k); out.push(s); } }));
        return out;
      }
      // notes in a grid with shared straight cut lines; returns the height used
      function notesGrid(g, P, K, C, B, list, cycle) {
        const W = C.W, H = C.H;
        const lay = (s, r) => { const w = (r ? H : W) * s, h = (r ? W : H) * s; return { s, r, w, h, cols: Math.floor((B.w + 1e-6) / w), rows: Math.floor((B.h + 1e-6) / h) }; };
        let s = +P.mnNote / 100;
        let L = [lay(s, false), lay(s, true)].sort((a, b) => b.cols * b.rows - a.cols * a.rows)[0];
        if (!(L.cols * L.rows)) {
          const s1 = Math.min(B.w / W, B.h / H), s2 = Math.min(B.w / H, B.h / W);
          s = Math.max(s1, s2) * 0.999; if (s >= 0.75 && s <= 1.5) s = 0.74;   // never at real size
          L = lay(s, s2 > s1);
          if (!(L.cols * L.rows)) return { h: 0, n: 0, s };
        }
        const n = cycle ? L.cols * L.rows : Math.min(list.length, L.cols * L.rows), rows = Math.ceil(n / L.cols), x0 = B.x + (B.w - L.cols * L.w) / 2, rects = [];
        for (let i = 0; i < n; i++) {
          const x = x0 + (i % L.cols) * L.w, y = B.y + Math.floor(i / L.cols) * L.h, N = list[i % list.length];
          rects.push([x, y, L.w, L.h]);
          if (L.r) frame(g, x + L.w, y, L.s, Math.PI / 2, () => drawNote(g, K, C, N)); else frame(g, x, y, L.s, 0, () => drawNote(g, K, C, N));
        }
        g.lines(segsOf(rects), cutStyle(P));
        return { h: rows * L.h, n, s: L.s };
      }
      // coins: rows of circles 3 mm apart, or a grid of squares with shared cut lines
      function coinsFill(g, P, K, B, list, max) {
        const k = +P.mnCoin, gap = 3, o = { c: '#555555', w: 0.3, abs: true, dash: P.mnCut === 'dashed' && !P.mnSquare ? [2, 1.2] : null };
        let n = 0;
        if (P.mnSquare) {
          const cell = Math.max(...list.map(c => c.d)) * k + 3, cols = Math.floor((B.w + 1e-6) / cell), rows = Math.floor((B.h + 1e-6) / cell), x0 = B.x + (B.w - cols * cell) / 2, rects = [];
          const total = Math.min(cols * rows, max || 1e9);
          for (let i = 0; i < total; i++) { const x = x0 + (i % cols) * cell, y = B.y + Math.floor(i / cols) * cell, c = list[i % list.length]; rects.push([x, y, cell, cell]); drawCoin(g, K, c, x + cell / 2, y + cell / 2, c.d * k / 2, { c: '#777777', w: 0.25, abs: true }); }
          g.lines(segsOf(rects), cutStyle(P));
          return total;
        }
        let y = B.y, i = 0;
        while (n < 600) {
          const row = []; let w = 0;
          while (true) { const c = list[(i + row.length) % list.length], d = c.d * k; if (w + d + (row.length ? gap : 0) > B.w + 1e-6) break; w += d + (row.length ? gap : 0); row.push(c); if (max && n + row.length >= max) break; }
          if (!row.length) break;
          const rh = Math.max(...row.map(c => c.d * k));
          if (y + rh > B.y + B.h + 1e-6) {
            // the last row: carry on with only the coins small enough for the room that is left
            const room = B.y + B.h - y, small = list.filter(c => c.d * k <= room + 1e-6);
            if (!small.length || small.length === list.length) break;
            list = small; i = 0; continue;
          }
          let x = B.x + (B.w - w) / 2;
          row.forEach(c => { const d = c.d * k; drawCoin(g, K, c, x + d / 2, y + rh / 2, d / 2, o); x += d + gap; });
          n += row.length; i += row.length; y += rh + gap;
          if (max && n >= max) break;
        }
        return n;
      }
      function moneySheet(g, P, A, C) {
        const K = { bw: !P.mnColour, line: '#333333' };
        const B = { x: A.x, y: A.y, w: A.w, h: A.h - 6 };
        fitT(g, 'Play money for classroom use. Cut on the lines.', A.x + A.w / 2, A.y + A.h - 1.5, A.w, { size: 2.6, align: 'center', c: '#777777' });
        const coins = C.coins.filter(c => !c.optional || P.mnPenny || (P.mnShow === 'one' && P.mnPiece === c.id));
        let nN = 0, nC = 0, s = +P.mnNote / 100;
        if (P.mnShow === 'one') {
          const pc = C.coins.concat(C.notes).find(p => p.id === P.mnPiece) || C.coins[1];
          if (pc.v) { const r = notesGrid(g, P, K, C, B, [pc], true); nN = r.n; s = r.s; } else nC = coinsFill(g, P, K, B, [pc]);
        } else if (P.mnShow === 'notes') { const r = notesGrid(g, P, K, C, B, C.notes, true); nN = r.n; s = r.s; }
        else if (P.mnShow === 'coins') nC = coinsFill(g, P, K, B, coins);
        else {
          const r = notesGrid(g, P, K, C, B, C.notes, false); nN = r.n; s = r.s;
          const top = r.h ? r.h + 4 : 0;
          nC = coinsFill(g, P, K, { x: B.x, y: B.y + top, w: B.w, h: B.h - top }, coins);
        }
        return nN ? `${nN} notes at ${Math.round(s * 100)}% of real size and ${nC} coins.` : `${nC} coins.`;
      }
      function moneyTpl(n, id, name, desc, C, defPiece) {
        const NOTE = C.us ? 'Bill size' : 'Note size';
        const params = [
          pSel('mnShow', 'Sheet', 'mix', [['mix', 'A mix: some of each'], ['coins', 'Coins only, all kinds'], ['notes', C.us ? 'Bills only, all kinds' : 'Notes only, all kinds'], ['one', 'A full page of one piece']]),
          pSel('mnPiece', 'Piece for a full page of one', defPiece, C.coins.concat(C.notes).map(p => [p.id, p.name])),
          pBool('mnColour', 'Colour (off: black-and-white outlines to colour in)', true),
          pSel('mnNote', NOTE, '60', [['45', '45% of real size'], ['60', '60% of real size (two across)'], ['70', '70% of real size'], ['155', '155% of real size (big, for display)']]),
          pSel('mnCoin', 'Coin size', '1', [['1', 'Real size'], ['1.5', 'One and a half times real size'], ['2', 'Twice real size']]),
          pBool('mnSquare', 'Square cut guides round the coins (easier to cut)', false),
          pSel('mnCut', 'Cut lines', 'solid', [['solid', 'Solid'], ['dashed', 'Dashed']])];
        if (C.coins.some(c => c.optional)) params.push(pBool('mnPenny', 'Add the 1¢ penny (still legal tender; banks no longer hand it out)', false));
        params.push(PRINT_TIPS.param());
        defTemplate(n, id, name, CAT_M, desc, params, (g, P, A) => {
          A = PRINT_TIPS.reserve(g, P, A, 'money');
          return moneySheet(g, P, A, C);
        });
      }
      moneyTpl(417, 'play-money-ca', 'Play money to cut out: Canada', 'Canadian coins and notes in a friendly cartoon style and the right colours: the 5¢ beaver, 10¢ schooner, 25¢ caribou, 50¢ coat of arms, the gold loonie with its loon and the two-colour toonie with its polar bear, and the blue $5, purple $10, green $20, red $50 and brown $100 notes. The 1¢ penny is an option. Coins print at real size or bigger; notes under 75% of real size or at 155%, never at real size. Every piece says PLAY MONEY and prints on one side. A mix sheet or a full page of one piece, in colour or as outlines to colour in.', CA, 'c100');
      moneyTpl(418, 'play-money-us', 'Play money to cut out: United States', 'US coins and bills in a friendly cartoon style and the right colours: the copper 1¢, the 5¢, 10¢, 25¢ and 50¢ coins and the golden $1 coin, and the green-grey $1, $2, $5, $10, $20, $50 and $100 bills with their colour tints. Landmarks and symbols instead of portraits. Coins print at real size or bigger; bills under 75% of real size or at 155%, never at real size. Every piece says PLAY MONEY and prints on one side. A mix sheet or a full page of one piece, in colour or as outlines to colour in.', US, 'c25');

      /* ======================= stamps ======================= */
      const ST_ASPECT = { rectP: 1.25, rectL: 0.78, square: 1, circle: 1, oval: 1.3, triangle: 0.866, diamond: 1.2, hexagon: 0.866, heart: 0.92, star: 0.95 };
      const ST_CONTENT = { rectP: [0, 0, 1, 1], rectL: [0, 0, 1, 1], square: [0, 0, 1, 1], circle: [0.16, 0.16, 0.68, 0.68], oval: [0.16, 0.16, 0.68, 0.68], triangle: [0.3, 0.5, 0.4, 0.46], diamond: [0.26, 0.26, 0.48, 0.48], hexagon: [0.2, 0.13, 0.6, 0.74], heart: [0.22, 0.2, 0.56, 0.44], star: [0.32, 0.38, 0.36, 0.32] };
      const isRect = k => k === 'rectP' || k === 'rectL' || k === 'square';
      // the outline of a shape centred on (0, 0), clockwise on the page: corner points (V) and the sides between them
      function shapeOf(kind, w, h) {
        const a = w / 2, b = h / 2;
        let V = null;
        if (isRect(kind)) V = [[-a, -b], [a, -b], [a, b], [-a, b]];
        else if (kind === 'triangle') V = [[0, -b], [a, b], [-a, b]];
        else if (kind === 'diamond') V = [[0, -b], [a, 0], [0, b], [-a, 0]];
        else if (kind === 'hexagon') V = [[-a / 2, -b], [a / 2, -b], [a, 0], [a / 2, b], [-a / 2, b], [-a, 0]];
        else if (kind === 'star') { const S = starPts(0, 0, 1, 0.5, 5), x0 = Math.min(...S.map(p => p[0])), x1 = Math.max(...S.map(p => p[0])), y0 = Math.min(...S.map(p => p[1])), y1 = Math.max(...S.map(p => p[1])); V = S.map(([x, y]) => [(x - (x0 + x1) / 2) * w / (x1 - x0), (y - (y0 + y1) / 2) * h / (y1 - y0)]); }
        if (V) return { V, sides: V.map((p, i) => [p, V[(i + 1) % V.length]]) };
        if (kind === 'heart') {
          const raw = t => [16 * Math.pow(Math.sin(t), 3), -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))];
          const all = []; for (let i = 0; i <= 160; i++) all.push(raw(i * 2 * Math.PI / 160));
          const x0 = Math.min(...all.map(p => p[0])), x1 = Math.max(...all.map(p => p[0])), y0 = Math.min(...all.map(p => p[1])), y1 = Math.max(...all.map(p => p[1]));
          const N = q => [(q[0] - (x0 + x1) / 2) * w / (x1 - x0), (q[1] - (y0 + y1) / 2) * h / (y1 - y0)];
          const s1 = all.slice(0, 81).map(N), s2 = all.slice(80).map(N);
          return { sides: [s1, s2], pts: s1.concat(s2.slice(1, -1)) };
        }
        const pts = []; for (let i = 0; i < 160; i++) { const t = i * 2 * Math.PI / 160; pts.push([a * Math.cos(t), b * Math.sin(t)]); }
        return { sides: [pts.concat([pts[0]])], pts };
      }
      // a polygon moved inward by m (either winding)
      function inset(V, m) {
        const n = V.length; let ar = 0; for (let i = 0; i < n; i++) { const p = V[i], q = V[(i + 1) % n]; ar += p[0] * q[1] - q[0] * p[1]; }
        if (ar < 0) m = -m;
        const L = []; for (let i = 0; i < n; i++) { const a = V[i], b = V[(i + 1) % n], len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-9, dx = (b[0] - a[0]) / len, dy = (b[1] - a[1]) / len; L.push([a[0] - dy * m, a[1] + dx * m, dx, dy]); }
        return V.map((_, i) => { const P1 = L[(i + n - 1) % n], P2 = L[i], den = P1[2] * P2[3] - P1[3] * P2[2]; if (Math.abs(den) < 1e-9) return [P2[0], P2[1]]; const t = ((P2[0] - P1[0]) * P2[3] - (P2[1] - P1[1]) * P2[2]) / den; return [P1[0] + P1[2] * t, P1[1] + P1[3] * t]; });
      }
      // the classic stamp edge: half-round bites along every side, a whole number of them per side so each corner is a point
      function scallop(sides, p) {
        const out = [], ns = sides.length;
        const dir = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-9; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
        // room left plain at a corner, so the bites of two sides meeting at a sharp point do not cross
        const room = i => { const A = sides[(i + ns - 1) % ns], Bs = sides[i], d1 = dir(A[A.length - 2], A[A.length - 1]), d2 = dir(Bs[0], Bs[1]), turn = Math.atan2(d1[0] * d2[1] - d1[1] * d2[0], d1[0] * d2[0] + d1[1] * d2[1]), th = Math.PI - turn, rr = p * 0.33; return th < Math.PI - 0.05 ? rr / Math.tan(th / 2) + rr * 0.4 : rr * 0.4; };
        sides.forEach((pl, si) => {
          const cum = [0]; for (let i = 1; i < pl.length; i++) cum.push(cum[i - 1] + Math.hypot(pl[i][0] - pl[i - 1][0], pl[i][1] - pl[i - 1][1]));
          const L = cum[cum.length - 1];
          const at = t => { t = clampN(t, 0, L); let i = 1; while (i < pl.length - 1 && cum[i] < t) i++; const a = pl[i - 1], b = pl[i], sg = (cum[i] - cum[i - 1]) || 1e-9, f = (t - cum[i - 1]) / sg; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, (b[0] - a[0]) / sg, (b[1] - a[1]) / sg]; };
          const m0 = Math.min(L / 3, p * 1.6, Math.max(0, room(si) - p * 0.17)), m1 = Math.min(L / 3, p * 1.6, Math.max(0, room((si + 1) % ns) - p * 0.17)), span0 = L - m0 - m1;
          const n = Math.max(1, Math.round(span0 / p)), st = span0 / n, rr = Math.min(st * 0.33, p * 0.4);
          const span = (t0, t1) => { const q = at(t0); out.push([q[0], q[1]]); cum.forEach((c, i) => { if (c > t0 + 1e-6 && c < t1 - 1e-6) out.push(pl[i]); }); };
          let t = 0;
          for (let k = 0; k < n; k++) {
            const c = m0 + (k + 0.5) * st;
            span(t, c - rr);
            for (let j = 0; j <= 10; j++) { const th = Math.PI * j / 10, uu = c - rr * Math.cos(th), d = rr * Math.sin(th), q = at(uu); out.push([q[0] - q[3] * d, q[1] + q[2] * d]); }
            t = c + rr;
          }
          span(t, L);
        });
        return out;
      }
      const pitch = w => clampN(w / 15, 1.6, 5);
      const mv = (pts, x, y) => pts.map(q => [x + q[0], y + q[1]]);
      // one stamp centred on (cx, cy). o.edge: the perforated cut edge; otherwise (a pane) only the printed frame
      function drawStamp(g, P, cx, cy, w, h, kind, o) {
        let S = shapeOf(kind, w, h);
        const p = o.p || pitch(Math.min(w, h * 1.2));
        // V7 (Dave, 17 December 2026): triangle stamps point up or down; the mirror keeps the corners in the same turning order
        if (o.down && S.V) { const V = S.V.map(([x, y]) => [x, -y]).reverse(); S = { V, sides: V.map((q, i) => [q, V[(i + 1) % V.length]]) }; }
        if (o.edge) g.poly(mv(scallop(S.sides, p), cx, cy), { c: '#222222', w: 0.3, abs: true, join: 'round' }, true, '#ffffff');
        const m = o.edge ? p * 0.45 + clampN(Math.min(w, h) * 0.05, 1.2, 5) : clampN(Math.min(w, h) * 0.06, 1.2, 5);
        const inner = S.V ? inset(S.V, m) : shapeOf(kind, w - 2 * m, h - 2 * m).pts;
        g.poly(mv(inner, cx, cy), { c: '#555555', w: 0.3, abs: true, join: 'round' }, true);
        if (P.stKind === 'blank') return;
        const F0 = ST_CONTENT[kind], F = o.down ? [F0[0], 1 - F0[1] - F0[3], F0[2], F0[3]] : F0, iw = w - 2 * m, ih = h - 2 * m, pad = clampN(Math.min(iw, ih) * 0.04, 0.8, 3);
        const R = { x: cx - iw / 2 + F[0] * iw + pad, y: cy - ih / 2 + F[1] * ih + pad, w: F[2] * iw - 2 * pad, h: F[3] * ih - 2 * pad };
        stampAreas(g, P, R);
      }
      function stampAreas(g, P, R) {
        const ink = '#777777';
        let top = R.y, bot = R.y + R.h;
        const gap = clampN(R.h * 0.04, 0.6, 2.5);
        if (P.stKind === 'artist') {
          const sz = clampN(R.h * 0.075, 1.2, 3.6);
          const lw = g.textWidth('Designed by', sz);
          if (lw < R.w * 0.62) { g.text('Designed by', R.x, bot - 0.4, { size: sz, c: '#555555' }); g.line(R.x + lw + 1, bot, R.x + R.w, bot, { c: ink, w: 0.2, abs: true }); }
          else { fitT(g, 'Designed by', R.x + R.w / 2, bot - sz * 1.4, R.w, { size: sz, align: 'center', c: '#555555' }); g.line(R.x, bot, R.x + R.w, bot, { c: ink, w: 0.2, abs: true }); bot -= sz * 1.1; }
          bot -= sz * 1.2 + gap;
        }
        if (P.stCountryOn) {
          const hc = clampN(R.h * 0.15, 2.2, 12), t = String(P.stCountry || '').trim();
          if (t) fitF(g, t.toUpperCase(), R.x + R.w / 2, top + hc * 0.78, R.w, { size: hc * 0.75, bold: true, align: 'center', c: '#333333' });
          else g.line(R.x + R.w * 0.08, top + hc * 0.85, R.x + R.w * 0.92, top + hc * 0.85, { c: ink, w: 0.2, abs: true });
          top += hc + gap;
        }
        if (bot - top < 2) return;
        if (P.stPicOn) g.rect(R.x, top, R.w, bot - top, { c: ink, w: 0.2, abs: true, dash: [1.2, 0.9] });
        if (P.stValueOn) {
          const vw = clampN(R.w * 0.36, 5, 32), vh = Math.min(clampN(R.h * 0.2, 3.5, 16), bot - top), x = R.x + R.w - vw, y = bot - vh;
          g.rect(x, y, vw, vh, { c: '#555555', w: 0.3, abs: true }, '#ffffff');
          const sz = vh * 0.62, sym = P.stUnit === 'c' ? '¢' : P.stUnit === 'd' ? '$' : '';
          if (sym) { const right = sym === '¢' || lang() === 'fr'; g.text(sym, right ? x + vw - vh * 0.2 : x + vh * 0.2, y + vh * 0.55, { size: sz, align: right ? 'right' : 'left', base: 'middle', c: '#333333', free: true }); }
        }
      }
      defTemplate(419, 'stamps', 'Postage stamps to design', CAT_ART,
        'Stamp outlines with the classic perforated edge, in ten shapes: tall and wide rectangles, square, circle, oval, triangle, diamond, hexagon, heart and star. Leave them blank, or give each one a line for the country, a picture area and a value box; the artist version adds a small "Designed by" line. Separate stamps to cut out, a pane of stamps with perforations between, or one or two large stamps to colour.',
        [pSel('stShape', 'Shape', 'rectP', [['rectP', 'Rectangle, tall'], ['rectL', 'Rectangle, wide'], ['square', 'Square'], ['circle', 'Circle'], ['oval', 'Oval'], ['triangle', 'Triangle'], ['diamond', 'Diamond'], ['hexagon', 'Hexagon'], ['heart', 'Heart'], ['star', 'Star']]),
          pSel('stKind', 'Stamps', 'areas', [['blank', 'Blank outlines'], ['areas', 'With areas for the country, picture and value'], ['artist', 'With areas and a "Designed by" line']]),
          pSel('stLayout', 'Layout', 'sheet', [['sheet', 'Separate stamps to cut out'], ['pane', 'A pane of stamps with perforations between'], ['big1', 'One large stamp to colour'], ['big2', 'Two large stamps to colour']]),
          pLen('stW', 'Stamp width', 40, 15, 120), pInt('stMax', 'Most stamps on a page (0: as many as fit)', 0, 0, 80),
          pBool('stCountryOn', 'Country name line', true), pText('stCountry', 'Country name (blank: a line to write it)', ''),
          pBool('stPicOn', 'Picture area', true), pBool('stValueOn', 'Value box', true),
          pSel('stUnit', 'Value box shows', 'c', [['c', '___ ¢'], ['d', '$ ___'], ['none', 'An empty box']]),
          Object.assign(pSel('stTri', 'Triangles', 'up', [['up', 'Pointing up'], ['down', 'Pointing down'], ['alt', 'Up and down in turn']]), { on: P => P.stShape === 'triangle' })],
        (g, P, A) => {
          const kind = ST_ASPECT[P.stShape] ? P.stShape : 'rectP', asp = ST_ASPECT[kind];
          const dn = (i, j) => kind === 'triangle' && (P.stTri === 'down' || (P.stTri === 'alt' && (i + j) % 2 === 1));
          let w = Math.min(P.stW, A.w, A.h / asp), h = w * asp, n = 0;
          if (P.stLayout === 'big1' || P.stLayout === 'big2') {
            const gap = 8;
            if (P.stLayout === 'big1') { w = Math.min(A.w, A.h / asp) * 0.94; h = w * asp; drawStamp(g, P, A.x + A.w / 2, A.y + A.h / 2, w, h, kind, { edge: true, down: dn(0, 0) }); n = 1; }
            else {
              const wv = Math.min(A.w, (A.h - gap) / 2 / asp) * 0.96, wh = Math.min((A.w - gap) / 2, A.h / asp) * 0.96;
              w = Math.max(wv, wh); h = w * asp;
              if (wv >= wh) [-1, 1].forEach(k => drawStamp(g, P, A.x + A.w / 2, A.y + A.h / 2 + k * (h + gap) / 2, w, h, kind, { edge: true, down: dn(0, (k + 1) / 2) }));
              else [-1, 1].forEach(k => drawStamp(g, P, A.x + A.w / 2 + k * (w + gap) / 2, A.y + A.h / 2, w, h, kind, { edge: true, down: dn((k + 1) / 2, 0) }));
              n = 2;
            }
            return n === 1 ? `One large stamp, ${fmtLen(w, P)} wide.` : `${n} large stamps, each ${fmtLen(w, P)} wide.`;
          }
          if (P.stLayout === 'pane') {
            const sv = 8, p = pitch(Math.min(w, h * 1.2));
            let cols = Math.max(1, Math.floor((A.w - 2 * sv + 1e-6) / w)), rows = Math.max(1, Math.floor((A.h - 2 * sv - 4 + 1e-6) / h));
            if (A.w - 2 * sv < w || A.h - 2 * sv - 4 < h) { const k = Math.min((A.w - 2 * sv) / w, (A.h - 2 * sv - 4) / h); w *= k; h *= k; cols = rows = 1; }
            if (P.stMax) { cols = Math.min(cols, P.stMax); rows = Math.min(rows, Math.max(1, Math.floor(P.stMax / cols))); }
            n = cols * rows;
            const pw = cols * w, ph = rows * h, x0 = A.x + (A.w - pw) / 2, y0 = A.y + (A.h - ph - 4) / 2;
            g.rect(x0 - sv, y0 - sv, pw + 2 * sv, ph + 2 * sv + 4, { c: '#222222', w: 0.3, abs: true });
            for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) drawStamp(g, P, x0 + (i + 0.5) * w, y0 + (j + 0.5) * h, w, h, kind, { edge: false, p, down: dn(i, j) });
            const holes = [], r = p * 0.27;
            for (let j = 0; j <= rows; j++) { const k = Math.max(1, Math.round(pw / p)); for (let q = 0; q <= k; q++) holes.push([x0 + q * pw / k, y0 + j * h, r]); }
            for (let i = 0; i <= cols; i++) { const k = Math.max(1, Math.round(ph / p)); for (let q = 1; q < k; q++) holes.push([x0 + i * w, y0 + q * ph / k, r]); }
            g.circles(holes, { c: '#888888', w: 0.2, abs: true });
            fitT(g, I18N.T('A pane of {1} stamps', n), A.x + A.w / 2, y0 + ph + sv * 0.55 + 2.6, pw, { size: 2.6, align: 'center', c: '#777777' });
            return `A pane of ${n} stamps, each ${fmtLen(w, P)} × ${fmtLen(h, P)}.`;
          }
          const gap = clampN(w * 0.1, 3, 6), cols = Math.max(1, Math.floor((A.w + gap) / (w + gap))), rows = Math.max(1, Math.floor((A.h + gap) / (h + gap)));
          n = P.stMax ? Math.min(P.stMax, cols * rows) : cols * rows;
          const used = Math.ceil(n / cols), tw = Math.min(n, cols) * (w + gap) - gap, x0 = A.x + (A.w - tw) / 2, y0 = A.y + (A.h - (used * (h + gap) - gap)) / 2;
          for (let i = 0; i < n; i++) drawStamp(g, P, x0 + (i % cols) * (w + gap) + w / 2, y0 + Math.floor(i / cols) * (h + gap) + h / 2, w, h, kind, { edge: true, down: dn(i % cols, Math.floor(i / cols)) });
          return `${n} stamps, each ${fmtLen(w, P)} × ${fmtLen(h, P)}.`;
        });

      /* ======================= envelopes ======================= */
      // id, option label, finished width (the opening side) and height in mm, usual fold, short name
      const ENV = [
        ['b10', '#10 business (4 1/8 × 9 1/2 in)', 241.3, 104.775, 'wallet', '#10 business'],
        ['a2', 'A2 (4 3/8 × 5 3/4 in), for quarter-letter cards', 146.05, 111.125, 'pointed', 'A2'],
        ['a6', 'A6 (4 3/4 × 6 1/2 in), for 4 × 6 in cards and photos', 165.1, 120.65, 'wallet', 'A6'],
        ['a7', 'A7 (5 1/4 × 7 1/4 in), for 5 × 7 in cards', 184.15, 133.35, 'wallet', 'A7'],
        ['sq5', 'Square card (5 1/4 × 5 1/4 in), for 5 × 5 in cards', 133.35, 133.35, 'pointed', 'Square card'],
        ['coin1', 'Coin or seed #1 (2 1/4 × 3 1/2 in)', 57.15, 88.9, 'pocket', 'Coin or seed #1'],
        ['coin3', 'Coin or seed #3 (2 1/2 × 4 1/4 in)', 63.5, 107.95, 'pocket', 'Coin or seed #3'],
        ['mini', 'Mini, for gift cards (3 3/4 × 2 3/4 in)', 95.25, 69.85, 'wallet', 'Mini'],
        ['tiny', 'Tiny, for little letters (2 × 1 1/2 in)', 50.8, 38.1, 'diamond', 'Tiny'],
        // V7 (Dave, 17 December 2026): the two common international sizes
        ['c6', 'C6 (114 × 162 mm), for A6 cards and A4 folded in four', 162, 114, 'wallet', 'C6'],
        ['dl', 'DL (110 × 220 mm), for A4 letters folded in three', 220, 110, 'wallet', 'DL'],
        ['custom', 'My own size', 0, 0, 'pointed', 'My own size']];
      const R4 = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
      // a strip inside a polygon along its edge i, from f0 to f1 of the edge's length, d wide
      function band(V, i, d, f0, f1) {
        const n = V.length; let ar = 0; for (let k = 0; k < n; k++) { const p = V[k], q = V[(k + 1) % n]; ar += p[0] * q[1] - q[0] * p[1]; }
        const a = V[i], b = V[(i + 1) % n], len = Math.hypot(b[0] - a[0], b[1] - a[1]), s = ar < 0 ? -1 : 1, nx = -(b[1] - a[1]) / len * s, ny = (b[0] - a[0]) / len * s;
        const p0 = [a[0] + (b[0] - a[0]) * f0, a[1] + (b[1] - a[1]) * f0], p1 = [a[0] + (b[0] - a[0]) * f1, a[1] + (b[1] - a[1]) * f1];
        return [p0, p1, [p1[0] + nx * d, p1[1] + ny * d], [p0[0] + nx * d, p0[1] + ny * d]];
      }
      // the net of one envelope: the front panel is (0, 0)–(W, H) and the opening is on its top edge
      function envNet(style, W, H) {
        const polys = [R4(0, 0, W, H)], glue = [];
        let label, bb;
        if (style === 'pocket') {
          const tw = clampN(0.16 * W, 6, 14), tt = Math.min(tw, 0.1 * H), fd = Math.min(0.33 * H, 0.45 * W, 40), fr = Math.min(0.18 * W, fd * 0.7), lip = Math.min(8, 0.08 * H), yb = 2 * H - lip, rn = Math.min(9, 0.12 * W);
          const back = [[0, H], [W, H], [W, yb]]; for (let j = 0; j <= 12; j++) { const a = Math.PI * j / 12; back.push([W / 2 + rn * Math.cos(a), yb - rn * Math.sin(a)]); } back.push([0, yb]);
          const tl = [[0, 0], [0, H], [-tw, H - tt], [-tw, tt]], tr = [[W, 0], [W + tw, tt], [W + tw, H - tt], [W, H]];
          polys.push(back, tl, tr, [[0, 0], [fr, -fd], [W - fr, -fd], [W, 0]]);
          glue.push(inset(tl, 0.8), inset(tr, 0.8));
          label = { x: W / 2, y: -fd * 0.6, w: W - 2 * fr - 2 };
          bb = [-tw, -fd, W + tw, yb];
        } else if (style === 'diamond') {
          const a = 0.56 * W, yc = 0.42 * H, bt = yc * W / (2 * a), bm = (H - yc) * W / (2 * a), d = Math.min(6, 0.09 * W);
          const bottom = [[0, H], [W, H], [W / 2, H + bm]];
          polys.push([[0, 0], [0, H], [-a, yc]], [[W, 0], [W + a, yc], [W, H]], [[0, 0], [W / 2, -bt], [W, 0]], bottom);
          glue.push(band(bottom, 1, d, 0.06, 0.62), band(bottom, 2, d, 0.38, 0.94));
          label = { x: W / 2, y: -bt * 0.32, w: W * 0.48 };
          bb = [-a, -bt, W + a, H + bm];
        } else {
          const s = Math.min(0.17 * W, 0.3 * H, 30), c = Math.min(0.2 * H, s), d = Math.min(6, 0.09 * W);
          polys.push([[0, 0], [0, H], [-s, H - c], [-s, c]], [[W, 0], [W + s, c], [W + s, H - c], [W, H]]);
          let tb, bm, t;
          if (style === 'wallet') {
            tb = Math.min(0.36 * H, 45); bm = 0.62 * H; t = 0.07 * W; const r = Math.min(0.12 * W, tb * 0.8);
            polys.push([[0, 0], [r, -tb], [W - r, -tb], [W, 0]]);
            label = { x: W / 2, y: -tb * 0.55, w: W - 2 * r - 4 };
          } else {
            tb = Math.min(0.5 * H, 0.42 * W); bm = 0.58 * H; t = 0.2 * W;
            polys.push([[0, 0], [W / 2, -tb], [W, 0]]);
            label = { x: W / 2, y: -tb * 0.3, w: W * 0.5 };
          }
          const bottom = [[0, H], [W, H], [W - t, H + bm], [t, H + bm]];
          polys.push(bottom);
          glue.push(band(bottom, 1, d, 0.08, 0.85), band(bottom, 3, d, 0.15, 0.92));
          bb = [-s, -tb, W + s, H + bm];
        }
        return { polys, glue, label, bb, W, H };
      }
      const inSym = () => (lang() === 'fr' ? 'po' : 'in');
      function inches(mm) {
        const e = Math.round(mm / 25.4 * 8), w = Math.floor(e / 8), f = e % 8, fr = ['', '1/8', '1/4', '3/8', '1/2', '5/8', '3/4', '7/8'][f];
        return w && fr ? `${w} ${fr}` : w ? String(w) : fr || '0';
      }
      const dims = (W, H, P) => (P.units === 'in' ? `${inches(W)} × ${inches(H)} ${inSym()}` : `${Math.round(W)} × ${Math.round(H)} mm`);
      function drawEnvelope(g, P, N, name, size) {
        const W = N.W, H = N.H;
        N.glue.forEach(q => {
          g.poly(q, null, true, '#dedede');
          // the text runs along the longest side of the tab
          let a = q[0], b = q[1], len = 0; q.forEach((p, i) => { const r = q[(i + 1) % q.length], l = Math.hypot(r[0] - p[0], r[1] - p[1]); if (l > len) { len = l; a = p; b = r; } });
          const cx = q.reduce((s, p) => s + p[0], 0) / q.length, cy = q.reduce((s, p) => s + p[1], 0) / q.length;
          let ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; if (ang > 90) ang -= 180; if (ang < -90) ang += 180;
          let ar = 0; q.forEach((p, i) => { const r = q[(i + 1) % q.length]; ar += p[0] * r[1] - r[0] * p[1]; });
          const wide = Math.abs(ar) / 2 / Math.max(len, 1e-9);
          if (wide > 3) fitT(g, 'Glue', cx, cy, Math.max(len, 4) * 0.6, { size: Math.min(2.4, wide * 0.5), align: 'center', base: 'middle', c: '#777777', rot: ang });
        });
        const L = N.label;
        const nm = /^(A\d|C\d|DL)$/.test(name) ? (o => fitF(g, name, L.x, L.y - 1.6, L.w, o)) : (o => fitT(g, name, L.x, L.y - 1.6, L.w, o));
        const sz = clampN(L.w * 0.07, 1.4, 3.2);
        nm({ size: sz, bold: true, align: 'center', c: '#666666' });
        fitT(g, I18N.T('Finished size: {1}', size), L.x, L.y + sz * 0.75, L.w, { size: sz * 0.85, align: 'center', c: '#666666' });
        {
          const lab = P.envAddr ? 'Address side (outside)' : 'Inside: the address goes on the other side of this panel';
          const ls = clampN(Math.min(W, H) * 0.045, 1.3, 2.6), ly = P.envAddr ? H - ls * 0.8 : H * 0.5;
          fitT(g, lab, W / 2, ly, W * 0.9, { size: ls, align: 'center', base: 'middle', c: '#b4b4b4' });
        }
        if (P.envAddr) {
          const sw = clampN(0.15 * W, 8, 24), sh = sw * 1.2, sx = W - sw / 2 - clampN(W * 0.04, 2, 6), sy = sh / 2 + clampN(H * 0.05, 2, 6);
          g.poly(mv(scallop(shapeOf('rectP', sw, sh).sides, pitch(sw)), sx, sy), { c: '#9a9a9a', w: 0.25, abs: true }, true);
          fitT(g, 'STAMP', sx, sy, sw * 0.7, { size: sw * 0.16, align: 'center', base: 'middle', c: '#9a9a9a' });
          const lo = { c: '#9a9a9a', w: 0.25, abs: true }, sp = clampN(H * 0.11, 4, 9);
          if (W >= 70) for (let k = 0; k < 2; k++) g.line(W * 0.05, H * 0.08 + (k + 1) * sp * 0.75, W * 0.4, H * 0.08 + (k + 1) * sp * 0.75, lo);
          const nL = H >= 60 ? 3 : 2, x0 = W * (W >= 70 ? 0.36 : 0.12);
          for (let k = 0; k < nL; k++) { const y = H * 0.5 + k * sp; if (y < H - 2) g.line(x0, y, W * 0.92, y, lo); }
        }
        // fold lines where two pieces meet, cut lines everywhere else
        const cnt = new Map(), key = (a, b) => { const k1 = a.map(v => Math.round(v * 100)).join(','), k2 = b.map(v => Math.round(v * 100)).join(','); return k1 < k2 ? k1 + '|' + k2 : k2 + '|' + k1; };
        N.polys.forEach(p => p.forEach((a, i) => { const k = key(a, p[(i + 1) % p.length]); cnt.set(k, (cnt.get(k) || 0) + 1); }));
        const cut = [], fold = [], done = new Set();
        N.polys.forEach(p => p.forEach((a, i) => { const b = p[(i + 1) % p.length], k = key(a, b); if (done.has(k)) return; done.add(k); (cnt.get(k) > 1 ? fold : cut).push([a[0], a[1], b[0], b[1]]); }));
        g.lines(fold, { c: '#555555', w: 0.3, abs: true, dash: [2.2, 1.3] }); g.lines(cut, { c: '#000000', w: 0.35, abs: true });
      }
      // as many nets as fit, in rows of one way round, and the strip left over filled with them the other way round
      function pack(B, w, h, gap) {
        const grid = (W0, H0, a, b) => ({ nx: Math.max(0, Math.floor((W0 + gap + 1e-6) / (a + gap))), ny: Math.max(0, Math.floor((H0 + gap + 1e-6) / (b + gap))) });
        let best = [];
        for (const r of [false, true]) {
          const a = r ? h : w, b = r ? w : h, a2 = r ? w : h, b2 = r ? h : w, G = grid(B.w, B.h, a, b);
          if (!G.nx || !G.ny) continue;
          const items = [];
          for (let j = 0; j < G.ny; j++) for (let i = 0; i < G.nx; i++) items.push({ x: B.x + i * (a + gap), y: B.y + j * (b + gap), r, w: a, h: b });
          const rx = G.nx * (a + gap), ry = G.ny * (b + gap), G2 = grid(B.w - rx, B.h, a2, b2), G3 = grid(B.w, B.h - ry, a2, b2);
          if (G2.nx * G2.ny >= G3.nx * G3.ny) { for (let j = 0; j < G2.ny; j++) for (let i = 0; i < G2.nx; i++) items.push({ x: B.x + rx + i * (a2 + gap), y: B.y + j * (b2 + gap), r: !r, w: a2, h: b2 }); }
          else for (let j = 0; j < G3.ny; j++) for (let i = 0; i < G3.nx; i++) items.push({ x: B.x + i * (a2 + gap), y: B.y + ry + j * (b2 + gap), r: !r, w: a2, h: b2 });
          if (items.length > best.length) best = items;
        }
        if (best.length) { const x1 = Math.max(...best.map(s => s.x + s.w)), y1 = Math.max(...best.map(s => s.y + s.h)), dx = (B.x + B.w - x1) / 2, dy = (B.y + B.h - y1) / 2; best.forEach(s => { s.x += dx; s.y += dy; }); }
        return best;
      }
      function placeNet(g, sp, N, k, fn) {
        const [x0, y0, x1, y1] = N.bb, c = g.c;
        c.save();
        if (sp.r) { c.translate(sp.x + (y1 - y0) * k, sp.y); c.rotate(Math.PI / 2); } else c.translate(sp.x, sp.y);
        if (k !== 1) c.scale(k, k);
        c.translate(-x0, -y0);
        try { fn(); } finally { c.restore(); }
      }
      defTemplate(420, 'envelopes', 'Envelopes in standard sizes (Letter and Tabloid)', CAT_NET,
        'Envelopes to cut and fold at their real finished sizes: #10 business, A2, A6, A7, a square envelope for 5 × 5 in cards, #1 and #3 coin or seed envelopes, a mini envelope for gift cards and a tiny one for little letters, or your own size. Four folds: pointed flap, wallet flap, pocket with side seams, and diamond fold. Solid cut lines, dashed fold lines and shaded glue tabs, with the finished size printed on a flap. Print on Letter or Tabloid (11 × 17 in); envelopes too big for Letter say so. Gang printing puts as many as fit on one sheet. Address lines and a stamp box are an option.',
        [pSel('envSize', 'Size', 'a2', ENV.map(e => [e[0], e[1]])),
          pSel('envStyle', 'Fold', 'auto', [['auto', 'The usual fold for this size'], ['pointed', 'Pointed flap'], ['wallet', 'Wallet flap (straight)'], ['pocket', 'Pocket with side seams (flap on the end)'], ['diamond', 'Diamond fold']]),
          pLen('envW', 'My own size: width (the opening side)', 120, 30, 320), pLen('envH', 'My own size: height', 90, 25, 320),
          pBool('envGang', 'Gang print: as many as fit on the sheet', false),
          pBool('envAddr', 'Address lines and a stamp box on the front', false)],
        (g, P, A) => {
          const E = ENV.find(e => e[0] === P.envSize) || ENV[1], own = E[0] === 'custom';
          const W = own ? P.envW : E[2], H = own ? P.envH : E[3], style = P.envStyle === 'auto' ? E[4] : P.envStyle;
          const N = envNet(style, W, H), bw = N.bb[2] - N.bb[0], bh = N.bb[3] - N.bb[1], size = dims(W, H, P);
          const B = { x: A.x, y: A.y, w: A.w, h: A.h - 8 };
          fitT(g, P.envAddr ? 'Cut on the solid lines. Fold on the dashed lines away from the printed side, so the address lines are outside. Glue the back of the shaded tabs.' : 'Cut on the solid lines. Fold on the dashed lines toward the printed side. Glue the shaded tabs.', A.x + A.w / 2, A.y + A.h - 2, A.w, { size: 2.8, align: 'center', c: '#555555' });
          let spots = [];
          if (P.envGang) spots = pack(B, bw, bh, 3);
          else if (bw <= B.w && bh <= B.h) spots = [{ x: B.x + (B.w - bw) / 2, y: B.y + (B.h - bh) / 2, r: false }];
          else if (bh <= B.w && bw <= B.h) spots = [{ x: B.x + (B.w - bh) / 2, y: B.y + (B.h - bw) / 2, r: true }];
          if (!spots.length) {
            const tw = 279.4 - P.ml - P.mr, th = 431.8 - P.mt - P.mb - 8, onT = (bw <= tw && bh <= th) || (bh <= tw && bw <= th);
            const msg = onT ? 'This envelope is too big for this paper. Choose Tabloid (11 × 17 in) in Page size.' : 'This envelope is too big for this paper. Choose a larger page size.';
            const y = B.y + 12;
            fitT(g, msg, B.x + B.w / 2, B.y + 6, B.w, { size: 3.6, bold: true, align: 'center', c: '#a93226' });
            const r = (bw > bh) !== (B.w > B.h), pw = r ? bh : bw, ph = r ? bw : bh, k = Math.min(B.w / pw, (B.h - 22) / ph) * 0.92;
            if (k > 0.02) {
              placeNet(g, { x: B.x + (B.w - pw * k) / 2, y: y + 4, r }, N, k, () => drawEnvelope(g, P, N, E[5], size));
              fitT(g, 'Preview only, not to size.', B.x + B.w / 2, y + 4 + ph * k + 5, B.w, { size: 3, italic: true, align: 'center', c: '#777777' });
            }
            return onT ? 'Too big for this paper: choose Tabloid (11 × 17 in).' : 'Too big for this paper: choose a larger page.';
          }
          spots.forEach(sp => placeNet(g, sp, N, 1, () => drawEnvelope(g, P, N, E[5], size)));
          return `${E[5]}: finished size ${size}; ${spots.length} on this sheet.`;
        }, { page: { page: 'Letter', mt: 6, mb: 6, ml: 6, mr: 6 } });

      return { PIC, drawCoin, drawNote, shapeOf, scallop, envNet };
    })();
