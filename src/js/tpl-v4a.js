    /**
     * V4 TEMPLATES (part A): general grids, geometric & drawing, art & design,
     * maths & science (teacher pack, astronomy). Numbers 181 onward.
     */
    {
      const CAT_G = 'General grids', CAT_GEO = 'Geometric & drawing grids', CAT_ART = 'Art & design', CAT_SCI = 'Maths, science & technical';
      const S3 = Math.sqrt(3);
      const regPoly = (cx, cy, r, n, rotDeg) => Array.from({ length: n }, (_, i) => { const a = (rotDeg + i * 360 / n) * DEG; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
      const thin = P => ({ c: P.ink, w: 0.15 }), heavy = P => ({ c: P.ink2, w: 0.3 }), grey = { c: '#bbbbbb', w: 0.12 };
      const colLabel = i => { let s = '', n = i; do { s = String.fromCharCode(65 + (n % 26)) + s; n = Math.floor(n / 26) - 1; } while (n >= 0); return s; };
      // lay out n boxes of aspect w:h (or as large as possible) in A; returns rects
      function cellsFor(A, n, aspect, gap) {
        gap = gap == null ? 6 : gap; let best = null;
        for (let cols = 1; cols <= n; cols++) {
          const rows = Math.ceil(n / cols), cw = (A.w - gap * (cols - 1)) / cols, chh = (A.h - gap * (rows - 1)) / rows;
          if (cw <= 0 || chh <= 0) continue;
          let w = cw, h = cw / aspect; if (h > chh) { h = chh; w = h * aspect; }
          if (!best || w * h > best.w * best.h) best = { cols, rows, w, h };
        }
        if (!best) return [];
        const out = [], tw = best.cols * best.w + gap * (best.cols - 1), th = best.rows * best.h + gap * (best.rows - 1);
        const x0 = A.x + (A.w - tw) / 2, y0 = A.y + (A.h - th) / 2;
        for (let i = 0; i < n; i++) { const c = i % best.cols, r = Math.floor(i / best.cols); out.push({ x: x0 + c * (best.w + gap), y: y0 + r * (best.h + gap), w: best.w, h: best.h }); }
        return out;
      }
      function fillPart(g, P, R, kind, sp) {
        if (kind === 'grid') g.grid(R, sp, sp, { minor: thin(P), major: heavy(P), every: 5, border: true });
        else if (kind === 'lines') { const s = []; for (let y = R.y + sp; y <= R.y + R.h + 1e-6; y += sp) s.push([R.x, y, R.x + R.w, y]); g.lines(s, thin(P)); }
        else if (kind === 'dots') { const pts = []; for (let y = R.y; y <= R.y + R.h + 1e-6; y += sp) for (let x = R.x; x <= R.x + R.w + 1e-6; x += sp) pts.push([x, y]); g.dots(pts, 0.25, P.ink2); }
        else if (kind === 'blank') g.rect(R.x, R.y, R.w, R.h, heavy(P));
      }
      const PART_KINDS = [['blank', 'Blank box'], ['grid', 'Square grid'], ['lines', 'Ruled lines'], ['dots', 'Dot grid'], ['none', 'Nothing']];

      /* ------------------------------- GENERAL GRIDS ------------------------------- */
      defTemplate(181, 'split-page', 'Split page (half and half)', CAT_G,
        'One page in two parts: grid, lines, dots or a blank box in each, top and bottom or side by side.',
        [pSel('split', 'Split', 'tb', [['tb', 'Top and bottom'], ['lr', 'Left and right']]), pNum('share', 'First part’s share', 50, 20, 80, 1, '%'),
          pSel('partA', 'First part', 'blank', PART_KINDS), pSel('partB', 'Second part', 'lines', PART_KINDS), pLen('sp', 'Grid, dot or line spacing', 7, 4, 15), pLen('gap', 'Gap between the parts', 4, 0, 20)],
        (g, P, A) => {
          const f = P.share / 100; let R1, R2;
          if (P.split === 'tb') { const h1 = (A.h - P.gap) * f; R1 = { x: A.x, y: A.y, w: A.w, h: h1 }; R2 = { x: A.x, y: A.y + h1 + P.gap, w: A.w, h: A.h - h1 - P.gap }; }
          else { const w1 = (A.w - P.gap) * f; R1 = { x: A.x, y: A.y, w: w1, h: A.h }; R2 = { x: A.x + w1 + P.gap, y: A.y, w: A.w - w1 - P.gap, h: A.h }; }
          fillPart(g, P, R1, P.partA, P.sp); fillPart(g, P, R2, P.partB, P.sp);
          return `${P.share}% / ${100 - P.share}% split.`;
        });
      defTemplate(182, 'story-paper', 'Primary story paper (picture box above lines)', CAT_G,
        'A box for a drawing above handwriting lines with a dashed midline, for early writers.',
        [pNum('boxShare', 'Picture box share of the page', 45, 20, 70, 1, '%'), pLen('u', 'Letter body height (top line to baseline ÷ 2)', 8, 4, 20),
          pSel('mid', 'Midline', 'dash', [['dash', 'Dashed'], ['dot', 'Dotted'], ['none', 'None']]), pBool('boxFrame', 'Frame the picture box', true)],
        (g, P, A) => {
          const bh = A.h * P.boxShare / 100;
          if (P.boxFrame) g.rect(A.x, A.y, A.w, bh, { c: P.ink2, w: 0.4 });
          let y = A.y + bh + P.u * 1.2, rows = 0;
          while (y + 2 * P.u <= A.y + A.h + 1e-6) {
            g.hline(A.x, A.x + A.w, y, { c: P.ink2, w: 0.3 });
            if (P.mid !== 'none') g.hline(A.x, A.x + A.w, y + P.u, { c: P.ink, w: 0.25, dash: P.mid === 'dash' ? [1.6, 1.2] : [0.3, 1] });
            g.hline(A.x, A.x + A.w, y + 2 * P.u, { c: '#d9342b', w: 0.35 });
            y += 3 * P.u; rows++;
          }
          return `${rows} writing rows, ${fmtLen(2 * P.u, P)} high.`;
        });
      defTemplate(183, 'coordinate-grid', 'Grid with lettered and numbered coordinates', CAT_G,
        'A square grid with A, B, C … and 1, 2, 3 … along the edges, for map games, battleship and plotting.',
        [pLen('cell', 'Cell size', 10, 4, 30), pSel('labelsX', 'Columns labelled', 'letters', [['letters', 'A, B, C …'], ['numbers', '1, 2, 3 …']]), pSel('labelsY', 'Rows labelled', 'numbers', [['letters', 'A, B, C …'], ['numbers', '1, 2, 3 …']]), pBool('allSides', 'Labels on all four sides', false), pBool('fromZero', 'Number from 0', false)],
        (g, P, A) => {
          const m = 6, R = { x: A.x + m, y: A.y + m, w: A.w - (P.allSides ? 2 : 1) * m, h: A.h - (P.allSides ? 2 : 1) * m };
          const G = g.grid(R, P.cell, P.cell, { minor: thin(P), major: heavy(P), border: true, align: 'start' });
          const lab = (kind, i) => kind === 'letters' ? colLabel(i) : String(i + (P.fromZero ? 0 : 1));
          const sz = Math.min(3.2, P.cell * 0.45);
          for (let i = 0; i < G.nx; i++) { const x = G.x0 + (i + 0.5) * P.cell; g.text(lab(P.labelsX, i), x, G.y0 - 1.5, { size: sz, align: 'center' }); if (P.allSides) g.text(lab(P.labelsX, i), x, G.y0 + G.h + sz + 1, { size: sz, align: 'center' }); }
          for (let j = 0; j < G.ny; j++) { const y = G.y0 + (j + 0.5) * P.cell; g.text(lab(P.labelsY, j), G.x0 - 1.5, y, { size: sz, align: 'right', base: 'middle' }); if (P.allSides) g.text(lab(P.labelsY, j), G.x0 + G.w + 1.5, y, { size: sz, base: 'middle' }); }
          return `${G.nx} × ${G.ny} cells.`;
        });

      /* ---------------------------- GEOMETRIC & DRAWING ---------------------------- */
      // Edge-1 vertex sets on a lattice; edges are the vertex pairs one unit apart
      const sq2 = (1 + S3) / Math.SQRT2;
      const TILINGS = {
        '4.4.4.4': { name: 'squares', a: [1, 0], b: [0, 1], v: [[0, 0]] },
        '3.3.3.3.3.3': { name: 'triangles', a: [1, 0], b: [0.5, S3 / 2], v: [[0, 0]] },
        '6.6.6': { name: 'hexagons', a: [S3, 0], b: [S3 / 2, 1.5], v: regPoly(0, 0, 1, 6, 30) },
        '4.8.8': { name: 'octagons and squares', a: [1 + Math.SQRT2, 0], b: [0, 1 + Math.SQRT2], v: regPoly(0, 0, 1 / (2 * Math.sin(Math.PI / 8)), 8, 22.5) },
        '3.6.3.6': { name: 'trihexagonal', a: [2, 0], b: [1, S3], v: regPoly(0, 0, 1, 6, 0) },
        '3.4.6.4': { name: 'rhombitrihexagonal', a: [1 + S3, 0], b: [(1 + S3) / 2, (1 + S3) * S3 / 2], v: regPoly(0, 0, 1, 6, 30) },
        '3.12.12': { name: 'truncated hexagonal', a: [2 + S3, 0], b: [(2 + S3) / 2, (2 + S3) * S3 / 2], v: regPoly(0, 0, 1 / (2 * Math.sin(Math.PI / 12)), 12, 15) },
        '4.6.12': { name: 'truncated trihexagonal', a: [3 + S3, 0], b: [(3 + S3) / 2, (3 + S3) * S3 / 2], v: regPoly(0, 0, 1 / (2 * Math.sin(Math.PI / 12)), 12, 15) },
        '3.3.4.3.4': { name: 'snub square', a: [sq2, 0], b: [0, sq2], v: regPoly(0, 0, Math.SQRT1_2, 4, 30).concat(regPoly(sq2 / 2, sq2 / 2, Math.SQRT1_2, 4, 60)) },
        '3.3.3.4.4': { name: 'elongated triangular', a: [1, 0], b: [0.5, 1 + S3 / 2], v: [[0, 0], [0, 1]] },
        '3.3.3.3.6': { name: 'snub hexagonal', a: [2.5, S3 / 2], b: [0.5, 1.5 * S3], v: regPoly(0, 0, 1, 6, 0) }
      };
      function latticeVerts(T, cover) {
        const la = Math.hypot(...T.a), lb = Math.hypot(...T.b), N = Math.ceil(2 * cover / Math.min(la, lb)) + 2, out = [];
        for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) {
          const ox = i * T.a[0] + j * T.b[0], oy = i * T.a[1] + j * T.b[1];
          if (Math.abs(ox) > cover + 3 || Math.abs(oy) > cover + 3) continue;
          T.v.forEach(p => out.push([ox + p[0], oy + p[1]]));
        }
        return out;
      }
      function makeHash(pts) {
        const H = new Map(), key = (i, j) => i * 100003 + j;
        pts.forEach((p, k) => { const kk = key(Math.floor(p[0]), Math.floor(p[1])); if (!H.has(kk)) H.set(kk, []); H.get(kk).push(k); });
        return {
          near(x, y, r, fn) { const i0 = Math.floor(x - r), i1 = Math.floor(x + r), j0 = Math.floor(y - r), j1 = Math.floor(y + r); for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const L = H.get(key(i, j)); if (L) L.forEach(fn); } },
          find(x, y, tol) { let hit = -1; this.near(x, y, tol, k => { if (Math.hypot(pts[k][0] - x, pts[k][1] - y) < tol) hit = k; }); return hit; }
        };
      }
      function unitEdges(pts) {
        // drop duplicate vertices first
        const H0 = makeHash([]), uniq = [], hh = makeHash(uniq);
        void H0;
        const seen = new Map();
        pts.forEach(p => { const k = Math.round(p[0] * 1e4) + ',' + Math.round(p[1] * 1e4); if (!seen.has(k)) { seen.set(k, 1); uniq.push(p); } });
        const H = makeHash(uniq), E = [];
        uniq.forEach((p, a) => H.near(p[0], p[1], 1.01, b => { if (b > a && Math.abs(Math.hypot(uniq[b][0] - p[0], uniq[b][1] - p[1]) - 1) < 1e-4) E.push([a, b]); }));
        void hh;
        return { V: uniq, E, H };
      }
      function cairoEdges(cover) {
        const { V, E, H } = unitEdges(latticeVerts(TILINGS['3.3.4.3.4'], cover + 2));
        const ri = 1 / (2 * S3), out = [];
        E.forEach(([a, b]) => {
          const p = V[a], q = V[b], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], n = [-(q[1] - p[1]), q[0] - p[0]];
          const side = s => (H.find(m[0] + s * n[0] * S3 / 2, m[1] + s * n[1] * S3 / 2, 1e-3) >= 0 ? [m[0] + s * n[0] * ri, m[1] + s * n[1] * ri] : [m[0] + s * n[0] * 0.5, m[1] + s * n[1] * 0.5]);
          const c1 = side(1), c2 = side(-1); out.push([c1[0], c1[1], c2[0], c2[1]]);
        });
        return out;
      }
      defTemplate(184, 'archimedean-tilings', 'Archimedean tiling paper', CAT_GEO,
        'Paper ruled with one of the eleven tilings by regular polygons (4.8.8, 3.4.6.4, 3.12.12 …) or the Cairo pentagon tiling, for pattern design.',
        [pSel('tiling', 'Tiling', '4.8.8', Object.keys(TILINGS).map(k => [k, `${k} (${TILINGS[k].name})`]).concat([['cairo', 'Cairo pentagons (dual of 3.3.4.3.4)']])), pLen('edge', 'Edge length', 8, 4, 30), pBool('verts', 'Dots at the corners', false)],
        (g, P, A) => {
          const e = P.edge, cx = A.x + A.w / 2, cy = A.y + A.h / 2, cover = Math.hypot(A.w, A.h) / 2 / e + 1;
          let segs;
          if (P.tiling === 'cairo') segs = cairoEdges(cover).map(s => [cx + s[0] * e, cy + s[1] * e, cx + s[2] * e, cy + s[3] * e]);
          else { const { V, E } = unitEdges(latticeVerts(TILINGS[P.tiling], cover)); segs = E.map(([a, b]) => [cx + V[a][0] * e, cy + V[a][1] * e, cx + V[b][0] * e, cy + V[b][1] * e]); if (P.verts) g.clip(A.x, A.y, A.w, A.h, () => g.dots(V.map(p => [cx + p[0] * e, cy + p[1] * e]), 0.35, P.ink2)); }
          segs = segs.filter(s => Math.max(s[0], s[2]) > A.x - e && Math.min(s[0], s[2]) < A.x + A.w + e && Math.max(s[1], s[3]) > A.y - e && Math.min(s[1], s[3]) < A.y + A.h + e);
          g.clip(A.x, A.y, A.w, A.h, () => g.lines(segs, { c: P.ink2, w: 0.25 }));
          return P.tiling === 'cairo' ? `Cairo tiling, ${segs.length} edges.` : `${P.tiling} ${TILINGS[P.tiling].name}, edge ${fmtLen(e, P)}.`;
        });
      defTemplate(185, 'aperiodic-paper', 'Penrose and quasi-periodic tiling paper', CAT_GEO,
        'Rhombus tilings that never repeat (Penrose 5-fold, Ammann–Beenker 8-fold, 12-fold), from de Bruijn’s multigrid.',
        [pSel('qkind', 'Tiling', 'p5', [['p5', 'Penrose rhombs (5-fold)'], ['ab', 'Ammann–Beenker (8-fold)'], ['d12', 'Twelve-fold rhombs']]), pLen('edge', 'Edge length', 8, 5, 30), pBool('shadeThin', 'Shade the thinnest tiles', false)],
        (g, P, A) => {
          const n = { p5: 5, ab: 4, d12: 6 }[P.qkind], e = P.edge, cx = A.x + A.w / 2, cy = A.y + A.h / 2;
          const cover = Math.min(45, Math.hypot(A.w, A.h) / 2 / e + 2), reach = Math.ceil(cover / (n / 2)) + 2;
          const gam = Array.from({ length: n }, (_, k) => 0.2 + 0.6 * ((k * 0.618034 + 0.137) % 1));
          const tiles = GP_TILES.multigrid(n, gam, reach).tiles.filter(t => { const m = t.pts.reduce((s, p) => [s[0] + p[0] / 4, s[1] + p[1] / 4], [0, 0]); return Math.abs(m[0]) * e < A.w / 2 + e && Math.abs(m[1]) * e < A.h / 2 + e; });
          const seen = new Set(), segs = [];
          tiles.forEach(t => t.pts.forEach((p, i) => { const q = t.pts[(i + 1) % 4], k = [p, q].map(z => Math.round(z[0] * 1e3) + ',' + Math.round(z[1] * 1e3)).sort().join('|'); if (!seen.has(k)) { seen.add(k); segs.push([cx + p[0] * e, cy + p[1] * e, cx + q[0] * e, cy + q[1] * e]); } }));
          g.clip(A.x, A.y, A.w, A.h, () => {
            if (P.shadeThin) tiles.filter(t => t.cls === 1).forEach(t => g.poly(t.pts.map(p => [cx + p[0] * e, cy + p[1] * e]), null, true, '#e6e6e6'));
            g.lines(segs, { c: P.ink2, w: 0.25 });
          });
          return `${tiles.length} rhombs, edge ${fmtLen(e, P)}.`;
        });
      const GOLD = (1 + Math.sqrt(5)) / 2;
      function compFrame(g, P, R, kind) {
        const x0 = R.x, y0 = R.y, w = R.w, h = R.h, x1 = x0 + w, y1 = y0 + h, L = (a, b, c, d, o) => g.line(a, b, c, d, o || { c: '#c0504d', w: 0.2 });
        g.rect(x0, y0, w, h, { c: P.ink2, w: 0.4 });
        if (kind === 'thirds' || kind === 'phi') { const f = kind === 'thirds' ? 1 / 3 : 1 / GOLD ** 2; [f, 1 - f].forEach(t => { L(x0 + w * t, y0, x0 + w * t, y1); L(x0, y0 + h * t, x1, y0 + h * t); }); }
        else if (kind === 'diag' || kind === 'harm' || kind === 'root2') {
          L(x0, y0, x1, y1); L(x1, y0, x0, y1);
          const recip = (cx, cy, dx, dy) => { const nx = -dy, ny = dx; let t = Infinity; [[x0, 0], [x1, 0]].forEach(([X]) => { if (Math.abs(nx) > 1e-9) { const s = (X - cx) / nx; if (s > 1e-6) t = Math.min(t, s); } }); [[y0], [y1]].forEach(([Y]) => { if (Math.abs(ny) > 1e-9) { const s = (Y - cy) / ny; if (s > 1e-6) t = Math.min(t, s); } }); if (t < Infinity) L(cx, cy, cx + nx * t, cy + ny * t, { c: P.ink2, w: 0.2 }); };
          // reciprocal from each corner, at right angles to the diagonal that misses it, pointing into the frame
          recip(x0, y0, -(y1 - y0) * 0 + (x1 - x0) * 0 - w, h); recip(x1, y1, w, -h); recip(x1, y0, -h * 0 - w, -h); recip(x0, y1, w, h);
          if (kind === 'harm') { const mx = x0 + w / 2, my = y0 + h / 2; [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].forEach(([cx, cy]) => { L(cx, cy, cx === x0 ? x1 : x0, my, { c: P.ink, w: 0.15 }); L(cx, cy, mx, cy === y0 ? y1 : y0, { c: P.ink, w: 0.15 }); }); }
          if (kind === 'root2') { L(x0 + w / 2, y0, x0 + w / 2, y1, { c: P.ink, w: 0.15 }); L(x0, y0 + h / 2, x1, y0 + h / 2, { c: P.ink, w: 0.15 }); }
        } else if (kind === 'spiral') {
          let W = w, H = W / GOLD; if (H > h) { H = h; W = H * GOLD; }
          let rx = x0 + (w - W) / 2, ry = y0 + (h - H) / 2, rw = W, rh = H;
          g.rect(rx, ry, rw, rh, { c: P.ink, w: 0.2 });
          for (let k = 0; k < 10 && rw > 0.5 && rh > 0.5; k++) {
            const d = k % 4;
            if (d === 0) { const s = rh; L(rx + s, ry, rx + s, ry + rh, { c: P.ink, w: 0.15 }); g.arc(rx + s, ry + s, s, Math.PI, 1.5 * Math.PI, { c: '#c0504d', w: 0.3 }); rx += s; rw -= s; }
            else if (d === 1) { const s = rw; L(rx, ry + s, rx + rw, ry + s, { c: P.ink, w: 0.15 }); g.arc(rx, ry + s, s, 1.5 * Math.PI, 2 * Math.PI, { c: '#c0504d', w: 0.3 }); ry += s; rh -= s; }
            else if (d === 2) { const s = rh; L(rx + rw - s, ry, rx + rw - s, ry + rh, { c: P.ink, w: 0.15 }); g.arc(rx + rw - s, ry, s, 0, 0.5 * Math.PI, { c: '#c0504d', w: 0.3 }); rw -= s; }
            else { const s = rw; L(rx, ry + rh - s, rx + rw, ry + rh - s, { c: P.ink, w: 0.15 }); g.arc(rx + s, ry + rh - s, s, 0.5 * Math.PI, Math.PI, { c: '#c0504d', w: 0.3 }); rh -= s; }
          }
        }
      }
      defTemplate(186, 'composition-grids', 'Composition grids (thirds, golden section, armatures)', CAT_GEO,
        'Frames ruled with the rule of thirds, the phi grid, the golden spiral, diagonals and reciprocals, the √2 armature or the 14-line harmonic armature.',
        [pSel('comp', 'Grid', 'thirds', [['thirds', 'Rule of thirds'], ['phi', 'Phi grid (golden section)'], ['spiral', 'Golden spiral and squares'], ['diag', 'Diagonals and reciprocals'], ['root2', '√2 armature (halves, diagonals, reciprocals)'], ['harm', 'Harmonic armature (14 lines)']]),
          pSel('frameAsp', 'Frame proportion', 'page', [['page', 'Fill the space'], ['1.5', '3 : 2'], ['1.3333', '4 : 3'], ['1.7778', '16 : 9'], ['1', 'Square'], ['1.618', 'Golden rectangle'], ['1.4142', '√2 (A paper)']]),
          pInt('frames', 'Frames per page', 1, 1, 12), pBool('portraitF', 'Upright frames', false)],
        (g, P, A) => {
          let asp = P.frameAsp === 'page' ? 0 : +P.frameAsp; if (asp && P.portraitF) asp = 1 / asp;
          const R = asp ? cellsFor(A, P.frames, asp, 8) : cellsFor(A, P.frames, P.frames === 1 ? A.w / A.h : (P.portraitF ? 0.75 : 1.5), 8);
          R.forEach(r => compFrame(g, P, r, P.comp));
          return `${R.length} frame${R.length > 1 ? 's' : ''} of ${fmtLen(R[0] ? R[0].w : 0, P)} × ${fmtLen(R[0] ? R[0].h : 0, P)}.`;
        });
      defTemplate(187, 'curvilinear-perspective', 'Curvilinear (fisheye) perspective grid', CAT_GEO,
        'Four-point and five-point perspective: straight lines become arcs of circles through pairs of vanishing points on the rim.',
        [pSel('vps', 'Type', '4', [['4', 'Four-point (left, right, up, down)'], ['5', 'Five-point (fisheye, with a centre point)']]), pInt('perFam', 'Lines in each family', 14, 4, 40), pBool('degRim', 'Degree ticks on the rim', true)],
        (g, P, A) => {
          const cx = A.x + A.w / 2, cy = A.y + A.h / 2, R = Math.min(A.w, A.h) / 2 - 3, n = P.perFam;
          g.clipCircle(cx, cy, R, () => {
            for (let i = 1; i < n; i++) {
              const th = (-90 + 180 * i / n) * DEG, y = R * Math.tan(th / 2);
              if (Math.abs(y) < 1e-6) { g.line(cx - R, cy, cx + R, cy, { c: P.ink2, w: 0.3 }); g.line(cx, cy - R, cx, cy + R, { c: P.ink2, w: 0.3 }); continue; }
              const c = (y * y - R * R) / (2 * y), r = Math.abs(y - c);
              g.circle(cx, cy + c, r, thin(P)); g.circle(cx + c, cy, r, thin(P));
            }
            if (P.vps === '5') { const s = []; for (let i = 0; i < 2 * n; i++) { const a = i * Math.PI / n; s.push([cx, cy, cx + R * Math.cos(a), cy + R * Math.sin(a)]); } g.lines(s, { c: '#c0504d', w: 0.15 }); }
          });
          g.circle(cx, cy, R, { c: P.ink2, w: 0.45 });
          if (P.degRim) { const s = []; for (let d = 0; d < 360; d += 5) { const a = d * DEG, t = d % 30 ? 1.2 : 2.5; s.push([cx + R * Math.cos(a), cy + R * Math.sin(a), cx + (R + t) * Math.cos(a), cy + (R + t) * Math.sin(a)]); } g.lines(s, { c: P.ink2, w: 0.2 }); }
          g.dots([[cx - R, cy], [cx + R, cy], [cx, cy - R], [cx, cy + R]].concat(P.vps === '5' ? [[cx, cy]] : []), 0.9, '#c0504d');
          return `${P.vps}-point perspective in a circle of radius ${fmtLen(R, P)}.`;
        });
      defTemplate(188, 'equirectangular-grid', 'Equirectangular 360° grid', CAT_GEO,
        'A 2 : 1 grid of longitude and latitude for 360° panoramas and VR drawings, with the curves that the edges of a box room make.',
        [pSel('eqStep', 'Grid every', '15', [['10', '10°'], ['15', '15°'], ['30', '30°']]), pBool('roomCurves', 'Curves of a box room (edges parallel to the floor)', true), pBool('eqLabels', 'Degree labels', true)],
        (g, P, A) => {
          let W = A.w - 8, H = W / 2; if (H > A.h - 8) { H = A.h - 8; W = 2 * H; }
          const x0 = A.x + (A.w - W) / 2, y0 = A.y + (A.h - H) / 2, st = +P.eqStep, X = lon => x0 + (lon + 180) / 360 * W, Y = lat => y0 + (90 - lat) / 180 * H;
          const s = [];
          for (let lon = -180; lon <= 180; lon += st) s.push([X(lon), y0, X(lon), y0 + H]);
          for (let lat = -90; lat <= 90; lat += st) s.push([x0, Y(lat), x0 + W, Y(lat)]);
          g.lines(s, thin(P)); g.hline(x0, x0 + W, Y(0), { c: P.ink2, w: 0.45 }); g.rect(x0, y0, W, H, heavy(P));
          if (P.roomCurves) {
            const curves = [];
            for (let lon0 = -180; lon0 < 180; lon0 += 90) for (let e = st; e < 90; e += st) [e, -e].forEach(ev => {
              const pts = []; for (let k = 0; k <= 60; k++) { const dl = -90 + 180 * k / 60; let lon = lon0 + dl; if (lon < -180) lon += 360; if (lon > 180) lon -= 360; pts.push([lon, Math.atan(Math.tan(ev * DEG) * Math.cos(dl * DEG)) / DEG]); }
              let cur = []; pts.forEach((p, i) => { if (i && Math.abs(p[0] - pts[i - 1][0]) > 180) { curves.push(cur); cur = []; } cur.push([X(p[0]), Y(p[1])]); }); curves.push(cur);
            });
            g.polys(curves.filter(c => c.length > 1), { c: '#c0504d', w: 0.15 });
          }
          if (P.eqLabels) { for (let lon = -180; lon <= 180; lon += 2 * st) g.text(`${lon}°`, X(lon), y0 - 1.5, { size: 2.2, align: 'center', c: '#888888' }); for (let lat = -90 + 2 * st; lat < 90; lat += 2 * st) g.text(`${lat}°`, x0 - 1.5, Y(lat), { size: 2.2, align: 'right', base: 'middle', c: '#888888' }); }
          return `${fmtLen(W, P)} × ${fmtLen(H, P)}; 1° = ${fmtLen(W / 360, P)}.`;
        });
      defTemplate(189, 'iso-hex-dots', 'Isometric and hexagon dot paper', CAT_GEO,
        'Dots on a triangular lattice for isometric drawing, or only the corners of a honeycomb, with the centres marked if wanted.',
        [pSel('dkind', 'Dots', 'iso', [['iso', 'Isometric (every lattice point)'], ['hex', 'Hexagon corners only'], ['hexc', 'Hexagon corners and centres (centres in red)']]), pLen('sp', 'Dot spacing', 5, 3, 20), pNum('dot', 'Dot size', 0.5, 0.2, 2, 0.1, 'mm'), pBool('vertical', 'Rows vertical instead of horizontal', false)],
        (g, P, A) => {
          const s = P.sp, pts = [], ctr = [], ny = Math.floor(A.h / (s * S3 / 2)), nx = Math.floor(A.w / s);
          for (let j = 0; j <= (P.vertical ? nx : ny); j++) for (let i = -1; i <= (P.vertical ? ny : nx) + 1; i++) {
            const u = i * s + (j % 2) * s / 2, v = j * s * S3 / 2; let x = A.x + u, y = A.y + v; if (P.vertical) { x = A.x + v; y = A.y + u; }
            if (x < A.x - 1e-6 || x > A.x + A.w + 1e-6 || y < A.y - 1e-6 || y > A.y + A.h + 1e-6) continue;
            const isC = (((i - Math.floor(j / 2) - j) % 3) + 3) % 3 === 0;
            if (P.dkind === 'iso' || !isC) pts.push([x, y]); else if (P.dkind === 'hexc') ctr.push([x, y]);
          }
          g.dots(pts, P.dot / 2, P.ink2); if (ctr.length) g.dots(ctr, P.dot / 2, '#c0504d');
          return `${pts.length + ctr.length} dots, ${fmtLen(s, P)} apart.`;
        });

      /* -------------------------------- ART & DESIGN -------------------------------- */
      defTemplate(190, 'value-scale', 'Value scale, grey scale and notan squares', CAT_ART,
        'Empty value-scale strips to paint from white to black, a printed grey scale to check against, or squares for two- and three-value notan studies.',
        [pSel('vkind', 'Sheet', 'scale', [['scale', 'Value-scale strips to fill in'], ['grey', 'Printed grey scale'], ['notan', 'Notan squares (2 and 3 values)']]), pInt('steps', 'Steps from white to black', 9, 3, 15)],
        (g, P, A) => {
          if (P.vkind === 'notan') {
            const R = cellsFor(A, 6, 1, 10);
            R.forEach((r, i) => { const rr = { x: r.x, y: r.y + 5, w: r.w - 5, h: r.h - 5 }; g.rect(rr.x, rr.y, rr.w, rr.w, heavy(P)); g.text(i < 3 ? '2 values: black and white' : '3 values: white, grey, black', rr.x, r.y + 3, { size: 2.6 }); });
            return 'Six notan squares.';
          }
          const n = P.steps, bw = Math.min(18, A.w / n), rowsN = P.vkind === 'grey' ? 3 : Math.floor((A.h + 8) / (bw + 14)), x0 = A.x + (A.w - bw * n) / 2;
          for (let r = 0; r < rowsN; r++) {
            const y = A.y + r * (bw + 14) + 5;
            for (let i = 0; i < n; i++) {
              if (P.vkind === 'grey') { const v = Math.round(255 * (1 - i / (n - 1))), hx = v.toString(16).padStart(2, '0'); g.rect(x0 + i * bw, y, bw, bw, heavy(P), `#${hx}${hx}${hx}`); }
              else g.rect(x0 + i * bw, y, bw, bw, heavy(P));
              g.text(String(i + 1), x0 + (i + 0.5) * bw, y + bw + 3.5, { size: 2.4, align: 'center', c: '#888888' });
            }
            g.text('white', x0, y - 1.5, { size: 2.4, c: '#888888' }); g.text('black', x0 + n * bw, y - 1.5, { size: 2.4, align: 'right', c: '#888888' });
          }
          return `${rowsN} strip${rowsN > 1 ? 's' : ''} of ${n} steps.`;
        });
      defTemplate(191, 'colour-mixing', 'Colour-mixing chart grid', CAT_ART,
        'A grid with your paints along the top and the side: each square is the mix of its row and column; the diagonal holds the pure colours.',
        [pInt('ncol', 'Colours', 8, 3, 16), pLen('cell', 'Square size', 15, 8, 30), pBool('tints', 'Extra rows for tints (with white) and shades (with black)', false)],
        (g, P, A) => {
          const n = P.ncol, extra = P.tints ? 2 : 0, lab = 24, c = Math.min(P.cell, (A.w - lab) / n, (A.h - lab) / (n + extra)), x0 = A.x + lab, y0 = A.y + lab;
          for (let i = 0; i < n; i++) {
            g.line(x0 + i * c + 1, A.y + 2, x0 + (i + 1) * c - 1, A.y + 2, grey); g.circle(x0 + (i + 0.5) * c, A.y + 2 + Math.min(8, c * 0.35) + 2, Math.min(8, c * 0.35), thin(P));
            g.line(A.x + 1, y0 + (i + 0.5) * c + 3, A.x + lab - 12, y0 + (i + 0.5) * c + 3, grey); g.circle(A.x + lab - 6, y0 + (i + 0.5) * c, Math.min(5, c * 0.3), thin(P));
          }
          for (let j = 0; j < n + extra; j++) for (let i = 0; i < n; i++) g.rect(x0 + i * c, y0 + j * c, c, c, i === j ? heavy(P) : thin(P), i === j ? '#f0f0f0' : null);
          if (extra) { g.text('+ white', A.x, y0 + (n + 0.5) * c, { size: 2.6, base: 'middle' }); g.text('+ black', A.x, y0 + (n + 1.5) * c, { size: 2.6, base: 'middle' }); }
          return `${n} × ${n} mixes, squares ${fmtLen(c, P)}.`;
        });
      function loomis(g, P, cx, cy, r, side) {
        const o = { c: P.ink2, w: 0.3 }, f = { c: P.ink, w: 0.2, dash: [1.2, 0.8] };
        g.circle(cx, cy, r, o);
        if (!side) {
          g.ellipse(cx - r * 0.72, cy, r * 0.22, r * 0.68, 0, f); g.ellipse(cx + r * 0.72, cy, r * 0.22, r * 0.68, 0, f);
          g.line(cx, cy - r, cx, cy + 2 * r, f);
          [[-r, 'hairline'], [0, 'brow'], [r, 'nose'], [2 * r, 'chin']].forEach(([dy, t]) => { g.line(cx - r * 0.75, cy + dy, cx + r * 0.75, cy + dy, { c: '#c0504d', w: 0.2 }); g.text(t, cx + r * 1.05, cy + dy, { size: Math.max(1.8, r * 0.12), base: 'middle', c: '#999999' }); });
          g.line(cx - r * 0.72, cy + r * 0.55, cx - r * 0.3, cy + 2 * r, o); g.line(cx + r * 0.72, cy + r * 0.55, cx + r * 0.3, cy + 2 * r, o); g.line(cx - r * 0.3, cy + 2 * r, cx + r * 0.3, cy + 2 * r, o);
          g.ellipse(cx - r * 0.38, cy + r * 0.3, r * 0.17, r * 0.08, 0, { c: P.ink, w: 0.15 }); g.ellipse(cx + r * 0.38, cy + r * 0.3, r * 0.17, r * 0.08, 0, { c: P.ink, w: 0.15 });
        } else {
          g.circle(cx, cy, r * 0.68, f); g.line(cx, cy - r * 0.68, cx, cy + r * 0.68, f); g.line(cx - r * 0.68, cy, cx + r * 0.68, cy, f);
          g.line(cx + r * 0.68, cy - r, cx + r * 0.95, cy + 2 * r, { c: '#c0504d', w: 0.2 });
          [[-r], [0], [r], [2 * r]].forEach(([dy]) => g.line(cx - r * 0.3, cy + dy, cx + r * 1.2, cy + dy, { c: '#c0504d', w: 0.15 }));
          g.line(cx - r * 0.2, cy + r * 0.55, cx + r * 0.5, cy + 2 * r, o); g.line(cx + r * 0.5, cy + 2 * r, cx + r * 0.95, cy + 2 * r, o);
          g.ellipse(cx - r * 0.1, cy + r * 0.35, r * 0.13, r * 0.25, 0, { c: P.ink, w: 0.2 });
        }
      }
      defTemplate(192, 'loomis-heads', 'Loomis head proportion sheet', CAT_ART,
        'Andrew Loomis’s method: a ball for the cranium with the sides sliced off, and the face in three equal parts (hairline, brow, nose, chin).',
        [pInt('heads', 'Heads per page', 4, 1, 9), pSel('view', 'View', 'both', [['front', 'Front'], ['side', 'Side (profile)'], ['both', 'Front and side alternately']])],
        (g, P, A) => {
          const R = cellsFor(A, P.heads, 0.8, 6);
          R.forEach((c, i) => { const r = Math.min(c.w / 2.8, c.h / 3.6); loomis(g, P, c.x + c.w / 2 - (P.view === 'side' || (P.view === 'both' && i % 2) ? r * 0.25 : 0), c.y + r * 1.25, r, P.view === 'side' || (P.view === 'both' && i % 2 === 1)); });
          return `${R.length} heads; the face is three equal parts below the hairline.`;
        });
      const CARDS = { atc: ['Artist trading card', 63.5, 88.9], tarot: ['Tarot card', 70, 120], poker: ['Playing card', 63.5, 88.9], postcard: ['Postcard 4 × 6 in', 101.6, 152.4], bc: ['Business card', 88.9, 50.8], mini: ['Mini card', 70, 28] };
      defTemplate(193, 'card-sheet', 'Artist trading cards and card sheets', CAT_ART,
        'As many cards as fit on the page (ATC 2.5 × 3.5 in, tarot, postcards, business cards), with bleed and safe-area lines and crop marks.',
        [pSel('card', 'Card', 'atc', Object.keys(CARDS).map(k => [k, CARDS[k][0]])), pLen('cgap', 'Gap between cards', 4, 0, 15), pBool('bleedSafe', 'Bleed and safe-area lines (3 mm)', true), pBool('crops', 'Crop marks', true)],
        (g, P, A) => {
          const [nm, cw, chh] = CARDS[P.card], gp = P.cgap, nx = Math.max(1, Math.floor((A.w + gp) / (cw + gp))), ny = Math.max(1, Math.floor((A.h + gp) / (chh + gp)));
          const x0 = A.x + (A.w - nx * cw - (nx - 1) * gp) / 2, y0 = A.y + (A.h - ny * chh - (ny - 1) * gp) / 2, cm = [];
          for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
            const x = x0 + i * (cw + gp), y = y0 + j * (chh + gp);
            g.rect(x, y, cw, chh, { c: P.ink2, w: 0.3 });
            if (P.bleedSafe) { g.rect(x + 3, y + 3, cw - 6, chh - 6, { c: P.ink, w: 0.12, dash: [1, 1] }); if (gp >= 6) g.rect(x - 3, y - 3, cw + 6, chh + 6, { c: '#d98880', w: 0.12, dash: [0.6, 0.8] }); }
            if (P.crops && gp >= 4) [[x, y], [x + cw, y], [x, y + chh], [x + cw, y + chh]].forEach(([px, py]) => { const sx = px === x ? -1 : 1, sy = py === y ? -1 : 1; cm.push([px + sx * 0.8, py, px + sx * Math.min(3, gp / 2), py], [px, py + sy * 0.8, px, py + sy * Math.min(3, gp / 2)]); });
          }
          g.lines(cm, { c: '#000000', w: 0.15 });
          return `${nx * ny} ${nm.toLowerCase()}s of ${fmtLen(cw, P)} × ${fmtLen(chh, P)}.`;
        });
      const DEVICES = { phone: ['Phone', 9, 19.5, 3], tablet: ['Tablet', 3, 4, 2], browser: ['Browser window', 16, 10, 0], watch: ['Watch', 1, 1.2, 4] };
      defTemplate(194, 'wireframes', 'Phone, tablet and browser wireframes', CAT_ART,
        'Device outlines for sketching app screens and web pages, with an 8-point grid inside and lines for notes.',
        [pSel('device', 'Device', 'phone', Object.keys(DEVICES).map(k => [k, DEVICES[k][0]])), pInt('nscreens', 'Screens per page', 3, 1, 12), pBool('notes', 'Lines for notes under each', true), pBool('gridIn', 'Faint 8-point grid inside', true)],
        (g, P, A) => {
          const [nm, aw, ah] = DEVICES[P.device], noteH = P.notes ? 0.25 : 0, R = cellsFor(A, P.nscreens, aw / ah / (1 + noteH), 8);
          R.forEach(c => {
            const h = c.h / (1 + noteH), w = c.w, x = c.x, y = c.y;
            if (P.device === 'browser') { g.rect(x, y, w, h, heavy(P)); g.hline(x, x + w, y + 7, heavy(P)); g.dots([[x + 3, y + 3.5], [x + 6, y + 3.5], [x + 9, y + 3.5]], 0.9, P.ink); g.rect(x + 14, y + 1.8, w - 20, 3.4, thin(P)); if (P.gridIn) g.clip(x, y + 7, w, h - 7, () => g.grid({ x, y: y + 7, w, h: h - 7 }, 4, 4, { minor: { c: '#eeeeee', w: 0.1 }, align: 'start' })); }
            else {
              const b = P.device === 'watch' ? w * 0.12 : w * 0.05, r = Math.min(w, h) * (P.device === 'watch' ? 0.25 : 0.1);
              const rr = (X, Y, W, H, R0) => { const pts = []; [[X + W - R0, Y + R0, -90], [X + W - R0, Y + H - R0, 0], [X + R0, Y + H - R0, 90], [X + R0, Y + R0, 180]].forEach(([qx, qy, a0]) => { for (let k = 0; k <= 6; k++) { const a = (a0 + 15 * k) * DEG; pts.push([qx + R0 * Math.cos(a), qy + R0 * Math.sin(a)]); } }); g.poly(pts, heavy(P), true); };
              rr(x, y, w, h, r); const sx = x + b, sy = y + b * (P.device === 'phone' ? 2.2 : 1), sw = w - 2 * b, sh = h - b * (P.device === 'phone' ? 4.4 : 2);
              g.rect(sx, sy, sw, sh, thin(P)); if (P.gridIn) g.clip(sx, sy, sw, sh, () => g.grid({ x: sx, y: sy, w: sw, h: sh }, 4, 4, { minor: { c: '#eeeeee', w: 0.1 }, align: 'start' }));
            }
            if (P.notes) for (let k = 1; k <= 4; k++) { const ly = y + h + k * (c.h - h) / 4.5; if (ly < c.y + c.h) g.hline(x, x + w, ly, grey); }
          });
          return `${R.length} ${nm.toLowerCase()} outline${R.length > 1 ? 's' : ''}.`;
        });

      /* ----------------------------- MATHS: TEACHER PACK ----------------------------- */
      defTemplate(195, 'ten-frames', 'Ten frames and five frames', CAT_SCI,
        'Frames of 2 × 5 (or 1 × 5) boxes for counters, to show numbers to 10 or 20.',
        [pSel('frameKind', 'Frames', 'ten', [['five', 'Five frames'], ['ten', 'Ten frames'], ['double', 'Double ten frames (to 20)']]), pLen('cellSz', 'Box size', 18, 8, 30), pBool('counters', 'Faint circles in the boxes', false)],
        (g, P, A) => {
          const rowsPer = P.frameKind === 'five' ? 1 : (P.frameKind === 'double' ? 4 : 2), c = Math.min(P.cellSz, A.w / 5.2), fh = rowsPer * c + (P.frameKind === 'double' ? c * 0.4 : 0), n = Math.max(1, Math.floor((A.h + c * 0.6) / (fh + c * 0.6)));
          const x0 = A.x + (A.w - 5 * c) / 2;
          for (let k = 0; k < n; k++) {
            const y0 = A.y + k * (fh + c * 0.6);
            const block = yb => { for (let r = 0; r < (P.frameKind === 'five' ? 1 : 2); r++) for (let i = 0; i < 5; i++) { g.rect(x0 + i * c, yb + r * c, c, c, { c: P.ink2, w: 0.3 }); if (P.counters) g.circle(x0 + (i + 0.5) * c, yb + (r + 0.5) * c, c * 0.32, grey); } g.rect(x0, yb, 5 * c, (P.frameKind === 'five' ? 1 : 2) * c, { c: P.ink2, w: 0.6 }); };
            block(y0); if (P.frameKind === 'double') block(y0 + 2.4 * c);
          }
          return `${n} frame${n > 1 ? 's' : ''}, boxes ${fmtLen(c, P)}.`;
        });
      const PV_NAMES = ['Millions', 'Hundred thousands', 'Ten thousands', 'Thousands', 'Hundreds', 'Tens', 'Ones'];
      defTemplate(196, 'place-value', 'Place-value chart', CAT_SCI,
        'Columns for millions down to ones (and tenths, hundredths, thousandths), with base-ten block pictures over the first columns.',
        [pSel('pvFrom', 'Largest place', 'thousands', [['hundreds', 'Hundreds'], ['thousands', 'Thousands'], ['millions', 'Millions']]), pInt('decimals', 'Decimal places', 0, 0, 3), pInt('rowsPV', 'Rows', 6, 1, 20), pBool('blocks', 'Base-ten block pictures (ones, tens, hundreds)', true)],
        (g, P, A) => {
          const start = { hundreds: 4, thousands: 3, millions: 0 }[P.pvFrom], cols = PV_NAMES.slice(start).concat(P.decimals ? ['.'] : [], ['Tenths', 'Hundredths', 'Thousandths'].slice(0, P.decimals));
          const headH = P.blocks ? 24 : 12, rowH = Math.min(18, (A.h - headH) / P.rowsPV);
          const T = g.table({ x: A.x, y: A.y, w: A.w, h: headH + rowH * P.rowsPV }, cols.map(c => ({ label: '', w: c === '.' ? 0.3 : 1 })), rowH, headH, { rows: P.rowsPV, headFill: '#f2f2f2' });
          cols.forEach((c, i) => {
            const x = (T.xs[i] + T.xs[i + 1]) / 2, cw = T.xs[i + 1] - T.xs[i];
            g.text(c, x, A.y + (P.blocks ? 20 : 7), { size: Math.min(3, cw / Math.max(4, c.length) * 1.6), align: 'center', bold: true });
            if (!P.blocks) return;
            const u = Math.min(1.4, cw / 14), bx = x, by = A.y + 9;
            if (c === 'Ones') g.rect(bx - u, by - u, 2 * u, 2 * u, { c: P.ink2, w: 0.2 }, '#dde8f3');
            else if (c === 'Tens') for (let k = 0; k < 10; k++) g.rect(bx - u, by - 5 * u + k * u, 2 * u, u, { c: P.ink2, w: 0.12 }, '#dde8f3');
            else if (c === 'Hundreds') { g.rect(bx - 5 * u, by - 5 * u, 10 * u, 10 * u, { c: P.ink2, w: 0.25 }, '#dde8f3'); g.grid({ x: bx - 5 * u, y: by - 5 * u, w: 10 * u, h: 10 * u }, u, u, { minor: { c: P.ink2, w: 0.08 }, align: 'start' }); }
          });
          return `${cols.filter(c => c !== '.').length} places, ${P.rowsPV} rows.`;
        });
      defTemplate(197, 'times-table', 'Multiplication (times-table) grid', CAT_SCI,
        'A square grid of products up to 10 × 10, 12 × 12 or more, filled in or blank to complete, with the square numbers shaded.',
        [pInt('maxN', 'Up to', 12, 5, 20), pBool('blankGrid', 'Blank (to fill in)', false), pBool('shadeSq', 'Shade the square numbers', true)],
        (g, P, A) => {
          const n = P.maxN, c = Math.min(A.w, A.h) / (n + 1), x0 = A.x + (A.w - c * (n + 1)) / 2, y0 = A.y, sz = Math.min(4, c * 0.42);
          for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
            const x = x0 + i * c, y = y0 + j * c, head = i === 0 || j === 0;
            g.rect(x, y, c, c, thin(P), head ? '#e9eef5' : (P.shadeSq && i === j ? '#fdf1d6' : null));
            const v = head ? (i === 0 && j === 0 ? '×' : String(i || j)) : (P.blankGrid ? '' : String(i * j));
            if (v) g.text(v, x + c / 2, y + c / 2, { size: sz, align: 'center', base: 'middle', bold: head });
          }
          g.rect(x0, y0, c * (n + 1), c * (n + 1), heavy(P));
          return `${n} × ${n} table.`;
        });
      defTemplate(198, 'fraction-strips', 'Fraction strips (fraction wall)', CAT_SCI,
        'One whole, then halves, thirds, quarters … each strip cut into equal parts, to compare fractions.',
        [pInt('maxDen', 'Down to 1/n', 12, 4, 16), pBool('fracLabels', 'Write the fractions', true), pBool('decimal', 'Show decimals too', false)],
        (g, P, A) => {
          const h = Math.min(14, A.h / P.maxDen);
          for (let d = 1; d <= P.maxDen; d++) {
            const y = A.y + (d - 1) * h, w = A.w / d;
            for (let i = 0; i < d; i++) {
              g.rect(A.x + i * w, y, w, h, { c: P.ink2, w: 0.3 }, d % 2 ? '#f4f8fc' : '#fbf5ea');
              if (P.fracLabels) g.text(d === 1 ? '1' : `1/${d}` + (P.decimal ? ` = ${(1 / d).toFixed(3).replace(/0+$/, '')}` : ''), A.x + (i + 0.5) * w, y + h / 2, { size: Math.min(3.2, h * 0.4, w / (P.decimal ? 6 : 2.8)), align: 'center', base: 'middle' });
            }
          }
          return `Strips from 1 to 1/${P.maxDen}.`;
        });
      defTemplate(199, 'fraction-circles', 'Fraction circles', CAT_SCI,
        'Circles cut into equal sectors: a set from whole to twelfths, or many of one kind, labelled to cut out.',
        [pSel('dens', 'Circles', 'set', [['set', 'A set: 1, 1/2, 1/3 … 1/12'], ['one', 'All with one denominator (below)']]), pInt('den', 'Denominator', 8, 2, 24), pBool('labelsF', 'Label each piece', true)],
        (g, P, A) => {
          const list = P.dens === 'set' ? [1, 2, 3, 4, 5, 6, 8, 10, 12] : Array(6).fill(P.den), R = cellsFor(A, list.length, 1, 6);
          R.forEach((c, k) => {
            const d = list[k], r = c.w / 2 - 1, cx = c.x + c.w / 2, cy = c.y + c.h / 2;
            g.circle(cx, cy, r, heavy(P));
            if (d > 1) { const s = []; for (let i = 0; i < d; i++) { const a = (-90 + i * 360 / d) * DEG; s.push([cx, cy, cx + r * Math.cos(a), cy + r * Math.sin(a)]); } g.lines(s, heavy(P)); }
            if (P.labelsF) for (let i = 0; i < d; i++) { const a = (-90 + (i + 0.5) * 360 / d) * DEG; g.text(d === 1 ? '1' : `1/${d}`, cx + r * 0.62 * Math.cos(a) * (d === 1 ? 0 : 1), cy + r * 0.62 * Math.sin(a) * (d === 1 ? 0 : 1), { size: Math.min(4, r * 1.6 / Math.max(2, d)), align: 'center', base: 'middle' }); }
          });
          return `${R.length} circles.`;
        });
      function clockFace(g, P, cx, cy, r, h24) {
        g.circle(cx, cy, r, { c: P.ink2, w: 0.5 }); const s = [];
        for (let m = 0; m < 60; m++) { const a = (m * 6 - 90) * DEG, t = m % 5 ? r * 0.05 : r * 0.1; s.push([cx + r * Math.cos(a), cy + r * Math.sin(a), cx + (r - t) * Math.cos(a), cy + (r - t) * Math.sin(a)]); }
        g.lines(s, { c: P.ink2, w: 0.25 });
        for (let hh = 1; hh <= 12; hh++) { const a = (hh * 30 - 90) * DEG; g.text(String(hh), cx + r * 0.78 * Math.cos(a), cy + r * 0.78 * Math.sin(a), { size: r * 0.15, align: 'center', base: 'middle', bold: true }); if (h24) g.text(String(hh + 12 === 24 ? '0' : hh + 12), cx + r * 0.56 * Math.cos(a), cy + r * 0.56 * Math.sin(a), { size: r * 0.09, align: 'center', base: 'middle', c: '#c0504d' }); }
        g.circle(cx, cy, r * 0.03, null, P.ink2);
      }
      function protractor(g, P, cx, cy, r, full) {
        const a0 = full ? 0 : 180, s = [];
        if (full) g.circle(cx, cy, r, { c: P.ink2, w: 0.45 }); else { g.arc(cx, cy, r, Math.PI, 2 * Math.PI, { c: P.ink2, w: 0.45 }); g.line(cx - r, cy, cx + r, cy, { c: P.ink2, w: 0.45 }); }
        g.circle(cx, cy, r * 0.62, thin(P));
        for (let d = 0; d <= (full ? 359 : 180); d++) { const a = -(d + (full ? 0 : 0)) * DEG + (full ? 0 : 0), t = d % 10 ? (d % 5 ? r * 0.04 : r * 0.07) : r * 0.11; s.push([cx + r * Math.cos(a), cy + r * Math.sin(a), cx + (r - t) * Math.cos(a), cy + (r - t) * Math.sin(a)]); }
        g.lines(s, { c: P.ink2, w: 0.15 });
        for (let d = 0; d <= (full ? 350 : 180); d += 10) { const a = -d * DEG; g.text(String(d), cx + r * 0.8 * Math.cos(a), cy + r * 0.8 * Math.sin(a), { size: r * 0.06, align: 'center', base: 'middle' }); if (!full) g.text(String(180 - d), cx + r * 0.68 * Math.cos(a), cy + r * 0.68 * Math.sin(a), { size: r * 0.05, align: 'center', base: 'middle', c: '#c0504d' }); }
        g.line(cx, cy - r * 0.05, cx, cy + (full ? r * 0.05 : 0), heavy(P)); void a0;
      }
      defTemplate(200, 'clock-protractor', 'Clock faces and protractors', CAT_SCI,
        'Blank clock faces (12- or 24-hour) to draw the hands on, or paper protractors (180° and 360°) to cut out.',
        [pSel('face', 'Face', 'clock', [['clock', 'Clock face'], ['clock24', '24-hour clock face'], ['prot180', 'Protractor 180°'], ['prot360', 'Protractor 360°']]), pInt('perPage', 'Faces per page', 4, 1, 12), pBool('timeLine', 'Line under each for the time', true)],
        (g, P, A) => {
          const half = P.face === 'prot180', R = cellsFor(A, P.perPage, half ? 2 : 1 / (P.timeLine && P.face.startsWith('clock') ? 1.15 : 1), 8);
          R.forEach(c => {
            if (half) { const r = Math.min(c.w / 2, c.h) - 1; protractor(g, P, c.x + c.w / 2, c.y + c.h - 1, r, false); }
            else if (P.face === 'prot360') { const r = Math.min(c.w, c.h) / 2 - 1; protractor(g, P, c.x + c.w / 2, c.y + c.h / 2, r, true); }
            else { const r = Math.min(c.w, c.h / (P.timeLine ? 1.15 : 1)) / 2 - 1; clockFace(g, P, c.x + c.w / 2, c.y + r + 1, r, P.face === 'clock24'); if (P.timeLine) g.hline(c.x + c.w * 0.2, c.x + c.w * 0.8, c.y + c.h - 1, thin(P)); }
          });
          return `${R.length} face${R.length > 1 ? 's' : ''}.`;
        });
      defTemplate(201, 'four-quadrant', 'Four-quadrant coordinate grids', CAT_SCI,
        'Small coordinate planes with x and y axes from −n to n, several to a page, for plotting points and graphs.',
        [pInt('nQ', 'Grids per page', 4, 1, 9), pInt('range', 'Axes run from −n to n', 10, 5, 20), pBool('axisNums', 'Number the axes', true)],
        (g, P, A) => {
          const R = cellsFor(A, P.nQ, 1, 8), n = P.range;
          R.forEach(c => {
            const s = (c.w - 6) / (2 * n), x0 = c.x + 3, y0 = c.y + 3, ox = x0 + n * s, oy = y0 + n * s;
            g.grid({ x: x0, y: y0, w: 2 * n * s, h: 2 * n * s }, s, s, { minor: thin(P), major: { c: P.ink2, w: 0.25 }, every: 5, align: 'start' });
            g.line(x0 - 2, oy, x0 + 2 * n * s + 2, oy, { c: '#000000', w: 0.4 }); g.line(ox, y0 - 2, ox, y0 + 2 * n * s + 2, { c: '#000000', w: 0.4 });
            g.text('x', x0 + 2 * n * s + 2.2, oy + 1, { size: 2.6, italic: true }); g.text('y', ox + 1, y0 - 1, { size: 2.6, italic: true });
            if (P.axisNums) for (let k = -n; k <= n; k++) { if (!k || (n > 10 && k % 2)) continue; g.text(String(k), ox + k * s, oy + 2.4, { size: Math.min(1.9, s * 0.8), align: 'center', c: '#555555' }); g.text(String(-k), ox - 0.8, oy + k * s, { size: Math.min(1.9, s * 0.8), align: 'right', base: 'middle', c: '#555555' }); }
          });
          return `${R.length} grids, −${n} to ${n}.`;
        });
      defTemplate(202, 'percent-circle', 'Hundred-segment percent circle', CAT_SCI,
        'A circle cut into 100 equal sectors for pie charts by percentage, heavier every 10 %.',
        [pInt('nCirc', 'Circles per page', 1, 1, 6), pBool('labelsP', 'Labels every 10 %', true), pBool('keyBox', 'Key boxes beside each circle', true)],
        (g, P, A) => {
          const R = cellsFor(A, P.nCirc, P.keyBox ? 1.5 : 1, 10);
          R.forEach(c => {
            const r = Math.min(c.h, P.keyBox ? c.w / 1.5 : c.w) / 2 - 5, cx = c.x + r + 5, cy = c.y + c.h / 2, s1 = [], s2 = [];
            for (let i = 0; i < 100; i++) { const a = (-90 + i * 3.6) * DEG; (i % 10 ? s1 : s2).push([cx + (i % 10 ? r * 0.85 : 0) * Math.cos(a), cy + (i % 10 ? r * 0.85 : 0) * Math.sin(a), cx + r * Math.cos(a), cy + r * Math.sin(a)]); if (P.labelsP && i % 10 === 0) g.text(`${i}%`, cx + (r + 3) * Math.cos(a), cy + (r + 3) * Math.sin(a), { size: Math.max(1.8, r * 0.06), align: 'center', base: 'middle', c: '#666666' }); }
            g.lines(s1, thin(P)); g.lines(s2, heavy(P)); g.circle(cx, cy, r, { c: P.ink2, w: 0.45 }); g.circle(cx, cy, r * 0.85, grey);
            if (P.keyBox) for (let k = 0; k < 6; k++) { const ky = cy - r + k * (2 * r / 6) + 2; g.rect(cx + r + 8, ky, 5, 5, heavy(P)); g.hline(cx + r + 15, c.x + c.w, ky + 5, grey); }
          });
          return `${R.length} circle${R.length > 1 ? 's' : ''}; each sector is 1 % (3.6°).`;
        });
      defTemplate(203, 'tally-bar', 'Tally charts, bar charts and pictograms', CAT_SCI,
        'Blank sheets for collecting data: a tally table, bar-chart axes with a scale, or a pictogram grid.',
        [pSel('chart', 'Sheet', 'both', [['bar', 'Bar chart'], ['tally', 'Tally chart'], ['both', 'Tally chart and bar chart'], ['pict', 'Pictogram grid']]), pInt('cats', 'Categories', 6, 2, 12), pInt('scaleMax', 'Scale up to', 10, 5, 50)],
        (g, P, A) => {
          const parts = P.chart === 'both' ? [{ x: A.x, y: A.y, w: A.w, h: A.h * 0.4 }, { x: A.x, y: A.y + A.h * 0.45, w: A.w, h: A.h * 0.55 }] : [A];
          const kinds = P.chart === 'both' ? ['tally', 'bar'] : [P.chart];
          kinds.forEach((k, idx) => {
            const R = parts[idx];
            if (k === 'tally') g.table(R, [{ label: 'Item', w: 2 }, { label: 'Tally', w: 3 }, { label: 'Total', w: 1 }], Math.min(14, (R.h - 8) / P.cats), 8, { rows: P.cats, headFill: '#eeeeee' });
            else if (k === 'bar') {
              const ox = R.x + 12, oy = R.y + R.h - 14, w = R.w - 16, h = R.h - 20, n = P.scaleMax, step = n > 20 ? 5 : (n > 10 ? 2 : 1);
              for (let v = 0; v <= n; v += step) { const y = oy - h * v / n; g.hline(ox, ox + w, y, grey); g.text(String(v), ox - 1.5, y, { size: 2.4, align: 'right', base: 'middle' }); }
              g.line(ox, oy, ox + w, oy, { c: '#000000', w: 0.4 }); g.line(ox, oy, ox, oy - h - 3, { c: '#000000', w: 0.4 });
              for (let i = 0; i < P.cats; i++) g.hline(ox + (i + 0.15) * w / P.cats, ox + (i + 0.85) * w / P.cats, oy + 6, thin(P));
            } else {
              const T = g.table(R, [{ label: 'Item', w: 2 }].concat(Array.from({ length: 10 }, () => ({ label: '', w: 1 }))), Math.min(16, (R.h - 8) / P.cats), 8, { rows: P.cats, headFill: '#eeeeee' });
              g.text('Key: one picture = ____', R.x + R.w, R.y + T.h + 6, { size: 2.8, align: 'right' });
            }
          });
          return `${P.cats} categories.`;
        });
      defTemplate(204, 'unit-circle', 'Unit circle, radian paper and trig graph paper', CAT_SCI,
        'The unit circle with degrees, radians and coordinates (filled in or blank), polar paper ruled in π/12, or graph paper for sine and cosine from 0 to 2π.',
        [pSel('ukind', 'Sheet', 'unit', [['unit', 'Unit circle (filled in)'], ['blankUnit', 'Unit circle to fill in'], ['radian', 'Radian polar paper (π/12)'], ['trig', 'Sine and cosine graph paper']])],
        (g, P, A) => {
          const cx = A.x + A.w / 2, cy = A.y + A.h / 2;
          if (P.ukind === 'trig') {
            const ox = A.x + 10, w = A.w - 14, h = Math.min(A.h - 10, w * 0.5), oy = A.y + 5 + h / 2, u = w / (2 * Math.PI);
            g.grid({ x: ox, y: oy - h / 2, w, h }, w / 24, h / 8, { minor: thin(P), major: heavy(P), every: 6, everyY: 4, align: 'start' });
            g.line(ox, oy, ox + w, oy, { c: '#000000', w: 0.4 });
            const lab = ['0', 'π/2', 'π', '3π/2', '2π']; lab.forEach((t, i) => g.text(t, ox + i * w / 4, oy + 4, { size: 2.6, align: 'center' }));
            ['1', '', '0', '', '−1'].forEach((t, i) => t && g.text(t, ox - 1.5, oy - h / 2 + i * h / 4, { size: 2.4, align: 'right', base: 'middle' })); void u;
            return 'One period: 2π across, −1 to 1 up.';
          }
          const r = Math.min(A.w, A.h) / 2 - 16;
          if (P.ukind === 'radian') { for (let k = 1; k <= 10; k++) g.circle(cx, cy, r * k / 10, k % 5 ? thin(P) : heavy(P)); const s = []; for (let i = 0; i < 24; i++) { const a = -i * 15 * DEG; s.push([cx, cy, cx + r * Math.cos(a), cy + r * Math.sin(a)]); } g.lines(s, thin(P)); const nm = ['0', 'π/12', 'π/6', 'π/4', 'π/3', '5π/12', 'π/2', '7π/12', '2π/3', '3π/4', '5π/6', '11π/12', 'π', '13π/12', '7π/6', '5π/4', '4π/3', '17π/12', '3π/2', '19π/12', '5π/3', '7π/4', '11π/6', '23π/12']; nm.forEach((t, i) => { const a = -i * 15 * DEG; g.text(t, cx + (r + 6) * Math.cos(a), cy + (r + 6) * Math.sin(a), { size: 2.4, align: 'center', base: 'middle' }); }); return 'Polar paper in steps of π/12 (15°).'; }
          g.circle(cx, cy, r, { c: P.ink2, w: 0.5 }); g.line(cx - r - 6, cy, cx + r + 6, cy, { c: '#000000', w: 0.3 }); g.line(cx, cy - r - 6, cx, cy + r + 6, { c: '#000000', w: 0.3 });
          const angs = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330], rad = ['0', 'π/6', 'π/4', 'π/3', 'π/2', '2π/3', '3π/4', '5π/6', 'π', '7π/6', '5π/4', '4π/3', '3π/2', '5π/3', '7π/4', '11π/6'];
          const cs = { 0: '1', 30: '√3/2', 45: '√2/2', 60: '1/2', 90: '0' }, cv = d => { const m = ((d % 360) + 360) % 360, ref = m <= 90 ? m : m <= 180 ? 180 - m : m <= 270 ? m - 180 : 360 - m, sg = (m > 90 && m < 270) ? '−' : ''; return cs[ref] === '0' ? '0' : sg + cs[ref]; }, sv = d => cv(d - 90 + 180 * 0) && (() => { const m = ((d % 360) + 360) % 360, ref = m <= 90 ? m : m <= 180 ? 180 - m : m <= 270 ? m - 180 : 360 - m, v = cs[90 - ref], sg = m > 180 ? '−' : ''; return v === '0' ? '0' : sg + v; })();
          const s = [];
          angs.forEach((d, i) => {
            const a = -d * DEG, px = cx + r * Math.cos(a), py = cy + r * Math.sin(a); s.push([cx, cy, px, py]); g.circle(px, py, 0.8, null, P.ink2);
            const blank = P.ukind === 'blankUnit', tx = cx + (r + 9) * Math.cos(a), ty = cy + (r + 9) * Math.sin(a);
            if (blank) g.rect(tx - 8, ty - 3, 16, 6, grey); else { g.text(`${d}°  ${rad[i]}`, tx, ty - 1.2, { size: 2.3, align: 'center' }); g.text(`(${cv(d)}, ${sv(d)})`, tx, ty + 2.2, { size: 2.1, align: 'center', c: '#c0504d' }); }
          });
          g.lines(s, thin(P));
          return `Radius ${fmtLen(r, P)} stands for 1.`;
        });
      defTemplate(205, 'punnett-squares', 'Punnett squares', CAT_SCI,
        'Empty 2 × 2 (one gene) and 4 × 4 (two genes) Punnett squares with places for the parents’ alleles and the ratios.',
        [pSel('pun', 'Squares', '2', [['2', 'Monohybrid 2 × 2'], ['4', 'Dihybrid 4 × 4']]), pInt('nPun', 'Squares per page', 4, 1, 12)],
        (g, P, A) => {
          const n = +P.pun, R = cellsFor(A, P.nPun, 1, 10);
          R.forEach(c => {
            const lab = 8, s = (Math.min(c.w, c.h - 8) - lab) / n, x0 = c.x + lab, y0 = c.y + lab;
            for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) g.rect(x0 + i * s, y0 + j * s, s, s, heavy(P));
            for (let i = 0; i < n; i++) { g.hline(x0 + i * s + s * 0.25, x0 + i * s + s * 0.75, c.y + lab - 2, grey); g.vline(c.x + lab - 2, y0 + i * s + s * 0.25, y0 + i * s + s * 0.75, grey); }
            g.text('Ratio: ____________', x0, y0 + n * s + 5, { size: 2.6, c: '#666666' });
          });
          return `${R.length} ${n} × ${n} squares.`;
        });
      defTemplate(206, 'microscope-fields', 'Microscope field-of-view sheet', CAT_SCI,
        'Circles for drawing what you see down a microscope, with lines for the specimen, magnification and notes.',
        [pInt('nField', 'Fields per page', 4, 1, 9), pBool('noteLines', 'Note lines', true)],
        (g, P, A) => {
          const R = cellsFor(A, P.nField, P.noteLines ? 0.8 : 1, 8);
          R.forEach(c => {
            const r = Math.min(c.w, P.noteLines ? c.h * 0.72 : c.h) / 2 - 1, cx = c.x + c.w / 2, cy = c.y + r + 1;
            g.circle(cx, cy, r, { c: P.ink2, w: 0.5 }); g.line(cx - r, cy, cx + r, cy, { c: '#dddddd', w: 0.1 }); g.line(cx, cy - r, cx, cy + r, { c: '#dddddd', w: 0.1 });
            if (P.noteLines) ['Specimen', 'Magnification', 'Notes'].forEach((t, k) => g.field(c.x, cy + r + 6 + k * 6, c.w, t, { size: 2.6 }));
          });
          return `${R.length} fields.`;
        });
      defTemplate(207, 'sundial', 'Horizontal sundial for your latitude', CAT_SCI,
        'Hour lines computed for the latitude (tan θ = sin φ · tan t), with the triangular gnomon to cut out at the latitude angle.',
        [pDeg('lat', 'Latitude (distance from the equator)', 51.5, 10, 65, 0.1), pSel('hemi', 'Hemisphere', 'N', [['N', 'Northern'], ['S', 'Southern']]), pNum('lonCorr', 'Longitude correction (minutes, + if west of the time meridian)', 0, -60, 60, 1, 'min'), pBool('halfHours', 'Half-hour lines', true)],
        (g, P, A) => {
          const phi = P.lat * DEG, R = Math.min(A.w / 2, A.h * 0.62) - 4, cx = A.x + A.w / 2, cy = A.y + R + 8, sgn = P.hemi === 'S' ? -1 : 1;
          g.arc(cx, cy, R, Math.PI, 2 * Math.PI, { c: P.ink2, w: 0.5 }); g.arc(cx, cy, R * 0.86, Math.PI, 2 * Math.PI, thin(P));
          const s = [], sh = [];
          for (let m = 5 * 60; m <= 19 * 60; m += P.halfHours ? 30 : 60) {
            const t = (m - 12 * 60 + P.lonCorr) / 60 * 15 * DEG, ang = Math.atan2(Math.sin(phi) * Math.sin(t), Math.cos(t));
            if (Math.abs(ang) > Math.PI * 0.55) continue;
            const a = -Math.PI / 2 + sgn * ang, full = m % 60 === 0;
            (full ? s : sh).push([cx, cy, cx + R * (full ? 1 : 0.93) * Math.cos(a), cy + R * (full ? 1 : 0.93) * Math.sin(a)]);
            if (full) { const hh = m / 60; g.text(String(hh > 12 ? hh - 12 : hh), cx + (R + 3) * Math.cos(a), cy + (R + 3) * Math.sin(a), { size: 3, align: 'center', base: 'middle', bold: hh === 12 }); }
          }
          g.lines(s, { c: P.ink2, w: 0.3 }); g.lines(sh, thin(P)); g.line(cx - R, cy, cx + R, cy, heavy(P));
          const gx = A.x + 6, gy = A.y + A.h - 6, gl = Math.min(A.w * 0.4, R * 0.9);
          g.poly([[gx, gy], [gx + gl, gy], [gx + gl, gy - gl * Math.tan(phi)]], { c: '#c0504d', w: 0.35 }, true);
          g.text(`Gnomon: ${P.lat.toFixed(1)}° at the left corner.`, gx + gl + 4, gy - 6, { size: 2.6 }); g.text(`Stand it on the noon line, the slope rising towards the ${P.hemi === 'N' ? 'north' : 'south'}.`, gx + gl + 4, gy - 2, { size: 2.6 });
          return `Latitude ${P.lat.toFixed(1)}° ${P.hemi}: 1 pm line at ${(Math.atan(Math.sin(phi) * Math.tan(15 * DEG)) / DEG).toFixed(1)}° from noon.`;
        });
      defTemplate(208, 'astrolabe-plate', 'Astrolabe plate (climate) for your latitude', CAT_SCI,
        'The plate of a planispheric astrolabe by stereographic projection: tropics and equator, horizon, circles of altitude, twilight line and meridian.',
        [pDeg('alat', 'Latitude', 51.5, 10, 65, 0.5), pSel('almStep', 'Circles of altitude every', '10', [['5', '5°'], ['10', '10°'], ['15', '15°']]), pBool('twilight', 'Twilight line (−18°)', true)],
        (g, P, A) => {
          const Rc = Math.min(A.w, A.h) / 2 - 4, cx = A.x + A.w / 2, cy = A.y + A.h / 2, eps = 23.44, Re = Rc / Math.tan((90 + eps) / 2 * DEG), phi = P.alat;
          const rDec = d => Re * Math.tan((90 - d) / 2 * DEG);
          g.circle(cx, cy, Rc, { c: P.ink2, w: 0.6 }); g.circle(cx, cy, Re, { c: P.ink2, w: 0.35 }); g.circle(cx, cy, rDec(eps), { c: P.ink2, w: 0.35 });
          g.line(cx, cy - Rc, cx, cy + Rc, thin(P)); g.line(cx - Rc, cy, cx + Rc, cy, thin(P));
          const alm = a => { const y1 = -Re * Math.tan((180 - phi - a) / 2 * DEG), y2 = -Re * Math.tan((a - phi) / 2 * DEG); return [cy + (y1 + y2) / 2, Math.abs(y1 - y2) / 2]; };
          g.clipCircle(cx, cy, Rc, () => {
            for (let a = +P.almStep; a < 90; a += +P.almStep) { const [yc, r] = alm(a); g.circle(cx, yc, r, thin(P)); }
            const [yh, rh] = alm(0); g.circle(cx, yh, rh, { c: '#c0504d', w: 0.45 });
            if (P.twilight) { const [yt, rt] = alm(-18); g.circle(cx, yt, rt, { c: '#c0504d', w: 0.2, dash: [1.2, 0.8] }); }
          });
          const zy = cy - Re * Math.tan((90 - phi) / 2 * DEG); g.circle(cx, zy, 0.8, null, '#c0504d');
          g.text(`Latitude ${phi}°`, cx, cy + Rc * 0.55, { size: 3, align: 'center', c: '#666666' });
          return `Plate radius ${fmtLen(Rc, P)} (Tropic of Capricorn); equator ${fmtLen(Re, P)}.`;
        });
      defTemplate(209, 'planisphere', 'Planisphere star wheel and holder window', CAT_SCI,
        'A star wheel ruled in right ascension and declination with a date ring, and the horizon window for your latitude to cut from the holder.',
        [pDeg('plat', 'Latitude', 51.5, 10, 65, 0.5), pSel('pwPart', 'Show', 'both', [['both', 'Wheel and window'], ['wheel', 'Star wheel only'], ['window', 'Holder window only']])],
        (g, P, A) => {
          const phi = P.plat * DEG, both = P.pwPart === 'both', side = both && A.w > A.h, R = both ? (side ? Math.min(A.w / 2, A.h) : Math.min(A.w, A.h / 2)) / 2 - 4 : Math.min(A.w, A.h) / 2 - 4;
          const decMin = Math.max(-60, P.plat - 90), k = R * 0.82 / (90 - decMin), c1 = both ? (side ? [A.x + A.w / 4, A.y + A.h / 2] : [A.x + A.w / 2, A.y + A.h / 4]) : [A.x + A.w / 2, A.y + A.h / 2], c2 = both ? (side ? [A.x + 3 * A.w / 4, A.y + A.h / 2] : [A.x + A.w / 2, A.y + 3 * A.h / 4]) : c1;
          const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], MD = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
          if (P.pwPart !== 'window') {
            const [cx, cy] = c1;
            g.circle(cx, cy, R, heavy(P)); g.circle(cx, cy, R * 0.9, thin(P)); g.circle(cx, cy, R * 0.82, heavy(P));
            for (let d = 80; d >= decMin; d -= 10) g.circle(cx, cy, (90 - d) * k, d === 0 ? { c: '#c0504d', w: 0.3 } : thin(P));
            const s = []; for (let h = 0; h < 24; h++) { const a = -Math.PI / 2 - h * 15 * DEG; s.push([cx + 10 * k * Math.cos(a), cy + 10 * k * Math.sin(a), cx + R * 0.82 * Math.cos(a), cy + R * 0.82 * Math.sin(a)]); g.text(`${h}h`, cx + R * 0.86 * Math.cos(a), cy + R * 0.86 * Math.sin(a), { size: Math.max(1.8, R * 0.035), align: 'center', base: 'middle' }); }
            g.lines(s, thin(P));
            let day = 0; const ds = [];
            for (let m = 0; m < 12; m++) { for (let dd = 0; dd < MD[m]; dd++, day++) { const a = -Math.PI / 2 - ((day - 264) / 365.25 * 360 + 180) * DEG * -1; const t = dd === 0 ? 0.08 : (dd % 5 ? 0.025 : 0.05); ds.push([cx + R * Math.cos(a), cy + R * Math.sin(a), cx + R * (1 - t) * Math.cos(a), cy + R * (1 - t) * Math.sin(a)]); if (dd === 15) g.text(MON[m], cx + R * 0.95 * Math.cos(a), cy + R * 0.95 * Math.sin(a), { size: Math.max(1.8, R * 0.035), align: 'center', base: 'middle', c: '#c0504d' }); } }
            g.lines(ds, { c: P.ink2, w: 0.15 });
          }
          if (P.pwPart !== 'wheel') {
            const [cx, cy] = c2, pts = [];
            for (let i = 0; i <= 180; i++) { const Az = i * 2 * DEG, sd = Math.cos(phi) * Math.cos(Az), dec = Math.asin(sd), H = Math.atan2(-Math.sin(Az), Math.tan(0) * Math.cos(phi) - Math.sin(phi) * Math.cos(Az)); const r = (90 - dec / DEG) * k, a = -Math.PI / 2 + H; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
            g.circle(cx, cy, R, { c: P.ink2, w: 0.3, dash: [1.5, 1] }); g.poly(pts, { c: '#c0504d', w: 0.45 }, true); g.circle(cx, cy, 0.8, null, P.ink2);
            g.text('Cut out the window (red); the centre is the pole.', cx, cy + R + 3.5 > A.y + A.h ? cy - R - 1.5 : cy + R + 3.5, { size: 2.5, align: 'center' });
          }
          return `Declination ${decMin}° to +90°; horizon for latitude ${P.plat}°.`;
        });
      defTemplate(210, 'moon-log', 'Moon-phase observation log', CAT_SCI,
        'A circle for each night to shade the Moon as you see it, with date, time and notes.',
        [pInt('days', 'Nights', 30, 7, 31), pSel('mshape', 'Layout', 'grid', [['grid', 'Calendar grid of circles'], ['rows', 'Rows with notes']])],
        (g, P, A) => {
          if (P.mshape === 'rows') {
            const T = g.table(A, [{ label: 'Night', w: 0.7 }, { label: 'Date', w: 1.2 }, { label: 'Time', w: 1 }, { label: 'Moon', w: 1 }, { label: 'Notes', w: 4 }], (A.h - 8) / P.days, 8, { rows: P.days, headFill: '#eeeeee' });
            const cw = T.xs[4] - T.xs[3], rh = (A.h - 8) / P.days; for (let i = 0; i < P.days; i++) { g.text(String(i + 1), (T.xs[0] + T.xs[1]) / 2, T.y0 + (i + 0.5) * rh, { size: Math.min(3, rh * 0.5), align: 'center', base: 'middle' }); g.circle((T.xs[3] + T.xs[4]) / 2, T.y0 + (i + 0.5) * rh, Math.min(cw, rh) * 0.38, heavy(P)); }
            return `${P.days} nights.`;
          }
          const R = cellsFor(A, P.days, 0.8, 3);
          R.forEach((c, i) => { const r = Math.min(c.w, c.h * 0.7) / 2 - 1; g.circle(c.x + c.w / 2, c.y + r + 1, r, heavy(P)); g.text(`Night ${i + 1}`, c.x + c.w / 2, c.y + 2 * r + 4.5, { size: Math.min(2.6, c.w / 8), align: 'center' }); g.hline(c.x + 1, c.x + c.w - 1, c.y + c.h - 1, grey); });
          return `${P.days} nights.`;
        });
    }
