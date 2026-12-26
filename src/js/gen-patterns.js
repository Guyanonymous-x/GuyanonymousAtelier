    /**
     * ============================================================================
     * V4 PATTERN GENERATORS (wave 3, built on gen-ext.js)
     * Wallpaper groups, L-systems, mazes and labyrinths, Apollonian gasket,
     * aperiodic tilings, Hankin playground, kolam, Escher tiles, borders,
     * op-art, kaleidoscope studio and quilt blocks.
     * ============================================================================
     */
    {
      const PAT = 'Pattern generators';
      const SQ3 = Math.sqrt(3);
      const PAPER = '#fdfaf2';
      const rotP = (p, a, c) => { const cx = c ? c[0] : 0, cy = c ? c[1] : 0, x = p[0] - cx, y = p[1] - cy, ca = Math.cos(a), sa = Math.sin(a); return [cx + x * ca - y * sa, cy + x * sa + y * ca]; };
      const reflP = (p, th) => { const c2 = Math.cos(2 * th), s2 = Math.sin(2 * th); return [p[0] * c2 + p[1] * s2, p[0] * s2 - p[1] * c2]; };
      const addP = (p, q) => [p[0] + q[0], p[1] + q[1]];
      const subP = (p, q) => [p[0] - q[0], p[1] - q[1]];
      const mulP = (p, k) => [p[0] * k, p[1] * k];
      const lerpP = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
      const cen = pts => { let x = 0, y = 0; pts.forEach(p => { x += p[0]; y += p[1]; }); return [x / pts.length, y / pts.length]; };
      const fmtIn = v => { const w = Math.floor(v + 1e-9), e = Math.round((v - w) * 8); const fr = ['', '⅛', '¼', '⅜', '½', '⅝', '¾', '⅞'][e % 8] || ''; return (e === 8 ? w + 1 : (w || !fr ? w : '')) + (e === 8 ? '' : fr) + ' in'; };
      // a line family: direction deg, spacing and offset (measured along the normal), clipped to a square of half-size H
      function lineFamily(deg, sp, off, H) {
        const a = deg * DEG, d = [Math.cos(a), Math.sin(a)], n = [-d[1], d[0]], out = [], K = Math.ceil(1.5 * H / sp) + 1;
        for (let k = -K; k <= K; k++) { const o = off + k * sp, p = mulP(n, o); if (Math.abs(o) > 1.5 * H) continue; out.push([p[0] - d[0] * 2 * H, p[1] - d[1] * 2 * H, p[0] + d[0] * 2 * H, p[1] + d[1] * 2 * H]); }
        return out;
      }
      // rotation-centre symbol: 2 = lens, 3 = triangle, 4 = square, 6 = hexagon
      function rotSymbol(h, p, order, size) {
        const col = '#9c2f1e';
        if (order === 2) { h.fillPoly([[p[0] - size * 1.1, p[1]], [p[0], p[1] - size * 0.55], [p[0] + size * 1.1, p[1]], [p[0], p[1] + size * 0.55]], col); return; }
        const pts = []; for (let i = 0; i < order; i++) { const a = i * TAU / order - Math.PI / 2; pts.push([p[0] + size * Math.cos(a), p[1] + size * Math.sin(a)]); }
        h.fillPoly(pts, col);
      }

      /* =========================== WALLPAPER GROUPS =========================== */
      const I = (u, v) => [u, v];
      const hexRot = k => p => rotP(p, k * Math.PI / 3);
      const hexRot3 = k => p => rotP(p, k * 2 * Math.PI / 3);
      const hexMir = deg => p => reflP(p, deg * DEG);
      const R2 = [[0, 0, 2], [0.5, 0, 2], [0, 0.5, 2], [0.5, 0.5, 2]];
      const R4 = [[0, 0, 4], [0.5, 0.5, 4], [0.5, 0, 2], [0, 0.5, 2]];
      const R3 = [[0, 0, 3], [1 / 3, 1 / 3, 3], [2 / 3, 2 / 3, 3]];
      const R6 = [[0, 0, 6], [1 / 3, 1 / 3, 3], [2 / 3, 2 / 3, 3], [0.5, 0, 2], [0, 0.5, 2], [0.5, 0.5, 2]];
      const WG = {
        p1: { lat: 'obl', orb: 'o', ops: [I], rots: [] },
        p2: { lat: 'obl', orb: '2222', ops: [I, (u, v) => [-u, -v]], rots: R2 },
        pm: { lat: 'rect', orb: '**', ops: [I, (u, v) => [-u, v]], mir: (W, H) => [[90, W / 2, 0]], rots: [] },
        pg: { lat: 'rect', orb: '××', ops: [I, (u, v) => [-u, v + 0.5]], gl: (W, H) => [[90, W / 2, 0]], rots: [] },
        cm: { lat: 'crect', orb: '*×', centred: true, ops: [I, (u, v) => [-u, v]], mir: (W, H) => [[90, W / 2, 0]], gl: (W, H) => [[90, W / 2, W / 4]], rots: [] },
        pmm: { lat: 'rect', orb: '*2222', ops: [I, (u, v) => [-u, v], (u, v) => [u, -v], (u, v) => [-u, -v]], mir: (W, H) => [[90, W / 2, 0], [0, H / 2, 0]], rots: R2 },
        pmg: { lat: 'rect', orb: '22*', ops: [I, (u, v) => [-u, -v], (u, v) => [0.5 - u, v], (u, v) => [0.5 + u, -v]], mir: (W, H) => [[90, W / 2, W / 4]], gl: (W, H) => [[0, H / 2, 0]], rots: R2 },
        pgg: { lat: 'rect', orb: '22×', ops: [I, (u, v) => [-u, -v], (u, v) => [0.5 - u, 0.5 + v], (u, v) => [0.5 + u, 0.5 - v]], gl: (W, H) => [[90, W / 2, W / 4], [0, H / 2, H / 4]], rots: R2 },
        cmm: { lat: 'crect', orb: '2*22', centred: true, ops: [I, (u, v) => [-u, v], (u, v) => [u, -v], (u, v) => [-u, -v]], mir: (W, H) => [[90, W / 2, 0], [0, H / 2, 0]], gl: (W, H) => [[90, W / 2, W / 4], [0, H / 2, H / 4]], rots: R2.concat([[0.25, 0.25, 2], [0.75, 0.25, 2], [0.25, 0.75, 2], [0.75, 0.75, 2]]) },
        p4: { lat: 'sq', orb: '442', ops: [I, (u, v) => [-v, u], (u, v) => [-u, -v], (u, v) => [v, -u]], rots: R4 },
        p4m: { lat: 'sq', orb: '*442', ops: [I, (u, v) => [-v, u], (u, v) => [-u, -v], (u, v) => [v, -u], (u, v) => [-u, v], (u, v) => [u, -v], (u, v) => [v, u], (u, v) => [-v, -u]], mir: (S) => [[0, S / 2, 0], [90, S / 2, 0], [45, S / Math.SQRT2, 0], [135, S / Math.SQRT2, 0]], gl: (S) => [[45, S / Math.SQRT2, S / (2 * Math.SQRT2)], [135, S / Math.SQRT2, S / (2 * Math.SQRT2)]], rots: R4 },
        p4g: { lat: 'sq', orb: '4*2', ops: [I, (u, v) => [-v, u], (u, v) => [-u, -v], (u, v) => [v, -u], (u, v) => [0.5 - u, 0.5 + v], (u, v) => [0.5 + u, 0.5 - v], (u, v) => [0.5 + v, 0.5 + u], (u, v) => [0.5 - v, 0.5 - u]], mir: (S) => [[45, S / Math.SQRT2, S / (2 * Math.SQRT2)], [135, S / Math.SQRT2, S / (2 * Math.SQRT2)]], gl: (S) => [[0, S / 2, S / 4], [90, S / 2, S / 4]], rots: R4 },
        p3: { lat: 'hex', orb: '333', cops: [0, 1, 2].map(hexRot3), rots: R3 },
        p3m1: { lat: 'hex', orb: '*333', cops: [0, 1, 2].map(hexRot3).concat([30, 90, 150].map(hexMir)), mir: (S) => [[30, S / 2, 0], [90, S / 2, 0], [150, S / 2, 0]], rots: R3 },
        p31m: { lat: 'hex', orb: '3*3', cops: [0, 1, 2].map(hexRot3).concat([0, 60, 120].map(hexMir)), mir: (S) => [[0, S * SQ3 / 2, 0], [60, S * SQ3 / 2, 0], [120, S * SQ3 / 2, 0]], gl: (S) => [[0, S * SQ3 / 2, S * SQ3 / 4], [60, S * SQ3 / 2, S * SQ3 / 4], [120, S * SQ3 / 2, S * SQ3 / 4]], rots: R3 },
        p6: { lat: 'hex', orb: '632', cops: [0, 1, 2, 3, 4, 5].map(hexRot), rots: R6 },
        p6m: { lat: 'hex', orb: '*632', cops: [0, 1, 2, 3, 4, 5].map(hexRot).concat([0, 30, 60, 90, 120, 150].map(hexMir)), mir: (S) => [[0, S * SQ3 / 2, 0], [60, S * SQ3 / 2, 0], [120, S * SQ3 / 2, 0], [30, S / 2, 0], [90, S / 2, 0], [150, S / 2, 0]], rots: R6 }
      };
      const WG_LAT = { obl: 'oblique', rect: 'rectangular', crect: 'centred rectangular (rhombic)', sq: 'square', hex: 'hexagonal' };
      const MOTIFS = {
        F: () => [[[0, 0], [0, 1], [0.62, 1]], [[0, 0.52], [0.45, 0.52]]],
        flag: () => [[[0, 0], [0, 1]], [[0, 1], [0.65, 0.82], [0, 0.62]]],
        comma: () => { const a = []; for (let i = 0; i <= 30; i++) { const t = i / 30, r = 0.42 * (1 - 0.7 * t), th = 5 * t; a.push([0.45 + r * Math.cos(th), 0.5 + r * Math.sin(th)]); } a.push([0.75, 0.05]); return [a]; },
        leaf: () => { const a = [], b = []; for (let i = 0; i <= 20; i++) { const t = i / 20; a.push([t, 0.32 * Math.sin(Math.PI * t) * (1 - 0.4 * t)]); b.push([t, -0.12 * Math.sin(Math.PI * t)]); } return [a, b.reverse(), [[0.1, 0], [0.55, 0.12]]]; }
      };
      // the two sides of the repeat cell
      const wgCell = P => {
        const S = P.cell, tall = P.tall / 100, lat = WG[P.group].lat;
        return [[S, 0], lat === 'obl' ? [P.slant / 100 * S, 0.86 * S * tall] : lat === 'rect' ? [0, 0.72 * S * tall] : lat === 'crect' ? [0, 1.25 * S * tall] : lat === 'sq' ? [0, S] : [S / 2, S * SQ3 / 2]];
      };
      defGen({
        id: 'wallpaper', group: PAT, name: 'Wallpaper Groups (all 17)', subtitle: 'One motif, every way a flat pattern can repeat',
        blurb: 'Every repeating flat pattern belongs to one of exactly 17 symmetry groups. Pick a group: the motif is copied by its rotations, mirrors (solid red) and glide reflections (dashed red), then repeated across the lattice. Rotation centres: lens 2-fold, triangle 3-fold, square 4-fold, hexagon 6-fold.',
        params: [
          gS('group', 'Group (crystallographic name and orbifold)', 'p4m', Object.keys(WG).map(k => [k, `${k} (${WG[k].orb}), ${WG_LAT[WG[k].lat]}`]), { tip: 'The set of turns, mirrors and slides that copies the motif over the page.' }),
          gS('motif', 'Motif', 'F', [['F', 'Letter F'], ['flag', 'Flag'], ['comma', 'Comma curl'], ['leaf', 'Leaf']], { tip: 'The small drawing that is repeated. None of them is symmetrical, so you can see what happens to each copy.' }),
          gR('cell', 'Cell size (mm)', 22, 10, 45, 1, { tip: 'The size of the part that repeats. Smaller cells show more repeats.' }),
          gR('msize', 'Motif size (% of cell)', 15, 5, 45, 1, { tip: 'How large the motif is in its cell. When it is large, the copies overlap and make new shapes.' }),
          gB('elements', 'Show mirrors, glides and rotation centres', true, { tip: 'Draws the mirrors and glide lines in red, and a small mark where the pattern can be turned.' }),
          gB('colour', 'Colour each copy in the cell', true, { tip: 'Gives every copy of the motif in a cell its own colour.' }),
          gR('spin', 'Turn the motif (°)', 0, -180, 180, 1, { adv: true, tip: 'Turns the motif in its place. All copies turn with it, and mirrored copies turn the other way.' }),
          gR('mx', 'Move the motif along the cell (%)', 0, -50, 50, 1, { adv: true, tip: 'Slides the motif along the bottom edge of the cell. Near a mirror the copies join up.' }),
          gR('my', 'Move the motif up the cell (%)', 0, -50, 50, 1, { adv: true, tip: 'Slides the motif along the other edge of the cell. Near a mirror the copies join up.' }),
          gR('tall', 'Height of the cell (%)', 100, 60, 200, 1, { adv: true, on: P => ['obl', 'rect', 'crect'].includes(WG[P.group].lat), tip: 'Stretches or flattens the cell. Groups with square or hexagonal cells cannot do this.' }),
          gR('slant', 'Slant of the cell (%)', 32, -50, 50, 1, { adv: true, on: P => WG[P.group].lat === 'obl', tip: 'Leans the cell to one side. Only the groups p1 and p2 allow it.' }),
          gB('box', 'Outline one cell', true, { adv: true, tip: 'Keeps the line round one repeat cell in the finished drawing.' }),
          gFrame()
        ],
        steps: stagesStd(['Lattice', 'Mark the lattice points and one repeat cell.'], ['Motif', 'Place one motif in the cell.'], ['Copies', 'Copy it by every rotation, mirror and glide of the group, inside one cell.'], ['Symmetry', 'Draw the mirrors, glide lines and rotation centres; repeat the cell.'], ['Ink', 'Ink the whole pattern.']),
        summary: P => `${P.group} (${WG[P.group].orb})`,
        wall: { WG, cell: wgCell, lineFamily, rotSymbol },   // V11: the 17 groups, for the drawing tools (v11-gen-draw.js)
        // a centred cell holds two equal halves, unless every copy has its own colour
        repeat: P => { const [A, B] = wgCell(P); return { T1: A, T2: WG[P.group].centred && !P.colour ? mulP(addP(A, B), 0.5) : B, field: need => ({ R: need, set: { box: false } }) }; },
        draw(h, P, st) {
          const G = WG[P.group], H = h.R, S = P.cell, c = h.c;
          const [A, B] = wgCell(P);
          const W = A[0], Hc = G.lat === 'hex' ? S * SQ3 / 2 : B[1];
          const det = A[0] * B[1] - A[1] * B[0];
          const toC = (u, v) => [u * A[0] + v * B[0], u * A[1] + v * B[1]];
          const toF = p => [(p[0] * B[1] - p[1] * B[0]) / det, (A[0] * p[1] - A[1] * p[0]) / det];
          // motif in cartesian, placed at a general position of the cell
          const base = addP(G.lat === 'hex' ? [0.2 * S, 0.035 * S] : toC(0.24, 0.05), toC(P.mx / 100, P.my / 100)), sz = P.msize / 100 * S;
          const motif = MOTIFS[P.motif]().map(l => l.map(p => { const q = P.spin ? rotP(p, P.spin * DEG, [0.3, 0.5]) : p; return [base[0] + q[0] * sz, base[1] + q[1] * sz]; }));
          const imgs = [];
          if (G.cops) G.cops.forEach(f => imgs.push(motif.map(l => l.map(f))));
          else G.ops.forEach(f => { imgs.push(motif.map(l => l.map(p => { const q = toF(p), r = f(q[0], q[1]); return toC(r[0], r[1]); }))); if (G.centred) imgs.push(motif.map(l => l.map(p => { const q = toF(p), r = f(q[0], q[1]); return toC(r[0] + 0.5, r[1] + 0.5); }))); });
          // the copies were made about the cell origin; shift so the picture is centred on a cell
          const shift = toC(-0.5, -0.5);
          const N = Math.ceil(1.6 * H / Math.min(Math.abs(W), Math.abs(Hc))) + 2;
          c.save(); h.clipRect(H, H);
          const cellPoly = [toC(0, 0), toC(1, 0), toC(1, 1), toC(0, 1)].map(p => addP(p, shift));
          // stage 1: lattice
          const latPts = []; for (let m = -N; m <= N; m++) for (let n = -N; n <= N; n++) { const p = addP(toC(m, n), shift); if (Math.abs(p[0]) <= H + 1 && Math.abs(p[1]) <= H + 1) latPts.push(p); }
          if (st <= 3) { h.guide(0.45, [3, 3]); for (let m = -N; m <= N; m++) for (let n = -N; n <= N; n++) { const o = toC(m, n); h.poly(cellPoly.map(p => addP(p, o)), true); } h.dots(latPts, 0.45, GUIDE_COLOR); }
          if (P.box || st < 4) h.ink(1.1).poly(cellPoly, true);
          const drawImg = (img, off, i, w) => { if (P.colour && st >= 2) h.colour(['#1f4e8c', '#9c2f1e', '#2f6b3a', '#7a4fa0', '#b5651d', '#1d7a7a', '#8a6d1d', '#5a5a5a'][i % 8], w); else h.ink(w); img.forEach(l => h.poly(l.map(p => addP(addP(p, off), shift)))); };
          if (st === 1) drawImg(imgs[0], [0, 0], 0, 1.2);
          if (st === 2) imgs.forEach((img, i) => drawImg(img, [0, 0], i, 1.1));
          if (st >= 3) for (let m = -N; m <= N; m++) for (let n = -N; n <= N; n++) { const o = toC(m, n); imgs.forEach((img, i) => drawImg(img, o, i, st >= 4 ? 1 : 0.8)); }
          if (st >= 3 && P.elements) {
            const famArgs = G.lat === 'sq' || G.lat === 'hex' ? [S] : [W, Hc];
            const sh = shift;
            const famShift = (fam) => fam.map(([deg, sp, off]) => { const a = deg * DEG, n = [-Math.sin(a), Math.cos(a)]; return [deg, sp, off + sh[0] * n[0] + sh[1] * n[1]]; });
            if (G.mir) { h.colour('#c0392b', 0.9, 0.85); famShift(G.mir(...famArgs)).forEach(f => h.lines(lineFamily(f[0], f[1], f[2], H))); }
            if (G.gl) { h.colour('#c0392b', 0.8, 0.85); c.setLineDash([2.2 * h.s, 1.6 * h.s]); famShift(G.gl(...famArgs)).forEach(f => h.lines(lineFamily(f[0], f[1], f[2], H))); c.setLineDash([]); }
            for (let m = -N; m <= N; m++) for (let n = -N; n <= N; n++) G.rots.forEach(([u, v, o]) => { const p = addP(toC(m + u, n + v), shift); if (Math.abs(p[0]) <= H && Math.abs(p[1]) <= H) rotSymbol(h, p, o, Math.min(1.5, S * 0.06)); });
          }
          c.restore();
          if (st === 3 || (st > 3 && P.frame)) h.square(H);
          const nCopies = imgs.length;
          return `${P.group}: ${nCopies} cop${nCopies === 1 ? 'y' : 'ies'} of the motif in each cell, ${WG_LAT[G.lat]} lattice${G.mir ? ', mirrors' : ''}${G.gl ? ', glide reflections' : ''}${G.rots.length ? ', rotation centres of order ' + [...new Set(G.rots.map(r => r[2]))].sort().join(' and ') : ''}.`;
        }
      });

      /* =========================== L-SYSTEMS =========================== */
      const LSYS = {
        snowflake: { name: 'Koch snowflake', axiom: 'F--F--F', rules: 'F=F+F--F+F', angle: 60, depth: 4, draw: 'F' },
        quadkoch: { name: 'Quadratic Koch island', axiom: 'F+F+F+F', rules: 'F=F+F-F-FF+F+F-F', angle: 90, depth: 3, draw: 'F' },
        arrowhead: { name: 'Sierpiński arrowhead', axiom: 'A', rules: 'A=B-A-B; B=A+B+A', angle: 60, depth: 6, draw: 'AB' },
        sierpinski: { name: 'Sierpiński triangle', axiom: 'F-G-G', rules: 'F=F-G+F+G-F; G=GG', angle: 120, depth: 5, draw: 'FG' },
        hilbert: { name: 'Hilbert curve', axiom: 'A', rules: 'A=+BF-AFA-FB+; B=-AF+BFB+FA-', angle: 90, depth: 5, draw: 'F' },
        peano: { name: 'Peano curve', axiom: 'X', rules: 'X=XFYFX+F+YFXFY-F-XFYFX; Y=YFXFY-F-XFYFX+F+YFXFY', angle: 90, depth: 3, draw: 'F' },
        gosper: { name: 'Gosper flowsnake', axiom: 'A', rules: 'A=A-B--B+A++AA+B-; B=+A-BB--B-A++A+B', angle: 60, depth: 4, draw: 'AB' },
        dragon: { name: 'Dragon curve', axiom: 'FX', rules: 'X=X+YF+; Y=-FX-Y', angle: 90, depth: 11, draw: 'F' },
        levy: { name: 'Lévy C curve', axiom: 'F', rules: 'F=+F--F+', angle: 45, depth: 10, draw: 'F' },
        plant: { name: 'Fractal plant', axiom: 'X', rules: 'X=F+[[X]-X]-F[-FX]+X; F=FF', angle: 25, depth: 5, draw: 'F', up: true },
        bush: { name: 'Bush', axiom: 'F', rules: 'F=FF+[+F-F-F]-[-F+F+F]', angle: 22.5, depth: 4, draw: 'F', up: true },
        custom: { name: 'Your own rules (below)', depth: 4, draw: 'FG' }
      };
      const parseRules = txt => { const R = {}; String(txt || '').split(/[;\n,]+/).forEach(r => { const m = r.match(/^\s*(\S)\s*(?:=|->|→)\s*(.*?)\s*$/); if (m) R[m[1]] = m[2].replace(/\s+/g, ''); }); return R; };
      function lsExpand(axiom, rules, depth, cap) {
        let s = axiom, d = 0;
        for (; d < depth; d++) { let t = ''; for (const ch of s) { t += rules[ch] !== undefined ? rules[ch] : ch; if (t.length > cap) return { s, d, capped: true }; } s = t; }
        return { s, d, capped: false };
      }
      // wind: a small turn at every step; wild: turns that differ by chance (rng). levels: how deep in the branches each line is; a line then ends where a branch leaves it
      function lsTurtle(s, angle, draw, up, wind, wild, rng, levels) {
        const lines = []; let x = 0, y = 0, a = up ? -Math.PI / 2 : 0, cur = [[0, 0]]; const stack = [], da = angle * DEG, dw = (wind || 0) * DEG, dr = (wild || 0) * DEG;
        const by = () => (dr ? da + (rng() * 2 - 1) * dr : da), keep = () => { if (cur.length > 1) { lines.push(cur); if (levels) levels.push(stack.length); } };
        for (const ch of s) {
          if (draw.includes(ch)) { a += dw; x += Math.cos(a); y += Math.sin(a); cur.push([x, y]); }
          else if (ch === 'f') { x += Math.cos(a); y += Math.sin(a); keep(); cur = [[x, y]]; }
          else if (ch === '+') a += by(); else if (ch === '-') a -= by(); else if (ch === '|') a += Math.PI;
          else if (ch === '[') { if (levels) { keep(); cur = [[x, y]]; } stack.push([x, y, a]); }
          else if (ch === ']') { if (stack.length) { keep(); [x, y, a] = stack.pop(); cur = [[x, y]]; } }
        }
        keep();
        return lines;
      }
      // cuts every corner of a line with an arc; q = 1 leaves no straight part, k = steps in each arc
      function roundLine(l, q, k) {
        const out = [l[0]];
        for (let i = 1; i < l.length - 1; i++) { const c = l[i], a = lerpP(c, l[i - 1], q / 2), b = lerpP(c, l[i + 1], q / 2); for (let t = 0; t <= k; t++) { const u = t / k; out.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]); } }
        out.push(l[l.length - 1]); return out;
      }
      defGen({
        id: 'lsystems', group: PAT, name: 'Fractals & L-systems', subtitle: 'Koch, Sierpiński, Hilbert, Peano, Gosper, dragon, plants, your own rules',
        blurb: 'A Lindenmayer system rewrites every letter by its rule, again and again; then a turtle reads the string: F (and the drawing letters) step forward, + and − turn, [ and ] save and return to a branch point, f moves without drawing.',
        params: [
          gS('preset', 'Curve', 'snowflake', Object.keys(LSYS).map(k => [k, LSYS[k].name]), { tip: 'The rule that is used. The last choice lets you type your own.' }),
          gR('depth', 'Generations', 4, 0, 14, 1, { tip: 'How often the rule is applied. Each time the curve gets more and finer parts.' }),
          gT('axiom', 'Your axiom (start string)', 'F', { on: P => P.preset === 'custom', tip: 'The letters you start with, for example F or F+F+F+F.' }),
          gT('rules', 'Your rules (e.g. F=F+F-F-F+F; separate with ;)', 'F=F+F-F-F+F', { on: P => P.preset === 'custom', tip: 'What each letter is replaced by. F and G draw a step, + and - turn, [ and ] make a branch.' }),
          gR('angle', 'Your turning angle (°)', 90, 1, 180, 0.5, { on: P => P.preset === 'custom', tip: 'How far the line turns at every + or -.' }),
          gB('colour', 'Colour along the curve', false, { tip: 'Changes the colour from the start of the curve to its end, so that you can follow the path.' }),
          gR('bend', 'Change the turning angle by (°)', 0, -20, 20, 0.5, { adv: true, on: P => P.preset !== 'custom', tip: 'Turns a little more or less at every corner. Even one degree can open the curve or curl it up.' }),
          gR('wind', 'Bend every step by (°)', 0, -5, 5, 0.1, { adv: true, tip: 'Adds a small turn to every step, as if wind blows on a plant. Long curves begin to roll up.' }),
          gR('round', 'Round the corners (%)', 0, 0, 100, 5, { adv: true, tip: 'Cuts the corners with small arcs. At 100 the line has no straight parts left.' }),
          gR('trunk', 'Thicker trunk (×)', 1, 1, 8, 0.5, { adv: true, on: P => ['plant', 'bush', 'custom'].includes(P.preset) && !P.colour, tip: 'Draws the main stem thicker and every branch thinner than the one it grows from.' }),
          gR('wild', 'Uneven turns (°)', 0, 0, 30, 1, { adv: true, tip: 'Changes every turn by chance, up to this many degrees. Plants look more natural with a little of it.' }),
          gR('seed', 'Random seed', 1, 1, 999, 1, { adv: true, on: P => P.wild > 0, tip: 'Another number gives other uneven turns. The same number always gives the same drawing.' }),
          gFrame()
        ],
        steps: stagesStd(['Rule', 'Read the start string and the rule.'], ['First generation', 'Draw generation 1.'], ['Second generation', 'Draw generation 2: every step becomes the whole first shape.'], ['Full depth', 'Draw the chosen generation lightly.'], ['Ink', 'Ink the finished fractal.']),
        summary: P => `${LSYS[P.preset].name}, generation ${P.depth}`,
        draw(h, P, st) {
          const L = LSYS[P.preset], custom = P.preset === 'custom';
          const axiom = custom ? String(P.axiom || 'F').replace(/\s+/g, '') : L.axiom, rules = parseRules(custom ? P.rules : L.rules), angle = custom ? P.angle : L.angle + P.bend;
          const depth = st === 0 ? 0 : st === 1 ? Math.min(1, P.depth) : st === 2 ? Math.min(2, P.depth) : P.depth;
          const ex = lsExpand(axiom, rules, depth, 600000);
          const grown = ['plant', 'bush', 'custom'].includes(P.preset), levels = grown && P.trunk > 1 && !P.colour ? [] : null;
          let lines = lsTurtle(ex.s, angle, custom ? 'FG' : L.draw, L.up, P.wind, P.wild, h.rng(P.seed * 7919), levels);
          const segs = lines.reduce((s, l) => s + l.length - 1, 0);
          if (!lines.length) return 'Nothing to draw: the string has no drawing letters (F or G).';
          if (P.round) lines = lines.map(l => roundLine(l, P.round / 100, segs > 20000 ? 1 : 5));
          lines = h.fitAll(lines, h.R * 0.92);
          if (P.frame || st < 4) h.frame(h.R);
          if (st === 0) { h.text(`axiom ${axiom}`, 0, -h.R * 0.85, 3.2, null); Object.keys(rules).slice(0, 3).forEach((k, i) => h.text(`${k} → ${rules[k]}`.slice(0, 60), 0, -h.R * 0.75 + i * 4.5, 2.8, null)); }
          if (st >= 4 && P.colour) { let k = 0; const tot = lines.reduce((s, l) => s + l.length, 0); lines.forEach(l => { for (let i = 1; i < l.length; i++, k++) { h.colour(`hsl(${Math.round(360 * k / tot)}, 55%, 38%)`, 1); h.line(l[i - 1][0], l[i - 1][1], l[i][0], l[i][1]); } }); }
          else if (st >= 4 && grown && P.trunk > 1) { const most = levels.reduce((m, v) => Math.max(m, v), 0); for (let v = most; v >= 0; v--) { const some = lines.filter((l, i) => levels[i] === v); if (some.length) h.ink((ex.s.length > 50000 ? 0.6 : 1.1) * (1 + (P.trunk - 1) * Math.pow(0.6, v))).polys(some); } }
          else { if (st >= 4) h.ink(ex.s.length > 50000 ? 0.6 : 1.1); else h.thin(0.75); h.polys(lines); }
          return `${segs} segments${ex.capped ? `; stopped at generation ${ex.d} (the next is too long to draw)` : ''}.`;
        }
      });

      /* =========================== MAZES AND LABYRINTHS =========================== */
      function mazeCellsGrid(kind, n) {
        const cells = [];
        if (kind === 'square') {
          for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) cells.push({ c: [i + 0.5, j + 0.5], poly: [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]] });
        } else if (kind === 'hex') {
          const r = Math.max(1, Math.round(n / 2));
          for (let q = -r; q <= r; q++) for (let s = -r; s <= r; s++) { if (Math.abs(q + s) > r) continue; const cx = SQ3 * (q + s / 2), cy = 1.5 * s, poly = []; for (let k = 0; k < 6; k++) { const a = (60 * k - 30) * DEG; poly.push([cx + Math.cos(a), cy + Math.sin(a)]); } cells.push({ c: [cx, cy], poly }); }
        } else {
          // triangle of side n made of small triangles
          const V = (i, j) => [i - j / 2, j * SQ3 / 2];
          for (let j = 0; j < n; j++) for (let i = 0; i <= j; i++) {
            const a = V(i, j), b = V(i, j + 1), cc = V(i + 1, j + 1); cells.push({ c: cen([a, b, cc]), poly: [a, cc, b] });
            if (i < j) { const d = V(i + 1, j); cells.push({ c: cen([a, d, cc]), poly: [a, d, cc] }); }
          }
        }
        // edges and neighbours by matching edge midpoints
        const key = p => `${Math.round(p[0] * 1000)},${Math.round(p[1] * 1000)}`, map = new Map();
        cells.forEach((cl, i) => { cl.edges = []; cl.poly.forEach((p, k) => { const q = cl.poly[(k + 1) % cl.poly.length], kk = key(lerpP(p, q, 0.5)); const e = { pts: [p, q], n: -1, k: kk }; cl.edges.push(e); if (!map.has(kk)) map.set(kk, []); map.get(kk).push(i); }); });
        cells.forEach((cl, i) => cl.edges.forEach(e => { const l = map.get(e.k); e.n = l.length === 2 ? (l[0] === i ? l[1] : l[0]) : -1; }));
        return cells;
      }
      function mazeCellsCircle(n) {
        const rings = [[{ a0: 0, a1: TAU }]], cells = [{ c: [0, 0], ring: 0, idx: 0, edges: [] }];
        for (let k = 1; k <= n; k++) { const cnt = 6 * Math.pow(2, Math.floor(Math.log2(k))), row = []; for (let i = 0; i < cnt; i++) { const a0 = i * TAU / cnt, a1 = (i + 1) * TAU / cnt, am = (a0 + a1) / 2, rm = k + 0.5; row.push({ a0, a1 }); cells.push({ c: [rm * Math.cos(am), rm * Math.sin(am)], ring: k, idx: i, edges: [], a0, a1 }); } rings.push(row); }
        const id = (k, i) => { let s = 0; for (let r = 0; r < k; r++) s += rings[r].length; return s + ((i % rings[k].length) + rings[k].length) % rings[k].length; };
        const arc = (r, a0, a1) => { const m = Math.max(2, Math.ceil((a1 - a0) * r * 2)), out = []; for (let t = 0; t <= m; t++) { const a = a0 + (a1 - a0) * t / m; out.push([r * Math.cos(a), r * Math.sin(a)]); } return out; };
        for (let k = 1; k <= n; k++) {
          const row = rings[k], cnt = row.length;
          row.forEach((cl, i) => {
            const me = id(k, i), C = cells[me];
            // radial wall on the a1 side, shared with the next cell of the ring
            const nx = id(k, i + 1), rad = { pts: [[k * Math.cos(cl.a1), k * Math.sin(cl.a1)], [(k + 1) * Math.cos(cl.a1), (k + 1) * Math.sin(cl.a1)]], n: nx };
            C.edges.push(rad); cells[nx].edges.push({ pts: rad.pts, n: me });
            // inner arc, shared with the overlapping cells of ring k - 1
            if (k === 1) { const e = { pts: arc(1, cl.a0, cl.a1), n: 0 }; C.edges.push(e); cells[0].edges.push({ pts: e.pts, n: me }); }
            else { const inner = rings[k - 1], ic = inner.length; inner.forEach((jc, j) => { const lo = Math.max(cl.a0, jc.a0), hi = Math.min(cl.a1, jc.a1); if (hi - lo > 1e-9) { const other = id(k - 1, j), e = { pts: arc(k, lo, hi), n: other }; C.edges.push(e); cells[other].edges.push({ pts: e.pts, n: me }); } }); void ic; }
            if (k === n) C.edges.push({ pts: arc(n + 1, cl.a0, cl.a1), n: -1, outer: true });
            void cnt;
          });
        }
        return cells;
      }
      // mix: how often the walk goes on from a cell further back, which gives short side paths
      function carve(cells, rng, mix) {
        const open = new Set(), seen = new Uint8Array(cells.length), stack = [0]; seen[0] = 1;
        while (stack.length) {
          const at = mix && rng() < mix ? Math.floor(rng() * stack.length) : stack.length - 1, i = stack[at], nb = cells[i].edges.filter(e => e.n >= 0 && !seen[e.n]);
          if (!nb.length) { stack.splice(at, 1); continue; }
          const e = nb[Math.floor(rng() * nb.length)]; open.add(Math.min(i, e.n) + ',' + Math.max(i, e.n)); seen[e.n] = 1; stack.push(e.n);
        }
        return open;
      }
      // opens a wall at a share of the dead ends
      function openEnds(cells, open, rng, share) {
        const key = (i, e) => Math.min(i, e.n) + ',' + Math.max(i, e.n);
        cells.forEach((cl, i) => { const ways = cl.edges.filter(e => e.n >= 0), shut = ways.filter(e => !open.has(key(i, e))); if (ways.length - shut.length === 1 && shut.length && rng() < share) open.add(key(i, shut[Math.floor(rng() * shut.length)])); });
      }
      function mazePath(cells, open, a, b) {
        const prev = new Int32Array(cells.length).fill(-1), q = [a]; prev[a] = a;
        while (q.length) { const i = q.shift(); if (i === b) break; cells[i].edges.forEach(e => { if (e.n >= 0 && prev[e.n] < 0 && open.has(Math.min(i, e.n) + ',' + Math.max(i, e.n))) { prev[e.n] = i; q.push(e.n); } }); }
        const path = []; let i = b; if (prev[b] < 0) return path; while (i !== a) { path.push(cells[i].c); i = prev[i]; } path.push(cells[a].c); return path.reverse();
      }
      // classical (Cretan-type) labyrinth from its seed; g = 1, 2, 3, 4 gives 3, 7, 11, 15 circuits
      function classicalLabyrinth(g, upTo) {
        const seed = [[[0, -g], [0, g]], [[-g, 0], [g, 0]]], dots = [];
        for (let j = 1; j < g; j++) [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sx, sy]) => seed.push([[sx * g, sy * j], [sx * j, sy * j], [sx * j, sy * g]]));
        [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sx, sy]) => dots.push([sx * g, sy * g]));
        const left = [], right = [];
        for (let x = 0; x >= -g; x--) left.push([x, g]); for (let y = g - 1; y >= -g; y--) left.push([-g, y]); for (let x = -g + 1; x <= -1; x++) left.push([x, -g]);
        for (let x = 1; x <= g; x++) right.push([x, g]); for (let y = g - 1; y >= -g; y--) right.push([g, y]); for (let x = g - 1; x >= 0; x--) right.push([x, -g]);
        const walls = [];
        for (let k = 1; k <= Math.min(upTo, 4 * g); k++) {
          const r = k - 0.5;
          // the semicircle goes over the top (y grows upward here; flipped when drawn)
          const semi = []; for (let i = 0; i <= 24; i++) { const a = Math.PI - Math.PI * i / 24; semi.push([0.5 + r * Math.cos(a), g + r * Math.sin(a)]); }
          const L = left[k - 1], R = right[k - 1], xl = 0.5 - r, xr = 0.5 + r;
          const legL = [], legR = [];
          if (L[1] === g && Math.abs(L[0] - xl) < 1e-9) legL.push(L);
          else if (L[1] > -g || L[0] === -g) legL.push(L, [xl, L[1]]);
          else { const lev = -g - (k - (3 * g + 1)); legL.push(L, [L[0], lev], [xl, lev]); }
          if (R[1] === g && Math.abs(R[0] - xr) < 1e-9) legR.push(R);
          else if (R[1] > -g || R[0] === g) legR.push(R, [xr, R[1]]);
          else { const lev = -g - (k - 3 * g); legR.push(R, [R[0], lev], [xr, lev]); }
          walls.push(legL.concat(semi).concat(legR.reverse()));
        }
        return { seed, dots, walls };
      }
      // The maze for these settings, in cells: which walls are open (open: 'i,j'), the start, the goal, the doors and the steps from the start to every cell
      function mazeOf(P) {
        const rng = gxRng(P.seed * 7919 + P.size);
        const cells = P.kind === 'circle' ? mazeCellsCircle(Math.max(2, Math.round(P.size / 2))) : mazeCellsGrid(P.kind, P.size);
        const open = carve(cells, rng, P.branch / 100);
        if (P.loops) openEnds(cells, open, rng, P.loops / 100);
        const all = []; cells.forEach(cl => cl.edges.forEach(e => all.push(...e.pts)));
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; all.forEach(p => { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
        // way in: a boundary edge of the first cell (outer ring for circles); goal: the farthest cell
        let start = 0, goal;
        if (P.kind === 'circle') { start = cells.length - 1; goal = 0; }
        else if (P.middle) { const m = [(x0 + x1) / 2, (y0 + y1) / 2]; goal = 0; cells.forEach((cl, i) => { if (Math.hypot(cl.c[0] - m[0], cl.c[1] - m[1]) < Math.hypot(cells[goal].c[0] - m[0], cells[goal].c[1] - m[1]) - 1e-9) goal = i; }); }
        const dist = new Int32Array(cells.length).fill(-1), q = [start]; dist[start] = 0;
        while (q.length) { const i = q.shift(); cells[i].edges.forEach(e => { if (e.n >= 0 && dist[e.n] < 0 && open.has(Math.min(i, e.n) + ',' + Math.max(i, e.n))) { dist[e.n] = dist[i] + 1; q.push(e.n); } }); }
        if (goal === undefined) { goal = 0; cells.forEach((cl, i) => { if (cl.edges.some(e => e.n < 0) && dist[i] > dist[goal]) goal = i; }); }
        const doorIn = cells[start].edges.find(e => e.n < 0), doorOut = P.kind === 'circle' || P.middle ? null : cells[goal].edges.find(e => e.n < 0);
        return { cells, open, start, goal, dist, doorIn, doorOut, box: [x0, y0, x1, y1] };
      }
      defGen({
        id: 'mazes', group: PAT, name: 'Mazes & Labyrinths', subtitle: 'Square, circular, hexagonal and triangular mazes; the classical labyrinth from its seed',
        blurb: 'A maze has choices and dead ends: it is carved here as a random spanning tree, so there is exactly one route between any two cells. A labyrinth has one path and no choices: the classical one is drawn from a seed (a cross, nested corners and four dots) by joining the ends in arcs over the top.',
        params: [
          gS('kind', 'Kind', 'square', [['square', 'Square maze'], ['circle', 'Circular maze'], ['hex', 'Hexagonal maze'], ['triangle', 'Triangular maze'], ['classical', 'Classical labyrinth (from the seed)']], { tip: 'The shape of the maze and of its cells, or a labyrinth with one path and no choices.' }),
          gR('size', 'Size (cells across)', 14, 3, 40, 1, { on: P => P.kind !== 'classical', tip: 'How many cells fit from side to side. More cells make a harder maze.' }),
          gR('seed', 'Random seed', 7, 1, 999, 1, { on: P => P.kind !== 'classical', tip: 'Another number gives another maze. The same number always gives the same maze.' }),
          gB('solution', 'Show the solution', false, { on: P => P.kind !== 'classical', tip: 'Draws the way from the green dot to the red dot.' }),
          gS('circuits', 'Circuits (classical)', '2', [['1', '3 circuits'], ['2', '7 circuits (Cretan)'], ['3', '11 circuits'], ['4', '15 circuits']], { on: P => P.kind === 'classical', tip: 'How many times the path of the labyrinth goes round the centre.' }),
          gR('branch', 'More short side paths (%)', 0, 0, 100, 1, { adv: true, on: P => P.kind !== 'classical', tip: 'At 0 the paths are long and winding. Higher gives many short dead ends.' }),
          gR('loops', 'Dead ends opened (%)', 0, 0, 100, 1, { adv: true, on: P => P.kind !== 'classical', tip: 'Takes away a wall at this many dead ends. The maze then has loops and more than one way to the goal.' }),
          gB('middle', 'Goal in the middle', false, { adv: true, on: P => ['square', 'hex', 'triangle'].includes(P.kind), tip: 'Puts the goal in the middle cell, instead of at the edge far from the start.' }),
          gB('marks', 'Mark the start and the goal', true, { adv: true, on: P => P.kind !== 'classical', tip: 'Draws a green dot at the start and a red dot at the goal.' }),
          gB('mirror', 'Mirror the labyrinth', false, { adv: true, on: P => P.kind === 'classical', tip: 'Swaps left and right, so that the first turn goes the other way.' })
        ],
        steps: stagesStd(['Grid', 'Lay out the cells (or, for the labyrinth, the seed grid).'], ['Boundary', 'Draw the outside and mark the way in and the goal (the labyrinth seed).'], ['Carve', 'Carve the passages: walk at random, never into a visited cell, back up at dead ends (first arcs of the labyrinth).'], ['Walls', 'Draw every remaining wall (and the solution).'], ['Ink', 'Ink the maze.']),
        summary: P => P.kind === 'classical' ? `Classical labyrinth, ${4 * +P.circuits - 1} circuits` : `${P.kind} maze, ${P.size} across, seed ${P.seed}`,
        draw(h, P, st) {
          if (P.kind === 'classical') {
            const g = +P.circuits, all = classicalLabyrinth(g, 99), lab = classicalLabyrinth(g, st <= 1 ? 0 : st === 2 ? 3 : 99);
            const flip = l => l.map(p => [p[0], -p[1]]);
            const fitted = h.fitAll(all.walls.map(flip).concat(all.seed.map(flip)), h.R * 0.95);
            const allFlat = all.walls.map(flip).concat(all.seed.map(flip)).flat(); let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; allFlat.forEach(p => { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
            const k = 2 * h.R * 0.95 / Math.max(x1 - x0, y1 - y0), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, side = P.mirror ? -1 : 1, T = p => [(p[0] - cx) * k * side, (-p[1] - cy) * k];
            void fitted;
            if (st === 0) { const pts = []; for (let x = -g; x <= g; x++) for (let y = -g; y <= g; y++) pts.push(T([x, y])); h.dots(pts, 0.5, GUIDE_COLOR); }
            if (st >= 1) { h.ink(st >= 4 ? 1.6 : 1.2); lab.seed.forEach(l => h.poly(l.map(T))); h.dots(lab.dots.map(T), 0.6 * (st >= 4 ? 1.4 : 1), state.inkColor); }
            if (st >= 2) { if (st >= 4) h.ink(1.6); else h.thin(0.8); lab.walls.forEach(l => h.poly(l.map(T))); }
            return `${4 * g - 1} circuits, ${4 * g} walls drawn from ${4 * g * 2} seed ends; one path, no choices, from the gap at the bottom to the centre.`;
          }
          const { cells, open, start, goal, dist, doorIn, doorOut, box: [x0, y0, x1, y1] } = mazeOf(P);
          // fit to the frame
          const k = 2 * h.R * 0.93 / Math.max(x1 - x0, y1 - y0), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, T = p => [(p[0] - cx) * k, (p[1] - cy) * k];
          if (st <= 2) { h.guide(0.4, [2, 2]); cells.forEach(cl => cl.edges.forEach(e => h.poly(e.pts.map(T)))); }
          if (st >= 1) { h.ink(st >= 4 ? 1.3 : 1); cells.forEach(cl => cl.edges.forEach(e => { if (e.n < 0 && e !== doorIn && e !== doorOut) h.poly(e.pts.map(T)); })); if (P.marks || st < 4) { h.fillCircle(...T(cells[goal].c), 0.9, '#9c2f1e'); h.fillCircle(...T(cells[start].c), 0.9, '#2f6b3a'); } }
          if (st >= 2) {
            if (st >= 4) h.ink(1.3); else h.thin(st === 2 ? 0.5 : 0.85);
            const ls = []; cells.forEach((cl, i) => cl.edges.forEach(e => { if (e.n > i && !open.has(i + ',' + e.n)) ls.push(e.pts.map(T)); }));
            h.polys(ls);
          }
          if (st >= 3 && P.solution) { const path = mazePath(cells, open, start, goal); h.colour('#c0392b', 1.1, 0.85).poly(path.map(T)); }
          if (P.loops) return `${cells.length} cells, with loops, so there can be more than one route; the goal is ${dist[goal]} cells from the way in.`;
          return `${cells.length} cells, one route between any two; the goal is ${dist[goal]} cells from the way in.`;
        }
      });

      /* =========================== APOLLONIAN GASKET =========================== */
      const C_ = { add: (a, b) => [a[0] + b[0], a[1] + b[1]], sub: (a, b) => [a[0] - b[0], a[1] - b[1]], mul: (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], sc: (a, k) => [a[0] * k, a[1] * k], sqrt: a => { const r = Math.hypot(a[0], a[1]), x = Math.sqrt(Math.max(0, (r + a[0]) / 2)), y = Math.sqrt(Math.max(0, (r - a[0]) / 2)); return [x, a[1] < 0 ? -y : y]; } };
      const GASKETS = { '1': [-1, 2, 2, 3], '2': [-2, 3, 6, 7], '3': [-3, 4, 12, 13], '4': [-6, 11, 14, 15], '5': [-4, 5, 20, 21], '6': [-10, 18, 23, 27] };
      defGen({
        id: 'apollonian', group: PAT, name: 'Apollonian Gasket', subtitle: 'Circles in the gaps between circles, by Descartes’ theorem',
        blurb: 'Three circles that touch each other leave two gaps; in each gap fits exactly one circle touching all three. Fill every gap forever and you get the gasket. With curvatures (1 ÷ radius) of −1, 2, 2 and 3 every circle in it has a whole-number curvature.',
        params: [
          gS('start', 'Start', '1', [['1', '(−1, 2, 2, 3): the integer gasket'], ['2', '(−2, 3, 6, 7)'], ['3', '(−3, 4, 12, 13)'], ['4', '(−6, 11, 14, 15)'], ['5', '(−4, 5, 20, 21)'], ['6', '(−10, 18, 23, 27)'], ['free', 'Free: choose the first circle']], { tip: 'The four circles you start with, named by their curvatures. A large number is a small circle.' }),
          gR('first', 'First circle (% of the outer)', 62, 10, 90, 1, { on: P => P.start === 'free', tip: 'The size of the first circle inside. The second one takes the rest of the width.' }),
          gR('minR', 'Smallest circle drawn (mm)', 0.6, 0.15, 6, 0.05, { tip: 'Stops when the circles get smaller than this. Lower fills the gaps with more tiny circles.' }),
          gB('labels', 'Write the curvatures', true, { on: P => P.start !== 'free' && P.inside === 'none', tip: 'Writes the curvature in the larger circles: how many times smaller its radius is than one unit.' }),
          gB('fill', 'Colour by generation', true, { tip: 'Colours the circles by the round in which they were added.' }),
          gR('gens', 'Rounds of filling (0 = all)', 0, 0, 12, 1, { adv: true, tip: 'Stops after this many rounds, so that you can see how the gaps are filled. At 0 only the smallest size counts.' }),
          gR('csize', 'Size of the circles (%)', 100, 40, 100, 1, { adv: true, tip: 'Below 100 every circle shrinks round its own centre and no longer touches the others.' }),
          gS('inside', 'Inside each circle', 'none', [['none', 'Nothing'], ['rings', 'Rings'], ['star', 'Star'], ['petals', 'Petals']], { adv: true, tip: 'Decorates the larger circles. The curvatures are then left out.' }),
          gR('parts', 'Rings, points or petals', 5, 1, 12, 1, { adv: true, on: P => P.inside !== 'none', tip: 'How many rings, star points or petals each circle gets. A star has at least three points.' }),
          gR('tint', 'Strength of the colours (%)', 35, 5, 100, 1, { adv: true, on: P => P.fill, tip: 'How strong the colour inside the circles is.' })
        ],
        steps: stagesStd(['Outer circle', 'Draw the outer circle.'], ['Two circles', 'Place two circles inside, touching it and each other.'], ['Third circles', 'Fit the circle in each of the two gaps (Descartes).'], ['Every gap', 'Keep filling every new gap.'], ['Ink', 'Ink and label the curvatures.']),
        summary: P => P.start === 'free' ? `Free gasket, first circle ${P.first}%` : `Gasket (${GASKETS[P.start].join(', ')})`,
        draw(h, P, st) {
          let k0, k1, k2;
          if (P.start === 'free') { const f = P.first / 100; k0 = -1; k1 = 1 / f; k2 = 1 / (1 - f); }
          else[k0, k1, k2] = GASKETS[P.start];
          const r0 = -1 / k0, r1 = 1 / k1, r2 = 1 / k2;
          const z0 = [0, 0], z1 = [r0 - r1, 0], d0 = r0 - r2, d1 = r1 + r2, X = (d0 * d0 - d1 * d1 + z1[0] * z1[0]) / (2 * z1[0]), z2 = [X, Math.sqrt(Math.max(0, d0 * d0 - X * X))];
          const k3s = [k0 + k1 + k2 + 2 * Math.sqrt(Math.max(0, k0 * k1 + k1 * k2 + k2 * k0)), k0 + k1 + k2 - 2 * Math.sqrt(Math.max(0, k0 * k1 + k1 * k2 + k2 * k0))];
          const S = C_.add(C_.add(C_.sc(z0, k0), C_.sc(z1, k1)), C_.sc(z2, k2)), Q = C_.sqrt(C_.add(C_.add(C_.sc(C_.mul(z0, z1), k0 * k1), C_.sc(C_.mul(z1, z2), k1 * k2)), C_.sc(C_.mul(z2, z0), k2 * k0)));
          const circ = [{ k: k0, z: z0, g: 0 }, { k: k1, z: z1, g: 0 }, { k: k2, z: z2, g: 0 }];
          const tangent = c => [circ[0], circ[1], circ[2]].every(o => Math.abs(Math.hypot(c.z[0] - o.z[0], c.z[1] - o.z[1]) - Math.abs(1 / c.k + 1 / o.k)) < 1e-6 * (1 + Math.abs(1 / o.k)));
          let c3 = null;
          for (const k3 of k3s) { if (k3 <= 0) continue; for (const sg of [1, -1]) { const c = { k: k3, z: C_.sc(C_.add(S, C_.sc(Q, 2 * sg)), 1 / k3), g: 1 }; if (tangent(c)) { c3 = c; break; } } if (c3) break; }
          if (!c3) return 'These circles cannot start a gasket.';
          circ.push(c3);
          const scale = h.R / r0, minR = P.minR / scale, out = circ.slice(), queue = [[0, 1, 2, 3], [0, 1, 3, 2], [0, 2, 3, 1], [1, 2, 3, 0]];
          const maxGen = st <= 1 ? 0 : st === 2 ? 1 : P.gens ? P.gens - 1 : 99, small = P.csize / 100;
          while (queue.length && out.length < 20000) {
            const [a, b, c, d] = queue.shift(), A = out[a], B = out[b], Cc = out[c], D = out[d];
            const kn = 2 * (A.k + B.k + Cc.k) - D.k; if (kn <= 0 || 1 / kn < minR) continue;
            const g = Math.max(A.g, B.g, Cc.g) + 1; if (g > maxGen + 1) continue;
            const zn = C_.sc(C_.sub(C_.sc(C_.add(C_.add(C_.sc(A.z, A.k), C_.sc(B.z, B.k)), C_.sc(Cc.z, Cc.k)), 2), C_.sc(D.z, D.k)), 1 / kn);
            out.push({ k: kn, z: zn, g }); const n = out.length - 1;
            queue.push([a, b, n, c], [a, c, n, b], [b, c, n, a]);
          }
          const shown = out.filter((c, i) => (st === 0 ? i === 0 : st === 1 ? i <= 2 : true));
          if (st >= 4 && P.fill) shown.forEach(c => { if (c.k > 0) h.fillCircle(c.z[0] * scale, c.z[1] * scale, scale / c.k * small, h.fill(c.g), P.tint / 100); });
          if (st >= 4) h.ink(0.9); else h.thin(0.8);
          shown.forEach(c => h.circle(c.z[0] * scale, c.z[1] * scale, scale / Math.abs(c.k) * (c.k > 0 ? small : 1)));
          const integer = P.start !== 'free';
          if (st >= 4 && P.inside !== 'none') {
            h.ink(0.7);
            shown.forEach(c => {
              const r = scale / Math.abs(c.k) * small, x = c.z[0] * scale, y = c.z[1] * scale, m = P.inside === 'star' ? Math.max(3, P.parts) : P.parts, pts = []; if (c.k <= 0 || r < 1.3) return;
              if (P.inside === 'rings') { for (let j = 1; j <= m; j++) h.circle(x, y, r * j / (m + 1)); return; }
              if (P.inside === 'star') for (let j = 0; j < 2 * m; j++) { const a = j * Math.PI / m - Math.PI / 2, q = r * (j % 2 ? 0.42 : 0.96); pts.push([x + q * Math.cos(a), y + q * Math.sin(a)]); }
              else for (let j = 0; j < 16 * m; j++) { const a = j * TAU / (16 * m) - Math.PI / 2, q = r * 0.92 * Math.sqrt(Math.abs(Math.cos(m * (a + Math.PI / 2) / 2))); pts.push([x + q * Math.cos(a), y + q * Math.sin(a)]); }
              h.poly(pts, true);
            });
          }
          if (st >= 4 && P.labels && integer && P.inside === 'none') shown.forEach(c => { const r = scale / Math.abs(c.k) * small; if (c.k > 0 && r > 3.2) h.text(Math.round(c.k), c.z[0] * scale, c.z[1] * scale, Math.min(5, r * 0.55), null); });
          return `${shown.length} circles${integer ? '; every curvature is a whole number' : ''}.`;
        }
      });

      /* =========================== APERIODIC TILINGS =========================== */
      // de Bruijn multigrid: n families of parallel lines; every crossing becomes a rhombus
      function multigrid(n, gam, reach) {
        const ang = k => (n % 2 ? 2 * Math.PI * k / n : Math.PI * k / n), E = []; for (let k = 0; k < n; k++) E.push([Math.cos(ang(k)), Math.sin(ang(k))]);
        const tiles = [], N = Math.ceil(reach) + 1;
        for (let j = 0; j < n; j++) for (let k = j + 1; k < n; k++) {
          const det = E[j][0] * E[k][1] - E[j][1] * E[k][0];
          for (let a = -N; a <= N; a++) for (let b = -N; b <= N; b++) {
            const c1 = a + gam[j], c2 = b + gam[k], x = [(c1 * E[k][1] - c2 * E[j][1]) / det, (E[j][0] * c2 - E[k][0] * c1) / det];
            if (Math.hypot(x[0], x[1]) > reach) continue;
            const K = E.map((e, m) => Math.ceil(x[0] * e[0] + x[1] * e[1] - gam[m]));
            const vert = (dj, dk) => { let px = 0, py = 0; for (let m = 0; m < n; m++) { const km = m === j ? a + dj : m === k ? b + dk : K[m]; px += km * E[m][0]; py += km * E[m][1]; } return [px, py]; };
            const cls = Math.min(k - j, n - (k - j));
            tiles.push({ pts: [vert(0, 0), vert(1, 0), vert(1, 1), vert(0, 1)], cls, x, way: j + k });
          }
        }
        return { tiles, E };
      }
      // Spectre family by exact arithmetic in Z[ζ], ζ = e^(iπ/6): a point is (c0, c1, c2, c3) = c0 + c1ζ + c2ζ² + c3ζ³, ζ⁴ = ζ² − 1
      const Z = {
        add: (p, q) => [p[0] + q[0], p[1] + q[1], p[2] + q[2], p[3] + q[3]],
        neg: p => [-p[0], -p[1], -p[2], -p[3]],
        rot1: p => [-p[3], p[0], p[1] + p[3], p[2]],
        rot: (p, k) => { k = ((k % 12) + 12) % 12; for (let i = 0; i < k; i++) p = Z.rot1(p); return p; },
        sig: p => [-(p[0] + p[2]), -p[1], p[2], p[1] + p[3]],        // x → −x (minus the complex conjugate)
        unit: k => Z.rot([1, 0, 0, 0], k)
      };
      const SPEC_DIRS = [0, 10, 1, 3, 0, 2, 5, 7, 4, 6, 6, 8, 11, 9];
      const SPEC_PTS = (() => { const out = [[0, 0, 0, 0]]; for (let i = 0; i < 13; i++) out.push(Z.add(out[i], Z.unit(SPEC_DIRS[i]))); return out; })();
      // a transform: p → t + ρ^k σ^f (p)
      const TF = {
        id: { k: 0, f: 0, t: [0, 0, 0, 0] },
        ap: (T, p) => Z.add(T.t, Z.rot(T.f ? Z.sig(p) : p, T.k)),
        mul: (A, B) => ({ t: TF.ap(A, B.t), k: A.f ? A.k - B.k : A.k + B.k, f: A.f ^ B.f }),
        rot: deg => ({ k: Math.round(deg / 30), f: 0, t: [0, 0, 0, 0] }),
        tr: p => ({ k: 0, f: 0, t: p })
      };
      function spectreTiles(depth) {
        const quad0 = [SPEC_PTS[3], SPEC_PTS[5], SPEC_PTS[7], SPEC_PTS[11]];
        const labels = ['Gamma', 'Delta', 'Theta', 'Lambda', 'Xi', 'Pi', 'Sigma', 'Phi', 'Psi'];
        let tiles = {};
        labels.forEach(l => { if (l !== 'Gamma') tiles[l] = { leaf: l, quad: quad0 }; });
        tiles.Gamma = { kids: [{ leaf: 'Gamma1', quad: quad0 }, { leaf: 'Gamma2', quad: quad0 }], tfs: [TF.id, TF.mul(TF.tr(SPEC_PTS[8]), TF.rot(30))], quad: quad0 };
        const RULES = [[60, 3, 1], [0, 2, 0], [60, 3, 1], [60, 3, 1], [0, 2, 0], [60, 3, 1], [-120, 3, 3]];
        const SUPER = {
          Gamma: ['Pi', 'Delta', null, 'Theta', 'Sigma', 'Xi', 'Phi', 'Gamma'], Delta: ['Xi', 'Delta', 'Xi', 'Phi', 'Sigma', 'Pi', 'Phi', 'Gamma'],
          Theta: ['Psi', 'Delta', 'Pi', 'Phi', 'Sigma', 'Pi', 'Phi', 'Gamma'], Lambda: ['Psi', 'Delta', 'Xi', 'Phi', 'Sigma', 'Pi', 'Phi', 'Gamma'],
          Xi: ['Psi', 'Delta', 'Pi', 'Phi', 'Sigma', 'Psi', 'Phi', 'Gamma'], Pi: ['Psi', 'Delta', 'Xi', 'Phi', 'Sigma', 'Psi', 'Phi', 'Gamma'],
          Sigma: ['Xi', 'Delta', 'Xi', 'Phi', 'Sigma', 'Pi', 'Lambda', 'Gamma'], Phi: ['Psi', 'Delta', 'Psi', 'Phi', 'Sigma', 'Pi', 'Phi', 'Gamma'],
          Psi: ['Psi', 'Delta', 'Psi', 'Phi', 'Sigma', 'Psi', 'Phi', 'Gamma']
        };
        for (let d = 0; d < depth; d++) {
          const quad = tiles.Delta.quad, tfs = [TF.id]; let total = 0, rotation = TF.id, tq = quad.slice();
          RULES.forEach(([ang, from, to]) => {
            if (ang !== 0) { total += ang; rotation = TF.rot(total); tq = quad.map(p => TF.ap(rotation, p)); }
            const target = TF.ap(tfs[tfs.length - 1], quad[from]), shift = Z.add(target, Z.neg(tq[to]));
            tfs.push(TF.mul(TF.tr(shift), rotation));
          });
          const R = { k: 0, f: 1, t: [0, 0, 0, 0] }, tR = tfs.map(t => TF.mul(R, t));
          const squad = [TF.ap(tR[6], quad[2]), TF.ap(tR[5], quad[1]), TF.ap(tR[3], quad[2]), TF.ap(tR[0], quad[1])];
          const next = {};
          Object.keys(SUPER).forEach(l => { const kids = [], ts = []; SUPER[l].forEach((s, i) => { if (s) { kids.push(tiles[s]); ts.push(tR[i]); } }); next[l] = { kids, tfs: ts, quad: squad }; });
          tiles = next;
        }
        const out = [];
        const walk = (node, T) => { if (node.leaf) { out.push({ label: node.leaf, T, pts: SPEC_PTS.map(p => TF.ap(T, p)) }); return; } node.kids.forEach((kid, i) => walk(kid, TF.mul(T, node.tfs[i]))); };
        walk(tiles.Delta, TF.id);
        return out;
      }
      // Z[ζ] → plane, with edges in even directions scaled by a and odd ones by b: Tile(a, b)
      const zToXY = (p, a, b) => { const z2 = [0.5, SQ3 / 2], z1 = [SQ3 / 2, 0.5], z3 = [0, 1]; return [a * (p[0] + p[2] * z2[0]) + b * (p[1] * z1[0] + p[3] * z3[0]), a * (p[2] * z2[1]) + b * (p[1] * z1[1] + p[3] * z3[1])]; };
      // A patch has a ragged edge, so a picture is centred on the tile deepest inside it (found once for each level; the same
      // tile for every edge ratio). room: the largest circle round that tile without a gap, in edge lengths.
      const SPEC_MID = [0, 0, 65, 523, 4120, 32448], SPEC_RIM = {};
      function spectreMiddle(depth, a, b) {
        const S = SPEC_RIM[depth] || (SPEC_RIM[depth] = (() => {
          const tiles = spectreTiles(depth), once = new Map();
          tiles.forEach(t => t.pts.forEach((p, i) => { const u = p.join(), v = t.pts[(i + 1) % 14].join(), key = u < v ? u + '|' + v : v + '|' + u; if (once.has(key)) once.delete(key); else once.set(key, p); }));
          return { mid: tiles[SPEC_MID[depth]].pts, rim: [...once.values()] };
        })());
        const at = cen(S.mid.map(p => zToXY(p, a, b)));
        return { at, room: S.rim.reduce((m, p) => { const q = zToXY(p, a, b); return Math.min(m, Math.hypot(q[0] - at[0], q[1] - at[1])); }, Infinity) - Math.max(a, b) / 2 };
      }
      // shared with the plates (plates-ext.js)
      globalThis.GP_TILES = { multigrid, spectreTiles, spectreMiddle, zToXY, classicalLabyrinth, mazeOf };
      defGen({
        id: 'aperiodic', group: PAT, name: 'Aperiodic Tilings', subtitle: 'Ammann–Beenker, Penrose and n-fold rhombs (de Bruijn); the Hat and the Spectre',
        blurb: 'These tilings never repeat. The rhomb tilings come from de Bruijn’s multigrid: n families of parallel lines, each crossing becoming one rhombus (n = 4 is Ammann–Beenker, n = 5 Penrose). The Spectre (2023) tiles the plane only aperiodically by itself; the Hat is the same tiling with edges of two lengths, 1 and √3, so some hats come out mirrored.',
        params: [
          gS('kind', 'Tiling', 'ab', [['ab', 'Ammann–Beenker (8-fold, squares and 45° rhombs)'], ['penrose', 'Penrose rhombs (5-fold)'], ['multi', 'n-fold rhombs (choose n)'], ['spectre', 'Spectre'], ['hat', 'Hat (Tile(1, √3))'], ['turtle', 'Turtle (Tile(√3, 1))'], ['tileab', 'Tile(a, b): choose the edge ratio']], { tip: 'The set of tiles that is used. The first three use rhombs, the others one tile with fourteen edges.' }),
          gR('n', 'n (directions)', 7, 4, 15, 1, { on: P => P.kind === 'multi', tip: 'How many directions the edges have. More directions give more kinds of rhombs, some very thin.' }),
          gR('ratio', 'b ÷ a', 1, 0.15, 4, 0.01, { on: P => P.kind === 'tileab', tip: 'How long the b edges are, compared with the a edges. The tile changes shape but still fits.' }),
          gR('size', 'Size (rhomb rings; spectre levels)', 7, 2, 14, 1, { tip: 'How much of the tiling is shown. Higher gives more and smaller tiles.' }),
          gB('fill', 'Colour the tiles', true, { tip: 'Fills the tiles with colour. Without it there are only outlines.' }),
          gR('seed', 'Grid shift (rhombs)', 3, 1, 99, 1, { adv: true, on: P => ['ab', 'penrose', 'multi'].includes(P.kind), tip: 'Another number shows another part of the tiling, with a different centre.' }),
          gS('by', 'Colours', 'shape', [['shape', 'By shape'], ['way', 'By direction']], { adv: true, on: P => P.fill, tip: 'Gives the same colour to tiles of the same shape, or to tiles that lie the same way.' }),
          gR('tint', 'Strength of the colours (%)', 100, 20, 140, 5, { adv: true, on: P => P.fill, tip: 'Makes the colour of the tiles paler or stronger. 100 is the standard.' }),
          gB('edges', 'Outline of the tiles', true, { adv: true, on: P => P.fill, tip: 'Draws a line round every tile. Without it only the colours are left.' }),
          gR('gap', 'Gap between the tiles (%)', 0, 0, 50, 1, { adv: true, tip: 'Shrinks every tile round its own centre, so that a space opens between them.' }),
          gS('inside', 'Inside each tile', 'none', [['none', 'Nothing'], ['mid', 'Lines from side to side'], ['small', 'A smaller tile']], { adv: true, tip: 'Joins the middles of the sides, which makes a second pattern, or draws a small tile in each tile.' }),
          gFrame()
        ],
        steps: stagesStd(['Directions', 'Draw the star of directions (or one tile with its edges).'], ['Grid', 'Draw the grid of lines (or the first cluster).'], ['Centre', 'Tile the centre.'], ['All tiles', 'Tile the whole disc.'], ['Ink', 'Colour and ink.']),
        summary: P => ({ ab: 'Ammann–Beenker', penrose: 'Penrose rhombs', multi: `${P.n}-fold rhombs`, spectre: 'Spectre tiling', hat: 'Hat tiling', turtle: 'Turtle tiling', tileab: `Tile(1, ${P.ratio})` })[P.kind],
        draw(h, P, st) {
          const R = h.R;
          if (P.frame || st < 4) h.frame(R);
          // the finished tiles: a little smaller if there is a gap, and what is drawn inside them
          const less = pts => { if (!P.gap || st < 4) return pts; const m = cen(pts); return pts.map(p => lerpP(m, p, 1 - P.gap / 100)); };
          const within = list => { if (st < 4 || P.inside === 'none') return; h.ink(0.6); list.forEach(pts => { const m = cen(pts), n = pts.length; h.poly(P.inside === 'mid' ? pts.map((p, i) => lerpP(p, pts[(i + 1) % n], 0.5)) : pts.map(p => lerpP(m, p, 0.55)), true); }); };
          const lined = st < 4 || P.edges || !P.fill, tint = P.tint / 100;
          if (['ab', 'penrose', 'multi'].includes(P.kind)) {
            const n = P.kind === 'ab' ? 4 : P.kind === 'penrose' ? 5 : P.n, rng = h.rng(P.seed * 31 + n);
            let gam = []; for (let k = 0; k < n; k++) gam.push(0.05 + 0.9 * rng()); if (P.kind === 'penrose') { const s = gam.reduce((a, b) => a + b, 0); gam[n - 1] += Math.round(s) - s; }
            const rings = P.size, edge = R / (rings * (n / 2) * 0.62 + 1);
            const MG = multigrid(n, gam, rings + 1.5);
            if (st === 0) { h.ink(1.1); MG.E.forEach((e, i) => { h.line(0, 0, e[0] * R * 0.7, e[1] * R * 0.7); h.text(i + 1, e[0] * R * 0.78, e[1] * R * 0.78, 3, null); }); return `${n} directions, ${360 / (n % 2 ? n : 2 * n)}° apart.`; }
            if (st === 1) { h.thin(0.5); MG.E.forEach((e, m) => { for (let a = -4; a <= 4; a++) { const o = (a + gam[m]) * R / 5, p = [e[0] * o, e[1] * o], d = [-e[1], e[0]]; h.line(p[0] - d[0] * R, p[1] - d[1] * R, p[0] + d[0] * R, p[1] + d[1] * R); } }); return `The ${n}-grid: every crossing of two lines becomes one rhombus.`; }
            const c = h.c; c.save(); h.clipCircle(R);
            const tiles = MG.tiles.map(t => ({ cls: t.cls, way: t.way, pts: less(t.pts.map(p => mulP(p, edge))) })).filter(t => { const m = cen(t.pts); return Math.hypot(m[0], m[1]) < (st === 2 ? R * 0.4 : R + 2 * edge); });
            if (st >= 4 && P.fill) tiles.forEach(t => h.fillPoly(t.pts, h.fill(P.by === 'way' ? t.way : t.cls - 1), 0.55 * tint));
            if (st >= 4) h.ink(0.8); else h.thin(0.8);
            if (lined) tiles.forEach(t => h.poly(t.pts, true));
            within(tiles.map(t => t.pts));
            c.restore();
            const kinds = [...new Set(tiles.map(t => t.cls))].length;
            return `${tiles.length} rhombs of ${kinds} shapes.`;
          }
          const ab = { spectre: [1, 1], hat: [1, SQ3], turtle: [SQ3, 1], tileab: [1, P.ratio] }[P.kind];
          if (st === 0) {
            const pts = SPEC_PTS.map(p => zToXY(p, ab[0], ab[1])), F = h.fit(pts, R * 0.75);
            h.ink(1.4).poly(F, true);
            for (let i = 0; i < 14; i++) { const m = lerpP(F[i], F[(i + 1) % 14], 0.5); h.text(SPEC_DIRS[i] % 2 ? 'b' : 'a', m[0] * 1.08, m[1] * 1.08, 3, SPEC_DIRS[i] % 2 ? '#9c2f1e' : '#1f4e8c'); }
            return 'Fourteen edges: a on the even directions, b on the odd ones.';
          }
          const depth = Math.min(st === 1 ? 1 : st === 2 ? 2 : 1 + Math.ceil(P.size / 4), 4);
          const tiles = spectreTiles(depth).map(t => ({ ...t, xy: t.pts.map(p => zToXY(p, ab[0], ab[1])) }));
          const all = tiles.flatMap(t => t.xy), mid = st >= 3 ? spectreMiddle(depth, ab[0], ab[1]) : null, m0 = mid ? mid.at : cen(all);
          let ext = 0; all.forEach(p => { ext = Math.max(ext, Math.hypot(p[0] - m0[0], p[1] - m0[1])); });
          const k = R / (mid ? mid.room : ext), T = p => [(p[0] - m0[0]) * k, (p[1] - m0[1]) * k];
          const c = h.c; c.save(); h.clipCircle(R);
          const ref = t => (((t.T.k % 2) + 2) % 2) ^ t.T.f;
          const drawn = tiles.map(t => less(t.xy.map(T)));
          if (st >= 4 && P.fill) tiles.forEach((t, i) => h.fillPoly(drawn[i], P.by === 'way' ? h.fill(Math.floor((((t.T.k % 12) + 12) % 12) / 2)) : t.label.startsWith('Gamma') ? '#e6b8a2' : ref(t) ? '#a9c4cf' : '#d9c79a', 0.7 * tint));
          if (st >= 4) h.ink(0.8); else h.thin(0.8);
          if (lined) drawn.forEach(pts => h.poly(pts, true));
          within(drawn);
          c.restore();
          const nr = tiles.filter(ref).length;
          return `${tiles.length} tiles (level ${depth}); ${nr} lie the other way round${ab[0] === ab[1] ? ' (for the Spectre that is only a turn, not a mirror image)' : ' (mirror images)'}.`;
        }
      });

      /* =========================== HANKIN PLAYGROUND =========================== */
      // the shapes in a tiling, by their number of sides: only these can have an angle of their own (V11, tilHankin in v11-gen-tiling.js)
      const hankinShapes = name => { const D = ISLAMIC.TILINGS[name]; return D ? [...new Set(D.protos().map(p => String(p.length)).concat(D.fillTri ? '3' : []))] : []; };
      defGen({
        id: 'hankin', group: PAT, name: 'Hankin Playground', subtitle: 'Any tiling, any contact angle: Islamic star patterns from polygons',
        blurb: 'E. H. Hankin’s method (1925): from the middle of every tile edge send two rays into the tile at the contact angle; stop each ray where it meets its neighbour. The rays make the star pattern; the tiling underneath can then be rubbed out.',
        params: [
          gS('tiling', 'Tiling', '4.8.8', Object.keys(ISLAMIC.TILINGS).map(k => [k, ISLAMIC.TILINGS[k].name || k]), { tip: 'The polygons under the pattern. Every polygon gets a star with as many points as it has sides.' }),
          gB('dual', 'Use the dual tiling', false, { tip: 'Uses the tiling you get by joining the centres of neighbouring tiles.' }),
          gR('angle', 'Contact angle θ (°)', 60, 10, 85, 0.5, { tip: 'The angle at which the lines leave the edge of a tile. Low gives blunt stars, high gives sharp points.' }),
          gR('edge', 'Tile edge (mm)', 14, 5, 40, 0.5, { tip: 'The size of the tiles. Smaller tiles show more of the pattern.' }),
          gR('band', 'Band width (mm, 0 for a line)', 0, 0, 3, 0.1, { tip: 'Draws the lines as wide bands with two edges.' }),
          gB('tiles', 'Keep the tiling faintly', true, { tip: 'Leaves the tiles visible as faint lines under the pattern.' }),
          gR('delta', 'Offset δ (split the rays apart)', 0, 0, 0.45, 0.01, { adv: true, tip: 'Starts the two lines at each edge a little apart, which makes a double line.' }),
          gR('outline', 'Outline of the band (mm)', 0.5, 0.1, 1.5, 0.1, { adv: true, on: P => P.band > 0, tip: 'How thick the dark line on both sides of a band is.' }),
          gR('angle2', 'Second set of lines at (°, 0 = none)', 0, 0, 85, 1, { adv: true, tip: 'Adds thin lines that leave the tile edges at another angle, so that two patterns lie over each other. Works from 10 up.' }),
          gB('colour', 'Colour the tiles', false, { adv: true, tip: 'Colours the tiles under the pattern by their number of sides.' }),
          gR('mx', 'Move the pattern to the side (%)', 0, -150, 150, 5, { adv: true, tip: 'Slides the pattern under its frame, measured in tile edges. It puts another point in the middle.' }),
          gR('my', 'Move the pattern down (%)', 0, -150, 150, 5, { adv: true, tip: 'Slides the pattern under its frame, measured in tile edges. It puts another point in the middle.' })
        ].concat(tilOwnParams([3, 4, 6, 8, 12], (P, id) => !P.dual && hankinShapes(P.tiling).length > 1 && hankinShapes(P.tiling).includes(id)), [
          gFrame()
        ]),
        steps: stagesStd(['Tiling', 'Draw the tiling.'], ['Midpoints', 'Mark the middle of every edge.'], ['One tile', 'Send the rays in one tile and stop them where they meet.'], ['Every tile', 'Do the same in every tile.'], ['Ink', 'Ink the pattern (as a band if chosen).']),
        summary: P => `${P.tiling}${P.dual ? ' dual' : ''}, θ ${P.angle}°, δ ${P.delta}`,
        repeat: P => { const D = ISLAMIC.TILINGS[P.tiling]; return D ? { T1: [D.T1.x * P.edge, D.T1.y * P.edge], T2: [D.T2.x * P.edge, D.T2.y * P.edge] } : null; },
        draw(h, P, st) {
          const def = ISLAMIC.TILINGS[P.tiling]; if (!def) return 'Unknown tiling.';
          const R = h.R, e = P.edge, ox = P.mx / 100 * e, oy = P.my / 100 * e, own = !P.dual && tilMixed(P, hankinShapes(P.tiling)), cover = R / e + (own ? 6 : 3) + Math.ceil(Math.hypot(P.mx, P.my) / 100);   // own: every tile in sight needs all its neighbours
          let polys = ISLAMIC.latticeTiles(def, cover + (P.dual ? 3 : 0)); if (P.dual) polys = ISLAMIC.dualTiles(polys, cover);
          const tiles = polys.map(p => ({ pts: p, cls: String(p.length) }));
          // V11: a dual has only one shape, and it follows the main angle
          const Q = P.dual ? Object.assign({}, P, Object.fromEntries(hankinShapes(P.tiling).concat('3', '4').flatMap(id => [['a' + id, 0], ['d' + id, 0]]))) : P, hk = tilHankin(tiles, Q);
          const XY = p => [p.x * e + ox, p.y * e + oy], ends = r => [r.s.x * e + ox, r.s.y * e + oy, r.e.x * e + ox, r.e.y * e + oy];
          const c = h.c; c.save(); h.clipCircle(R);
          if (st >= 4 && P.colour) { const kinds = [...new Set(tiles.map(t => t.pts.length))].sort((a, b) => a - b); tiles.forEach(t => h.fillPoly(t.pts.map(XY), h.fill(kinds.indexOf(t.pts.length)), 0.4)); }
          if (st <= 3 || P.tiles) { h.guide(st <= 3 ? 0.6 : 0.3, st <= 3 ? null : [2, 2]); tiles.forEach(t => h.poly(t.pts.map(XY), true)); }
          if (st === 1 || st === 2) { const mids = []; tiles.forEach(t => t.pts.forEach((p, i) => { const q = t.pts[(i + 1) % t.pts.length]; mids.push([(p.x + q.x) / 2 * e + ox, (p.y + q.y) / 2 * e + oy]); })); h.dots(mids, 0.45, '#9c2f1e'); }
          let rays = hk.rays.map(ends);
          if (st >= 4 && P.angle2 >= 10) h.ink(0.6).lines(tilHankin(tiles, Object.assign({}, Q, { angle: P.angle2 }, Object.fromEntries(hankinShapes(P.tiling).map(id => ['a' + id, 0])))).rays.map(ends));
          if (st === 2) { let best = null, bd = Infinity; tiles.forEach(t => { const m = cen(t.pts.map(XY)), d = Math.hypot(m[0], m[1]); if (d < bd) { bd = d; best = t; } }); rays = hk.rays.filter(r => tiles[r.tile] === best).map(ends); }
          if (st >= 2) {
            if (st >= 4 && P.band > 0) { const edge = P.outline * GEN_LOOK.w; h.ink(P.band * h.s > 0 ? P.band + 0.6 : 1); h.c.lineWidth = (P.band + edge) * h.s; h.lines(rays); h.colour(PAPER, P.band * h.s); h.c.setLineDash([]); h.c.lineWidth = Math.max(0.5, (P.band - edge) * h.s); h.lines(rays); }
            else { if (st >= 4) h.ink(1.2); else h.colour('#1f4e8c', 1.1); h.lines(rays); }
          }
          if (st === 3) { h.colour('#9c2f1e', 0.9); hk.bends.forEach(m => h.circle(...XY(m), Math.max(0.8, e * 0.07))); }
          c.restore(); if (P.frame || st < 4) h.frame(R);
          return (hk.bends.length ? TX('Where two shapes with different angles meet, the lines bend by up to {1}°.', tilDegrees(hk.by).slice(0, -1)) + ' ' : '') + `${tiles.length} tiles, ${hk.rays.length} rays${hk.failed ? `; ${hk.failed} rays found no partner at this angle` : ''}.`;
        }
      });

      /* =========================== KOLAM AND SONA =========================== */
      function mirrorCurves(nx, ny, active, mirror) {
        // doubled coordinates: dot (i, j) at (2i + 1, 2j + 1); edge midpoints have one even coordinate
        const act = (i, j) => i >= 0 && j >= 0 && i < nx && j < ny && active(i, j);
        const cellsOf = (x, y) => x % 2 === 0 ? [[x / 2 - 1, (y - 1) / 2], [x / 2, (y - 1) / 2]] : [[(x - 1) / 2, y / 2 - 1], [(x - 1) / 2, y / 2]];
        const isMirror = (x, y) => { const [a, b] = cellsOf(x, y); if (!act(...a) || !act(...b)) return true; return mirror(x, y); };
        const used = new Set(), loops = [];
        const segKey = (x, y, dx, dy) => { const x2 = x + dx, y2 = y + dy; return x < x2 || (x === x2 && y < y2) ? `${x},${y},${x2},${y2}` : `${x2},${y2},${x},${y}`; };
        for (let x = 0; x <= 2 * nx; x++) for (let y = 0; y <= 2 * ny; y++) {
          if ((x + y) % 2 === 0) continue;
          for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
            const ci = Math.floor((x + dx / 2) / 2), cj = Math.floor((y + dy / 2) / 2);
            if (!act(ci, cj) || used.has(segKey(x, y, dx, dy))) continue;
            const pts = [[x, y]]; let px = x, py = y, ddx = dx, ddy = dy, guard = 0;
            do {
              used.add(segKey(px, py, ddx, ddy)); px += ddx; py += ddy; pts.push([px, py]);
              if (isMirror(px, py)) { if (px % 2 === 0) ddx = -ddx; else ddy = -ddy; }
            } while (!(px === x && py === y && ddx === dx && ddy === dy) && ++guard < 100000);
            pts.pop(); loops.push(pts);
          }
        }
        return loops;
      }
      // soft = 1: arcs from middle to middle; lower keeps a straight piece between the arcs
      const smoothLoop = (pts, k, soft) => { const out = [], n = pts.length; for (let i = 0; i < n; i++) { const a = lerpP(pts[i], pts[(i + 1) % n], 1 - soft / 2), c = pts[(i + 1) % n], b = lerpP(c, pts[(i + 2) % n], soft / 2); for (let t = 0; t < (soft < 1 ? k + 1 : k); t++) { const u = t / k; out.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]); } } return out; };
      defGen({
        id: 'kolam', group: PAT, name: 'Kolam & Sona', subtitle: 'Line drawings round a grid of dots, from South India and Angola',
        blurb: 'A kolam (Tamil Nadu) or sona (the Chokwe of Angola) is drawn round a grid of dots. Paulus Gerdes showed both are “mirror curves”: a line runs at 45° between the dots and bounces off small mirrors placed between them. The art is to choose mirrors so that one single line goes round every dot.',
        params: [
          gS('shape', 'Dot grid', 'square', [['square', 'Square'], ['rect', 'Rectangle (wider)'], ['diamond', 'Diamond (1-3-5-3-1)']], { tip: 'How the dots are laid out.' }),
          gR('n', 'Dots across', 5, 2, 15, 1, { tip: 'How many dots there are from side to side. More dots give a longer line.' }),
          gR('density', 'Mirrors (%)', 30, 0, 100, 1, { tip: 'How many places between the dots get a mirror that turns the line back. With none it is a plain net.' }),
          gR('seed', 'Random seed', 4, 1, 999, 1, { tip: 'Another number puts the mirrors in other places.' }),
          gB('oneLine', 'Search for a one-line drawing', true, { tip: 'Tries other seeds until the whole drawing can be made without lifting the pen.' }),
          gS('style', 'Style', 'kolam', [['kolam', 'Kolam (smooth)'], ['sona', 'Sona (straight, in the sand)']], { tip: 'Draws the line with round curves or with straight pieces.' }),
          gB('mirrors', 'Show the mirrors', false, { adv: true, tip: 'Keeps the red mirrors in the finished drawing, so that you see where the line turns back.' }),
          gS('sym', 'Mirrors placed', 'free', [['free', 'Anywhere'], ['lr', 'Left and right alike'], ['four', 'All four sides alike'], ['turn', 'Alike after a turn']], { adv: true, on: P => P.density > 0, tip: 'Repeats the mirrors on the other side of the drawing, which makes it symmetrical. One-line drawings are then harder to find.' }),
          gR('extra', 'Extra dots in the wider direction', 2, 1, 6, 1, { adv: true, on: P => P.shape === 'rect', tip: 'How many dots longer the rectangle is than it is high.' }),
          gR('dot', 'Size of the dots (%)', 22, 0, 50, 1, { adv: true, tip: 'How large the dots are, compared with the space round them. At 0 they are left out.' }),
          gR('soft', 'Roundness of the curves (%)', 100, 10, 100, 5, { adv: true, on: P => P.style === 'kolam', tip: 'Lower keeps longer straight pieces and turns tighter corners.' }),
          gB('colours', 'A colour for each line', false, { adv: true, tip: 'Shows how many separate lines there are. A one-line drawing has one colour.' })
        ],
        steps: stagesStd(['Dots', 'Lay out the dots (pulli).'], ['Mirrors', 'Place the mirrors between dots.'], ['First line', 'Draw one line, bouncing off every mirror and the border.'], ['All lines', 'Draw the remaining lines.'], ['Ink', 'Ink the finished drawing.']),
        summary: P => `${P.shape} ${P.n} dots, ${P.density}% mirrors, seed ${P.seed}`,
        // only the plain net and the net with a mirror in every place repeat; the dots are 2u apart, and more dots need more room
        repeat(P, R) {
          if ((P.density > 0 && P.density < 100) || P.colours) return null;
          const most = P.shape === 'rect' ? P.n + P.extra : P.n, step = 2 * R * 0.9 / most;
          return { T1: [step, 0], T2: [0, step], field: need => { const n = P.n + 2 * Math.max(0, Math.ceil(need / step + 2 - P.n / 2)); return { R: R * n / most, set: { shape: 'square', n, oneLine: false } }; } };
        },
        draw(h, P, st) {
          const nx = P.shape === 'rect' ? P.n + P.extra : P.n, ny = P.n, c0 = (P.n - 1) / 2;
          const active = P.shape === 'diamond' ? (i, j) => Math.abs(i - c0) + Math.abs(j - c0) <= c0 + 0.01 : () => true;
          // symmetrical mirrors: each place looks at the first of the places that must be like it
          const X = 2 * nx, Y = 2 * ny, first = list => list.reduce((m, p) => (p[0] < m[0] || (p[0] === m[0] && p[1] < m[1]) ? p : m)).join(',');
          const twin = P.sym === 'lr' ? (x, y) => first([[x, y], [X - x, y]]) : P.sym === 'four' ? (x, y) => first([[x, y], [X - x, y], [x, Y - y], [X - x, Y - y]].concat(nx === ny ? [[y, x], [Y - y, x], [y, X - x], [Y - y, X - x]] : [])) : P.sym === 'turn' ? (x, y) => first([[x, y], [X - x, Y - y]].concat(nx === ny ? [[Y - y, x], [y, X - x]] : [])) : null, twins = [];
          if (twin) for (let x = 0; x <= X; x++) for (let y = 0; y <= Y; y++) if ((x + y) % 2 === 1) twins.push([x + ',' + y, twin(x, y)]);
          let seed = P.seed, loops, mirrorSet, tries = 0;
          do {
            const rng = h.rng(seed * 104729 + nx * 31 + ny); mirrorSet = new Set();
            for (let x = 0; x <= 2 * nx; x++) for (let y = 0; y <= 2 * ny; y++) if ((x + y) % 2 === 1 && rng() * 100 < P.density) mirrorSet.add(x + ',' + y);
            if (twin) { const picked = mirrorSet; mirrorSet = new Set(); twins.forEach(([at, like]) => { if (picked.has(like)) mirrorSet.add(at); }); }
            loops = mirrorCurves(nx, ny, active, (x, y) => mirrorSet.has(x + ',' + y));
            seed++; tries++;
          } while (P.oneLine && loops.length > 1 && tries < 400);
          const u = 2 * h.R * 0.9 / (2 * Math.max(nx, ny)), ox = nx, oy = ny, T = p => [(p[0] - ox) * u, (p[1] - oy) * u];
          const dots = []; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) if (active(i, j)) dots.push(T([2 * i + 1, 2 * j + 1]));
          if (P.dot || st < 4) h.dots(dots, Math.max(P.dot < 22 ? 0.2 : 0.5, u * ((P.dot || 22) / 100)), st >= 4 ? state.inkColor : '#6b5a3c');
          if (st >= 1 && (st <= 3 || P.mirrors)) {
            h.colour('#c0392b', 1.1, 0.85);
            const act = (i, j) => i >= 0 && j >= 0 && i < nx && j < ny && active(i, j);
            mirrorSet.forEach(k => { const [x, y] = k.split(',').map(Number); const cells = x % 2 === 0 ? [[x / 2 - 1, (y - 1) / 2], [x / 2, (y - 1) / 2]] : [[(x - 1) / 2, y / 2 - 1], [(x - 1) / 2, y / 2]]; if (!act(...cells[0]) || !act(...cells[1])) return; const p = T([x, y]); if (x % 2 === 0) h.line(p[0], p[1] - u * 0.9, p[0], p[1] + u * 0.9); else h.line(p[0] - u * 0.9, p[1], p[0] + u * 0.9, p[1]); });
          }
          const shown = st <= 1 ? [] : st === 2 ? loops.slice(0, 1) : loops;
          const cols = ['#1f4e8c', '#9c2f1e', '#2f6b3a', '#7a4fa0', '#b5651d', '#1d7a7a'];
          shown.forEach((l, i) => {
            const pts = (P.style === 'kolam' ? smoothLoop(l, 6, P.soft / 100) : l).map(T);
            if (st >= 4) { if (P.colours) h.colour(cols[i % cols.length], P.style === 'kolam' ? 1.5 : 1.1); else h.ink(P.style === 'kolam' ? 1.5 : 1.1); } else h.colour(cols[i % cols.length], 1.1, 0.9);
            h.poly(pts, true);
          });
          const one = loops.length === 1;
          return `${dots.length} dots; ${loops.length} line${one ? '' : 's'}${one ? ': the whole drawing is one closed line' : ''}${P.oneLine && !one ? ' (no one-line version found near this seed; try another or change the mirrors)' : ''}${P.oneLine && tries > 1 ? ` (seed ${seed - 1})` : ''}.`;
        }
      });

      /* =========================== ESCHER-STYLE TESSELLATION =========================== */
      const ESC = { square: 'Square, sides slid across (translation)', hex: 'Hexagon, sides slid across (translation)', rot4: 'Square, sides turned about corners (4-fold rotation)', glide: 'Square, top flipped and slid (glide reflection)' };
      defGen({
        id: 'escher', group: PAT, name: 'Escher-style Tessellation', subtitle: 'Change one edge, copy the change to its partner: a tile that still tiles',
        blurb: 'M. C. Escher started from a square or a hexagon. Whatever is cut from one edge is added to its partner edge: slid across (translation), turned about a corner (rotation) or flipped and slid (glide). The new shape still fills the plane with no gaps.',
        params: [
          gS('type', 'Method', 'square', Object.keys(ESC).map(k => [k, ESC[k]]), { tip: 'Which edge each change is copied to, and how: slid across, turned or flipped.' }),
          gR('amp', 'Bend (%)', 22, 0, 40, 1, { tip: 'How far the edges bend in and out. At 0 you see the plain square or hexagon.' }),
          gR('seed', 'Random shape', 11, 1, 999, 1, { tip: 'Another number bends the edges in another way.' }),
          gR('size', 'Tile size (mm)', 26, 12, 50, 1, { tip: 'How large each tile is. Smaller tiles show more repeats.' }),
          gB('eyes', 'Give them eyes', true, { tip: 'Draws two eyes in every tile, so that it looks like a creature.' }),
          gB('colour', 'Colour the tiles', true, { tip: 'Fills the tiles with different colours, so that each one stands out.' }),
          gR('fine', 'Small bumps (×)', 1, 0, 2, 0.05, { adv: true, tip: 'At 0 each edge is one smooth curve. Higher adds more small bumps to it.' }),
          gR('amp2', 'Bend of the other pairs (%)', 100, 0, 150, 1, { adv: true, tip: 'How far the second pair of edges bends, compared with the first. At 0 it stays straight.' }),
          gR('eyeS', 'Size of the eyes (%)', 100, 40, 250, 5, { adv: true, on: P => P.eyes, tip: 'Makes the eyes smaller or larger.' }),
          gR('eyeY', 'Eyes higher or lower (%)', 0, -20, 20, 1, { adv: true, on: P => P.eyes, tip: 'Moves the eyes up or down in the tile. A minus number moves them down.' }),
          gB('mouth', 'Give them a mouth', false, { adv: true, tip: 'Draws a smile in every tile.' }),
          gR('tint', 'Strength of the colours (%)', 75, 10, 100, 1, { adv: true, on: P => P.colour, tip: 'How strong the colour of the tiles is. Pale colours leave room for drawing.' }),
          gFrame()
        ],
        steps: stagesStd(['Grid', 'Draw the plain tiling of squares or hexagons.'], ['Pairs', 'Mark the edges in partner pairs.'], ['Bend', 'Bend one edge of each pair; copy the bend to its partner.'], ['Tile', 'Fill the plane with the new tile.'], ['Ink', 'Colour and ink.']),
        summary: P => `${ESC[P.type].split(',')[0]} tile, seed ${P.seed}`,
        // with colours the repeat is larger than one tile: every second or third tile has the same colour
        repeat(P) {
          const S = P.size, two = P.colour ? 2 * S : S;
          if (P.type === 'hex') { const A = [-S / 2, -S * SQ3 / 2], B = [S / 2, -S * SQ3 / 2]; return P.colour ? { T1: addP(A, B), T2: subP(mulP(A, 2), B) } : { T1: A, T2: B }; }
          if (P.type === 'rot4') return { T1: [2 * S, 0], T2: [0, 2 * S] };
          return { T1: [two, 0], T2: [0, P.type === 'glide' ? 2 * S : two] };
        },
        draw(h, P, st) {
          const S = P.size, rng = h.rng(P.seed * 7 + 3), amp = st >= 2 ? P.amp / 100 : 0;
          const coef = [0, 1, 2, 3, 4, 5].map(() => [0, 1, 2].map(k => (rng() * 2 - 1) / (k + 1)));
          const bend = (Pp, Q, idx) => { const out = [], d = subP(Q, Pp), L = Math.hypot(d[0], d[1]), n = [-d[1] / L, d[0] / L]; for (let i = 0; i <= 24; i++) { const t = i / 24; let off = 0; coef[idx].forEach((cf, k) => { off += (k ? cf * P.fine : cf) * Math.sin((k + 1) * Math.PI * t); }); out.push(addP(lerpP(Pp, Q, t), mulP(n, off * amp * L * (idx ? P.amp2 / 100 : 1)))); } return out; };
          const shiftL = (l, v) => l.map(p => addP(p, v)), rev = l => l.slice().reverse();
          let tile, tfs = [], plain, pairCols;
          const N = Math.ceil(h.R / S) + 2;
          if (P.type === 'square' || P.type === 'glide') {
            const A = [-S / 2, -S / 2], B = [S / 2, -S / 2], C = [S / 2, S / 2], D = [-S / 2, S / 2];
            const c1 = bend(A, B, 0), c2 = bend(B, C, 1);
            const top = P.type === 'square' ? rev(shiftL(c1, [0, S])) : shiftL(c1.map(p => [-p[0], p[1]]), [0, S]);
            tile = c1.concat(c2.slice(1), top.slice(1), rev(shiftL(c2, [-S, 0])).slice(1));
            plain = [A, B, C, D]; pairCols = ['#1f4e8c', '#9c2f1e', '#1f4e8c', '#9c2f1e'];
            for (let m = -N; m <= N; m++) for (let n = -N; n <= N; n++) { const flip = P.type === 'glide' && (n % 2 !== 0); tfs.push({ f: p => [(flip ? -p[0] : p[0]) + m * S, p[1] + n * S], c: P.type === 'glide' ? (n % 2 ? 1 : 0) + 2 * ((m % 2 + 2) % 2) : ((m + n) % 2 + 2) % 2 + 2 * ((n % 2 + 2) % 2 === 0 ? 0 : 1) }); }
          } else if (P.type === 'hex') {
            const r = S / SQ3, v = []; for (let i = 0; i < 6; i++) { const a = (60 * i + 30) * DEG; v.push([r * Math.cos(a), r * Math.sin(a)]); }
            const cs = [0, 1, 2].map(i => bend(v[i], v[i + 1], i)), edges = [];
            for (let i = 0; i < 6; i++) edges.push(i < 3 ? cs[i] : rev(shiftL(cs[i - 3], subP(v[(i + 1) % 6], v[i - 3]))));
            tile = edges.reduce((acc, e, i) => acc.concat(i ? e.slice(1) : e), []);
            plain = v; pairCols = ['#1f4e8c', '#9c2f1e', '#2f6b3a', '#1f4e8c', '#9c2f1e', '#2f6b3a'];
            const T1 = subP(v[4], v[0]), T2 = subP(v[5], v[1]);
            for (let m = -N; m <= N; m++) for (let n = -N; n <= N; n++) tfs.push({ f: p => addP(p, addP(mulP(T1, m), mulP(T2, n))), c: (((m - n) % 3) + 3) % 3 });
          } else {
            const A = [0, 0], B = [S, 0], C = [S, S], D = [0, S];
            const c1 = bend(A, B, 0), c2 = bend(C, D, 1), AD = c1.map(p => [-p[1], p[0]]), CB = c2.map(p => { const x = p[0] - S, y = p[1] - S; return [S - y, S + x]; });
            tile = c1.concat(rev(CB).slice(1), c2.slice(1), rev(AD).slice(1)).map(p => subP(p, [0, 0]));
            plain = [A, B, C, D]; pairCols = ['#1f4e8c', '#9c2f1e', '#9c2f1e', '#1f4e8c'];
            const NN = Math.ceil(N / 2) + 1;
            for (let m = -NN; m <= NN; m++) for (let n = -NN; n <= NN; n++) for (let k = 0; k < 4; k++) tfs.push({ f: p => addP(rotP(p, k * Math.PI / 2), [2 * m * S, 2 * n * S]), c: k });
          }
          const tc = cen(tile), eyeUp = S * 0.1 + S * P.eyeY / 100, eyes = [addP(tc, [-S * 0.12, -eyeUp]), addP(tc, [S * 0.12, -eyeUp])];
          const mouth = []; for (let i = 0; i <= 12; i++) { const a = Math.PI * (0.15 + 0.7 * i / 12); mouth.push(addP(tc, [S * 0.13 * Math.cos(a), S * (0.03 + 0.1 * Math.sin(a))])); }
          const c = h.c; c.save(); h.clipRect(h.R, h.R);
          if (st === 0) { h.guide(0.6); tfs.forEach(t => h.poly(plain.map(t.f), true)); }
          if (st === 1 || st === 2) {
            h.guide(0.35, [2, 2]); tfs.forEach(t => h.poly(plain.map(t.f), true));
            const n = plain.length; for (let i = 0; i < n; i++) h.colour(pairCols[i], 2, 0.8).line(plain[i][0], plain[i][1], plain[(i + 1) % n][0], plain[(i + 1) % n][1]);
            if (st === 2) h.ink(1.4).poly(tile, true);
          }
          if (st >= 3) {
            if (st >= 4 && P.colour) tfs.forEach(t => h.fillPoly(tile.map(t.f), h.fill(t.c), P.tint / 100));
            if (st >= 4) h.ink(1.1); else h.thin(0.8);
            tfs.forEach(t => h.poly(tile.map(t.f), true));
            if (st >= 4 && P.eyes) tfs.forEach(t => { eyes.forEach(e => { const p = t.f(e); h.fillCircle(p[0], p[1], S * 0.05 * (P.eyeS / 100), '#fff'); h.fillCircle(p[0], p[1], S * 0.025 * (P.eyeS / 100), state.inkColor); }); });
            if (st >= 4 && P.mouth) { h.ink(1.1); tfs.forEach(t => h.poly(mouth.map(t.f))); }
          }
          c.restore(); if (st === 3 || (st > 3 && P.frame)) h.square(h.R);
          return `One tile shape fills the plane: ${ESC[P.type].toLowerCase()}.`;
        }
      });

      /* =========================== BORDERS =========================== */
      const BORDERS = {
        key: { name: 'Greek key (meander)', w: 4, h: 3, unit: () => [[[0, 0], [0, 3], [3, 3], [3, 1], [1, 1], [1, 0], [4, 0]]] },
        key2: { name: 'Double Greek key', w: 6, h: 5, unit: () => [[[0, 0], [0, 5], [5, 5], [5, 1], [2, 1], [2, 3], [3, 3], [3, 2], [4, 2], [4, 4], [1, 4], [1, 0], [6, 0]]] },
        battlement: { name: 'Battlement (square wave)', w: 2, h: 1, unit: () => [[[0, 0], [0, 1], [1, 1], [1, 0], [2, 0]]] },
        zigzag: { name: 'Zigzag', w: 2, h: 1, unit: () => [[[0, 0], [1, 1], [2, 0]]] },
        chevron: { name: 'Chevrons (three rows)', w: 2, h: 2, unit: () => [0, 0.66, 1.33].map(y => [[0, y], [1, y + 0.66], [2, y]]) },
        // wave scroll: along the base, up and round into a curl, one per unit
        scroll: { name: 'Wave scroll (Vitruvian)', w: 2, h: 1.4, unit: () => { const curl = []; for (let i = 0; i <= 50; i++) { const t = i / 50, ang = Math.PI / 2 - t * 2.6 * Math.PI, rr = 0.6 * (1 - 0.75 * t); curl.push([1.1 + rr * Math.cos(ang), 0.7 + rr * Math.sin(ang) * -1 + 0]); } return [[[0, 0.1], [1.1, 0.1]].concat(curl.map(p => [p[0], p[1]])), [[1.1, 0.1], [2, 0.1]]]; } },
        loops: { name: 'Running loops (trochoid)', w: 1, h: 1, unit: () => { const a = []; for (let i = 0; i <= 40; i++) { const t = i / 40; a.push([t - 0.32 * Math.sin(2 * Math.PI * t), 0.5 - 0.5 * Math.cos(2 * Math.PI * t)]); } return [a]; } },
        interlace: { name: 'Interlace (two ropes)', w: 2, h: 1, unit: () => { const a = [], b = []; for (let i = 0; i <= 40; i++) { const t = i / 40; a.push([2 * t, 0.5 + 0.45 * Math.sin(Math.PI * 2 * t)]); b.push([2 * t, 0.5 - 0.45 * Math.sin(Math.PI * 2 * t)]); } return [a, b]; } },
        beads: { name: 'Bead and reel', w: 2, h: 1, unit: () => { const o = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU; o.push([0.6 + 0.5 * Math.cos(a), 0.5 + 0.38 * Math.sin(a)]); } const r1 = [], r2 = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * TAU; r1.push([1.4 + 0.1 * Math.cos(a), 0.5 + 0.2 * Math.sin(a)]); r2.push([1.7 + 0.1 * Math.cos(a), 0.5 + 0.2 * Math.sin(a)]); } return [o, r1, r2]; } }
      };
      defGen({
        id: 'borders', group: PAT, name: 'Greek Key & Border Generator', subtitle: 'Meanders, keys, scrolls, interlace and beads along a band, a ring or a frame',
        blurb: 'A border is one small unit repeated along a line. Bands round pots, temples and manuscripts use a few classic units: the Greek key, the wave scroll, interlace and bead-and-reel. Choose the unit, how many repeats, and whether it runs straight, round a ring or round a frame.',
        params: [
          gS('unit', 'Unit', 'key', Object.keys(BORDERS).map(k => [k, BORDERS[k].name]), { tip: 'The small drawing that is repeated along the band.' }),
          gS('layout', 'Layout', 'frame', [['band', 'Straight bands'], ['ring', 'Ring'], ['frame', 'Square frame']], { tip: 'Runs the border in straight rows, round a circle or round a square.' }),
          gR('repeats', 'Repeats (per side or round the ring)', 8, 3, 40, 1, { tip: 'How many units fit along the band. More makes each one narrower. A ring always has enough to keep them from stretching.' }),
          gR('width', 'Band width (mm)', 9, 3, 25, 0.5, { tip: 'How wide the border is.' }),
          gR('rows', 'Bands (straight layout)', 3, 1, 6, 1, { on: P => P.layout === 'band', tip: 'How many bands lie one above the other.' }),
          gB('rules', 'Rules above and below', true, { tip: 'Draws a line along both edges of the band.' }),
          gR('nest', 'Borders inside each other', 1, 1, 4, 1, { adv: true, on: P => P.layout !== 'band', tip: 'Repeats the ring or the frame further inside, as long as there is room.' }),
          gR('gap', 'Space between the bands (%)', 80, 0, 200, 5, { adv: true, on: P => (P.layout === 'band' ? P.rows > 1 : P.nest > 1), tip: 'How far apart the bands are, compared with their width. At 0 they touch.' }),
          gR('reach', 'Size of the whole border (%)', 92, 40, 98, 1, { adv: true, tip: 'How much of the page the border fills. Smaller leaves room outside it.' }),
          gR('pad', 'Space inside the band (%)', 12, 0, 35, 1, { adv: true, tip: 'How much room is left between the drawing and the edges of the band.' }),
          gB('flip', 'Upside down', false, { adv: true, tip: 'Turns the units over, so that they stand on the other edge of the band.' }),
          gB('alt', 'Mirror every second unit', false, { adv: true, tip: 'Lets the units face each other in pairs instead of all running the same way.' }),
          gB('colour', 'Colour the bands', false, { adv: true, tip: 'Fills the bands with a pale colour behind the lines.' })
        ],
        steps: stagesStd(['Band', 'Rule the band.'], ['Grid', 'Divide it into equal units.'], ['One unit', 'Draw one unit.'], ['Repeat', 'Repeat it all along.'], ['Ink', 'Ink the border.']),
        summary: P => `${BORDERS[P.unit].name}, ${P.layout}, ${P.repeats} repeats`,
        // straight bands: along the band by its units, and down to the next band (which may have another colour)
        repeat(P, R) {
          if (P.layout !== 'band') return null;
          const bw = P.width, gap = Math.max(0, Math.min(bw * (P.gap / 100), (2 * R - P.rows * bw) / Math.max(1, P.rows))), per = 2 * R * P.reach / 100 / P.repeats * (P.alt ? 2 : 1), cols = !P.colour ? 1 : PALETTES[state.illumination] ? 3 : 4, down = bw + gap;
          return { T1: [per, 0], T2: [0, down * cols], field: need => {
            const rows = P.rows + 12 * Math.ceil((2 * need / down + 2) / 12), times = 2 * Math.ceil(Math.max(need / (R * P.reach / 100), rows * down / (2 * R)) / 2) + 1;
            return { R: R * times, set: { repeats: P.repeats * times, rows, gap: gap / bw * 100 } };
          } };
        },
        draw(h, P, st) {
          const U = BORDERS[P.unit], unit = U.unit(), R = h.R, bw = P.width, pad = bw * (P.pad / 100), out = P.reach / 100;
          const wide = P.reach < 92 ? Math.max(R * out, bw * 1.5) : R * out;   // outer edge of a ring or a frame, never narrower than its band
          // map (s along, t across 0..1) for each layout; returns list of bands [{map, len, n}]
          const bands = [];
          if (P.layout === 'band') { const gap = Math.max(0, Math.min(bw * (P.gap / 100), (2 * R - P.rows * bw) / Math.max(1, P.rows))); const tot = P.rows * bw + (P.rows - 1) * gap; for (let r = 0; r < P.rows; r++) { const y0 = -tot / 2 + r * (bw + gap); bands.push({ at: r, L: 2 * R * out, n: P.repeats, map: (s, t) => [-R * out + s, y0 + bw - t * bw] }); } }
          else if (P.layout === 'ring') for (let k = 0; k < P.nest; k++) { const r0 = wide - bw - k * bw * (1 + P.gap / 100); if (k && r0 < bw * 0.3) break; const Lr = TAU * (r0 + bw / 2), n0 = k ? bands[0].n * Lr / bands[0].L : P.repeats; bands.push({ at: k, L: Lr, n: Math.max(3, Math.round(n0), Math.round(Lr / (bw * 1.25))), map: (s, t) => { const a = -Math.PI / 2 + s / Lr * TAU, rr = r0 + t * bw; return [rr * Math.cos(a), rr * Math.sin(a)]; } }); }
          else for (let k = 0; k < P.nest; k++) { const a = wide - k * bw * (1 + P.gap / 100), inner = a - bw, L = 2 * inner; if (k && inner < bw * 0.3) break; [[1, 0], [0, 1], [-1, 0], [0, -1]].forEach((d, i) => { const ang = i * Math.PI / 2; bands.push({ at: k, L, n: k ? Math.max(1, Math.round(P.repeats * L / bands[0].L)) : P.repeats, corner: true, map: (s, t) => { const p = [-inner + s, -a + bw - t * bw]; return rotP(p, ang); } }); void d; }); }
          const sh = 1 - 2 * pad / bw;
          bands.forEach((b, bi) => {
            const per = b.L / b.n, kx = per / U.w, ky = sh / U.h;
            const M = (p, i) => b.map(i * per + (P.alt && i % 2 ? U.w - p[0] : p[0]) * kx, pad / bw + (P.flip ? U.h - p[1] : p[1]) * ky);
            if (st >= 4 && P.colour) {
              const e0 = [], e1 = []; for (let i = 0; i <= 120; i++) { e0.push(b.map(b.L * i / 120, 0)); e1.push(b.map(b.L * i / 120, 1)); }
              h.fillPoly(e0.concat(e1.reverse()), h.fill(b.at), 0.35);
              if (b.corner) { const p0 = b.map(0, 0), p1 = b.map(0, 1), q = rotP(subP(p1, p0), -Math.PI / 2); h.fillPoly([p0, p1, addP(p1, q), addP(p0, q)], h.fill(b.at + 1), 0.35); }
            }
            if (st <= 3) { h.guide(0.5, [3, 3]); const e0 = [], e1 = []; for (let i = 0; i <= 60; i++) { e0.push(b.map(b.L * i / 60, 0)); e1.push(b.map(b.L * i / 60, 1)); } h.poly(e0); h.poly(e1); }
            if (st >= 1 && st <= 3) { h.guide(0.35, [1, 2]); for (let i = 0; i <= b.n; i++) h.poly([b.map(i * per, 0), b.map(i * per, 1)]); }
            const upto = st === 2 ? 1 : st >= 3 ? b.n : 0;
            if (upto) {
              if (st >= 4) h.ink(1.25); else h.colour('#1f4e8c', 1.1);
              // join units into continuous lines where they meet
              unit.forEach(line => { const all = []; for (let i = 0; i < upto; i++) { const seg = []; line.forEach((p, k) => { if (U.w * 0 === 0) { const pts = k === 0 ? [p] : (() => { const q = line[k - 1], m = Math.max(1, Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) * 4)), o = []; for (let j = 1; j <= m; j++) o.push(lerpP(q, p, j / m)); return o; })(); pts.forEach(pp => seg.push(M(pp, i))); } }); all.push(seg); } all.forEach(s => h.poly(s)); });
            }
            if (st >= 4 && P.rules) { h.ink(1.25); const e0 = [], e1 = []; for (let i = 0; i <= 120; i++) { e0.push(b.map(b.L * i / 120, 0)); e1.push(b.map(b.L * i / 120, 1)); } h.poly(e0); h.poly(e1); }
            if (b.corner && st >= 3) { const p0 = b.map(0, 0), p1 = b.map(0, 1); const q = rotP(subP(p1, p0), -Math.PI / 2); const sq = [p0, p1, addP(p1, q), addP(p0, q)]; if (st >= 4) h.ink(1.25); else h.thin(0.7); h.poly(sq, true); h.poly([lerpP(p0, addP(p1, q), 0.2), lerpP(p0, addP(p1, q), 0.8)]); h.poly([lerpP(p1, addP(p0, q), 0.2), lerpP(p1, addP(p0, q), 0.8)]); void bi; }
          });
          return `${bands.length} band${bands.length > 1 ? 's' : ''} of ${bands[0].n} units; each unit ${(bands[0].L / bands[0].n).toFixed(1)} mm long and ${bw} mm wide.`;
        }
      });

      /* =========================== OP-ART AND MOIRÉ =========================== */
      defGen({
        id: 'opart', group: PAT, name: 'Op-art & Moiré', subtitle: 'Overlapping gratings, a bulging chequerboard, waves that seem to move',
        blurb: 'Two regular line patterns laid over each other at a small shift or angle make large ghost patterns, the moiré. Op-artists such as Bridget Riley and Victor Vasarely used gratings, bulges and waves so the eye sees movement in a still picture.',
        params: [
          gS('kind', 'Kind', 'circles', [['circles', 'Moiré: two sets of circles'], ['lines', 'Moiré: two line gratings'], ['rays', 'Moiré: two sets of rays'], ['bulge', 'Bulging chequerboard (Vasarely)'], ['waves', 'Waves (Riley)']], { tip: 'The kind of picture. The first three lay two sets of lines over each other.' }),
          gR('spacing', 'Spacing (mm)', 2.2, 0.8, 8, 0.1, { on: P => P.kind !== 'bulge', tip: 'How far apart the lines are. For rays it only sets how thick they are.' }),
          gR('shift', 'Shift between the sets (mm)', 6, 0, 40, 0.5, { on: P => ['circles', 'rays'].includes(P.kind), tip: 'How far the centres of the two sets are apart. More shift gives more and finer ghost lines.' }),
          gR('angle', 'Angle between the gratings (°)', 6, 0, 90, 0.5, { on: P => P.kind === 'lines', tip: 'How far the second set is turned. A small angle gives wide ghost bands.' }),
          gR('squares', 'Squares across', 14, 6, 30, 1, { on: P => P.kind === 'bulge', tip: 'How many squares the board has from side to side.' }),
          gR('bulge', 'Bulge (%)', 55, 0, 100, 1, { on: P => P.kind === 'bulge', tip: 'How much the middle of the board swells. At 0 it is flat.' }),
          gR('amp', 'Wave height (mm)', 4, 0, 12, 0.1, { on: P => P.kind === 'waves', tip: 'How high the waves are in the middle of the picture.' }),
          gR('turns', 'Waves across', 4, 1, 12, 0.5, { on: P => P.kind === 'waves', tip: 'How many times each line goes up or down from left to right.' }),
          gR('rays', 'Rays', 120, 24, 360, 2, { adv: true, on: P => P.kind === 'rays', tip: 'How many rays each set has.' }),
          gR('duty', 'Thickness of the lines (% of the spacing)', 45, 10, 85, 1, { adv: true, on: P => P.kind !== 'bulge', tip: 'How much of the space is black. Around 50 the black and white stripes are equal and the effect is strong.' }),
          gR('ratio', 'Spacing of the second set (%)', 100, 70, 130, 1, { adv: true, on: P => ['circles', 'lines'].includes(P.kind), tip: 'Makes the second set a little wider or narrower than the first, which changes the ghost lines.' }),
          gB('third', 'Third set', false, { adv: true, on: P => ['circles', 'lines', 'rays'].includes(P.kind), tip: 'Lays one more set of lines over the other two.' }),
          gR('bx', 'Bulge: to the side (%)', 0, -60, 60, 1, { adv: true, on: P => P.kind === 'bulge', tip: 'Moves the middle of the bulge to the left or to the right.' }),
          gR('by', 'Bulge: up or down (%)', 0, -60, 60, 1, { adv: true, on: P => P.kind === 'bulge', tip: 'Moves the middle of the bulge. A minus number moves it up.' }),
          gB('dent', 'Hollow instead of bulge', false, { adv: true, on: P => P.kind === 'bulge', tip: 'Makes the squares smaller in the middle, so that the board seems to sink in.' }),
          gB('disc', 'Discs instead of squares', false, { adv: true, on: P => P.kind === 'bulge', tip: 'Draws a round spot in every black square.' }),
          gR('drift', 'Step from line to line (%)', 120, 0, 600, 5, { adv: true, on: P => P.kind === 'waves', tip: 'How far each wave is moved along from the one above. At 0 all waves stand straight under each other.' }),
          gB('colour', 'Second colour', false, { adv: true, tip: 'Colours the second set, every second line or the white squares.' }),
          gFrame()
        ],
        steps: stagesStd(['Frame', 'Draw the frame.'], ['First set', 'Draw the first set of lines.'], ['Second set', 'Lay the second set over it.'], ['Whole', 'Finish both sets.'], ['Ink', 'Ink (fill the black squares).']),
        // a flat board repeats, and so do two gratings (their ghost lines too); a third one only if it falls in with the other two
        repeat(P, R) {
          if (P.kind === 'bulge' && !P.bulge) { const s = 2 * R / P.squares; return { T1: [s, s], T2: [s, -s], field: need => { const times = 2 * Math.ceil((need / R - 1) / 2) + 1; return { R: R * times, set: { squares: P.squares * times } }; } }; }
          if (P.kind !== 'lines') return null;
          const wide = P.spacing, second = wide * P.ratio / 100, a = P.angle * DEG;
          if (!P.angle) return P.ratio === 100 ? { T1: [wide, 0], T2: [0, wide] } : null;
          // the lines of the first set stand at x = m wide; the second set is turned by a
          const T1 = [0, second / Math.sin(a)], T2 = [wide, -wide / Math.tan(a)], third = p => { const q = (p[0] * Math.cos(a) - p[1] * Math.sin(a)) / wide; return Math.abs(q - Math.round(q)) < 1e-9; };
          return P.third && !(third(T1) && third(T2)) ? null : { T1, T2 };
        },
        summary: P => ({ circles: 'Moiré circles', lines: 'Moiré gratings', rays: 'Moiré rays', bulge: 'Bulging chequerboard', waves: 'Riley waves' })[P.kind],
        draw(h, P, st) {
          const R = h.R, c = h.c, sp = P.spacing;
          if (P.frame || st < 4) { if (P.kind === 'bulge' || P.kind === 'waves') h.square(R); else h.frame(R); }
          if (st === 0) return '';
          c.save(); if (P.kind === 'bulge' || P.kind === 'waves') h.clipRect(R, R); else h.clipCircle(R);
          const setA = st >= 1, setB = st >= 2, full = st >= 3;
          const inkW = st >= 4 ? Math.max(P.duty < 45 ? 0.1 : 0.5, sp * P.duty / 100) * GEN_LOOK.w : 0.8, sp2 = sp * P.ratio / 100;
          const pen = col => { if (st >= 4) { if (col) h.colour(col, 1); else h.ink(1); c.lineWidth = inkW * h.s; } else h.thin(0.8); }, two = P.colour ? '#9c2f1e' : null, three = P.colour ? '#1f4e8c' : null;
          if (P.kind === 'circles') {
            const d = P.shift / 2, n = Math.ceil((R + d) / sp), n2 = Math.ceil((R + d) / sp2), low = d * SQ3;
            if (setA) { pen(); for (let i = 1; i <= (full ? n : n / 2); i++) h.circle(-d, 0, i * sp); }
            if (setB) { pen(two); if (st < 4) h.colour('#9c2f1e', 0.8); for (let i = 1; i <= (full ? n2 : n2 / 2); i++) h.circle(d, 0, i * sp2); }
            if (st >= 4 && P.third) { pen(three); for (let i = 1; i <= Math.ceil((R + low) / sp); i++) h.circle(0, low, i * sp); }
          } else if (P.kind === 'lines') {
            const grating = (deg, wide) => lineFamily(deg, wide || sp, 0, R);
            if (setA) { pen(); h.lines(grating(90)); }
            if (setB) { pen(two); if (st < 4) h.colour('#9c2f1e', 0.8); h.lines(grating(90 + P.angle, sp2)); }
            if (st >= 4 && P.third) { pen(three); h.lines(grating(90 - P.angle)); }
          } else if (P.kind === 'rays') {
            const fan = (cx, cy = 0) => { const out = []; for (let i = 0; i < P.rays; i++) { const a = i * TAU / P.rays; out.push([cx, cy, cx + 2.2 * R * Math.cos(a), cy + 2.2 * R * Math.sin(a)]); } return out; };
            if (setA) { pen(); h.lines(fan(-P.shift / 2)); }
            if (setB) { pen(two); if (st < 4) h.colour('#9c2f1e', 0.8); h.lines(fan(P.shift / 2)); }
            if (st >= 4 && P.third) { pen(three); h.lines(fan(0, P.shift / 2 * SQ3)); }
          } else if (P.kind === 'bulge') {
            const n = P.squares, s = 2 * R / n, k = (P.dent ? -1 : 1) * P.bulge / 100, bx = R * P.bx / 100, by = R * P.by / 100;
            const warp = p => { const x = p[0] - bx, y = p[1] - by, r = Math.hypot(x, y) / R; const f = r < 1 ? 1 + k * 0.6 * (1 - r * r) : 1; return [x * f + bx, y * f + by]; };
            const sq = (i, j) => { const x0 = -R + i * s, y0 = -R + j * s, pts = []; if (P.disc && st >= 4) { for (let t = 0; t < 28; t++) pts.push([x0 + s / 2 + s * 0.47 * Math.cos(t * TAU / 28), y0 + s / 2 + s * 0.47 * Math.sin(t * TAU / 28)]); return pts.map(warp); } for (let t = 0; t < 6; t++) pts.push([x0 + s * t / 6, y0]); for (let t = 0; t < 6; t++) pts.push([x0 + s, y0 + s * t / 6]); for (let t = 0; t < 6; t++) pts.push([x0 + s - s * t / 6, y0 + s]); for (let t = 0; t < 6; t++) pts.push([x0, y0 + s - s * t / 6]); return pts.map(warp); };
            for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { if ((i + j) % 2) { if (st >= 4 && P.colour) h.fillPoly(sq(i, j), '#c08a1e', 0.75); continue; } if (!full && st >= 1 && (Math.abs(i - n / 2) > n / 4 || Math.abs(j - n / 2) > n / 4) && st < 3) continue; const pts = sq(i, j); if (st >= 4) h.fillPoly(pts, state.inkColor); else { h.thin(0.8); h.poly(pts, true); } }
          } else {
            const rows = Math.ceil(2 * R / sp);
            for (let r = 0; r <= rows; r++) {
              if (!full && r % 2 && st < 3) continue; if (st === 1 && r > rows / 2) continue;
              const y0 = -R + r * sp, pts = []; for (let i = 0; i <= 160; i++) { const x = -R + 2 * R * i / 160, ph = r / rows * Math.PI * (P.drift / 100); pts.push([x, y0 + P.amp * Math.sin(P.turns * Math.PI * (x + R) / R + ph) * Math.sin(Math.PI * (r + 0.5) / (rows + 1))]); }
              pen(r % 2 ? two : null); h.poly(pts);
            }
          }
          c.restore();
          if (['circles', 'lines', 'rays'].includes(P.kind) && (P.third || (P.ratio !== 100 && P.kind !== 'rays'))) return P.third ? 'Three sets of lines laid over each other: the ghost lines come from every pair.' : `The lines are ${sp.toFixed(2)} mm apart in the first set and ${sp2.toFixed(2)} mm in the second.`;
          if (P.kind === 'circles') return `Two sets of circles ${sp.toFixed(1)} mm apart, centres ${P.shift} mm apart: the fringes are straight-ish lines and hyperbolas between the centres.`;
          if (P.kind === 'rays') return `Two fans of ${P.rays} rays, ${P.shift} mm apart: the fringes are circles through both centres.`;
          if (P.kind === 'bulge') return `${P.squares} × ${P.squares} chequerboard, squares swelled by up to ${Math.round(P.bulge * 0.6)}% towards the middle.`;
          if (P.kind === 'waves') return `Lines ${sp.toFixed(1)} mm apart, waves up to ${P.amp} mm high, each line a little out of step with the last.`;
          return P.kind === 'lines' ? `Moiré fringes ${(sp / (2 * Math.sin(Math.max(0.001, P.angle * DEG) / 2))).toFixed(1)} mm apart (spacing ÷ (2 sin(angle ÷ 2))).` : '';
        }
      });

      /* =========================== KALEIDOSCOPE STUDIO =========================== */
      defGen({
        id: 'kaleido-studio', group: PAT, name: 'Kaleidoscope Studio', subtitle: 'Mirrors, turns or a mirror wallpaper, random or your own motif',
        blurb: 'A kaleidoscope copies one wedge round the centre. With mirrors (dihedral symmetry) every other wedge is reflected; with turns only (cyclic symmetry) the pattern swirls one way. The wallpaper fills the page with mirrored squares instead. Type your own motif as points: “across, round” from 0 to 1 inside the wedge, strokes separated by ;.',
        params: [
          gS('mode', 'Symmetry', 'dihedral', [['dihedral', 'Mirrors (dihedral)'], ['cyclic', 'Turns only (cyclic)'], ['wallpaper', 'Mirror wallpaper (p4m)']], { tip: 'How the motif is copied: with mirrors, only by turning, or in mirrored squares over the page.' }),
          gR('n', 'Wedges', 8, 2, 36, 1, { on: P => P.mode !== 'wallpaper', tip: 'How many equal parts the circle has.' }),
          gS('motif', 'Motif', 'curves', [['curves', 'Random curves'], ['petals', 'Petals'], ['dots', 'Dots and rings'], ['classic', 'Curves and dots'], ['custom', 'My own (typed below)']], { tip: 'What is drawn in the first wedge.' }),
          gR('seed', 'Random seed', 5, 1, 999, 1, { on: P => P.motif !== 'custom', tip: 'Another number gives another picture. The same number always gives the same one.' }),
          gR('strokes', 'Strokes', 6, 1, 20, 1, { on: P => P.motif !== 'custom', tip: 'How many lines or shapes are drawn in each wedge.' }),
          gT('points', 'My motif (across,round pairs; ; between strokes)', '0.15,0.2 0.5,0.9 0.95,0.4; 0.55,0.1 0.7,0.6 0.9,0.95', { on: P => P.motif === 'custom', tip: 'Pairs of numbers from 0 to 1: first how far from the centre, then how far round the wedge.' }),
          gB('colour', 'Colour', true, { tip: 'Gives the strokes different colours.' }),
          gR('cell', 'Wallpaper square (mm)', 30, 15, 60, 1, { adv: true, on: P => P.mode === 'wallpaper', tip: 'The size of the square that repeats. Smaller squares show more repeats.' }),
          gB('lines', 'Show the mirror lines', false, { adv: true, on: P => P.mode !== 'cyclic', tip: 'Keeps the faint lines of the mirrors in the finished drawing.' }),
          gB('fill', 'Fill the shapes', false, { adv: true, tip: 'Fills every stroke with a pale colour, as if its ends were joined.' }),
          gR('hole', 'Empty centre (%)', 0, 0, 80, 1, { adv: true, on: P => P.mode !== 'wallpaper', tip: 'Pushes the motif outwards and leaves a round space in the middle.' }),
          gR('swirl', 'Twist (°)', 0, -180, 180, 1, { adv: true, on: P => P.mode === 'cyclic', tip: 'Turns the outside further than the middle, like water in a drain.' }),
          gR('echo', 'Repeats towards the centre', 1, 1, 5, 1, { adv: true, on: P => P.mode !== 'wallpaper', tip: 'Draws the whole ring of motifs again inside itself, each time smaller.' }),
          gR('echoS', 'Each repeat smaller by (%)', 40, 10, 70, 1, { adv: true, on: P => P.echo > 1 && P.mode !== 'wallpaper', tip: 'How much smaller every repeat is than the one before.' }),
          gFrame()
        ],
        steps: stagesStd(['Wedges', 'Divide the circle into wedges.'], ['Motif', 'Draw the motif in one wedge.'], ['Second wedge', 'Mirror it (or turn it) into the next wedge.'], ['All wedges', 'Copy it round the circle.'], ['Ink', 'Ink and colour.']),
        repeat: P => (P.mode === 'wallpaper' ? { T1: [Math.max(10, P.cell), 0], T2: [0, Math.max(10, P.cell)] } : null),
        summary: P => (P.mode === 'wallpaper' ? `p4m, ${P.motif} motif` : `${P.mode === 'dihedral' ? 'D' : 'C'}${P.n}, ${P.motif} motif`),
        draw(h, P, st) {
          const R = h.R, c = h.c, n = P.n, wall = P.mode === 'wallpaper', mir = P.mode === 'dihedral', wedge = TAU / n, half = mir ? wedge / 2 : wedge, rng = h.rng(P.seed * 97 + n), cell = Math.max(10, P.cell);
          const classic = P.motif === 'classic', turn = classic ? 0 : -Math.PI / 2; // the older “curves and dots” starts its first wedge at the right, not the top
          // strokes in (r, θ-fraction) inside the motif wedge
          let strokes = [];
          if (P.motif === 'custom') strokes = String(P.points || '').split(';').map(s => s.trim().split(/\s+/).map(q => q.split(',').map(Number)).filter(q => q.length === 2 && q.every(Number.isFinite)).map(([a, b]) => [Math.min(1, Math.max(0, a)), Math.min(1, Math.max(0, b))])).filter(s => s.length >= 1);
          else if (!classic) for (let k = 0; k < P.strokes; k++) {
            if (P.motif === 'curves') { const p0 = [0.1 + 0.85 * rng(), rng()], p1 = [0.1 + 0.85 * rng(), rng()], p2 = [0.1 + 0.85 * rng(), rng()], s = []; for (let i = 0; i <= 16; i++) { const t = i / 16; s.push([(1 - t) * (1 - t) * p0[0] + 2 * t * (1 - t) * p1[0] + t * t * p2[0], (1 - t) * (1 - t) * p0[1] + 2 * t * (1 - t) * p1[1] + t * t * p2[1]]); } strokes.push(s); }
            else if (P.motif === 'petals') { const r0 = 0.15 + 0.7 * rng(), th = rng(), L = 0.1 + 0.25 * rng(), w = 0.15 + 0.3 * rng(), s = []; for (let i = 0; i <= 20; i++) { const t = i / 20 * TAU; s.push([r0 + L * Math.sin(t / 2) * Math.sin(t / 2), Math.min(1, Math.max(0, th + w * 0.5 * Math.sin(t)))]); } strokes.push(s); }
            else { const r0 = 0.15 + 0.8 * rng(), th = rng(), rr = 0.01 + 0.04 * rng(), s = []; for (let i = 0; i <= 16; i++) { const t = i / 16 * TAU; s.push([r0 + rr * Math.cos(t), Math.min(1, Math.max(0, th + rr * 3 * Math.sin(t)))]); } strokes.push(s); }
          }
          // densify in polar so lines stay inside the wedge
          const dens = s => { const out = []; s.forEach((p, i) => { if (!i) { out.push(p); return; } const q = s[i - 1]; for (let j = 1; j <= 6; j++) out.push(lerpP(q, p, j / 6)); }); return out; };
          // the motif in mm: { pts } or { dot, r }, in the wedge that starts at the right, or in the wallpaper's triangle 0 ≤ y ≤ x ≤ half a square
          const toMM = p => { if (wall) { const x = p[0] * cell / 2; return [x, x * p[1]]; } const r = p[0] * R * 0.95, a = p[1] * half; return [r * Math.cos(a), r * Math.sin(a)]; };
          const motif = [];
          if (classic) { // one curve per stroke, some with a dot
            const rnd = makeRng((wall ? 972 + P.strokes * 31 : 4106 + P.strokes * 53 + n) + P.seed);
            const at = wall ? () => { const x = rnd() * cell / 2, y = rnd() * x; return [x, y]; } : () => { const r = R * (0.12 + 0.85 * Math.sqrt(rnd())), a = rnd() * half; return [r * Math.cos(a), r * Math.sin(a)]; };
            for (let k = 0; k < P.strokes; k++) {
              const p0 = at(), p2 = at(), p1 = at(), pts = [];
              for (let i = 0; i <= 24; i++) { const t = i / 24; pts.push([0, 1].map(d => (1 - t) * (1 - t) * p0[d] + 2 * t * (1 - t) * p1[d] + t * t * p2[d])); }
              motif.push({ pts, k }); if (rnd() < 0.5) motif.push({ dot: at(), r: 0.6 + rnd() * 1.6, k });
            }
          } else strokes.forEach((s, k) => { const d = dens(s).map(toMM); motif.push(d.length === 1 ? { dot: d[0], r: 0.6, k, ink: true } : { pts: d, k }); });
          // the empty centre, the twist and the repeats, all worked out in the first wedge
          if (!wall) {
            const Rm = R * (classic ? 0.97 : 0.95), hole = P.hole / 100;
            const put = f => motif.forEach(m => { if (m.dot) m.dot = f([m.dot])[0]; else m.pts = f(m.pts); });
            if (hole) put(pts => pts.map(p => { const r = Math.hypot(p[0], p[1]) || 1e-9, q = (hole * Rm + (1 - hole) * r) / r; return [p[0] * q, p[1] * q]; }));
            if (P.swirl && !mir) put(pts => gxTwist(pts, R, P.swirl));
            const ring = motif.slice();
            for (let j = 1; j < P.echo; j++) { const q = Math.pow(1 - P.echoS / 100, j), smaller = p => [p[0] * q, p[1] * q]; ring.forEach(m => motif.push(m.dot ? Object.assign({}, m, { dot: smaller(m.dot), r: m.r * q }) : Object.assign({}, m, { pts: m.pts.map(smaller) }))); }
          }
          // the copies: each a turn (or a place in the wallpaper) with or without a reflection
          const all = [], K = Math.ceil(R / cell) + 1;
          if (wall) { for (let gx = -K; gx <= K; gx++) for (let gy = -K; gy <= K; gy++) for (let q = 0; q < 8; q++) all.push(([x, y]) => { if (q & 4) [x, y] = [y, x]; return [gx * cell + (q & 1 ? -x : x), gy * cell + (q & 2 ? -y : y)]; }); }
          else for (let k = 0; k < n; k++) { const rot = (a, s) => ([x, y]) => [x * Math.cos(a) - s * y * Math.sin(a), x * Math.sin(a) + s * y * Math.cos(a)]; all.push(rot(k * wedge + turn, 1)); if (mir) all.push(rot((k + (classic ? 0 : 1)) * wedge + turn, -1)); }
          const home = wall ? all.slice(K * (2 * K + 1) * 8 + K * 8, K * (2 * K + 1) * 8 + K * 8 + 8) : all;
          const copies = st === 1 ? home.slice(0, 1) : st === 2 ? (wall ? home : home.slice(0, 2)) : st >= 3 ? all : [];
          c.save();
          if (wall || classic) h.clipCircle(R);
          const lines = () => {
            if (wall) { const l = []; for (let g = -K; g <= K; g++) { [g * cell, (g + 0.5) * cell].forEach(v => l.push([v, -R, v, R], [-R, v, R, v])); l.push([g * cell - 2 * R, -2 * R, g * cell + 2 * R, 2 * R], [g * cell - 2 * R, 2 * R, g * cell + 2 * R, -2 * R]); } h.guide(0.45, [3, 3]).lines(l); return; }
            for (let k = 0; k < n; k++) { const a = k * wedge + turn; h.guide(0.45, [3, 3]).line(0, 0, R * Math.cos(a), R * Math.sin(a)); if (mir) h.guide(0.25, [1, 3]).line(0, 0, R * Math.cos(a + half), R * Math.sin(a + half)); }
          };
          if (st <= 3 || (P.lines && P.mode !== 'cyclic')) lines();
          const cols = ['#1f4e8c', '#9c2f1e', '#2f6b3a', '#7a4fa0', '#b5651d', '#1d7a7a'];
          motif.forEach(m => {
            const col = cols[m.k % cols.length];
            if (m.dot) { h.dots(copies.map(tf => tf(m.dot)), m.r, m.ink || st < 4 ? state.inkColor : P.colour ? col : h.pal ? h.pal.secondary : state.inkColor); return; }
            if (st >= 4 && P.fill) copies.forEach(tf => h.fillPoly(m.pts.map(tf), P.colour ? col : h.fill(m.k), 0.3));
            if (st >= 4 && P.colour) h.colour(col, 1.2); else if (st >= 4) h.ink(1.2); else h.thin(0.85);
            h.polys(copies.map(tf => m.pts.map(tf)));
          });
          c.restore();
          if (P.frame || st < 4) { if (wall || classic) { if (st >= 4) h.ink(1.2); else h.guide(0.5, [6, 4]); h.circle(0, 0, R); } else h.frame(R); }
          if (wall) return 'Wallpaper group p4m: mirrors across, down and along both diagonals, with quarter turns where they meet.';
          return `${mir ? `Dihedral symmetry D${n}: ${n} turns and ${n} mirrors` : `Cyclic symmetry C${n}: ${n} turns, no mirrors`}.`;
        }
      });

      /* =========================== QUILT BLOCKS =========================== */
      const QUILT_SCHEMES = { classic: ['#f3ead7', '#9c2f1e', '#1f3a5f', '#c9a227'], blues: ['#f1f4f8', '#1f4e8c', '#7fa7d1', '#0f2a4a'], autumn: ['#f5ebd8', '#b5651d', '#6b3a1f', '#d9a441'], garden: ['#f6f1e4', '#2f6b3a', '#c0567a', '#e2c044'], mono: ['#f5f5f5', '#333333', '#888888', '#bbbbbb'] };
      function quiltBlock(id) {
        const pc = [], sq = (x, y, w, hh, c, t) => pc.push({ pts: [[x, y], [x + w, y], [x + w, y + hh], [x, y + hh]], c, t: t || (w === hh ? 'sq' : 'rect'), w, h: hh });
        const hst = (x, y, d, cA, cB) => { const TL = [x, y], TR = [x + 1, y], BR = [x + 1, y + 1], BL = [x, y + 1]; if (d === 0) { pc.push({ pts: [TL, TR, BR], c: cA, t: 'hst' }, { pts: [TL, BR, BL], c: cB, t: 'hst' }); } else { pc.push({ pts: [TL, TR, BL], c: cA, t: 'hst' }, { pts: [TR, BR, BL], c: cB, t: 'hst' }); } };
        const qst = (x, y, cT, cR, cB, cL) => { const TL = [x, y], TR = [x + 1, y], BR = [x + 1, y + 1], BL = [x, y + 1], C = [x + 0.5, y + 0.5]; pc.push({ pts: [TL, TR, C], c: cT, t: 'qst' }, { pts: [TR, BR, C], c: cR, t: 'qst' }, { pts: [BR, BL, C], c: cB, t: 'qst' }, { pts: [BL, TL, C], c: cL, t: 'qst' }); };
        const goose = (x, y, w, hh, dir, cG, cS) => { const TL = [x, y], TR = [x + w, y], BR = [x + w, y + hh], BL = [x, y + hh]; if (dir === 'up') { const M = [x + w / 2, y]; pc.push({ pts: [BL, BR, M], c: cG, t: 'goose' }, { pts: [TL, M, BL], c: cS, t: 'sky' }, { pts: [M, TR, BR], c: cS, t: 'sky' }); } else if (dir === 'down') { const M = [x + w / 2, y + hh]; pc.push({ pts: [TL, TR, M], c: cG, t: 'goose' }, { pts: [BL, TL, M], c: cS, t: 'sky' }, { pts: [TR, BR, M], c: cS, t: 'sky' }); } else if (dir === 'left') { const M = [x, y + hh / 2]; pc.push({ pts: [TR, BR, M], c: cG, t: 'goose' }, { pts: [TL, TR, M], c: cS, t: 'sky' }, { pts: [BR, BL, M], c: cS, t: 'sky' }); } else { const M = [x + w, y + hh / 2]; pc.push({ pts: [TL, BL, M], c: cG, t: 'goose' }, { pts: [TL, TR, M], c: cS, t: 'sky' }, { pts: [BL, BR, M], c: cS, t: 'sky' }); } };
        let n = 3;
        if (id === 'ninepatch') { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) sq(i, j, 1, 1, (i + j) % 2 ? 0 : 1); }
        else if (id === 'ohio') { [[0, 0], [2, 0], [0, 2], [2, 2]].forEach(([x, y]) => sq(x, y, 1, 1, 0)); sq(1, 1, 1, 1, 2); qst(1, 0, 0, 1, 0, 1); qst(2, 1, 1, 0, 1, 0); qst(1, 2, 0, 1, 0, 1); qst(0, 1, 1, 0, 1, 0); }
        else if (id === 'sawtooth') { n = 4; [[0, 0], [3, 0], [0, 3], [3, 3]].forEach(([x, y]) => sq(x, y, 1, 1, 0)); sq(1, 1, 2, 2, 2); goose(1, 0, 2, 1, 'down', 0, 1); goose(1, 3, 2, 1, 'up', 0, 1); goose(0, 1, 1, 2, 'right', 0, 1); goose(3, 1, 1, 2, 'left', 0, 1); }
        else if (id === 'churn') { hst(0, 0, 1, 0, 1); hst(2, 0, 0, 0, 1); hst(0, 2, 0, 1, 0); hst(2, 2, 1, 1, 0); sq(1, 0, 1, 0.5, 0); sq(1, 0.5, 1, 0.5, 1); sq(1, 2, 1, 0.5, 1); sq(1, 2.5, 1, 0.5, 0); sq(0, 1, 0.5, 1, 0); sq(0.5, 1, 0.5, 1, 1); sq(2, 1, 0.5, 1, 1); sq(2.5, 1, 0.5, 1, 0); sq(1, 1, 1, 1, 0); }
        else if (id === 'pinwheel') { n = 2; hst(0, 0, 1, 1, 0); hst(1, 0, 0, 1, 0); hst(1, 1, 1, 0, 1); hst(0, 1, 0, 0, 1); }
        else if (id === 'friendship') { [[0, 0], [2, 0], [0, 2], [2, 2]].forEach(([x, y]) => sq(x, y, 1, 1, 0)); sq(1, 1, 1, 1, 1); hst(1, 0, 0, 0, 1); hst(2, 1, 1, 1, 0); hst(1, 2, 0, 1, 0); hst(0, 1, 1, 0, 1); }
        else if (id === 'geese') { n = 4; for (let r = 0; r < 4; r++) { goose(0, r, 2, 1, 'up', r % 2 ? 2 : 1, 0); goose(2, r, 2, 1, 'up', r % 2 ? 1 : 2, 0); } }
        else if (id === 'logcabin') { n = 7; sq(3, 3, 1, 1, 1); let x0 = 3, x1 = 4, y0 = 3, y1 = 4; for (let k = 0; k < 3; k++) { sq(x1, y0, 1, y1 - y0, 0, 'rect'); x1++; sq(x0, y1, x1 - x0, 1, 0, 'rect'); y1++; sq(x0 - 1, y0, 1, y1 - y0, k % 2 ? 2 : 3, 'rect'); x0--; sq(x0, y0 - 1, x1 - x0, 1, k % 2 ? 2 : 3, 'rect'); y0--; } }
        else if (id === 'hourglass') { n = 2; qst(0, 0, 1, 0, 1, 0); qst(1, 0, 0, 1, 0, 1); qst(0, 1, 0, 1, 0, 1); qst(1, 1, 1, 0, 1, 0); }
        return { n, pc };
      }
      const QUILTS = { ninepatch: 'Nine-patch', ohio: 'Ohio star', sawtooth: 'Sawtooth star', churn: 'Churn dash', pinwheel: 'Pinwheel', friendship: 'Friendship star', geese: 'Flying geese', logcabin: 'Log cabin', hourglass: 'Hourglass' };
      defGen({
        id: 'quilt', group: PAT, name: 'Quilt Block Generator', subtitle: 'Classic patchwork blocks, repeated, with a cutting list',
        blurb: 'Most traditional blocks are a grid of squares, some cut into half-square triangles (HST), quarter-square triangles (QST) or flying geese. The cutting list adds the usual seam allowance: ½ in to squares and strips, ⅞ in to HST squares (cut once on the diagonal) and 1¼ in to QST squares (cut twice).',
        params: [
          gS('block', 'Block', 'ohio', Object.keys(QUILTS).map(k => [k, QUILTS[k]]), { tip: 'The patchwork block that is repeated.' }),
          gS('repeat', 'Blocks', '2', [['1', '1 block'], ['2', '2 × 2'], ['3', '3 × 3'], ['4', '4 × 4']], { tip: 'How many blocks are laid side by side. Together they often make new shapes.' }),
          gS('turn', 'Turn alternate blocks', 'none', [['none', 'No'], ['quarter', 'A quarter turn'], ['half', 'Half a turn'], ['four', 'Round in groups of four']], { tip: 'Turns some of the blocks. With the log cabin or the flying geese this gives a new pattern.' }),
          gS('scheme', 'Fabrics', 'classic', Object.keys(QUILT_SCHEMES).map(k => [k, k[0].toUpperCase() + k.slice(1)]), { tip: 'The set of colours for the pieces.' }),
          gR('inches', 'Finished block (inches)', 9, 3, 18, 0.5, { tip: 'The size of a sewn block. It changes the cutting list, not the picture.' }),
          gB('seams', 'Show the piece outlines', true, { tip: 'Draws a line round every piece of fabric.' }),
          gR('order', 'Other order of the fabrics', 0, 0, 2, 1, { adv: true, tip: 'Passes the colours on from piece to piece. The background stays the same.' }),
          gB('swap', 'Swap light and dark in every second block', false, { adv: true, on: P => P.repeat !== '1', tip: 'Exchanges the background and the second fabric in every second block.' }),
          gR('sash', 'Strips between the blocks (%)', 0, 0, 40, 1, { adv: true, on: P => P.repeat !== '1', tip: 'Puts strips of fabric between the blocks. They are not in the cutting list.' }),
          gR('border', 'Border round the quilt (%)', 0, 0, 30, 1, { adv: true, tip: 'Adds a wide edge of fabric round all the blocks. It is not in the cutting list.' }),
          gS('stitch', 'Quilting lines', 'none', [['none', 'None'], ['cross', 'Slanted lines both ways'], ['rings', 'Rings in every block']], { adv: true, tip: 'Draws dashed stitching lines over the whole quilt.' })
        ],
        steps: stagesStd(['Grid', 'Rule the block grid.'], ['Units', 'Mark the squares and units.'], ['Pieces', 'Divide the units into pieces.'], ['Fabric', 'Colour the fabrics.'], ['Ink', 'Repeat the blocks and ink.']),
        summary: P => `${QUILTS[P.block]}, ${P.repeat} × ${P.repeat}, ${P.inches} in`,
        // the blocks with the strips between them, without the border; turned or swapped blocks make the repeat larger
        repeat(P, R) {
          const one = P.repeat === '1', rep = +P.repeat, sash = one ? 0 : P.sash / 100, room = 1 - P.border / 100, size = 2 * R * 0.94 * room / (rep + (rep - 1) * sash), step = size * (1 + sash);
          const pairs = !one && (P.swap || P.turn === 'quarter' || P.turn === 'half'), four = !one && P.turn === 'four', mid = rep % 2 ? 0 : step / 2;
          return { T1: four ? [2 * step, 0] : pairs ? [step, step] : [step, 0], T2: four ? [0, 2 * step] : pairs ? [step, -step] : [0, step], origin: [mid, mid], field: need => {
            const more = rep + 4 * Math.max(1, Math.ceil((need / step + 1 - rep / 2) / 2));
            return { R: R * room * (more + (more - 1) * sash) / (rep + (rep - 1) * sash), set: Object.assign({ repeat: String(more), border: 0 }, one ? { turn: 'none', swap: false, sash: 0 } : {}) };
          } };
        },
        draw(h, P, st) {
          const B = quiltBlock(P.block), rep = st >= 4 ? +P.repeat : 1, cols = QUILT_SCHEMES[P.scheme], R = h.R;
          const sash = rep > 1 ? P.sash / 100 : 0, room = 1 - (st >= 4 ? P.border / 100 : 0);
          const size = 2 * R * 0.94 * room / (rep + (rep - 1) * sash), u = size / B.n, o = -R * 0.94 * room, step = size * (1 + sash), all = size * (rep + (rep - 1) * sash);
          const box = q => [[-q, -q], [q, -q], [q, q], [-q, q]];
          if (room < 1) h.fillPoly(box(R * 0.94), cols[1]);
          if (sash) h.fillPoly(box(-o), cols[2]);
          for (let bi = 0; bi < rep; bi++) for (let bj = 0; bj < rep; bj++) {
            const odd = (bi + bj) % 2, turn = P.turn === 'quarter' ? odd : P.turn === 'half' ? 2 * odd : P.turn === 'four' ? [0, 1, 3, 2][bi % 2 + 2 * (bj % 2)] : 0;
            const paint = c => { const d = P.swap && odd && c < 2 ? 1 - c : c; return cols[d ? 1 + (d - 1 + P.order) % 3 : 0]; };
            const T = p => { let q = p; for (let t = 0; t < turn; t++) q = [B.n - q[1], q[0]]; return [o + bi * step + q[0] * u, o + bj * step + q[1] * u]; };
            if (st === 0) { h.guide(0.6); for (let i = 0; i <= B.n; i++) { h.line(o + i * u, o, o + i * u, o + B.n * u); h.line(o, o + i * u, o + B.n * u, o + i * u); } }
            if (st >= 3) B.pc.forEach(p => h.fillPoly(p.pts.map(T), paint(p.c)));
            if (st >= 1 && (st <= 3 || P.seams)) { if (st >= 4) h.ink(0.7); else h.thin(st === 1 ? 0.5 : 0.85); B.pc.forEach(p => { if (st === 1 && (p.t === 'hst' || p.t === 'qst' || p.t === 'goose' || p.t === 'sky')) return; h.poly(p.pts.map(T), true); }); }
            if (st === 1) { h.thin(0.6); for (let i = 0; i <= B.n; i++) { h.line(o + i * u, o, o + i * u, o + B.n * u); h.line(o, o + i * u, o + B.n * u, o + i * u); } }
          }
          if (st >= 4) { h.ink(1.2).poly([[o, o], [o + all, o], [o + all, o + all], [o, o + all]], true); if (room < 1) h.poly(box(R * 0.94), true); }
          if (st >= 4 && P.stitch !== 'none') {
            const c = h.c, H = R * 0.94, sew = () => { h.thin(0.8); c.setLineDash([0.9 * h.s, 0.7 * h.s]); };
            c.save(); h.clipRect(H, H); sew();
            if (P.stitch === 'cross') h.lines(lineFamily(45, step / 4 * Math.SQRT1_2 * 2, 0, H).concat(lineFamily(135, step / 4 * Math.SQRT1_2 * 2, 0, H)));
            else for (let bi = 0; bi < rep; bi++) for (let bj = 0; bj < rep; bj++) for (let j = 1; j <= 4; j++) h.circle(o + bi * step + size / 2, o + bj * step + size / 2, size * j / 8);
            c.restore();
          }
          // cutting list for one block
          const un = P.inches / B.n, cnt = {};
          const add = (k, m) => { cnt[k] = (cnt[k] || 0) + m; };
          const names = ['background', 'fabric 2', 'fabric 3', 'fabric 4'];
          B.pc.forEach(p => {
            if (p.t === 'sq' || p.t === 'rect') add(`${names[p.c]}: ${fmtIn(p.w * un + 0.5)} × ${fmtIn(p.h * un + 0.5)}`, 1);
            else if (p.t === 'hst') add(`${names[p.c]}: ${fmtIn(un + 0.875)} square, cut once on the diagonal (gives 2)`, 0.5);
            else if (p.t === 'qst') add(`${names[p.c]}: ${fmtIn(un + 1.25)} square, cut twice on the diagonals (gives 4)`, 0.25);
            else if (p.t === 'goose') add(`${names[p.c]}: ${fmtIn(2 * un + 1.25)} square, quartered on the diagonals (gives 4 geese)`, 0.25);
            else if (p.t === 'sky') add(`${names[p.c]}: ${fmtIn(un + 0.875)} square, halved on the diagonal (gives 2 sky triangles)`, 0.5);
          });
          const list = Object.keys(cnt).map(k => `${Math.ceil(cnt[k] - 1e-9)} × ${k}`).join('; ');
          return `Cut for one ${fmtIn(P.inches)} block: ${list}.`;
        }
      });
    }
