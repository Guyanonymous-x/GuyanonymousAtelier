    /**
     * V7 (gallery build, 17 December 2026): World & nature patterns, templates 600 to 667. Dave approved the pattern
     * gallery (Releases/V5/planning/v61-work/patterns, thumbs-1 to thumbs-4) and every swap the thumbnail helpers
     * suggested: tree rings and wood grain are two templates, and the coin lattice became the cracked-ice and
     * plum-blossom lattice. Families: textiles, weaving and knitting; nature and animal patterns; patterns from world
     * cultures; architecture and design styles; camouflage. Every random design has a seed, so the same settings
     * always print the same sheet, and most print in colour or as a colouring sheet (black outlines, white regions).
     */
    const WORLDPAT = (() => {
      const CAT = 'World & nature patterns';
      const K = '#1a1a1a', WHITE = '#ffffff', TW = Math.PI * 2;
      const LOOK = pSel('look', 'Print as', 'colour', [['colour', 'Colour'], ['outline', 'Colouring sheet (black outlines)']]);
      const OLW = pNum('olw', 'Outline thickness (colouring sheet)', 0.6, 0.4, 1.6, 0.1, 'mm');
      const COLOURING = [LOOK, OLW];
      const SEED = pInt('seed', 'Seed (same number, same design)', 1, 1, 9999);
      const rngOf = (P, salt) => makeRng(((Math.round(+P.seed || 1) * 7919) + (salt || 0) * 104729) >>> 0);
      const pick = (r, a) => a[Math.floor(r() * a.length) % a.length];

      // ---- colours ----
      function hx(c) { c = String(c || '#808080'); if (/^#[0-9a-f]{3}$/i.test(c)) c = '#' + c.slice(1).split('').map(x => x + x).join(''); return /^#[0-9a-f]{6}$/i.test(c) ? c : '#808080'; }
      function mix(a, b, t) {
        const A = parseInt(hx(a).slice(1), 16), B = parseInt(hx(b).slice(1), 16), ch = s => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t);
        return '#' + ((1 << 24) + (ch(16) << 16) + (ch(8) << 8) + ch(0)).toString(16).slice(1);
      }
      const shade = (c, k) => (k >= 0 ? mix(c, '#ffffff', Math.min(1, k)) : mix(c, '#000000', Math.min(1, -k)));

      // ---- the two looks: colour, or a colouring sheet (white regions, black outlines at least 0.4 mm) ----
      function look(g, P) {
        const out = P.look === 'outline', lw = Math.max(0.4, +P.olw || 0.6);
        const OL = { c: K, w: lw, abs: true, join: 'round', cap: 'round' };
        return {
          out, lw, OL,
          // a region: filled in colour (edge: an optional stroke), or white with a black outline (white hides what is under it)
          fill(pts, col, edge) { if (!pts || pts.length < 3) return; if (out) g.poly(pts, OL, true, WHITE); else g.poly(pts, edge || null, true, col); },
          shape(rings, col, edge) { if (out) g.shape(rings, OL, WHITE); else g.shape(rings, edge || null, col); },
          circle(x, y, r, col, edge) { if (!(r > 0)) return; if (out) g.circle(x, y, r, OL, WHITE); else g.circle(x, y, r, edge || null, col); },
          rect(x, y, w, h, col, edge) { if (out) g.rect(x, y, w, h, OL, WHITE); else g.rect(x, y, w, h, edge || null, col); },
          // a thin line: in colour as given; in a colouring sheet black, at least the outline thickness
          line(pts, col, w, o) { if (!pts || pts.length < 2) return; g.poly(pts, Object.assign({ c: out ? K : col, w: out ? Math.max(lw, Math.min(w, lw * 1.5)) : w, cap: 'round', join: 'round', abs: out }, o || {}), false); },
          lines(segs, col, w, o) { if (!segs.length) return; g.lines(segs, Object.assign({ c: out ? K : col, w: out ? Math.max(lw, Math.min(w, lw * 1.5)) : w, cap: 'round', abs: out }, o || {})); },
          // a thick bar or branch: in colour one stroke; in a colouring sheet a black stroke with a white one inside, so
          // the bar is a region to colour and crossings merge cleanly. list = [[pts, w], ...] drawn together.
          bars(list, col, cap) {
            if (!list.length) return;
            const o = (c, w) => ({ c, w, abs: true, cap: cap || 'round', join: 'round' });
            if (!out) { list.forEach(([pts, w]) => g.poly(pts, o(col, w), false)); return; }
            list.forEach(([pts, w]) => g.poly(pts, o(K, w + 2 * lw), false));
            list.forEach(([pts, w]) => { if (w > 0.2) g.poly(pts, o(WHITE, w), false); });
          },
          bg(A, col) { if (!out) g.fillRect(A.x, A.y, A.w, A.h, col); },
          frame(A) { g.rect(A.x, A.y, A.w, A.h, { c: K, w: out ? lw : 0.35, abs: true }); }
        };
      }
      // an all-over pattern: background, the design clipped to the printable area, and a frame on a colouring sheet
      function allOver(g, P, A, bgCol, fn) {
        const L = look(g, P);
        g.layer('Pattern', () => {
          L.bg(A, bgCol);
          g.clip(A.x, A.y, A.w, A.h, () => fn(L));
          if (L.out) L.frame(A);
        });
        return '';
      }
      // clip to any closed outline
      function clipTo(g, pts, fn) {
        const c = g.c; c.save(); c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.clip();
        try { fn(); } finally { c.restore(); }
      }

      // ---- geometry ----
      const pol = (cx, cy, r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
      const centroid = pl => { let x = 0, y = 0; pl.forEach(p => { x += p[0]; y += p[1]; }); return [x / pl.length, y / pl.length]; };
      const scalePoly = (pl, k, c) => { c = c || centroid(pl); return pl.map(p => [c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k]); };
      const area = pl => Math.abs(pl.reduce((a, q, i) => { const n = pl[(i + 1) % pl.length]; return a + q[0] * n[1] - n[0] * q[1]; }, 0)) / 2;
      const rectPts = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
      const ellPts = (cx, cy, rx, ry, rot, n) => { const o = []; n = n || 36; for (let i = 0; i < n; i++) { const t = i / n * TW, x = Math.cos(t) * rx, y = Math.sin(t) * ry; o.push([cx + x * Math.cos(rot || 0) - y * Math.sin(rot || 0), cy + x * Math.sin(rot || 0) + y * Math.cos(rot || 0)]); } return o; };
      const arcPts = (cx, cy, r, a0, a1, n) => { const o = []; n = n || Math.max(6, Math.ceil(Math.abs(a1 - a0) * 12)); for (let i = 0; i <= n; i++) o.push(pol(cx, cy, r, a0 + (a1 - a0) * i / n)); return o; };
      // keep the part of a polygon where a·x + b·y <= c
      function clipHP(pl, a, b, c) {
        const out = [];
        for (let i = 0; i < pl.length; i++) {
          const p = pl[i], q = pl[(i + 1) % pl.length], dp = a * p[0] + b * p[1] - c, dq = a * q[0] + b * q[1] - c;
          if (dp <= 0) out.push(p);
          if ((dp < 0 && dq > 0) || (dp > 0 && dq < 0)) { const t = dp / (dp - dq); out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); }
        }
        return out;
      }
      // a convex polygon clipped to another convex polygon (anticlockwise or clockwise)
      function clipConvex(pl, win) {
        const s = Math.sign(win.reduce((a, q, i) => { const n = win[(i + 1) % win.length]; return a + q[0] * n[1] - n[0] * q[1]; }, 0)) || 1;
        for (let i = 0; i < win.length && pl.length > 2; i++) {
          const p = win[i], q = win[(i + 1) % win.length], a = (q[1] - p[1]) * s, b = -(q[0] - p[0]) * s;
          pl = clipHP(pl, a, b, a * p[0] + b * p[1]);
        }
        return pl;
      }
      // Voronoi cells of the sites inside the box [x0, y0, x1, y1]; only neighbours nearer than lim are tested
      function voronoi(sites, box, lim) {
        const L2 = lim * lim;
        return sites.map((s, i) => {
          let pl = [[box[0], box[1]], [box[2], box[1]], [box[2], box[3]], [box[0], box[3]]];
          for (let j = 0; j < sites.length && pl.length > 2; j++) {
            if (i === j) continue;
            const t = sites[j], dx = t[0] - s[0], dy = t[1] - s[1];
            if (dx * dx + dy * dy > L2) continue;
            pl = clipHP(pl, dx, dy, (t[0] * t[0] + t[1] * t[1] - s[0] * s[0] - s[1] * s[1]) / 2);
          }
          return pl;
        });
      }
      // jittered sites over A (and a margin), on a square or a hexagonal grid
      function jgrid(A, sp, jit, r, hex, margin) {
        const out = [], m = margin == null ? sp * 1.5 : margin, vs = sp * (hex ? 0.866 : 1);
        for (let j = 0, y = A.y - m; y < A.y + A.h + m; j++, y += vs)
          for (let x = A.x - m + (hex && j % 2 ? sp / 2 : 0); x < A.x + A.w + m; x += sp) out.push([x + (r() - 0.5) * 2 * jit, y + (r() - 0.5) * 2 * jit]);
        return out;
      }
      // move every corner towards the centre by d (stones and patches with joints between)
      function inset(pl, d) { const m = centroid(pl); return pl.map(p => { const dx = p[0] - m[0], dy = p[1] - m[1], L = Math.hypot(dx, dy) || 1, k = Math.max(0.05, L - d) / L; return [m[0] + dx * k, m[1] + dy * k]; }); }
      function roughen(pl, r, amt, seg) {
        const out = [];
        for (let i = 0; i < pl.length; i++) {
          const p = pl[i], q = pl[(i + 1) % pl.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(L / seg));
          const nx = -(q[1] - p[1]) / (L || 1), ny = (q[0] - p[0]) / (L || 1);
          for (let k = 0; k < n; k++) { const t = k / n, d = k ? (r() - 0.5) * 2 * amt : 0; out.push([p[0] + t * (q[0] - p[0]) + nx * d, p[1] + t * (q[1] - p[1]) + ny * d]); }
        }
        return out;
      }
      // Chaikin corner cutting: a rounder outline
      function chaikin(pl, it, closed) {
        for (let k = 0; k < (it || 2); k++) {
          const o = [], n = pl.length;
          for (let i = 0; i < (closed === false ? n - 1 : n); i++) { const p = pl[i], q = pl[(i + 1) % n]; o.push([p[0] * 0.75 + q[0] * 0.25, p[1] * 0.75 + q[1] * 0.25], [p[0] * 0.25 + q[0] * 0.75, p[1] * 0.25 + q[1] * 0.75]); }
          if (closed === false) { o.unshift(pl[0]); o.push(pl[n - 1]); }
          pl = o;
        }
        return pl;
      }
      // a soft irregular blob
      function blob(r, cx, cy, rx, ry, rot, wob, n) {
        n = n || 12;
        const ph = [r() * TW, r() * TW, r() * TW], pts = [];
        for (let i = 0; i < n; i++) {
          const t = i / n * TW, m = 1 + wob * (0.5 * Math.sin(2 * t + ph[0]) + 0.35 * Math.sin(3 * t + ph[1]) + 0.25 * Math.sin(5 * t + ph[2])) + (r() - 0.5) * wob * 0.5;
          const x = Math.cos(t) * rx * m, y = Math.sin(t) * ry * m;
          pts.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]);
        }
        return chaikin(pts, 2);
      }
      // points along an SVG path of absolute M L H V C Q Z commands (the gallery's own shapes); one list per subpath
      function pathPts(d, n) {
        const tok = d.match(/[MLHVCQZ]|-?\d*\.?\d+/gi) || [], out = [];
        let cur = null, x = 0, y = 0, cmd = '', i = 0;
        const num = () => +tok[i++];
        while (i < tok.length) {
          if (/^[A-Za-z]$/.test(tok[i])) cmd = tok[i++].toUpperCase(); else if (!cmd) { i++; continue; }
          if (cmd === 'M') { x = num(); y = num(); cur = [[x, y]]; out.push(cur); cmd = 'L'; }
          else if (cmd === 'L') { x = num(); y = num(); cur.push([x, y]); }
          else if (cmd === 'H') { x = num(); cur.push([x, y]); }
          else if (cmd === 'V') { y = num(); cur.push([x, y]); }
          else if (cmd === 'C') {
            const a = [num(), num()], b = [num(), num()], e = [num(), num()];
            for (let k = 1; k <= n; k++) { const t = k / n, u = 1 - t; cur.push([u * u * u * x + 3 * u * u * t * a[0] + 3 * u * t * t * b[0] + t * t * t * e[0], u * u * u * y + 3 * u * u * t * a[1] + 3 * u * t * t * b[1] + t * t * t * e[1]]); }
            x = e[0]; y = e[1];
          } else if (cmd === 'Q') {
            const a = [num(), num()], e = [num(), num()];
            for (let k = 1; k <= n; k++) { const t = k / n, u = 1 - t; cur.push([u * u * x + 2 * u * t * a[0] + t * t * e[0], u * u * y + 2 * u * t * a[1] + t * t * e[1]]); }
            x = e[0]; y = e[1];
          } else if (cmd === 'Z') { cmd = ''; }
        }
        return out;
      }
      // place shape points: scale k (sx = -1 mirrors), turn by a radians, move to (x, y)
      const place = (pts, x, y, k, a, sx) => { const c = Math.cos(a || 0), s = Math.sin(a || 0), m = sx || 1; return pts.map(p => { const u = p[0] * k * m, v = p[1] * k; return [x + u * c - v * s, y + u * s + v * c]; }); };
      const qbez = (p0, p1, p2, n) => { const o = []; for (let k = 0; k <= n; k++) { const t = k / n, u = 1 - t; o.push([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]); } return o; };
      // a leaf or petal from base b to tip t, bulging w to each side
      function petal(b, t, w, n) {
        const m = [(b[0] + t[0]) / 2, (b[1] + t[1]) / 2], L = Math.hypot(t[0] - b[0], t[1] - b[1]) || 1, nx = -(t[1] - b[1]) / L * w * 2, ny = (t[0] - b[0]) / L * w * 2;
        return qbez(b, [m[0] + nx, m[1] + ny], t, n || 10).concat(qbez(t, [m[0] - nx, m[1] - ny], b, n || 10).slice(1, -1));
      }

      // ---- worksheet top: name line and title, as in the maths sheets ----
      const HEAD = def => [pText('sheetTitle', 'Title', def), pBool('nameLine', 'Name and date line', true)];
      function top(g, P, A, sub) {
        let y = A.y;
        if (P.nameLine) {
          const w = A.w; g.text('Name:', A.x, y + 5, { size: 3, bold: true, c: P.textCol }); g.line(A.x + 12, y + 5.6, A.x + w * 0.62, y + 5.6, { c: P.ink, w: 0.2 });
          g.text('Date:', A.x + w * 0.66, y + 5, { size: 3, bold: true, c: P.textCol }); g.line(A.x + w * 0.66 + 11, y + 5.6, A.x + w, y + 5.6, { c: P.ink, w: 0.2 }); y += 8;
        }
        if (P.sheetTitle) { g.text(P.sheetTitle + (sub ? ' ' + TX(sub) : ''), A.x + A.w / 2, y + 6.5, { size: 5.5, bold: true, align: 'center', c: P.textCol, free: !!sub }); y += 10; }
        return { x: A.x, y, w: A.w, h: A.y + A.h - y };
      }

      // ---- cloth: threads of colour T(k) crossing in a 2/2 twill; cell (i, j) shows the warp when (i + j) mod 4 < 2 ----
      // In colour, runs of one colour in a row are one rectangle; in a colouring sheet, black lines where neighbours differ.
      function cellGrid(g, L, x0, y0, nx, ny, cw, ch, col) {
        if (!L.out) {
          for (let j = 0; j < ny; j++) {
            let run = null, i0 = 0;
            for (let i = 0; i <= nx; i++) {
              const c = i < nx ? col(i, j) : '§';
              if (c !== run) { if (run && run !== '§') g.fillRect(x0 + i0 * cw, y0 + j * ch, (i - i0) * cw + 0.02, ch + 0.02, run); run = c; i0 = i; }
            }
          }
          return;
        }
        const segs = [];
        for (let j = 1; j < ny; j++) { let s = -1; for (let i = 0; i <= nx; i++) { const d = i < nx && col(i, j) !== col(i, j - 1); if (d && s < 0) s = i; if (!d && s >= 0) { segs.push([x0 + s * cw, y0 + j * ch, x0 + i * cw, y0 + j * ch]); s = -1; } } }
        for (let i = 1; i < nx; i++) { let s = -1; for (let j = 0; j <= ny; j++) { const d = j < ny && col(i, j) !== col(i - 1, j); if (d && s < 0) s = j; if (!d && s >= 0) { segs.push([x0 + i * cw, y0 + s * ch, x0 + i * cw, y0 + j * ch]); s = -1; } } }
        g.lines(segs, L.OL);
      }
      function twill(g, L, A, t, T) {
        const nx = Math.ceil(A.w / t), ny = Math.ceil(A.h / t);
        cellGrid(g, L, A.x, A.y, nx, ny, t, t, (i, j) => (((i + j) % 4) < 2 ? T(i) : T(j)));
      }

      /* ======================= Textiles, weaving and knitting ======================= */

      /* ---------- 600 tartan ---------- */
      const TARTAN_COLS = [pCol('ttA', 'Colour A', '#9c2f1e'), pCol('ttB', 'Colour B', '#1f2a44'), pCol('ttC', 'Colour C', '#2f5d3a'), pCol('ttD', 'Colour D', '#15130f'), pCol('ttE', 'Colour E', '#e0b83a')];
      defTemplate(600, 'tartan', 'Tartan (plaid)', CAT,
        'From Scotland: a sett of coloured stripes woven both ways, blending in twill where they cross. Write the sett as colour letters and thread counts, choose the colours and thread width; prints in colour or as a colouring sheet.',
        [pText('ttSett', 'Sett: colour letter (A to E) and threads, e.g. A6 B18', 'A6 B18 A3 B4 C22 D3 C4 E3'), pBool('ttMirror', 'Mirror the sett at each end (symmetric)', true), ...TARTAN_COLS,
          pLen('ttThread', 'Thread width', 0.6, 0.2, 3, 0.05), ...COLOURING],
        (g, P, A) => {
          let half = [...String(P.ttSett || '').matchAll(/([A-Ea-e])\s*(\d+)/g)].map(m => [m[1].toUpperCase().charCodeAt(0) - 65, Math.min(200, Math.max(1, +m[2]))]);
          if (!half.length) half = [[0, 6], [1, 18], [2, 22], [4, 3]];
          const sett = P.ttMirror && half.length > 2 ? half.concat(half.slice(1, -1).reverse()) : half;
          const cols = ['ttA', 'ttB', 'ttC', 'ttD', 'ttE'].map(k => hx(P[k])), threads = [];
          sett.forEach(([c, n]) => { for (let k = 0; k < n && threads.length < 4000; k++) threads.push(cols[c]); });
          const t = Math.max(0.2, +P.ttThread || 0.6), N = threads.length, T = k => threads[((k % N) + N) % N];
          // runs of one colour along an edge: [start, end, colour] in mm from the edge
          const runs = len => { const out = []; const n = Math.ceil(len / t); let s = 0; for (let k = 1; k <= n; k++) if (k === n || T(k) !== T(s)) { out.push([s * t, Math.min(len, k * t), T(s)]); s = k; } return out; };
          const rx = runs(A.w), ry = runs(A.h);
          return allOver(g, P, A, T(0), L => {
            if (L.out) {
              const segs = [];
              rx.slice(1).forEach(r => segs.push([A.x + r[0], A.y, A.x + r[0], A.y + A.h]));
              ry.slice(1).forEach(r => segs.push([A.x, A.y + r[0], A.x + A.w, A.y + r[0]]));
              g.lines(segs, L.OL);
              return;
            }
            ry.forEach(r => g.fillRect(A.x, A.y + r[0], A.w, r[1] - r[0] + 0.03, r[2]));
            // the warp shows in 45° bands two threads wide, every four threads
            rx.forEach(r => {
              const x0 = A.x + r[0], x1 = A.x + r[1], y0 = A.y, y1 = A.y + A.h, box = rectPts(x0, y0, x1 - x0, y1 - y0);
              const k0 = Math.floor((x0 + y0) / (4 * t)) - 1, k1 = Math.ceil((x1 + y1) / (4 * t)) + 1;
              for (let k = k0; k <= k1; k++) { const pl = clipHP(clipHP(box, -1, -1, -4 * t * k), 1, 1, 4 * t * k + 2 * t); if (pl.length > 2) g.poly(pl, null, true, r[2]); }
            });
          });
        });

      /* ---------- 601 gingham ---------- */
      defTemplate(601, 'gingham', 'Gingham', CAT,
        'A Malay name for a cloth of the English and Indian cotton mills of the 1700s: an even check of one colour on white, darkest where the stripes cross. Choose the colour and check size; prints in colour or as a colouring grid.',
        [pCol('ghCol', 'Colour', '#2f5597'), pCol('ghBg', 'Background', '#ffffff'), pLen('ghSize', 'Check size', 8, 2, 40, 0.5), pBool('ghGuide', 'Colouring grid: dots in the darkest squares', true), ...COLOURING],
        (g, P, A) => {
          const s = Math.max(2, +P.ghSize || 8), nx = Math.ceil(A.w / s), ny = Math.ceil(A.h / s), c = hx(P.ghCol), tint = mix(c, P.ghBg || '#ffffff', 0.55);
          return allOver(g, P, A, P.ghBg || '#ffffff', L => {
            if (L.out) {
              const segs = [];
              for (let i = 1; i < nx; i++) segs.push([A.x + i * s, A.y, A.x + i * s, A.y + A.h]);
              for (let j = 1; j < ny; j++) segs.push([A.x, A.y + j * s, A.x + A.w, A.y + j * s]);
              g.lines(segs, L.OL);
              if (P.ghGuide) { const d = []; for (let i = 1; i < nx; i += 2) for (let j = 1; j < ny; j += 2) d.push([A.x + (i + 0.5) * s, A.y + (j + 0.5) * s]); g.dots(d, Math.min(0.8, s * 0.08), '#9a9a9a'); }
              return;
            }
            for (let i = 1; i < nx; i += 2) g.fillRect(A.x + i * s, A.y, s, A.h, tint);
            for (let j = 1; j < ny; j += 2) g.fillRect(A.x, A.y + j * s, A.w, s, tint);
            for (let i = 1; i < nx; i += 2) for (let j = 1; j < ny; j += 2) g.fillRect(A.x + i * s, A.y + j * s, s, s, c);
          });
        });

      /* ---------- 602 houndstooth ---------- */
      defTemplate(602, 'houndstooth', 'Houndstooth', CAT,
        'From the Scottish Lowlands, 1800s: four dark and four light threads each way, woven in a 2/2 twill, make the broken check of four-pointed teeth. Choose the tooth size and colours.',
        [pLen('htSize', 'Tooth size (one repeat)', 16, 5, 80, 0.5), pCol('htDark', 'Dark colour', '#2b2620'), pCol('htLight', 'Light colour', '#f1e9d6'), ...COLOURING],
        (g, P, A) => {
          const t = Math.max(0.6, (+P.htSize || 16) / 8), D = hx(P.htDark), Lc = hx(P.htLight);
          return allOver(g, P, A, Lc, L => twill(g, L, A, t, k => ((k % 8) < 4 ? D : Lc)));
        });

      /* ---------- 603 Glen check ---------- */
      defTemplate(603, 'glen-check', 'Glen check (Prince of Wales)', CAT,
        'From Glen Urquhart, Scotland, 1800s: blocks of houndstooth alternate with blocks of fine two-and-two check, crossed by a coloured overcheck. Choose the block size, thread width and overcheck colour.',
        [pSel('gcBlock', 'Block size', '16', [['16', 'Small (16 threads)'], ['24', 'Large (24 threads)']]), pLen('gcThread', 'Thread width', 1.1, 0.6, 4, 0.05),
          pCol('gcDark', 'Dark colour', '#36332e'), pCol('gcLight', 'Light colour', '#ece6d8'), pBool('gcOver', 'Overcheck', true), pCol('gcOverCol', 'Overcheck colour', '#2f5597'), ...COLOURING],
        (g, P, A) => {
          const B = +P.gcBlock || 16, t = Math.max(0.6, +P.gcThread || 1.1), D = hx(P.gcDark), Lc = hx(P.gcLight), O = hx(P.gcOverCol), oc = B + Math.round(B * 0.6);
          const T = k => { const u = ((k % (2 * B)) + 2 * B) % (2 * B); if (P.gcOver && (u === oc || u === oc + 1)) return O; return u < B ? ((u % 8) < 4 ? D : Lc) : (((u - B) % 4) < 2 ? D : Lc); };
          return allOver(g, P, A, Lc, L => twill(g, L, A, t, T));
        });

      /* ---------- 604 argyle ---------- */
      defTemplate(604, 'argyle', 'Argyle', CAT,
        'From the Clan Campbell of Argyll, Scotland, and its knitwear: rows of diamonds in two colours on a third, crossed by thin diagonal overcheck lines. Choose the diamond shape, colours and line style.',
        [pLen('agW', 'Diamond width', 30, 8, 120, 1), pLen('agH', 'Diamond height', 44, 8, 180, 1), pCol('agA', 'Colour 1', '#9c2f1e'), pCol('agB', 'Colour 2', '#2f5d3a'), pCol('agBg', 'Background', '#e9dcc0'),
          pSel('agLine', 'Overcheck lines', 'dashed', [['dashed', 'Dashed'], ['solid', 'Solid'], ['none', 'None']]), pCol('agLineCol', 'Line colour', '#f6efdc'), ...COLOURING],
        (g, P, A) => {
          const w = Math.max(4, +P.agW || 30), h = Math.max(4, +P.agH || 44), x0 = A.x + A.w / 2, y0 = A.y + A.h / 2;
          return allOver(g, P, A, P.agBg, L => {
            const ni = Math.ceil(A.w / w / 2) + 2, nj = Math.ceil(A.h / h / 2) + 2;
            for (let j = -nj; j <= nj; j++) for (let i = -ni; i <= ni; i++) {
              const cx = x0 + i * w, cy = y0 + j * h;
              L.fill([[cx, cy - h / 2], [cx + w / 2, cy], [cx, cy + h / 2], [cx - w / 2, cy]], ((i + j) % 2 + 2) % 2 ? P.agB : P.agA);
            }
            if (L.out) { // the background diamonds are regions too: their edges are the coloured diamonds' edges
              for (let j = -nj; j <= nj; j++) for (let i = -ni; i <= ni; i++) { const cx = x0 + (i + 0.5) * w, cy = y0 + (j + 0.5) * h; g.poly([[cx, cy - h / 2], [cx + w / 2, cy], [cx, cy + h / 2], [cx - w / 2, cy]], L.OL, true); }
            }
            if (P.agLine !== 'none') {
              // lines along the diamonds' edges, through every diamond's centre
              const segs = [], R = (A.w + A.h) / Math.min(w, h) + 2, KK = Math.ceil((A.w / 2 + A.h / 2 * w / h) / w) + 2;
              for (let k = -KK; k <= KK; k++) { const px = x0 + k * w; segs.push([px - R * w, y0 - R * h, px + R * w, y0 + R * h], [px + R * w, y0 - R * h, px - R * w, y0 + R * h]); }
              L.lines(segs, P.agLineCol, Math.max(0.4, w * 0.025), { dash: P.agLine === 'dashed' ? [3, 2] : null, cap: 'butt' });
            }
          });
        });

      /* ---------- 605 herringbone ---------- */
      defTemplate(605, 'herringbone', 'Herringbone twill', CAT,
        'Woven since Roman and Celtic times, and in tweed: columns of short slanted twill lines that reverse direction each column, like a fish skeleton. Choose the column width, slant and colours.',
        [pLen('hbCol', 'Column width', 12, 3, 60, 0.5), pLen('hbPitch', 'Line spacing', 4, 1.2, 20, 0.1), pDeg('hbSlant', 'Slant', 22, 5, 60, 1), pBool('hbBreak', 'Broken (columns offset by half a line)', true),
          pCol('hbDark', 'Dark colour', '#4a4238'), pCol('hbLight', 'Light colour', '#d9d0bf'), ...COLOURING],
        (g, P, A) => {
          const cw = Math.max(2, +P.hbCol || 12), p = Math.max(1, +P.hbPitch || 4), rise = cw * Math.tan((+P.hbSlant || 22) * DEG), t = p / 2;
          return allOver(g, P, A, P.hbLight, L => {
            for (let k = 0; k * cw < A.w + cw; k++) {
              const x0 = A.x + k * cw, x1 = x0 + cw, d = k % 2 ? rise : -rise, off = P.hbBreak && k % 2 ? p / 2 : 0;
              for (let y = A.y - Math.abs(rise) - p + off; y < A.y + A.h + Math.abs(rise) + p; y += p) L.fill([[x0, y], [x1, y + d], [x1, y + d + t], [x0, y + t]], P.hbDark);
            }
          });
        });

      /* ---------- 606 basketweave ---------- */
      defTemplate(606, 'basketweave', 'Basketweave', CAT,
        'Basketry and weaving worldwide: blocks of parallel strands that turn a quarter turn from block to block, going over and under. Choose the block size, strands per block and colours.',
        [pLen('bwBlock', 'Block size', 16, 5, 60, 0.5), pInt('bwN', 'Strands per block', 3, 1, 8), pCol('bwA', 'Strand colour (across)', '#dcb878'), pCol('bwB', 'Strand colour (down)', '#cfa865'), pCol('bwBg', 'Gap colour', '#5e4022'), ...COLOURING],
        (g, P, A) => {
          const B = Math.max(3, +P.bwBlock || 16), n = Math.max(1, Math.round(+P.bwN || 3)), gap = B * 0.05, sw = (B - gap * (n + 1)) / n, edge = { c: shade(P.bwA, -0.35), w: Math.min(0.5, B * 0.03), join: 'round' };
          return allOver(g, P, A, P.bwBg, L => {
            for (let i = 0; i * B < A.w; i++) for (let j = 0; j * B < A.h; j++) {
              const x = A.x + i * B, y = A.y + j * B, hor = (i + j) % 2 === 0;
              for (let k = 0; k < n; k++) {
                const o = gap + k * (sw + gap);
                if (hor) { L.rect(x + gap / 2, y + o, B - gap, sw, P.bwA, edge); if (!L.out) { g.fillRect(x + gap / 2, y + o, B * 0.08, sw, shade(P.bwA, -0.25)); g.fillRect(x + B - gap / 2 - B * 0.08, y + o, B * 0.08, sw, shade(P.bwA, -0.25)); } }
                else { L.rect(x + o, y + gap / 2, sw, B - gap, P.bwB, edge); if (!L.out) { g.fillRect(x + o, y + gap / 2, sw, B * 0.08, shade(P.bwB, -0.25)); g.fillRect(x + o, y + B - gap / 2 - B * 0.08, sw, B * 0.08, shade(P.bwB, -0.25)); } }
              }
            }
          });
        });

      /* ---------- 607 weaving draft worked out from a threading and treadling, or blank draft paper (No. 94 until V10) ---------- */
      const lifts = (tie, n, t, sh) => {
        if (tie === 'plain') return sh % 2 === t % 2;
        const up = tie === 'twill13' ? 1 : tie === 'twill31' ? n - 1 : Math.max(1, Math.floor(n / 2));
        return ((sh - t) % n + n) % n < up;
      };
      const wdSheet = Object.assign(pSel('wdSheet', 'Drawdown', 'filled', [['filled', 'Filled in (the cloth)'], ['blank', 'Blank to work out, with an answer page'], ['paper', 'Plain draft paper']]), { rebuild: true });
      defTemplate(607, 'weaving-draft-pattern', 'Weaving draft (drawdown)', CAT,
        'Handweaving notation of Europe and North America: the threading, tie-up and treadling, and the drawdown that shows the cloth. Type the threading and treadling and see the cloth appear, or print the drawdown blank for pupils to work out, with an answer page. It also prints plain draft paper for up to 16 shafts.',
        HEAD('Weaving draft').map(p => Object.assign(p, { show: P => P.wdSheet !== 'paper' })).concat([wdSheet], [pInt('wdShafts', 'Shafts', 4, 2, 8), pText('wdThread', 'Threading (shaft numbers, repeated)', '123432'), pText('wdTread', 'Treadling (treadle numbers, repeated)', '123432'),
          pSel('wdTie', 'Tie-up', 'twill22', [['twill22', 'Even twill (half the shafts up)'], ['twill13', 'Weft-faced twill (one shaft up)'], ['twill31', 'Warp-faced twill (one shaft down)'], ['plain', 'Plain weave (two treadles)']]),
          pLen('wdCell', 'Square size', 4.5, 2.5, 10, 0.5), pCol('wdWarp', 'Warp colour (threads up)', '#2b2620'), pCol('wdWeft', 'Weft colour', '#e8d9b5')].map(p => Object.assign(p, { show: P => P.wdSheet !== 'paper' })),
          LENT.draft.params.map(p => Object.assign(p, { show: P => P.wdSheet === 'paper' }))),
        (g, P, A0, local, { pageIdx }) => {
          if (P.wdSheet === 'paper') return LENT.draft.draw(g, P, A0);
          const key = P.wdSheet === 'blank' && pageIdx % 2 === 1, B = top(g, P, A0, key ? '(answer key)' : '');
          const n = Math.max(2, Math.min(8, Math.round(+P.wdShafts || 4))), tie = P.wdTie, Tn = tie === 'plain' ? 2 : n, s = Math.max(2, +P.wdCell || 4.5);
          const seq = (txt, max) => { const a = String(txt || '').split('').filter(ch => /[1-9]/.test(ch)).map(Number).filter(v => v <= max).map(v => v - 1); return a.length ? a : Array.from({ length: max }, (_, i) => i); };
          const thr = seq(P.wdThread, n), trd = seq(P.wdTread, Tn), lab = 5;
          const ends = Math.max(4, Math.floor((B.w - Tn * s - s) / s)), picks = Math.max(4, Math.floor((B.h - 2 * lab - n * s - s) / s));
          const x0 = B.x, yT = B.y + lab, xR = x0 + ends * s + s, yD = yT + n * s + s, grey = { c: '#8a8a8a', w: 0.15 }, heavy = { c: '#444444', w: 0.35 };
          const box = (x, y, nx, ny) => { const segs = []; for (let i = 0; i <= nx; i++) segs.push([x + i * s, y, x + i * s, y + ny * s]); for (let j = 0; j <= ny; j++) segs.push([x, y + j * s, x + nx * s, y + j * s]); g.lines(segs, grey); g.rect(x, y, nx * s, ny * s, heavy); };
          const mark = (x, y, col) => g.fillRect(x + s * 0.12, y + s * 0.12, s * 0.76, s * 0.76, col);
          g.layer('Draft', () => {
            box(x0, yT, ends, n); box(xR, yT, Tn, n); box(xR, yD, Tn, picks); box(x0, yD, ends, picks);
            // shaft 1 is the bottom row of the threading and tie-up
            for (let e = 0; e < ends; e++) mark(x0 + e * s, yT + (n - 1 - thr[e % thr.length]) * s, K);
            for (let t = 0; t < Tn; t++) for (let sh = 0; sh < n; sh++) if (lifts(tie, n, t, sh)) mark(xR + t * s, yT + (n - 1 - sh) * s, K);
            for (let p = 0; p < picks; p++) mark(xR + trd[p % trd.length] * s, yD + p * s, K);
            if (P.wdSheet !== 'blank' || key) {
              const W = hx(P.wdWarp), F = hx(P.wdWeft);
              for (let p = 0; p < picks; p++) for (let e = 0; e < ends; e++) g.fillRect(x0 + e * s + 0.08, yD + p * s + 0.08, s - 0.16, s - 0.16, lifts(tie, n, trd[p % trd.length], thr[e % thr.length]) ? W : F);
            }
            const ts = 3.2;
            g.text('Threading', x0, yT - 1.5, { size: ts, bold: true, c: P.textCol });
            g.text('Tie-up', xR, yT - 1.5, { size: ts, bold: true, c: P.textCol });
            g.text('Drawdown', x0, yD + picks * s + 4.2, { size: ts, bold: true, c: P.textCol });
            g.text('Treadling', xR + Tn * s, yD + picks * s + 4.2, { size: ts, bold: true, c: P.textCol, align: 'right' });
          });
          return '';
        }, { pages: P => (P.wdSheet === 'blank' ? 2 : 1) });

      /* ---------- 608 ikat ---------- */
      defTemplate(608, 'ikat', 'Ikat', CAT,
        'From Indonesia, Central Asia, India, Japan and Latin America: the threads are tie-dyed before weaving, so the motifs have soft, feathered edges. Choose the motif, its size, the colours and how much the edges blur.',
        [pSel('ikMotif', 'Motif', 'diamond', [['diamond', 'Diamonds'], ['oval', 'Ovals'], ['arrow', 'Arrowheads']]), pLen('ikW', 'Motif width', 40, 12, 150, 1), pLen('ikH', 'Motif height', 56, 12, 200, 1),
          pLen('ikBlur', 'Feathered edges (blur)', 1.6, 0, 8, 0.1), pLen('ikThread', 'Thread width', 1.4, 0.5, 4, 0.1),
          pCol('ikBg', 'Background', '#23305e'), pCol('ikA', 'Colour 1', '#9c2f1e'), pCol('ikB', 'Colour 2', '#f1e3c2'), pCol('ikC', 'Centre colour', '#e0b83a'), SEED, ...COLOURING],
        (g, P, A) => {
          const r = rngOf(P, 8), W = Math.max(8, +P.ikW || 40), H = Math.max(8, +P.ikH || 56), t = Math.max(0.4, +P.ikThread || 1.4), blur = Math.max(0, +P.ikBlur || 0);
          const nT = Math.ceil(A.w / t) + 1, jit = [], noise = [];
          for (let i = 0; i < nT; i++) { jit.push((r() - 0.5) * 2 * blur); noise.push([(r() - 0.5) * blur * 0.6, (r() - 0.5) * blur * 0.6]); }
          const hw = W * 0.42, hh = H * 0.45;
          const half = (dx, d) => { // half height of the motif at level d (1 = outside edge), dx from the centre line
            const u = Math.abs(dx) / hw;
            if (P.ikMotif === 'oval') return u < d ? hh * Math.sqrt(d * d - u * u) : -1;
            return u < d ? hh * (d - u) : -1;
          };
          const levels = [[1, P.ikA], [0.74, P.ikB], [0.5, P.ikA], [0.26, P.ikC]];
          return allOver(g, P, A, P.ikBg, L => {
            for (let m = -1; m * W < A.w + W; m++) {
              const cx = A.x + (m + 0.5) * W, yo = m % 2 ? H / 2 : 0;
              // light warp stripes between the motif columns
              L.rect(cx + W / 2 - W * 0.03, A.y - 1, W * 0.06, A.h + 2, P.ikB);
              for (let nrow = -1; nrow * H < A.h + H; nrow++) {
                const cy = A.y + nrow * H + yo;
                levels.forEach(([d, col]) => {
                  const topE = [], botE = [];
                  for (let i = Math.max(0, Math.floor((cx - hw - A.x) / t)); i < nT && A.x + i * t < cx + hw; i++) {
                    const xl = A.x + i * t, xr = xl + t, h = half(xl + t / 2 - cx, d);
                    if (h <= 0) continue;
                    const lift = P.ikMotif === 'arrow' ? -hh * 0.6 * (1 - Math.abs(xl + t / 2 - cx) / hw) : 0;
                    const y1 = cy + lift - h + jit[i] + noise[i][0], y2 = cy + lift + h * (P.ikMotif === 'arrow' ? 0.45 : 1) + jit[i] + noise[i][1];
                    topE.push([xl, y1], [xr, y1]); botE.unshift([xl, y2], [xr, y2]);
                  }
                  if (topE.length > 1) L.fill(topE.concat(botE), col);
                });
              }
            }
          });
        });

      /* ---------- knitting and stitch charts: cells in colour, or a grid with a symbol in each stitch to colour ---------- */
      const CHART_LOOK = pSel('chLook', 'Chart', 'colour', [['colour', 'In colour'], ['symbols', 'Grid with symbols, to colour or knit from']]);
      // one symbol shape per colour number, drawn in a cell of size s at (x, y)
      function symbol(g, k, x, y, s, col) {
        const c = x + s / 2, m = y + s / 2, q = s * 0.28, o = { c: col || K, w: Math.max(0.25, s * 0.09), cap: 'round', join: 'round' };
        switch (k % 7) {
          case 0: g.lines([[c - q, m - q, c + q, m + q], [c + q, m - q, c - q, m + q]], o); break;
          case 1: g.dots([[c, m]], q * 0.8, col || K); break;
          case 2: g.circle(c, m, q, o); break;
          case 3: g.poly([[c, m - q], [c + q, m + q * 0.8], [c - q, m + q * 0.8]], o, true); break;
          case 4: g.rect(c - q * 0.85, m - q * 0.85, q * 1.7, q * 1.7, o); break;
          case 5: g.poly([[c, m - q], [c + q, m], [c, m + q], [c - q, m]], o, true); break;
          default: g.lines([[c - q, m + q, c + q, m - q]], o);
        }
      }
      // a chart of cells: colOf(i, j) gives [colour, symbol number] or null for the background
      function chart(g, P, X, nx, ny, s, colOf, bgOf, gridCol) {
        const sym = P.chLook === 'symbols';
        g.layer('Chart', () => {
          if (!sym) {
            cellGrid(g, { out: false }, X.x, X.y, nx, ny, s, s, (i, j) => { const c = colOf(i, j); return c ? c[0] : bgOf(j); });
          } else {
            for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const c = colOf(i, j); if (c) symbol(g, c[1], X.x + i * s, X.y + j * s, s); }
          }
          const thin = [], bold = [];
          for (let i = 0; i <= nx; i++) ((sym && i % 10 === 0) ? bold : thin).push([X.x + i * s, X.y, X.x + i * s, X.y + ny * s]);
          for (let j = 0; j <= ny; j++) ((sym && (ny - j) % 10 === 0) ? bold : thin).push([X.x, X.y + j * s, X.x + nx * s, X.y + j * s]);
          g.lines(thin, { c: sym ? '#8a8a8a' : (gridCol || '#ffffff'), w: sym ? 0.15 : 0.12, abs: true });
          if (bold.length) g.lines(bold, { c: '#333333', w: 0.3, abs: true });
          g.rect(X.x, X.y, nx * s, ny * s, { c: '#333333', w: 0.3, abs: true });
        });
      }

      /* ---------- 609 Fair Isle chart (234 is blank chart paper) ---------- */
      const FI_PEERIE = [['0010', '0111', '0010'], ['1010', '0101'], ['001000', '010100', '100010'], ['1000', '1100', '1000'], ['010010', '111111', '010010'], ['100', '010', '100']];
      const FI_BIG = [
        ['00010000', '00111000', '01101100', '11000110', '01101100', '00111000', '00010000'],
        ['001100001001', '010010000110', '100001000110', '100001000110', '010010000110', '001100001001'],
        ['000010000000', '000111000000', '001101100000', '011010110000', '110111011000', '011010110000', '001101100000', '000111000000', '000010000000'],
        ['10000010', '01000100', '00101000', '00010000', '00101000', '01000100', '10000010']
      ];
      defTemplate(609, 'fair-isle-pattern', 'Fair Isle knitting chart', CAT,
        'From Fair Isle, Shetland, Scotland: bands of small motifs on a stitch grid, with only two colours in any row and the background shading band by band. Choose the bands and colours; prints as a chart to colour or knit from. (Template 234 is blank chart paper.)',
        [pSel('fiBands', 'Bands', 'mixed', [['mixed', 'Small (peerie) and large (OXO) bands'], ['peerie', 'Small (peerie) bands only'], ['big', 'Large bands with borders']]), pLen('fiCell', 'Stitch size', 4, 2, 10, 0.5),
          pCol('fiBg', 'Background', '#f1e3c2'), pCol('fiShade', 'Background shading of large bands', '#e0b83a'), pCol('fiA', 'Colour 1', '#9c2f1e'), pCol('fiB', 'Colour 2', '#23305e'), pCol('fiC', 'Colour 3', '#2f5d3a'), CHART_LOOK, SEED],
        (g, P, A) => {
          const r = rngOf(P, 9), s = Math.max(2, +P.fiCell || 4), nx = Math.floor(A.w / s), ny = Math.floor(A.h / s), X = { x: A.x + (A.w - nx * s) / 2, y: A.y + (A.h - ny * s) / 2 };
          const cols = [[hx(P.fiA), 0], [hx(P.fiB), 1], [hx(P.fiC), 2]], bg = hx(P.fiBg), rows = [];
          const add = (band, big) => { const c = pick(r, cols); band.forEach((row, j) => rows.push({ row, c, bg: big ? mix(bg, P.fiShade, 1 - Math.abs(2 * (j + 0.5) / band.length - 1)) : bg })); };
          const sep = () => { rows.push({ row: '0', c: cols[1], bg }); rows.push({ row: '1', c: cols[1], bg }); rows.push({ row: '0', c: cols[1], bg }); };
          let k = 0;
          while (rows.length < ny && k < 200) {
            const big = P.fiBands === 'big' || (P.fiBands === 'mixed' && k % 2 === 1);
            if (P.fiBands === 'big' && k % 2 === 1) add(pick(r, FI_PEERIE), false); else add(big ? pick(r, FI_BIG) : pick(r, FI_PEERIE), big);
            sep(); k++;
          }
          const ci = Math.floor(nx / 2);
          return chart(g, P, X, nx, ny, s, (i, j) => { const R = rows[j]; const rep = R.row.length, ch = R.row[(((i - ci + Math.floor(rep / 2)) % rep) + rep) % rep]; return ch === '1' ? R.c : null; }, j => rows[j].bg) || '';
        });

      /* ---------- 610 Selbu star ---------- */
      defTemplate(610, 'selbu-star', 'Selbu star', CAT,
        'From Selbu, Norway, mid-1800s: the eight-petal knitting star (Selburose) charted stitch by stitch, with scattered single stitches (lice) around it. Choose one large star or a repeat, the star size and colours; prints as a chart.',
        [pSel('sbLayout', 'Layout', 'one', [['one', 'One large star'], ['repeat', 'Stars all over']]), pInt('sbArm', 'Petal length (stitches)', 6, 3, 14), pInt('sbLice', 'Lice every (stitches, 0 = none)', 4, 0, 10),
          pLen('sbCell', 'Stitch size (stars all over)', 3.5, 2, 10, 0.5), pCol('sbStar', 'Star colour', '#9c2f1e'), pCol('sbLiceCol', 'Lice colour', '#23305e'), pCol('sbBg', 'Background', '#f6efdc'), CHART_LOOK],
        (g, P, A) => {
          const k = Math.max(2, Math.round(+P.sbArm || 6)), span = 4 * k + 1, li = Math.max(0, Math.round(+P.sbLice || 0)), pad = 3;
          let s, period;
          if (P.sbLayout === 'repeat') { s = Math.max(2, +P.sbCell || 3.5); period = span + 2 * pad; }
          else { period = span + 2 * pad + 2 * Math.max(2, li); s = Math.min(12, A.w / period, A.h / period); }
          const nx = Math.max(1, Math.floor(A.w / s)), ny = Math.max(1, Math.floor(A.h / s));
          const X = { x: A.x + (A.w - nx * s) / 2, y: A.y + (A.h - ny * s) / 2 }, star = [hx(P.sbStar), 0], lice = [hx(P.sbLiceCol), 1], bg = hx(P.sbBg);
          const cx = Math.floor(nx / 2), cy = Math.floor(ny / 2);
          return chart(g, P, X, nx, ny, s, (i, j) => {
            let u = i - cx, v = j - cy;
            if (P.sbLayout === 'repeat') { u = ((u + Math.floor(period / 2)) % period + period) % period - Math.floor(period / 2); v = ((v + Math.floor(period / 2)) % period + period) % period - Math.floor(period / 2); }
            const x = Math.abs(u), y = Math.abs(v), a = Math.max(x, y), b = Math.min(x, y);
            const inStar = b <= k && a <= b + k, gap = (b === 0 || a === b) && a > 0;
            if ((inStar && !gap && a > 0) || a === 0) return star;
            if (li && !(b <= k + 1 && a <= b + k + 1) && ((j - cy) % li === 0) && ((i - cx + (Math.abs(Math.round((j - cy) / li)) % 2 ? Math.floor(li / 2) : 0)) % li === 0)) return lice;
            return null;
          }, () => bg) || '';
        });

      /* ---------- 611 cross-stitch motifs (88 is the blank grid) ---------- */
      const CS_COLS = { R: '#b8233a', P: '#e07a8a', Y: '#e0b83a', G: '#2f6b35', L: '#6fa043', B: '#2f4f8a', S: '#7fb3d9', N: '#7a4a24', K: '#222222', O: '#e0782a', V: '#7a4a9a' };
      const CS_MOTIFS = {
        flower: (i, j) => { // 21 × 21
          const x = i + 0.5, y = j + 0.5, d = (a, b) => Math.hypot(x - a, y - b);
          if (d(10.5, 7.5) < 1.9) return 'Y';
          for (const [ox, oy] of [[3.6, 0], [-3.6, 0], [0, 3.6], [0, -3.6], [2.6, 2.6], [-2.6, 2.6], [2.6, -2.6], [-2.6, -2.6]]) { const e = d(10.5 + ox, 7.5 + oy); if (e < 1.2) return 'P'; if (e < 2.1) return 'R'; }
          if (i === 10 && j >= 12 && j <= 18) return 'G';
          if ((j === 14 && (i === 8 || i === 9)) || (j === 13 && i === 7) || (j === 15 && (i === 11 || i === 12)) || (j === 14 && i === 13)) return 'L';
          return null;
        },
        heart: (i, j) => { const x = (i - 10) / 8, y = -(j - 9) / 8; const v = Math.pow(x * x + y * y - 1, 3) - x * x * y * y * y; if (v > 0) return null; return (Math.hypot(x + 0.45, y - 0.45) < 0.25) ? 'P' : 'R'; },
        tree: (i, j) => {
          const c = 10, w = [1, 2, 3, 2, 3, 4, 5, 3, 4, 5, 6, 7];
          if (j === 0 && i === c) return 'Y';
          if (j >= 1 && j <= 12 && Math.abs(i - c) < w[j - 1]) return ((i + j) % 5 === 0 && j > 3) ? 'R' : 'G';
          if (j > 12 && j <= 15 && Math.abs(i - c) <= 1) return 'N';
          return null;
        },
        star: (i, j) => { const x = Math.abs(i - 10), y = Math.abs(j - 10), a = Math.max(x, y), b = Math.min(x, y); if (a === 0) return 'Y'; if (b <= 3 && a <= b + 6 && !(a === b)) return (a + b) % 2 ? 'B' : 'S'; if (a === b && a <= 4) return 'Y'; return null; }
      };
      defTemplate(611, 'cross-stitch-pattern', 'Cross-stitch motifs', CAT,
        'Folk embroidery worldwide: X stitches on an aida grid making a small motif over a border. Choose a motif or type your own; prints as a stitching chart or as a grid with symbols to colour. (Template 88 is the blank grid.)',
        [pSel('csMotif', 'Motif', 'flower', [['flower', 'Flower'], ['heart', 'Heart'], ['tree', 'Tree'], ['star', 'Star'], ['own', 'My own (typed below)']]),
          Object.assign(pText('csOwn', 'My own motif: rows split by /, 0 for a gap, 1 red, 2 pink, 3 yellow, 4 green, 5 light green, 6 blue, 7 sky blue, 8 brown, 9 black', '0110110/1111111/1111111/0111110/0011100/0001000'), { multi: true }),
          pSel('csLayout', 'Layout', 'rows', [['one', 'One motif, large'], ['rows', 'Rows of motifs with borders']]), pLen('csCell', 'Stitch size', 3, 1.5, 12, 0.1), CHART_LOOK],
        (g, P, A) => {
          let grid, mw, mh;
          if (P.csMotif === 'own') {
            const rows = String(P.csOwn || '').split(/[\/\n]+/).map(s => s.trim()).filter(Boolean).slice(0, 80), DIG = '0RPYGLBSNK';
            mh = Math.max(1, rows.length); mw = Math.max(1, ...rows.map(x => x.length)); grid = (i, j) => { const ch = DIG[+((rows[j] || '')[i])] || ''; return CS_COLS[ch] ? ch : null; };
          } else { grid = CS_MOTIFS[P.csMotif] || CS_MOTIFS.flower; mw = 21; mh = P.csMotif === 'flower' ? 19 : 21; }
          const keys = Object.keys(CS_COLS), symOf = ch => keys.indexOf(ch), sym = P.chLook === 'symbols';
          const keyH = sym ? 10 : 0, B = { x: A.x, y: A.y, w: A.w, h: A.h - keyH };
          const border = i => (i % 4 === 2 ? 'B' : null), border2 = i => (i % 4 !== 0 ? 'B' : null);
          let s = Math.max(1, +P.csCell || 3), at;
          if (P.csLayout === 'one') { s = Math.max(s, Math.min(B.w / (mw + 6), B.h / (mh + 10))); }
          const nx = Math.floor(B.w / s), ny = Math.floor(B.h / s), X = { x: B.x + (B.w - nx * s) / 2, y: B.y + (B.h - ny * s) / 2 };
          if (P.csLayout === 'one') {
            const ox = Math.floor((nx - mw) / 2), oy = Math.floor((ny - mh - 4) / 2);
            at = (i, j) => { if (j === oy + mh + 1) return border(i); if (j === oy + mh + 2) return border2(i); if (j === oy + mh + 3) return border(i); return grid(i - ox, j - oy); };
          } else {
            const pw = mw + 3, ph = mh + 6, cols = Math.max(1, Math.floor(nx / pw)), ox = Math.floor((nx - cols * pw) / 2) + 1;
            at = (i, j) => {
              const jj = ((j % ph) + ph) % ph;
              if (jj === mh + 2) return border(i); if (jj === mh + 3) return border2(i); if (jj === mh + 4) return border(i);
              const ii = i - ox; if (ii < 0 || ii >= cols * pw) return null;
              return grid(ii % pw, jj - 1);
            };
          }
          const used = new Set();
          g.layer('Stitches', () => {
            if (!sym) g.fillRect(X.x, X.y, nx * s, ny * s, '#f6f0e0');
            const thin = []; for (let i = 0; i <= nx; i++) thin.push([X.x + i * s, X.y, X.x + i * s, X.y + ny * s]); for (let j = 0; j <= ny; j++) thin.push([X.x, X.y + j * s, X.x + nx * s, X.y + j * s]);
            g.lines(thin, { c: sym ? '#8a8a8a' : '#d9ccae', w: 0.15, abs: true });
            if (sym) { const bold = []; for (let i = 0; i <= nx; i += 10) bold.push([X.x + i * s, X.y, X.x + i * s, X.y + ny * s]); for (let j = 0; j <= ny; j += 10) bold.push([X.x, X.y + j * s, X.x + nx * s, X.y + j * s]); g.lines(bold, { c: '#333333', w: 0.3, abs: true }); }
            const byCol = {};
            for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
              const ch = at(i, j); if (!ch || !CS_COLS[ch]) continue; used.add(ch);
              if (sym) { symbol(g, symOf(ch), X.x + i * s, X.y + j * s, s); continue; }
              const x = X.x + i * s, y = X.y + j * s, p = s * 0.16;
              (byCol[ch] = byCol[ch] || []).push([x + p, y + p, x + s - p, y + s - p], [x + s - p, y + p, x + p, y + s - p]);
            }
            Object.keys(byCol).forEach(ch => g.lines(byCol[ch], { c: CS_COLS[ch], w: s * 0.26, cap: 'round', abs: true }));
            g.rect(X.x, X.y, nx * s, ny * s, { c: '#333333', w: 0.3, abs: true });
          });
          if (sym) g.layer('Key', () => {
            let x = A.x; const y = A.y + A.h - 7;
            [...used].forEach(ch => { const q = 6; g.rect(x, y, q, q, { c: '#333333', w: 0.25 }); symbol(g, symOf(ch), x, y, q); g.rect(x + q + 1, y, q, q, { c: '#333333', w: 0.25 }, CS_COLS[ch]); x += 2 * q + 5; });
          });
          return '';
        });

      /* ---------- 612 polka dots ---------- */
      defTemplate(612, 'polka-dots', 'Polka dots', CAT,
        'European fashion of the 1800s: even dots on an offset or square grid. Choose the dot size, spacing and colours.',
        [pLen('pdSize', 'Dot diameter', 8, 1, 60, 0.5), pLen('pdSpace', 'Spacing', 18, 2, 120, 0.5), pSel('pdGrid', 'Grid', 'offset', [['offset', 'Offset rows'], ['square', 'Square rows']]),
          pCol('pdDot', 'Dot colour', '#fdfaf2'), pCol('pdBg', 'Background', '#9c2f1e'), ...COLOURING],
        (g, P, A) => {
          const sp = Math.max(1.5, +P.pdSpace || 18), rr = Math.min(sp * 0.49, (+P.pdSize || 8) / 2), off = P.pdGrid !== 'square', vs = off ? sp * 0.866 : sp;
          return allOver(g, P, A, P.pdBg, L => {
            for (let j = -1; j * vs < A.h + vs; j++) for (let i = -1; i * sp < A.w + sp; i++) L.circle(A.x + sp / 2 + i * sp + (off && j % 2 ? sp / 2 : 0), A.y + sp / 2 + j * vs, rr, P.pdDot);
          });
        });

      /* ---------- 613 paisley ---------- */
      const BOTEH = 'M6,-15 C0,-12 -9,-5 -9,4 C-9,11 -4,14 1,14 C6,14 9,10 9,5 C9,0 5,-2 4,-6 C3,-10 5,-13 6,-15Z';
      defTemplate(613, 'paisley', 'Paisley (boteh)', CAT,
        'From Persia and Kashmir, named after Paisley in Scotland: the curved teardrop boteh with inner curls and a beaded edge, repeated in rows. Choose the size, spacing and colours; prints well as a colouring sheet.',
        [pLen('pzSize', 'Motif height', 40, 12, 160, 1), pNum('pzSpace', 'Spacing', 1.15, 0.9, 2.5, 0.05, '×'), pCol('pzBg', 'Background', '#7d2418'), pCol('pzBody', 'Body colour', '#f1e3c2'),
          pCol('pzInner', 'Inner colour', '#e0b83a'), pCol('pzEye', 'Eye colour', '#9c2f1e'), pCol('pzLine', 'Line colour', '#23305e'), ...COLOURING],
        (g, P, A) => {
          const k = Math.max(0.3, (+P.pzSize || 40) / 30), body = pathPts(BOTEH, 8)[0], step = 34 * k * Math.max(0.9, +P.pzSpace || 1.15);
          const outer = body.map(p => [p[0] * 1.22, 4.5 + (p[1] - 4.5) * 1.22]), inner = body.map(p => [p[0] * 0.62, 5 + (p[1] - 5) * 0.62]);
          const beads = []; { let acc = 0; for (let i = 1; i < outer.length; i++) { const p = outer[i - 1], q = outer[i], d = Math.hypot(q[0] - p[0], q[1] - p[1]); acc += d; if (acc > 2.4) { beads.push(q); acc = 0; } } }
          const curl = pathPts('M4.5,-10 C1.5,-8 0.5,-3.5 3.2,-2.2 C5,-1.4 6,-3.6 4.4,-4.2', 6)[0], vein = pathPts('M-5,4 C-5,-1 -2,-4 1,-5', 6)[0];
          return allOver(g, P, A, P.pzBg, L => {
            const lw = Math.max(0.3, 0.8 * k * 0.4);
            for (let j = -1; j * step < A.h + step; j++) for (let i = -1; i * step < A.w + step; i++) {
              const x = A.x + i * step + (j % 2 ? step / 2 : 0) + step * 0.3, y = A.y + j * step + step * 0.5, a = (j % 2 ? 160 : -20) * DEG, pl = pts => place(pts, x, y, k, a);
              beads.forEach(b => { const q = pl([b])[0]; L.circle(q[0], q[1], 0.75 * k, P.pzInner); });
              L.fill(pl(body), P.pzBody, { c: P.pzLine, w: lw });
              L.fill(pl(inner), P.pzInner, { c: P.pzLine, w: lw * 0.8 });
              const e = pl([[0, 6]])[0]; L.circle(e[0], e[1], 2.6 * k, P.pzEye); L.circle(e[0], e[1], 1 * k, P.pzBody);
              L.line(pl(curl), P.pzLine, lw); L.line(pl(vein), P.pzEye, lw);
              const d = pl([[17, 2]])[0]; L.circle(d[0], d[1], 1.5 * k, P.pzInner);
            }
          });
        });

      /* ---------- 614 damask ---------- */
      const DAMASK = {
        scroll: { half: ['M2,8 C10,11 20,7 21,-3 C22,-12 14,-16 10.5,-11 C8.5,-7.5 12,-4 15,-6.5 C14,-0.5 9,2.5 2,1Z', 'M1.5,-14 C7,-20 15,-19 20,-27 C19,-17 11,-10 1.5,-10Z', 'M1,20 C6,17 13,21 15,28 C9,28.5 4,26 1,24Z'],
          dots: [[17, 15, 1.8], [22.5, -18, 1.4], [7, -24, 1.2]], mid: ['M0,-32 C5,-26 6,-20 0,-15 C-6,-20 -5,-26 0,-32Z', 'M0,-12 C9,-6 9,6 0,14 C-9,6 -9,-6 0,-12Z', 'M-1.2,13 L1.2,13 L1.2,28 L-1.2,28Z'] },
        tulip: { half: ['M2,-27 C4,-34 10,-35 12,-31 C9,-29 7,-25 5,-21Z', 'M2,2 C7,-4 17,-4 22,4 C18,3 15,5 14,9 C11,5 7,5 2,8Z', 'M1,14 C8,12 15,16 17,24 C11,23 6,22 1,19Z', 'M3,-10 C9,-16 16,-14 19,-9 C14,-9 9,-7 4,-5Z'],
          dots: [[20, -17, 1.6], [12, 17, 1.3], [24, 12, 1.2]], mid: ['M0,-35 C4,-30 6,-24 0,-17 C-6,-24 -4,-30 0,-35Z', 'M0,-15 C7,-10 7,8 0,13 C-7,8 -7,-10 0,-15Z', 'M-1.2,12 L1.2,12 L1.2,28 L-1.2,28Z'] }
      };
      const SPRIG = ['M0,-9 C4,-5 4,1 0,6 C-4,1 -4,-5 0,-9Z', 'M1,3 C5,2 9,5 10,9 C6,9 3,7 1,5Z', 'M-1,3 C-5,2 -9,5 -10,9 C-6,9 -3,7 -1,5Z'];
      const OGEE = 'M0,-42 C20,-36 20,-20 38,0 C20,20 20,36 0,42 C-20,36 -20,20 -38,0 C-20,-20 -20,-36 0,-42Z';
      defTemplate(614, 'damask', 'Damask', CAT,
        'Named after Damascus, Syria, and woven in Byzantine and Chinese silk: a mirror-symmetric floral medallion in one colour on another of the same tone, in a half-drop repeat. Choose the medallion, its size and the two tones; prints as a colouring sheet.',
        [pSel('dmMotif', 'Medallion', 'scroll', [['scroll', 'Leaf scrolls'], ['tulip', 'Tulip and leaves']]), pLen('dmSize', 'Medallion height', 70, 25, 250, 1), pBool('dmOgee', 'Ogee frame lines', true),
          pCol('dmBg', 'Background', '#b9a070'), pCol('dmFg', 'Motif colour', '#e8dcb6'), ...COLOURING],
        (g, P, A) => {
          const M = DAMASK[P.dmMotif] || DAMASK.scroll, k = Math.max(0.3, (+P.dmSize || 70) / 64), W = 50 * k * 1.15, H = 100 * k * 1.15;
          const half = M.half.map(d => pathPts(d, 8)[0]), mid = M.mid.map(d => pathPts(d, 8)[0]), sprig = SPRIG.map(d => pathPts(d, 6)[0]), ogee = pathPts(OGEE, 10)[0];
          return allOver(g, P, A, P.dmBg, L => {
            for (let i = -1; i * W < A.w + W; i++) for (let j = -1; j * H < A.h + H; j++) {
              const x = A.x + i * W, y = A.y + j * H + (i % 2 ? H / 2 : 0);
              if (P.dmOgee) L.line(place(ogee, x, y, k * 1.15), P.dmFg, Math.max(0.3, 0.6 * k));
              half.forEach(pl => { L.fill(place(pl, x, y, k * 1.15), P.dmFg); L.fill(place(pl, x, y, k * 1.15, 0, -1), P.dmFg); });
              mid.forEach(pl => L.fill(place(pl, x, y, k * 1.15), P.dmFg));
              M.dots.forEach(([dx, dy, rr]) => { L.circle(x + dx * k * 1.15, y + dy * k * 1.15, rr * k * 1.15, P.dmFg); L.circle(x - dx * k * 1.15, y + dy * k * 1.15, rr * k * 1.15, P.dmFg); });
              sprig.forEach(pl => L.fill(place(pl, x, y + H / 2, k * 1.1), P.dmFg));
            }
          });
        });
      /* ======================= Nature and animal patterns ======================= */
      const SIZE = (k, def, min, max) => pLen(k, 'Pattern size', def, min, max, 0.5);
      // non-overlapping circles over a box (dart throwing; bigger first)
      function packCircles(r, A, rMin, rMax, tries, gap) {
        const out = [], cell = rMax * 2 + gap, grid = new Map(), key = (i, j) => i * 100003 + j;
        for (let t = 0; t < tries; t++) {
          const f = 1 - t / tries, rr = rMin + (rMax - rMin) * Math.pow(r(), 1.5) * (0.35 + 0.65 * f), x = A.x + r() * A.w, y = A.y + r() * A.h;
          const gi = Math.floor((x - A.x) / cell), gj = Math.floor((y - A.y) / cell);
          let ok = true;
          for (let i = gi - 1; i <= gi + 1 && ok; i++) for (let j = gj - 1; j <= gj + 1 && ok; j++) for (const c of grid.get(key(i, j)) || []) if (Math.hypot(c[0] - x, c[1] - y) < c[2] + rr + gap) { ok = false; break; }
          if (!ok) continue;
          const c = [x, y, rr]; out.push(c);
          const k = key(gi, gj); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(c);
        }
        return out;
      }
      const grow = (A, m) => ({ x: A.x - m, y: A.y - m, w: A.w + 2 * m, h: A.h + 2 * m });

      /* ---------- 615 leopard, cheetah and jaguar spots ---------- */
      defTemplate(615, 'leopard-spots', 'Leopard spots', CAT,
        'Big cats of Africa, Asia and the Americas: broken-ring rosettes with a darker middle (leopard), rosettes with a dot inside (jaguar) or solid round spots (cheetah). Choose the cat, the spot size and the colours.',
        [pSel('lpKind', 'Coat', 'leopard', [['leopard', 'Leopard (rosettes)'], ['jaguar', 'Jaguar (rosettes with a dot)'], ['cheetah', 'Cheetah (solid spots)']]), SIZE('lpSize', 22, 8, 80),
          pCol('lpBg', 'Background', '#e0b061'), pCol('lpMid', 'Rosette middle', '#c98a3a'), pCol('lpSpot', 'Spot colour', '#2a1d14'), SEED, ...COLOURING],
        (g, P, A) => {
          const r = rngOf(P, 15), S = Math.max(4, +P.lpSize || 22), cheetah = P.lpKind === 'cheetah';
          return allOver(g, P, A, P.lpBg, L => {
            jgrid(A, cheetah ? S * 0.55 : S, cheetah ? S * 0.14 : S * 0.18, r, true, S).forEach(([x, y]) => {
              if (cheetah) { L.fill(blob(r, x, y, S * 0.13, S * 0.12, r() * TW, 0.2, 10), P.lpSpot); return; }
              const R = S * (0.32 + r() * 0.08);
              L.fill(blob(r, x, y, R * 0.75, R * 0.65, r() * TW, 0.25, 12), P.lpMid);
              const n = 4 + Math.floor(r() * 3), a0 = r() * TW;
              for (let k = 0; k < n; k++) {
                const a = a0 + (k + (r() - 0.5) * 0.3) / n * TW, p = pol(x, y, R * 0.92, a);
                L.fill(blob(r, p[0], p[1], R * (0.42 + r() * 0.18), R * 0.2, a + Math.PI / 2, 0.3, 12), P.lpSpot);
              }
              if (P.lpKind === 'jaguar') L.fill(blob(r, x + (r() - 0.5) * R * 0.3, y + (r() - 0.5) * R * 0.3, R * 0.16, R * 0.14, 0, 0.2, 9), P.lpSpot);
              if (r() < 0.8) { const p = pol(x, y, S * 0.5, r() * TW); L.fill(blob(r, p[0], p[1], S * 0.05, S * 0.045, 0, 0.3, 8), P.lpSpot); }
            });
          });
        });

      /* ---------- 616 zebra stripes ---------- */
      defTemplate(616, 'zebra-stripes', 'Zebra stripes', CAT,
        'From the African savanna: bold black and white stripes that wave, fork and narrow, like no two zebras alike. Choose the stripe width, how much they wave and the direction.',
        [pLen('zbW', 'Stripe spacing', 14, 5, 60, 0.5), pNum('zbWave', 'Waviness', 1, 0, 3, 0.1, '×'), pSel('zbDir', 'Stripes', 'down', [['down', 'Up and down'], ['across', 'Across'], ['chevron', 'Chevrons (as on the rump)']]),
          pCol('zbDark', 'Dark colour', '#141414'), pCol('zbLight', 'Light colour', '#f6f3ea'), SEED, ...COLOURING],
        (g, P, A) => {
          const r = rngOf(P, 16), nz = makeNoise(Math.round(+P.seed || 1) * 31 + 16), sp = Math.max(3, +P.zbW || 14), wv = Math.max(0, +P.zbWave || 0) * sp * 0.9;
          const across = P.zbDir === 'across', len = across ? A.w : A.h, wid = across ? A.h : A.w, step = Math.max(1, sp / 4);
          const xy = (u, v) => (across ? [A.x + v, A.y + u] : [A.x + u, A.y + v]);
          return allOver(g, P, A, P.zbLight, L => {
            for (let k = -2; k * sp < wid + 2 * sp; k++) {
              const left = [], right = [], wk = 0.36 + r() * 0.22;
              for (let v = -step; v <= len + step; v += step) {
                const chev = P.zbDir === 'chevron' ? Math.abs(v - len / 2) * 0.45 : 0;
                const u = k * sp + chev + wv * (nz(k * 0.37, v / sp * 0.22, 3) - 0.5) * 2, w = sp * wk * (0.65 + 0.7 * nz(k * 0.37 + 9, v / sp * 0.3, 2));
                left.push(xy(u - w / 2, v)); right.unshift(xy(u + w / 2, v));
              }
              L.fill(left.concat(right), P.zbDark);
            }
          });
        });

      /* ---------- 617 giraffe patches ---------- */
      defTemplate(617, 'giraffe-patches', 'Giraffe patches', CAT,
        'From the African savanna: brown patches with rounded corners parted by pale lines, like crazy paving on a giraffe. Choose the patch size, the gap and the colours.',
        [SIZE('gfSize', 22, 8, 80), pLen('gfGap', 'Gap between patches', 2.4, 0.6, 8, 0.1), pCol('gfBg', 'Background', '#f2e3c2'), pCol('gfPatch', 'Patch colour', '#a8571f'), pCol('gfDark', 'Patch edge colour', '#7a3c14'), SEED, ...COLOURING],
        (g, P, A) => {
          const r = rngOf(P, 17), S = Math.max(4, +P.gfSize || 22), gap = Math.max(0.3, +P.gfGap || 2.4), B = grow(A, S);
          const cells = voronoi(jgrid(A, S, S * 0.3, r, true, S), [B.x, B.y, B.x + B.w, B.y + B.h], S * 2.6);
          return allOver(g, P, A, P.gfBg, L => cells.forEach(c => {
            if (c.length < 3) return;
            const pl = chaikin(roughen(inset(c, gap / 2), r, S * 0.04, S * 0.2), 2);
            L.fill(pl, P.gfDark);
            if (!L.out) g.poly(scalePoly(pl, 0.86), null, true, P.gfPatch);
          }));
        });

      /* ---------- 618 tortoise shell ---------- */
      defTemplate(618, 'tortoise-shell', 'Tortoise shell', CAT,
        'Tortoises and turtles worldwide: six-sided plates (scutes) with growth rings around a lighter centre. Choose the plate size, the number of rings and the colours.',
        [SIZE('tsSize', 30, 10, 100), pInt('tsRings', 'Growth rings', 3, 0, 8), pCol('tsBg', 'Seam colour', '#2b2014'), pCol('tsPlate', 'Plate colour', '#6b4a22'), pCol('tsCentre', 'Centre colour', '#d1a050'), SEED, ...COLOURING],
        (g, P, A) => {
          const r = rngOf(P, 18), S = Math.max(5, +P.tsSize || 30), R = S / SQRT3, nR = Math.max(0, Math.round(+P.tsRings || 0));
          return allOver(g, P, A, P.tsBg, L => {
            for (let j = -1; j * R * 1.5 < A.h + R * 2; j++) for (let i = -1; i * S < A.w + S; i++) {
              const cx = A.x + i * S + (j % 2 ? S / 2 : 0), cy = A.y + j * R * 1.5, hex = [];
              for (let k = 0; k < 6; k++) hex.push(pol(cx, cy, R * 0.94, (k + 0.5) / 6 * TW));
              const off = [(r() - 0.5) * R * 0.25, (r() - 0.5) * R * 0.25], c = [cx + off[0], cy + off[1]];
              const plate = roughen(hex, r, R * 0.015, R * 0.25);
              L.fill(plate, P.tsPlate);
              for (let q = 1; q <= nR; q++) {
                const t = 1 - q / (nR + 1.3), ring = scalePoly(plate, t, c);
                if (L.out) L.fill(ring, null); else g.poly(ring, { c: shade(P.tsPlate, -0.35), w: 0.35 * S / 30 }, true, mix(P.tsPlate, P.tsCentre, q / (nR + 1)));
              }
              L.fill(scalePoly(plate, 0.22, c), P.tsCentre);
            }
          });
        });

      /* ---------- 619 snake scales ---------- */
      defTemplate(619, 'snake-scales', 'Snake scales', CAT,
        'Snakes worldwide: rows of overlapping keeled scales, coloured in a diamond-back, banded or plain pattern. Choose the scale size, the markings and the colours.',
        [pLen('snSize', 'Scale width', 9, 3, 30, 0.5), pSel('snMark', 'Markings', 'diamond', [['diamond', 'Diamond-back'], ['band', 'Bands'], ['plain', 'Plain']]), pInt('snEvery', 'Marking size (scales)', 7, 3, 20),
          pCol('snBg', 'Scale colour', '#a69062'), pCol('snMarkCol', 'Marking colour', '#3b2d1a'), pCol('snEdge', 'Marking edge colour', '#e7dcb8'), ...COLOURING],
        (g, P, A) => {
          const w = Math.max(2, +P.snSize || 7), h = w * 0.55, n = Math.max(3, Math.round(+P.snEvery || 7)), lw = Math.max(0.15, w * 0.03);
          const scale = [[0, -h * 1.05], [w * 0.5, -h * 0.35], [w * 0.46, h * 0.25], [0, h * 0.6], [-w * 0.46, h * 0.25], [-w * 0.5, -h * 0.35]];
          return allOver(g, P, A, shade(P.snBg, -0.4), L => {
            const rows = Math.ceil(A.h / h) + 3;
            for (let j = rows; j >= -2; j--) for (let i = -1; i * w < A.w + w; i++) {
              const odd = ((j % 2) + 2) % 2, x = A.x + i * w + (odd ? w / 2 : 0), y = A.y + j * h;
              const u = (i + (odd ? 0.5 : 0)) / n, v = j * 0.55 / n, fu = u - Math.floor(u) - 0.5, fv = v - Math.floor(v) - 0.5;
              const d = Math.abs(fu) + Math.abs(fv);
              let col = P.snBg;
              if (P.snMark === 'diamond') col = d < 0.34 ? P.snMarkCol : d < 0.42 ? P.snEdge : P.snBg;
              else if (P.snMark === 'band') col = Math.abs(fv) < 0.18 ? P.snMarkCol : Math.abs(fv) < 0.25 ? P.snEdge : P.snBg;
              const pts = scale.map(p => [x + p[0], y + p[1]]);
              L.fill(pts, col, { c: shade(col, -0.45), w: lw });
              if (!L.out) g.line(x, y - h * 0.8, x, y + h * 0.35, { c: shade(col, -0.25), w: lw });
            }
          });
        });

      /* ---------- 620 peacock feathers ---------- */
      defTemplate(620, 'peacock-feathers', 'Peacock feathers', CAT,
        'From India and Sri Lanka: overlapping tail feathers, each with a shining eye of blue, turquoise, bronze and gold. Choose the feather size and the background; prints well as a colouring sheet.',
        [SIZE('pkSize', 34, 14, 120), pCol('pkBg', 'Background', '#0f2c2a'), pCol('pkBarb', 'Feather colour', '#5e8a3a'), pCol('pkOuter', 'Outer eye colour', '#b0812d'), pCol('pkRing', 'Ring colour', '#2fa79a'), pCol('pkCore', 'Eye centre colour', '#1c2f86'), ...COLOURING],
        (g, P, A) => {
          const S = Math.max(8, +P.pkSize || 34), W = S * 0.82, H = S * 0.72;
          return allOver(g, P, A, P.pkBg, L => {
            for (let j = Math.ceil(A.h / H) + 1; j >= -1; j--) for (let i = -1; i * W < A.w + W; i++) {
              const x = A.x + i * W + (j % 2 ? W / 2 : 0), y = A.y + j * H, barbs = [];
              for (let k = -7; k <= 7; k++) { const a = -Math.PI / 2 + k * 0.17, p0 = [x, y + S * 0.15], p1 = pol(x, y - S * 0.12, S * 0.58, a); barbs.push([p0[0], p0[1], p1[0], p1[1]]); }
              const fan = [[x, y + S * 0.3]].concat(arcPts(x, y - S * 0.12, S * 0.58, -Math.PI / 2 - 1.3, -Math.PI / 2 + 1.3, 18));
              L.fill(fan, shade(P.pkBarb, -0.35));
              L.lines(barbs, P.pkBarb, S * 0.012);
              L.fill(ellPts(x, y - S * 0.18, S * 0.25, S * 0.3, 0, 28), P.pkOuter);
              L.fill(ellPts(x, y - S * 0.16, S * 0.19, S * 0.23, 0, 28), P.pkRing);
              const heart = pathPts('M0,-9 C6,-9 9,-3 6,3 C4,6 1,8 0,10 C-1,8 -4,6 -6,3 C-9,-3 -6,-9 0,-9Z', 6)[0];
              L.fill(place(heart, x, y - S * 0.15, S * 0.014), P.pkCore);
              L.line([[x, y - S * 0.02], [x, y + S * 0.3]], shade(P.pkBarb, -0.2), S * 0.02);
            }
          });
        });

      /* ---------- 621 leaf veins ---------- */
      defTemplate(621, 'leaf-veins', 'Leaf veins', CAT,
        'Plants worldwide: the midrib, side veins and the fine net of small veins that carries water through a leaf. Show a whole leaf or a close-up of the net; prints well as a colouring sheet.',
        [pSel('lvView', 'View', 'leaf', [['leaf', 'Whole leaf'], ['close', 'Close-up of the vein net']]), pInt('lvSide', 'Side veins on each side', 8, 4, 16),
          pCol('lvBg', 'Background', '#f4f1e4'), pCol('lvLeaf', 'Leaf colour', '#5f9a3a'), pCol('lvVein', 'Vein colour', '#d8e6a8'), SEED, ...COLOURING],
        (g, P, A) => {
          const r = rngOf(P, 21), L0 = look(g, P);
          if (P.lvView === 'close') {
            const S = Math.min(A.w, A.h) / 9, B = grow(A, S), cells = voronoi(jgrid(A, S, S * 0.35, r, false, S), [B.x, B.y, B.x + B.w, B.y + B.h], S * 2.8);
            return allOver(g, P, A, P.lvVein, L => {
              cells.forEach(c => {
                if (c.length < 3) return;
                const sub = voronoi([0, 1, 2, 3].map(() => { const m = centroid(c); return [m[0] + (r() - 0.5) * S * 0.8, m[1] + (r() - 0.5) * S * 0.8]; }), (() => { const xs = c.map(p => p[0]), ys = c.map(p => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; })(), S * 3);
                sub.forEach(q => { const qq = clipConvex(q, c); if (qq.length > 2) L.fill(chaikin(inset(qq, S * 0.05), 2), mix(P.lvLeaf, '#ffffff', r() * 0.15)); });
              });
            });
          }
          const cx = A.x + A.w / 2, len = Math.min(A.h * 0.86, A.w * 1.5), y0 = A.y + (A.h - len) / 2 + len * 0.96, y1 = y0 - len * 0.92, half = Math.min(A.w * 0.46, len * 0.36);
          const edge = t => half * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.85)), 0.9);
          const outline = [];
          for (let k = 0; k <= 40; k++) { const t = k / 40; outline.push([cx + edge(t), y0 - t * (y0 - y1)]); }
          for (let k = 40; k >= 0; k--) { const t = k / 40; outline.push([cx - edge(t), y0 - t * (y0 - y1)]); }
          g.layer('Pattern', () => {
            L0.bg(A, P.lvBg);
            const vw = Math.max(0.4, len / 200), n = Math.max(2, Math.round(+P.lvSide || 8));
            L0.fill(outline, P.lvLeaf, { c: shade(P.lvLeaf, -0.4), w: vw * 0.7 });
            const sides = [];
            for (let s = -1; s <= 1; s += 2) for (let k = 0; k < n; k++) {
              const t0 = 0.06 + (k + (s > 0 ? 0 : 0.5)) / (n + 0.6) * 0.9, b = [cx, y0 - t0 * (y0 - y1)], t1 = Math.min(0.99, t0 + 0.14), e = [cx + s * edge(t1) * 0.93, y0 - t1 * (y0 - y1)];
              sides.push({ s, t0, pts: qbez(b, [cx + s * edge(t0) * 0.5, b[1] - (b[1] - e[1]) * 0.2], e, 12) });
            }
            // small cross veins between neighbouring side veins
            const tert = [];
            [-1, 1].forEach(s => {
              const vs = sides.filter(v => v.s === s);
              for (let k = 0; k + 1 < vs.length; k++) for (let q = 2; q < 12; q += 2) {
                const a = vs[k].pts[q], b = vs[k + 1].pts[Math.min(12, q + (r() < 0.5 ? 0 : 1))], m = [(a[0] + b[0]) / 2 + (r() - 0.5) * vw * 3, (a[1] + b[1]) / 2 + (r() - 0.5) * vw * 3];
                tert.push([a[0], a[1], m[0], m[1]], [m[0], m[1], b[0], b[1]]);
              }
            });
            clipTo(g, outline, () => L0.lines(tert, P.lvVein, vw * 0.45));
            sides.forEach(v => L0.line(v.pts, P.lvVein, vw * 1.1));
            L0.line([[cx, y0 + len * 0.04], [cx, y1]], P.lvVein, vw * 2);
          });
          return '';
        });

      /* ---------- 622 tree rings (log end) ---------- */
      defTemplate(622, 'tree-rings', 'Tree rings (log end)', CAT,
        'Trees worldwide: the end of a log, one ring a year, wide in good years and narrow in dry ones, with bark around the outside and cracks from the centre. Choose how many rings and the colours; count the years.',
        [pInt('trRings', 'Rings (years)', 24, 5, 80), pBool('trCracks', 'Drying cracks', true), pCol('trBg', 'Background', '#f4f1e4'), pCol('trEarly', 'Light wood colour', '#e6c28c'), pCol('trLate', 'Ring line colour', '#a8692e'), pCol('trBark', 'Bark colour', '#4a3424'), SEED, ...COLOURING],
        (g, P, A) => {
          const r = rngOf(P, 22), nz = makeNoise(Math.round(+P.seed || 1) * 13 + 22), n = Math.max(3, Math.round(+P.trRings || 24)), L = look(g, P);
          const R = Math.min(A.w, A.h) * 0.45, cx = A.x + A.w / 2, cy = A.y + A.h / 2, pc = [cx + (r() - 0.5) * R * 0.25, cy + (r() - 0.5) * R * 0.25];
          const widths = []; let tot = 0; for (let k = 0; k < n; k++) { const w = 0.4 + r() * (r() < 0.15 ? 0.3 : 1); widths.push(w); tot += w; }
          const N = 90, ring = rad => { const pts = []; for (let i = 0; i < N; i++) { const a = i / N * TW, wob = 1 + 0.07 * (nz(Math.cos(a) * 1.4 + 5, Math.sin(a) * 1.4 + 5, 3) - 0.5) * 2; const e = pol(cx, cy, R * wob, a), f = rad / R; pts.push([pc[0] + (e[0] - pc[0]) * f, pc[1] + (e[1] - pc[1]) * f]); } return pts; };
          g.layer('Pattern', () => {
            L.bg(A, P.trBg);
            L.fill(roughen(ring(R * 1.07), r, R * 0.012, R * 0.04), P.trBark);
            let acc = tot; const lw = Math.max(0.2, R / n * 0.12);
            for (let k = n - 1; k >= 0; k--) {
              const pts = ring(R * acc / tot);
              if (L.out) g.poly(pts, k === n - 1 ? L.OL : { c: K, w: Math.max(0.25, L.lw * 0.6), abs: true }, true, WHITE);
              else g.poly(pts, { c: P.trLate, w: lw * (0.6 + widths[k] * 0.6) }, true, mix(P.trEarly, P.trLate, 0.12 * ((k * 7) % 3)));
              acc -= widths[k];
            }
            L.circle(pc[0], pc[1], R * 0.012 + 0.4, P.trLate);
            if (P.trCracks) {
              const cr = [];
              for (let k = 0; k < 3 + Math.floor(r() * 3); k++) { const a = r() * TW, l = R * (0.3 + r() * 0.5); let p = pol(pc[0], pc[1], R * 0.92, a); for (let q = 0; q < 6; q++) { const np = pol(p[0], p[1], -l / 6, a + (r() - 0.5) * 0.4); cr.push([p[0], p[1], np[0], np[1]]); p = np; } }
              L.lines(cr, shade(P.trLate, -0.5), Math.max(0.3, R / 150));
            }
          });
          return '';
        });

      /* ---------- 623 wood grain (plank) ---------- */
      defTemplate(623, 'wood-grain', 'Wood grain (plank)', CAT,
        'Sawn boards worldwide: long grain lines that flow along the plank and bend around knots. Choose the plank width, the grain spacing, the number of knots and the colours.',
        [pLen('wgPlank', 'Plank width', 60, 20, 300, 1), pLen('wgSp', 'Grain line spacing', 3, 1, 12, 0.1), pInt('wgKnots', 'Knots on each plank', 2, 0, 8),
          pCol('wgWood', 'Wood colour', '#d9a86a'), pCol('wgLine', 'Grain colour', '#9b6334'), pCol('wgGap', 'Gap colour', '#4a2e18'), SEED, ...COLOURING],
        (g, P, A) => {
          const r = rngOf(P, 23), nz = makeNoise(Math.round(+P.seed || 1) * 17 + 23), pw = Math.max(8, +P.wgPlank || 60), sp = Math.max(0.8, +P.wgSp || 3);
          return allOver(g, P, A, P.wgWood, L => {
            const lw = Math.max(0.15, sp * 0.1);
            for (let y0 = A.y; y0 < A.y + A.h; y0 += pw) {
              const h = Math.min(pw, A.y + A.h - y0), knots = [], off = r() * 50;
              for (let k = 0; k < Math.round(+P.wgKnots || 0); k++) knots.push([A.x + r() * A.w, y0 + h * (0.2 + r() * 0.6), pw * (0.04 + r() * 0.05)]);
              if (!L.out) g.fillRect(A.x, y0, A.w, h, mix(P.wgWood, '#ffffff', r() * 0.14));
              g.clip(A.x, y0, A.w, h, () => {
                const segs = [];
                for (let v = -h; v < h * 2; v += sp * (0.7 + r() * 0.6)) {
                  const pts = [];
                  for (let x = A.x - 2; x <= A.x + A.w + 2; x += 2) {
                    let y = y0 + v + sp * 3 * (nz(x / 60 + off, v / 20, 2) - 0.5) + h * 0.25 * Math.sin((x - A.x) / A.w * 3 + off) * (v / h);
                    knots.forEach(([kx, ky, kr]) => { const dx = x - kx, dy = y - ky, R = kr * 3.2, e = Math.exp(-(dx * dx) / (R * R * 2.2)); y += Math.sign(dy || 1) * Math.max(0, R - Math.abs(dy)) * e * 1.1; });
                    pts.push([x, y]);
                  }
                  for (let i = 1; i < pts.length; i++) segs.push([pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]]);
                }
                L.lines(segs, P.wgLine, lw * (L.out ? 0.5 : 1), L.out ? { w: Math.max(0.25, L.lw * 0.55) } : {});
                knots.forEach(([kx, ky, kr]) => { for (let q = 3; q >= 1; q--) L.fill(ellPts(kx, ky, kr * q / 2.4 * 1.5, kr * q / 2.4, 0, 20), mix(P.wgLine, P.wgGap, q === 1 ? 0.7 : 0.2)); });
              });
              L.line([[A.x, y0], [A.x + A.w, y0]], P.wgGap, Math.max(0.5, pw / 80));
            }
          });
        });

      /* ---------- 624 cracked mud ---------- */
      defTemplate(624, 'cracked-mud', 'Cracked mud', CAT,
        'Dry lake beds and riverbanks worldwide: mud shrinks as it dries and splits into plates with curled edges. Choose the plate size, the crack width and the colours.',
        [SIZE('cmSize', 26, 8, 100), pLen('cmGap', 'Crack width', 1.6, 0.4, 6, 0.1), pCol('cmBg', 'Crack colour', '#3d2a1a'), pCol('cmMud', 'Mud colour', '#b48a5a'), SEED, ...COLOURING],
        (g, P, A) => {
          const r = rngOf(P, 24), S = Math.max(4, +P.cmSize || 26), B = grow(A, S);
          const cells = voronoi(jgrid(A, S, S * 0.42, r, false, S), [B.x, B.y, B.x + B.w, B.y + B.h], S * 3);
          return allOver(g, P, A, P.cmBg, L => cells.forEach(c => {
            if (c.length < 3) return;
            const pl = roughen(inset(c, Math.max(0.2, +P.cmGap || 1.6) / 2), r, S * 0.025, S * 0.12);
            L.fill(pl, mix(P.cmMud, r() < 0.5 ? '#ffffff' : '#000000', r() * 0.12));
            if (r() < 0.35) { const m = centroid(pl), a = r() * TW, p = pol(m[0], m[1], S * 0.3, a); L.line([m, [(m[0] + p[0]) / 2 + (r() - 0.5) * S * 0.08, (m[1] + p[1]) / 2], p], P.cmBg, Math.max(0.3, (+P.cmGap || 1.6) * 0.35)); }
          }));
        });

      /* ---------- 625 raindrop ripples ---------- */
      defTemplate(625, 'raindrop-ripples', 'Raindrop ripples', CAT,
        'Ponds and puddles worldwide: each raindrop sends out rings that spread and cross one another. Choose how many drops, the ring spacing and the colours.',
        [pInt('rpDrops', 'Raindrops', 14, 1, 60), pLen('rpSp', 'Ring spacing', 4, 1.5, 15, 0.5), pInt('rpRings', 'Rings per drop', 6, 2, 14),
          pCol('rpBg', 'Water colour', '#1f4f6e'), pCol('rpRing', 'Ring colour', '#b9dcec'), SEED, ...COLOURING],
        (g, P, A) => {
          const r = rngOf(P, 25), n = Math.max(1, Math.round(+P.rpDrops || 14)), sp = Math.max(1, +P.rpSp || 4), m = Math.max(1, Math.round(+P.rpRings || 6));
          return allOver(g, P, A, P.rpBg, L => {
            for (let d = 0; d < n; d++) {
              const x = A.x + r() * A.w, y = A.y + r() * A.h, age = 0.5 + r() * 0.8;
              for (let k = 1; k <= m; k++) {
                const rr = k * sp * age + sp * 0.4, a = 1 - (k - 1) / (m + 1);
                if (L.out) g.circle(x, y, rr, { c: K, w: L.lw, abs: true });
                else g.circle(x, y, rr, { c: P.rpRing, w: Math.max(0.25, sp * 0.16 * a), a: 0.35 + 0.6 * a });
              }
              L.circle(x, y, sp * 0.15, P.rpRing);
            }
          });
        });

      /* ---------- 626 snow crystals ---------- */
      function crystal(r, R) { // one arm's bars, [[pts, w], ...], pointing up from (0, 0); mirrored side branches
        const out = [[[[0, 0], [0, -R]], R * 0.06]], n = 2 + Math.floor(r() * 3), plate = r() < 0.4;
        for (let k = 0; k < n; k++) {
          const t = 0.3 + (k + r() * 0.5) / (n + 0.5) * 0.62, l = R * (0.15 + r() * 0.3) * (1 - t * 0.6), y = -R * t;
          [-1, 1].forEach(s => out.push([[[0, y], [s * l * Math.sin(Math.PI / 3), y - l * Math.cos(Math.PI / 3)]], R * 0.045]));
        }
        if (plate) { const y = -R * 0.98, w = R * 0.12; out.push([[[-w, y + w * 0.6], [0, y - w * 0.4], [w, y + w * 0.6], [-w, y + w * 0.6]], R * 0.04]); }
        return out;
      }
      defTemplate(626, 'snow-crystals', 'Snow crystals', CAT,
        'Falling snow worldwide: every crystal has six arms that grow the same branches at once, so each flake is six-fold but no two are alike. One large crystal or a sky full of them.',
        [pSel('scLayout', 'Layout', 'many', [['one', 'One large crystal'], ['many', 'Many crystals']]), pInt('scCount', 'Crystals (many)', 18, 3, 60),
          pCol('scBg', 'Background', '#1d3a5f'), pCol('scIce', 'Ice colour', '#eaf4fb'), SEED, ...COLOURING],
        (g, P, A) => {
          const r = rngOf(P, 26), one = P.scLayout === 'one';
          return allOver(g, P, A, P.scBg, L => {
            const list = [];
            const flake = (x, y, R) => { const arm = crystal(r, R); for (let k = 0; k < 6; k++) arm.forEach(([pts, w]) => list.push([place(pts, x, y, 1, k * TW / 6), Math.max(0.3, w)])); list.push([[[x - 0.01, y], [x + 0.01, y]], R * 0.2]); };
            if (one) flake(A.x + A.w / 2, A.y + A.h / 2, Math.min(A.w, A.h) * 0.45);
            else {
              const S = Math.sqrt(A.w * A.h / Math.max(3, Math.round(+P.scCount || 18)));
              packCircles(r, A, S * 0.22, S * 0.45, 600, S * 0.08).forEach(([x, y, R]) => flake(x, y, R));
            }
            L.bars(list, P.scIce, 'round');
          });
        });

      /* ---------- 627 branching coral ---------- */
      defTemplate(627, 'branching-coral', 'Branching coral', CAT,
        'Tropical reefs: staghorn and fan corals branch again and again as they grow towards the light. Choose how many corals, how often they branch and the colours.',
        [pInt('crCount', 'Corals', 5, 1, 16), pInt('crDepth', 'Branching', 5, 2, 8), pCol('crBg', 'Sea colour', '#16557a'), pCol('crA', 'Colour 1', '#f07b62'), pCol('crB', 'Colour 2', '#f4c95d'), pCol('crSand', 'Sand colour', '#e7d3a0'), SEED, ...COLOURING],
        (g, P, A) => {
          const r = rngOf(P, 27), n = Math.max(1, Math.round(+P.crCount || 5)), D = Math.max(2, Math.round(+P.crDepth || 6));
          return allOver(g, P, A, P.crBg, L => {
            const sandY = A.y + A.h * 0.9;
            L.fill([[A.x - 1, sandY], ...arcPts(A.x + A.w / 2, sandY + A.w * 2, A.w * 2.02, -Math.PI / 2 - 0.3, -Math.PI / 2 + 0.3, 20).map(p => [p[0], Math.max(p[1], sandY - 4)]), [A.x + A.w + 1, sandY], [A.x + A.w + 1, A.y + A.h + 1], [A.x - 1, A.y + A.h + 1]], P.crSand);
            for (let c = 0; c < n; c++) {
              const bars = [], base = [A.x + (c + 0.5) / n * A.w + (r() - 0.5) * A.w / n * 0.5, sandY + 2], L0 = A.h * (0.095 + r() * 0.04) * Math.min(1.6, 5 / n + 0.4), W = L0 * 0.26;
              const grow1 = (p, a, len, w, d) => {
                const q = pol(p[0], p[1], len, a), mid = pol(p[0], p[1], len / 2, a + (r() - 0.5) * 0.3);
                bars.push([[p, mid, q], w]);
                if (d <= 0) return;
                const k = r() < 0.25 ? 3 : 2;
                for (let i = 0; i < k; i++) grow1(q, a + (i - (k - 1) / 2) * (0.75 + r() * 0.4) + (r() - 0.5) * 0.3, len * (0.68 + r() * 0.14), w * 0.84, d - 1);
              };
              grow1(base, -Math.PI / 2 + (r() - 0.5) * 0.3, L0, W, D - 1);
              L.bars(bars, c % 2 ? P.crB : P.crA, 'round');
            }
          });
        });

      /* ---------- 628 pebbles ---------- */
      const PEBBLE_PAL = { grey: ['#8c8f92', '#a9aba8', '#6e7275', '#c3c1ba', '#5a5f63'], warm: ['#b58f6a', '#cfb18b', '#8d6a4c', '#e0cfb0', '#a47a58'], coloured: ['#b75a43', '#5d7f9a', '#c9a44a', '#6f8f5a', '#8b6a9a'] };
      defTemplate(628, 'pebbles', 'Pebbles', CAT,
        'Riverbeds and beaches worldwide: smooth rounded stones of many sizes packed side by side. Choose the stone size and the colours; prints well as a colouring sheet.',
        [SIZE('pbSize', 18, 5, 70), pSel('pbPal', 'Colours', 'grey', [['grey', 'Greys'], ['warm', 'Warm browns'], ['coloured', 'Many colours']]), pCol('pbBg', 'Background', '#3e3a33'), SEED, ...COLOURING],
        (g, P, A) => {
          const r = rngOf(P, 28), S = Math.max(3, +P.pbSize || 18), pal = PEBBLE_PAL[P.pbPal] || PEBBLE_PAL.grey;
          return allOver(g, P, A, P.pbBg, L => packCircles(r, grow(A, S), S * 0.22, S * 0.55, Math.min(14000, Math.round(A.w * A.h / (S * S) * 60)), S * 0.03).forEach(([x, y, R]) => {
            const col = pick(r, pal), pl = blob(r, x, y, R * 1.02, R * (0.8 + r() * 0.18), r() * TW, 0.12, 12);
            L.fill(pl, col);
            if (!L.out) g.poly(scalePoly(pl, 0.45, [x - R * 0.25, y - R * 0.25]), null, true, mix(col, '#ffffff', 0.18));
          }));
        });

      /* ---------- 629 bubbles and foam ---------- */
      defTemplate(629, 'bubbles-foam', 'Bubbles and foam', CAT,
        'Soap, sea foam and fizzy drinks: round bubbles of every size, each with a shine where the light catches it. Choose the bubble size and the colours.',
        [SIZE('bbSize', 16, 4, 80), pSel('bbPack', 'Bubbles', 'foam', [['foam', 'Packed close (foam)'], ['loose', 'Spread out']]), pCol('bbBg', 'Background', '#2a6a8a'), pCol('bbFilm', 'Bubble colour', '#cfe9f3'), SEED, ...COLOURING],
        (g, P, A) => {
          const r = rngOf(P, 29), S = Math.max(2, +P.bbSize || 16), loose = P.bbPack === 'loose';
          return allOver(g, P, A, P.bbBg, L => packCircles(r, grow(A, S), S * 0.12, S * 0.6, Math.min(9000, Math.round(A.w * A.h / (S * S) * (loose ? 3 : 30))), loose ? S * 0.4 : S * 0.02).forEach(([x, y, R]) => {
            if (L.out) { L.circle(x, y, R); g.poly(arcPts(x, y, R * 0.68, -2.6, -1.7, 6), { c: K, w: L.lw * 0.8, abs: true, cap: 'round' }, false); return; }
            g.circle(x, y, R, { c: P.bbFilm, w: Math.max(0.2, R * 0.08), a: 0.9 }, mix(P.bbBg, P.bbFilm, 0.18));
            g.poly(arcPts(x, y, R * 0.68, -2.6, -1.7, 6), { c: '#ffffff', w: Math.max(0.2, R * 0.1), cap: 'round' }, false);
          }));
        });

      /* ---------- 630 spider web ---------- */
      defTemplate(630, 'spider-web', 'Spider web', CAT,
        'Orb weavers worldwide: spokes from the hub out to a frame, then a spiral of sticky thread laid round and round. Choose the frame, the number of spokes and turns, and whether the spider is at home.',
        [pSel('swFrame', 'Frame', 'quad', [['quad', 'Four-sided'], ['tri', 'Three-sided'], ['round', 'Round']]), pInt('swSpokes', 'Spokes', 18, 6, 40), pInt('swTurns', 'Spiral turns', 16, 4, 40), pBool('swSpider', 'Spider', true),
          pCol('swBg', 'Background', '#20283a'), pCol('swSilk', 'Silk colour', '#e8ecf2'), SEED, ...COLOURING],
        (g, P, A) => {
          const r = rngOf(P, 30), L = look(g, P), cx = A.x + A.w / 2, cy = A.y + A.h * 0.47, R = Math.min(A.w, A.h) * 0.46, ns = Math.max(3, Math.round(+P.swSpokes || 18)), nt = Math.max(2, Math.round(+P.swTurns || 16));
          let frame;
          if (P.swFrame === 'round') frame = ellPts(cx, cy, Math.min(A.w * 0.48, R * 1.05), Math.min(A.h * 0.48, R * 1.05), 0, 60);
          else { const m = P.swFrame === 'tri' ? 3 : 4; frame = []; for (let k = 0; k < m; k++) { const a = -Math.PI / 2 + (k + (m === 4 ? 0.5 : 0)) / m * TW + (r() - 0.5) * 0.25; frame.push([cx + Math.cos(a) * A.w * 0.5 * (0.88 + r() * 0.1), cy + Math.sin(a) * A.h * 0.5 * (0.88 + r() * 0.08)]); } }
          // where the ray from the hub at angle a meets the frame
          const hit = a => { const d = [Math.cos(a), Math.sin(a)]; let best = R; for (let i = 0; i < frame.length; i++) { const p = frame[i], q = frame[(i + 1) % frame.length], ex = q[0] - p[0], ey = q[1] - p[1], den = d[0] * ey - d[1] * ex; if (Math.abs(den) < 1e-9) continue; const t = ((p[0] - cx) * ey - (p[1] - cy) * ex) / den, u = ((p[0] - cx) * d[1] - (p[1] - cy) * d[0]) / den; if (t > 0 && u >= 0 && u <= 1) best = t; } return best; };
          const ang = [], len = []; for (let k = 0; k < ns; k++) { const a = k / ns * TW + (r() - 0.5) * 0.12; ang.push(a); len.push(hit(a)); }
          const col = L.out ? K : P.swSilk, w = L.out ? L.lw : Math.max(0.2, R / 400), o = { c: col, w, abs: L.out, cap: 'round', join: 'round' };
          g.layer('Pattern', () => {
            L.bg(A, P.swBg);
            g.poly(frame, Object.assign({}, o, { w: w * 1.6 }), true);
            const fr = frame.length > 6 ? [] : frame.map(p => { const e = pol(p[0], p[1], 6, Math.atan2(p[1] - cy, p[0] - cx)); return [p[0], p[1], e[0], e[1]]; });
            const segs = fr.slice();
            for (let k = 0; k < ns; k++) { const e = pol(cx, cy, len[k], ang[k]); segs.push([cx, cy, e[0], e[1]]); }
            // the sticky spiral: straight pieces between spokes, sagging a little
            const r0 = R * 0.12, steps = nt * ns;
            for (let s = 0; s < steps; s++) {
              const k = s % ns, k2 = (k + 1) % ns, f0 = s / steps, f1 = (s + 1) / steps;
              const d0 = Math.min(len[k] * 0.96, r0 + (R - r0) * f0), d1 = Math.min(len[k2] * 0.96, r0 + (R - r0) * f1);
              if (d0 >= len[k] * 0.95 && d1 >= len[k2] * 0.95) continue;
              const p0 = pol(cx, cy, d0, ang[k]), p1 = pol(cx, cy, d1, ang[k2] + (k2 === 0 ? TW : 0)), m = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 + Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) * 0.06];
              segs.push([p0[0], p0[1], m[0], m[1]], [m[0], m[1], p1[0], p1[1]]);
            }
            for (let s = 0; s < ns * 3; s++) { const k = s % ns, k2 = (k + 1) % ns, d = R * 0.03 + s / (ns * 3) * R * 0.07, p0 = pol(cx, cy, d, ang[k]), p1 = pol(cx, cy, d + R * 0.07 / ns, ang[k2]); segs.push([p0[0], p0[1], p1[0], p1[1]]); }
            g.lines(segs, o);
            if (P.swSpider) {
              const sx = cx + R * 0.02, sy = cy + R * 0.02, b = R * 0.045, legs = [];
              for (let s = -1; s <= 1; s += 2) for (let k = 0; k < 4; k++) { const a = (s > 0 ? 0 : Math.PI) + s * (-0.9 + k * 0.6), kn = pol(sx, sy, b * 2.2, a - s * 0.5), ft = pol(kn[0], kn[1], b * 2, a + s * 0.5); legs.push([sx, sy, kn[0], kn[1]], [kn[0], kn[1], ft[0], ft[1]]); }
              g.lines(legs, { c: L.out ? K : '#111111', w: Math.max(L.out ? L.lw : 0.3, b * 0.22), abs: L.out, cap: 'round' });
              L.circle(sx, sy + b * 1.3, b * 1.35, '#3a2a1a'); L.circle(sx, sy - b * 0.4, b * 0.8, '#2a1d12');
            }
          });
          return '';
        });

      /* ======================= Patterns from world cultures ======================= */
      // move every edge of a convex polygon inwards by d (a true offset, so bars between cells keep one width)
      function shrink(pl, d) {
        const s = Math.sign(pl.reduce((a, q, i) => { const n = pl[(i + 1) % pl.length]; return a + q[0] * n[1] - n[0] * q[1]; }, 0)) || 1;
        let out = pl;
        for (let i = 0; i < pl.length && out.length > 2; i++) {
          const p = pl[i], q = pl[(i + 1) % pl.length], a = (q[1] - p[1]) * s, b = -(q[0] - p[0]) * s, L = Math.hypot(a, b);
          if (L < 1e-9) continue;
          out = clipHP(out, a, b, a * p[0] + b * p[1] - d * L);
        }
        return out;
      }
      // ice-ray: split the box again and again with straight cuts at any angle
      function iceCells(r, B, n) {
        const cells = [rectPts(B.x, B.y, B.w, B.h)];
        for (let k = 0; k < n; k++) {
          let bi = 0, ba = 0; cells.forEach((c, i) => { const a = area(c); if (a > ba) { ba = a; bi = i; } });
          const c = cells[bi], m = centroid(c);
          for (let t = 0; t < 10; t++) {
            const xs = c.map(p => p[0]), ys = c.map(p => p[1]), px = m[0] + (r() - 0.5) * (Math.max(...xs) - Math.min(...xs)) * 0.5, py = m[1] + (r() - 0.5) * (Math.max(...ys) - Math.min(...ys)) * 0.5;
            const a = r() * Math.PI, nx = Math.cos(a), ny = Math.sin(a), cc = nx * px + ny * py;
            const p1 = clipHP(c, nx, ny, cc), p2 = clipHP(c, -nx, -ny, -cc);
            if (p1.length > 2 && p2.length > 2 && area(p1) > ba * 0.22 && area(p2) > ba * 0.22) { cells.splice(bi, 1, p1, p2); break; }
          }
        }
        return cells;
      }

      /* ---------- 631 uroko ---------- */
      defTemplate(631, 'uroko', 'Uroko (scales)', CAT,
        'From Japan: rows of triangles in two colours, the fish or dragon scales worn to ward off harm. Choose the triangle size and the colours.',
        [SIZE('urSize', 18, 5, 80), pCol('urA', 'Colour 1', '#8c2a2a'), pCol('urB', 'Colour 2', '#f1e6cf'), ...COLOURING],
        (g, P, A) => {
          const s = Math.max(3, +P.urSize || 18), h = s * 0.866;
          return allOver(g, P, A, P.urB, L => {
            for (let j = 0; j * h < A.h + h; j++) for (let i = -1; i * s < A.w + s; i++) {
              const x = A.x + i * s + (j % 2 ? s / 2 : 0), y = A.y + j * h;
              L.fill([[x, y + h], [x + s / 2, y], [x + s, y + h]], P.urA);
              if (L.out) L.fill([[x + s / 2, y], [x + s * 1.5, y], [x + s, y + h]], null);
            }
          });
        });

      /* ---------- 632 yagasuri ---------- */
      defTemplate(632, 'yagasuri', 'Yagasuri (arrow feathers)', CAT,
        'From Japan: columns of arrow fletching, pointing up and down in turn, worn for luck and for an arrow that never comes back. Choose the size and the colours.',
        [SIZE('ygSize', 16, 5, 60), pCol('ygA', 'Colour 1', '#5b2a6e'), pCol('ygB', 'Colour 2', '#f4eee2'), pBool('ygShaft', 'Centre lines', true), ...COLOURING],
        (g, P, A) => {
          const w = Math.max(3, +P.ygSize || 16), h = w * 1.25;
          return allOver(g, P, A, P.ygB, L => {
            for (let i = 0; i * w < A.w + w; i++) for (let j = -2; j * h < A.h + 2 * h; j++) {
              const x = A.x + i * w, y = A.y + j * h + (i % 2 ? h / 2 : 0), dn = i % 2, k = h * 0.4;
              const pts = dn ? [[x, y], [x + w / 2, y + k], [x + w, y], [x + w, y + h - k], [x + w / 2, y + h], [x, y + h - k]] : [[x, y + k], [x + w / 2, y], [x + w, y + k], [x + w, y + h], [x + w / 2, y + h - k], [x, y + h]];
              if (j % 2 === 0) L.fill(pts, P.ygA); else if (L.out) L.fill(pts, null);
              if (P.ygShaft) L.line([[x + w / 2, y], [x + w / 2, y + h]], j % 2 ? P.ygA : P.ygB, Math.max(0.3, w * 0.04));
            }
          });
        });

      /* ---------- 633 tatewaku ---------- */
      defTemplate(633, 'tatewaku', 'Tatewaku (rising steam)', CAT,
        'From Japan: pairs of wavy lines that swell and narrow like steam rising, sometimes with small flowers in the wide parts. Choose the width, the colours and the flowers.',
        [SIZE('twW', 22, 8, 80), pBool('twFlowers', 'Flowers in the wide parts', true), pCol('twA', 'Colour 1', '#2f4f6e'), pCol('twB', 'Colour 2', '#e8e1cf'), pCol('twC', 'Flower colour', '#c84b4b'), ...COLOURING],
        (g, P, A) => {
          const W = Math.max(4, +P.twW || 22), H = W * 1.6, amp = W * 0.22;
          return allOver(g, P, A, P.twB, L => {
            const xOf = (k, y) => A.x + k * W / 2 + (k % 2 ? -1 : 1) * amp * Math.sin((y - A.y) / H * TW);
            for (let k = -2; k * W / 2 < A.w + W; k += 2) {
              const left = [], right = [];
              for (let y = A.y - 2; y <= A.y + A.h + 2; y += H / 24) { left.push([xOf(k, y), y]); right.unshift([xOf(k + 1, y), y]); }
              L.fill(left.concat(right), P.twA);
              if (L.out) { const l2 = [], r2 = []; for (let y = A.y - 2; y <= A.y + A.h + 2; y += H / 24) { l2.push([xOf(k + 1, y), y]); r2.unshift([xOf(k + 2, y), y]); } L.fill(l2.concat(r2), null); }
              if (P.twFlowers) for (let y = A.y + H * 0.75; y < A.y + A.h + H; y += H) {
                const cx = A.x + (k + 1.5) * W / 2, rr = W * 0.12;
                for (let q = 0; q < 5; q++) { const p = pol(cx, y, rr, q / 5 * TW - Math.PI / 2); L.circle(p[0], p[1], rr * 0.62, P.twC); }
                L.circle(cx, y, rr * 0.45, P.twB);
              }
            }
          });
        });

      /* ---------- 634 kumiko ---------- */
      defTemplate(634, 'kumiko', 'Kumiko lattice', CAT,
        'From Japan: thin strips of wood fitted together without nails into a square lattice, each square filled with a small design such as hemp leaf (asanoha). Choose the infill, the square size and the colours.',
        [pSel('kmFill', 'Infill', 'asanoha', [['asanoha', 'Hemp leaf (asanoha)'], ['kaku', 'Squares in squares'], ['mixed', 'Mixed']]), SIZE('kmSize', 34, 12, 120), pLen('kmBar', 'Strip width', 1.2, 0.3, 4, 0.1),
          pCol('kmWood', 'Wood colour', '#c99a5b'), pCol('kmPaper', 'Paper colour', '#f6f0e0'), ...COLOURING],
        (g, P, A) => {
          const S = Math.max(5, +P.kmSize || 34), bw = Math.max(0.3, +P.kmBar || 1.2);
          return allOver(g, P, A, P.kmPaper, L => {
            const thin = [], thick = [];
            const nx = Math.ceil(A.w / S), ny = Math.ceil(A.h / S);
            for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
              const x = A.x + i * S, y = A.y + j * S, c = [x + S / 2, y + S / 2], fill = P.kmFill === 'mixed' ? ((i + j) % 2 ? 'kaku' : 'asanoha') : P.kmFill;
              if (fill === 'asanoha') {
                const corners = rectPts(x, y, S, S);
                for (let q = 0; q < 4; q++) {
                  const a = corners[q], b = corners[(q + 1) % 4], t = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3];
                  thin.push([[a, t], bw * 0.7], [[b, t], bw * 0.7], [[c, t], bw * 0.7]);
                }
                thin.push([[[x, y], [x + S, y + S]], bw * 0.8], [[[x + S, y], [x, y + S]], bw * 0.8]);
              } else {
                const d = [[c[0], y], [x + S, c[1]], [c[0], y + S], [x, c[1]]], e = rectPts(x + S * 0.25, y + S * 0.25, S * 0.5, S * 0.5);
                thin.push([d.concat([d[0]]), bw * 0.8], [e.concat([e[0]]), bw * 0.8]);
                thin.push([[[x, y], [x + S * 0.25, y + S * 0.25]], bw * 0.6], [[[x + S, y], [x + S * 0.75, y + S * 0.25]], bw * 0.6], [[[x + S, y + S], [x + S * 0.75, y + S * 0.75]], bw * 0.6], [[[x, y + S], [x + S * 0.25, y + S * 0.75]], bw * 0.6]);
              }
            }
            for (let i = 0; i <= nx; i++) thick.push([[[A.x + i * S, A.y - 1], [A.x + i * S, A.y + A.h + 1]], bw * 1.6]);
            for (let j = 0; j <= ny; j++) thick.push([[[A.x - 1, A.y + j * S], [A.x + A.w + 1, A.y + j * S]], bw * 1.6]);
            if (L.out) { g.lines(thin.map(([p]) => p).flatMap(p => p.slice(1).map((q, k) => [p[k][0], p[k][1], q[0], q[1]])), { c: K, w: L.lw, abs: true, cap: 'round' }); L.bars(thick, P.kmWood, 'butt'); }
            else L.bars(thin.concat(thick), P.kmWood, 'butt');
          });
        });

      /* ---------- 635 ice-ray lattice ---------- */
      defTemplate(635, 'ice-ray', 'Ice-ray lattice', CAT,
        'From China: window lattices of straight bars at every angle, like the cracks in ice on a pond. Choose the number of panes, the bar width and the colours.',
        [pInt('irPanes', 'Panes', 60, 8, 300), pLen('irBar', 'Bar width', 1.6, 0.4, 6, 0.1), pBool('irTint', 'Panes in different tints', false),
          pCol('irBarCol', 'Bar colour', '#5a2e1c'), pCol('irPane', 'Pane colour', '#eef0e6'), SEED, ...COLOURING],
        (g, P, A) => {
          const r = rngOf(P, 35), bw = Math.max(0.3, +P.irBar || 1.6);
          const cells = iceCells(r, A, Math.max(2, Math.round(+P.irPanes || 60)) - 1);
          return allOver(g, P, A, P.irBarCol, L => {
            cells.forEach(c => { const s = shrink(c, bw / 2); if (s.length > 2) L.fill(s, P.irTint ? mix(P.irPane, pick(r, ['#c8d7de', '#e4d2b0', '#cfe0c6', '#ffffff']), 0.5) : P.irPane); });
            if (!L.out) g.rect(A.x, A.y, A.w, A.h, { c: P.irBarCol, w: bw * 2 });
          });
        });

      /* ---------- 636 xiangyun ---------- */
      defTemplate(636, 'xiangyun', 'Xiangyun (auspicious clouds)', CAT,
        'From China: lucky clouds drawn as curls and swirls with trailing tails, repeated across silk, porcelain and carving. Choose the cloud size and the colours; prints well as a colouring sheet.',
        [SIZE('xySize', 40, 15, 150), pCol('xyBg', 'Background', '#a3221f'), pCol('xyCloud', 'Cloud colour', '#f1d38a'), pCol('xyLine', 'Line colour', '#7a1714'), ...COLOURING],
        (g, P, A) => {
          const S = Math.max(5, +P.xySize || 40), W = S * 1.5, H = S * 0.95;
          const spiral = (cx, cy, R, dir) => { const pts = []; for (let k = 0; k <= 30; k++) { const t = k / 30, a = dir * t * TW * 1.15 - Math.PI / 2; pts.push(pol(cx, cy, R * (0.85 - t * 0.6), a)); } return pts; };
          return allOver(g, P, A, P.xyBg, L => {
            const lw = Math.max(0.35, S * 0.025);
            for (let j = -1; j * H < A.h + H; j++) for (let i = -1; i * W < A.w + W; i++) {
              const x = A.x + i * W + (j % 2 ? W / 2 : 0), y = A.y + j * H, m = j % 2 ? -1 : 1, s = S / 40;
              const tail = [[x - m * 6 * s, y + 6 * s], [x - m * 26 * s, y + 9 * s], [x - m * 32 * s, y + 12 * s], [x - m * 24 * s, y + 12.5 * s], [x - m * 6 * s, y + 11 * s]];
              L.fill(chaikin(tail, 2), P.xyCloud, { c: P.xyLine, w: lw });
              [[0, 0, 9], [12, 2, 7], [-10, 3, 6.5], [5, -9, 6]].forEach(([dx, dy, rr]) => L.circle(x + m * dx * s, y + dy * s, rr * s, P.xyCloud, { c: P.xyLine, w: lw }));
              [[0, 0, 9, 1], [12, 2, 7, -1], [-10, 3, 6.5, 1], [5, -9, 6, -1]].forEach(([dx, dy, rr, d]) => L.line(spiral(x + m * dx * s, y + dy * s, rr * s, d * m), P.xyLine, lw));
            }
          });
        });

      /* ---------- 637 cracked-ice and plum-blossom lattice ---------- */
      defTemplate(637, 'cracked-ice-plum', 'Cracked-ice and plum-blossom lattice', CAT,
        'From China (bingmei): an ice-ray lattice with a plum branch in flower laid over it, the promise of spring as the ice breaks up. Set in a classic window: a round moon window, a fan or a square. Choose the frame, the blossoms and the colours.',
        [pSel('cpFrame', 'Window shape', 'moon', [['moon', 'Round moon window'], ['fan', 'Fan window'], ['square', 'Square window'], ['page', 'Whole page']]), pInt('cpPanes', 'Panes', 45, 8, 200), pInt('cpFlowers', 'Blossoms', 24, 0, 80), pLen('cpFlower', 'Blossom size', 10, 3, 24, 0.5),
          pLen('cpBar', 'Bar width', 1.4, 0.4, 5, 0.1), pCol('cpWall', 'Wall colour', '#e9e2d0'), pCol('cpBarCol', 'Bar colour', '#4a2a1c'), pCol('cpPane', 'Pane colour', '#f8f6ee'), pCol('cpBlossom', 'Blossom colour', '#e7849a'), pCol('cpBranch', 'Branch colour', '#3b2618'), SEED, ...COLOURING],
        (g, P, A) => {
          const r = rngOf(P, 37), L = look(g, P), bw = Math.max(0.3, +P.cpBar || 1.4), fs = Math.max(2, +P.cpFlower || 7);
          const cx = A.x + A.w / 2, cy = A.y + A.h / 2, R = Math.min(A.w, A.h) * 0.46;
          let outer, inner;
          if (P.cpFrame === 'moon') { outer = ellPts(cx, cy, R, R, 0, 90); inner = ellPts(cx, cy, R - bw * 4, R - bw * 4, 0, 90); }
          else if (P.cpFrame === 'fan') {
            const fc = [cx, cy + R * 0.55], R1 = Math.min(A.w * 0.49, R * 1.25), R0 = R1 * 0.32, a0 = Math.PI * 1.13, a1 = Math.PI * 1.87, t = bw * 4;
            outer = arcPts(fc[0], fc[1], R1, a0, a1, 50).concat(arcPts(fc[0], fc[1], R0, a1, a0, 20));
            inner = arcPts(fc[0], fc[1], R1 - t, a0 + t / R1, a1 - t / R1, 50).concat(arcPts(fc[0], fc[1], R0 + t, a1 - t / R0 * 0.6, a0 + t / R0 * 0.6, 20));
          } else if (P.cpFrame === 'square') { outer = rectPts(cx - R, cy - R, 2 * R, 2 * R); inner = rectPts(cx - R + bw * 4, cy - R + bw * 4, 2 * R - bw * 8, 2 * R - bw * 8); }
          else { outer = rectPts(A.x, A.y, A.w, A.h); inner = rectPts(A.x + bw * 3, A.y + bw * 3, A.w - bw * 6, A.h - bw * 6); }
          const xs = inner.map(p => p[0]), ys = inner.map(p => p[1]), B = { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
          const cells = iceCells(r, B, Math.max(2, Math.round(+P.cpPanes || 45)) - 1);
          // the plum branch: a main bough across the window with twigs; blossoms at the twig ends and along the bough
          const bars = [], spots = [];
          const bough = (p, a, len, w, d) => {
            let q = p; const pts = [p];
            for (let k = 0; k < 5; k++) { q = pol(q[0], q[1], len / 5, a + (r() - 0.5) * 0.7); pts.push(q); if (d > 0 || r() < 0.4) spots.push(q); }
            bars.push([pts, w]);
            if (d >= 2) { spots.push(q); return; }
            for (let k = 1; k < pts.length; k += 1 + Math.floor(r() * 2)) bough(pts[k], a + (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.5), len * 0.45, w * 0.55, d + 1);
          };
          bough([B.x - B.w * 0.05, B.y + B.h * (0.75 + r() * 0.2)], -0.45 - r() * 0.3, Math.hypot(B.w, B.h) * 0.85, Math.max(1, B.w / 40), 0);
          g.layer('Pattern', () => {
            L.bg(A, P.cpWall);
            L.fill(outer, P.cpBarCol);
            clipTo(g, inner, () => {
              if (!L.out) g.poly(inner, null, true, P.cpBarCol);
              cells.forEach(c => { const s = shrink(c, bw / 2); if (s.length > 2) L.fill(s, P.cpPane); });
              L.bars(bars, P.cpBranch, 'round');
              const nf = Math.round(+P.cpFlowers || 0);
              for (let k = 0; k < nf && spots.length; k++) {
                const p = spots[Math.floor(r() * spots.length)], x = p[0] + (r() - 0.5) * fs * 0.6, y = p[1] + (r() - 0.5) * fs * 0.6, s = fs * (0.7 + r() * 0.4), a = r() * TW;
                for (let q = 0; q < 5; q++) { const pp = pol(x, y, s * 0.3, a + q / 5 * TW); L.circle(pp[0], pp[1], s * 0.24, P.cpBlossom, { c: shade(P.cpBlossom, -0.25), w: s * 0.03 }); }
                L.circle(x, y, s * 0.12, '#f2d36b');
              }
            });
            if (L.out) g.poly(inner, L.OL, true);
          });
          return '';
        });

      /* ---------- 638 kente ---------- */
      const KENTE = ['#e0b521', '#1f7a3a', '#b8261f', '#141414', '#2b4a9a'];
      defTemplate(638, 'kente', 'Kente cloth', CAT,
        'From the Asante and Ewe peoples of Ghana and Togo: narrow woven strips sewn side by side, blocks of warp stripes alternating with blocks of woven motifs. Choose the strip width and the colours.',
        [pLen('ktW', 'Strip width', 24, 10, 80, 1), pCol('ktA', 'Colour 1', KENTE[0]), pCol('ktB', 'Colour 2', KENTE[1]), pCol('ktC', 'Colour 3', KENTE[2]), pCol('ktD', 'Colour 4', KENTE[3]), SEED, ...COLOURING],
        (g, P, A) => {
          const r = rngOf(P, 38), sw = Math.max(5, +P.ktW || 24), bh = sw * 1.5, C = [P.ktA, P.ktB, P.ktC, P.ktD];
          const kinds = []; for (let j = 0; j < 80; j++) kinds.push([Math.floor(r() * 4), Math.floor(r() * 4), Math.floor(r() * 3) + 1]);
          return allOver(g, P, A, P.ktA, L => {
            for (let i = 0; i * sw < A.w; i++) for (let j = 0; j * bh < A.h; j++) {
              const x = A.x + i * sw, y = A.y + j * bh, [kd, c1, c2] = kinds[(j + i * 3) % kinds.length], col2 = C[(c1 + c2) % 4];
              if ((i + j) % 2 === 0) { // warp-stripe block
                L.rect(x, y, sw, bh, C[0]);
                [[0.06, 0.14, 3], [0.2, 0.26, 1], [0.44, 0.56, 2], [0.74, 0.8, 1], [0.86, 0.94, 3]].forEach(([a, b, c]) => L.rect(x + a * sw, y, (b - a) * sw, bh, C[c]));
              } else {
                L.rect(x, y, sw, bh, C[c1]);
                if (kd === 0) for (let q = 0; q < 6; q++) L.rect(x, y + (q + 0.25) * bh / 6, sw, bh / 12, col2);
                else if (kd === 1) for (let q = 0; q < 4; q++) for (let p = 0; p < 3; p++) if ((p + q) % 2) L.rect(x + p * sw / 3, y + q * bh / 4, sw / 3, bh / 4, col2);
                else if (kd === 2) for (let q = 0; q < 3; q++) L.fill([[x, y + (q + 1) * bh / 3], [x + sw / 2, y + q * bh / 3 + bh * 0.04], [x + sw, y + (q + 1) * bh / 3]], col2);
                else { L.rect(x + sw * 0.2, y + bh * 0.1, sw * 0.6, bh * 0.8, col2); L.rect(x + sw * 0.35, y + bh * 0.25, sw * 0.3, bh * 0.5, C[c1]); }
              }
            }
            const seams = []; for (let i = 1; i * sw < A.w; i++) seams.push([A.x + i * sw, A.y, A.x + i * sw, A.y + A.h]);
            L.lines(seams, '#000000', 0.3);
          });
        });

      /* ---------- 639 Kuba cloth ---------- */
      function kubaField(L, A, kind, S, col, lw) {
        const segs = [];
        if (kind === 'diamond') {
          for (let k = -Math.ceil(A.h / S) - 2; k * S < A.w + A.h + S; k++) for (const o of [0, S * 0.22]) {
            segs.push([A.x + k * S + o, A.y, A.x + k * S + o + A.h, A.y + A.h], [A.x + k * S + o, A.y + A.h, A.x + k * S + o + A.h, A.y]);
          }
        } else if (kind === 'zigzag') {
          for (let y = A.y; y < A.y + A.h + S; y += S * 0.5) for (let x = A.x - S; x < A.x + A.w + S; x += S) segs.push([x, y, x + S / 2, y - S * 0.35], [x + S / 2, y - S * 0.35, x + S, y]);
        } else if (kind === 'steps') {
          for (let j = 0; j * S < A.h + S; j++) for (let i = 0; i * S < A.w + S; i++) { const x = A.x + i * S, y = A.y + j * S; for (let q = 1; q <= 3; q++) { const d = q * S / 8; segs.push([x + d, y + d, x + S - d, y + d], [x + S - d, y + d, x + S - d, y + S - d], [x + S - d, y + S - d, x + d, y + S - d], [x + d, y + S - d, x + d, y + d]); } }
        } else {
          for (let j = 0; j * S < A.h + S; j++) for (let i = 0; i * S < A.w + S; i++) { const x = A.x + i * S, y = A.y + j * S, h = S / 2; if ((i + j) % 2) segs.push([x, y + h * 0.5, x + S, y + h * 0.5], [x, y + h * 1.5, x + S, y + h * 1.5]); else segs.push([x + h * 0.5, y, x + h * 0.5, y + S], [x + h * 1.5, y, x + h * 1.5, y + S]); }
        }
        L.lines(segs, col, lw, { cap: 'butt' });
      }
      defTemplate(639, 'kuba-cloth', 'Kuba cloth', CAT,
        'From the Kuba kingdom, Democratic Republic of the Congo: raffia cloth embroidered with bold line patterns that change suddenly part way across, so no two pieces are the same. Choose the two patterns, the size and the colours.',
        [pSel('kbA', 'First pattern', 'diamond', [['diamond', 'Diamond lattice'], ['zigzag', 'Zigzags'], ['steps', 'Squares in squares'], ['blocks', 'Woven blocks']]),
          pSel('kbB', 'Second pattern', 'steps', [['diamond', 'Diamond lattice'], ['zigzag', 'Zigzags'], ['steps', 'Squares in squares'], ['blocks', 'Woven blocks']]),
          SIZE('kbSize', 22, 8, 80), pDeg('kbSlant', 'Slant of the change', 20), pCol('kbBg', 'Background', '#d9b98a'), pCol('kbLine', 'Line colour', '#3d2414'), SEED, ...COLOURING],
        (g, P, A) => {
          const r = rngOf(P, 39), S = Math.max(4, +P.kbSize || 22), a = (+P.kbSlant || 0) * DEG, lw = Math.max(0.5, S * 0.07), mx = A.x + A.w * (0.4 + r() * 0.2), my = A.y + A.h / 2;
          const nx = Math.cos(a), ny = Math.sin(a), c0 = nx * mx + ny * my, box = rectPts(A.x, A.y, A.w, A.h);
          return allOver(g, P, A, P.kbBg, L => {
            [[1, P.kbA], [-1, P.kbB]].forEach(([s, kind]) => clipTo(g, clipHP(box, s * nx, s * ny, s * c0), () => kubaField(L, A, kind, S, P.kbLine, lw)));
            const e1 = [mx - ny * A.h * 2, my + nx * A.h * 2], e2 = [mx + ny * A.h * 2, my - nx * A.h * 2];
            L.line([e1, e2], P.kbLine, lw * 1.6);
          });
        });

      /* ---------- band motifs (mud cloth and pysanka) ---------- */
      const BAND = {
        z: (L, x, y, w, h, c, lw) => { const pts = []; for (let u = 0; u <= w + h; u += h * 0.5) pts.push([x + u, y + (Math.round(u / (h * 0.5)) % 2 ? h * 0.2 : h * 0.8)]); L.line(pts, c, lw); },
        d: (L, x, y, w, h, c) => { for (let u = h * 0.3; u < w; u += h * 0.5) L.circle(x + u, y + h / 2, h * 0.13, c); },
        x: (L, x, y, w, h, c, lw) => { const s = []; for (let u = h * 0.15; u < w; u += h * 0.8) s.push([x + u, y + h * 0.2, x + u + h * 0.6, y + h * 0.8], [x + u + h * 0.6, y + h * 0.2, x + u, y + h * 0.8]); L.lines(s, c, lw); },
        l: (L, x, y, w, h, c, lw) => { const s = [[x, y + h * 0.2, x + w, y + h * 0.2], [x, y + h * 0.8, x + w, y + h * 0.8]]; for (let u = h * 0.2; u < w; u += h * 0.35) s.push([x + u, y + h * 0.2, x + u, y + h * 0.8]); L.lines(s, c, lw); },
        c: (L, x, y, w, h, c, lw, bg) => { for (let u = h * 0.5; u < w; u += h * 1.1) { L.circle(x + u, y + h / 2, h * 0.4, c); L.circle(x + u, y + h / 2, h * 0.27, bg); L.circle(x + u, y + h / 2, h * 0.13, c); } },
        v: (L, x, y, w, h, c, lw) => { const s = []; for (let u = 0; u < w; u += h * 0.45) s.push([x + u, y + h * 0.2, x + u + h * 0.3, y + h * 0.5], [x + u + h * 0.3, y + h * 0.5, x + u, y + h * 0.8]); L.lines(s, c, lw); },
        t: (L, x, y, w, h, c) => { for (let u = 0; u < w; u += h * 0.6) { L.fill([[x + u, y + h], [x + u + h * 0.3, y + h * 0.35], [x + u + h * 0.6, y + h]], c); } },
        w: (L, x, y, w, h, c, lw) => { const pts = []; for (let u = 0; u <= w; u += h * 0.08) pts.push([x + u, y + h / 2 + Math.sin(u / h * Math.PI * 1.4) * h * 0.3]); L.line(pts, c, lw); for (let u = h * 0.36; u < w; u += h * 1.43) { L.circle(x + u, y + h * 0.22, h * 0.09, c); L.circle(x + u + h * 0.71, y + h * 0.78, h * 0.09, c); } },
        s: (L, x, y, w, h, c) => { for (let u = h * 0.55; u < w; u += h * 1.1) { const pts = []; for (let q = 0; q < 16; q++) pts.push(pol(x + u, y + h / 2, q % 2 ? h * 0.18 : h * 0.42, q / 16 * TW)); L.fill(pts, c); } }
      };
      function bands(g, L, A, spec, bh, fg, bg2, lw) {
        const letters = String(spec || '').toLowerCase().split('').filter(ch => BAND[ch]);
        if (!letters.length) letters.push('z');
        let y = A.y, k = 0;
        while (y < A.y + A.h) {
          const ch = letters[k % letters.length];
          BAND[ch](L, A.x, y + lw * 2, A.w, bh - lw * 4, fg, lw, bg2);
          y += bh;
          L.lines([[A.x, y - lw * 0.5, A.x + A.w, y - lw * 0.5], [A.x, y + lw * 1.2, A.x + A.w, y + lw * 1.2]], fg, lw * 0.6);
          k++;
        }
      }

      /* ---------- 640 bogolanfini (mud cloth) ---------- */
      defTemplate(640, 'bogolanfini', 'Bogolanfini (mud cloth)', CAT,
        'From the Bamana people of Mali: cotton dyed dark with fermented mud, leaving pale motifs in rows: zigzags, dots, crosses, ladders and circles. Type the order of the rows and choose the colours.',
        [pText('bgBands', 'Rows, top to bottom: z zigzag, d dots, x crosses, l ladder, c circles, v arrows', 'zdxlcvdz'), pLen('bgH', 'Row height', 16, 6, 60, 0.5),
          pCol('bgGround', 'Background', '#3a2618'), pCol('bgMotif', 'Motif colour', '#ead9b5'), ...COLOURING],
        (g, P, A) => {
          const h = Math.max(4, +P.bgH || 16);
          return allOver(g, P, A, P.bgGround, L => bands(g, L, A, P.bgBands, h, P.bgMotif, P.bgGround, Math.max(0.5, h * 0.07)));
        });

      /* ---------- 641 Ndebele house painting ---------- */
      const NDEBELE = ['#f2c12e', '#2f6db5', '#c8322f', '#2f8a4a', '#f2f0e8', '#7a4a9a'];
      defTemplate(641, 'ndebele', 'Ndebele house painting', CAT,
        'From the Ndebele people of South Africa: bright geometric panels of steps, chevrons, diamonds and razor-blade shapes, each colour framed in thick black lines. Choose the number of panels and the seed; prints well as a colouring sheet.',
        [pInt('ndCols', 'Panels across', 3, 1, 8), pInt('ndRows', 'Panels down', 4, 1, 10), pLen('ndLine', 'Black line width', 1.6, 0.6, 5, 0.1), pCol('ndBg', 'Background', '#f2f0e8'), SEED, ...COLOURING],
        (g, P, A) => {
          const r = rngOf(P, 41), nc = Math.max(1, Math.round(+P.ndCols || 3)), nr = Math.max(1, Math.round(+P.ndRows || 4)), pw = A.w / nc, ph = A.h / nr;
          return allOver(g, P, A, P.ndBg, L => {
            const lw = Math.max(0.4, +P.ndLine || 1.6), E = { c: K, w: lw, join: 'miter' }, F = (pts, c) => L.fill(pts, c, E);
            for (let j = 0; j < nr; j++) for (let i = 0; i < nc; i++) {
              const x = A.x + i * pw, y = A.y + j * ph, m = Math.min(pw, ph) * 0.08, X = x + m, Y = y + m, W = pw - 2 * m, H = ph - 2 * m, cx = X + W / 2, cy = Y + H / 2;
              const c = () => pick(r, NDEBELE.slice(0, 4).concat(NDEBELE[5]));
              F(rectPts(x + m * 0.4, y + m * 0.4, pw - m * 0.8, ph - m * 0.8), pick(r, NDEBELE.slice(0, 4)));
              F(rectPts(X, Y, W, H), P.ndBg);
              const kind = Math.floor(r() * 4);
              if (kind === 0) {
                for (let q = 0; q < 4; q++) {
                  const hw = W / 2 * (1 - q * 0.22), hq = H * (0.92 - q * 0.2), n = 4 - Math.min(2, q), pts = [[cx - hw, Y + H]];
                  for (let st = 0; st < n; st++) { const x0 = cx - hw + st * hw / n, yT = Y + H - (st + 1) * hq / n; pts.push([x0, yT], [x0 + hw / n, yT]); }
                  const right = pts.slice(0, -1).reverse().map(p => [2 * cx - p[0], p[1]]);
                  F(pts.concat(right), c());
                }
              }
              else if (kind === 1) { const n = 4; for (let q = 0; q < n; q++) { const y0 = Y + q * H / n, d = H / n * 0.55; F([[X, y0 + d], [cx, y0], [X + W, y0 + d], [X + W, y0 + d + H / n * 0.45], [cx, y0 + H / n * 0.45], [X, y0 + d + H / n * 0.45]], c()); } }
              else if (kind === 2) { for (let q = 0; q < 3; q++) { const k = 1 - q * 0.3; F([[cx, cy - H / 2 * k], [cx + W / 2 * k, cy], [cx, cy + H / 2 * k], [cx - W / 2 * k, cy]], c()); } }
              else { const bw = W * 0.8, bh = H * 0.32, n = bh * 0.3; F([[cx - bw / 2, cy - bh / 2], [cx + bw / 2, cy - bh / 2], [cx + bw / 2, cy - n / 2], [cx + bw / 2 - n, cy], [cx + bw / 2, cy + n / 2], [cx + bw / 2, cy + bh / 2], [cx - bw / 2, cy + bh / 2], [cx - bw / 2, cy + n / 2], [cx - bw / 2 + n, cy], [cx - bw / 2, cy - n / 2]], c()); F(rectPts(cx - bw * 0.25, cy - bh * 0.18, bw * 0.5, bh * 0.36), c()); F(rectPts(X, Y, W, H * 0.12), c()); F(rectPts(X, Y + H * 0.88, W, H * 0.12), c()); }
            }
          });
        });

      /* ---------- 642 papel picado ---------- */
      const PICADO = ['#e2348a', '#f39a1e', '#2fb0d8', '#7ac143', '#f2d22e', '#8a4bc2'];
      defTemplate(642, 'papel-picado', 'Papel picado', CAT,
        'From Mexico: banners of tissue paper cut with flowers, stars and lace, strung across streets for fiestas and the Day of the Dead. Choose the motif and the number of banners; print as coloured banners or as a cutting template.',
        [pSel('ppMotif', 'Middle motif', 'flower', [['flower', 'Flower'], ['star', 'Star'], ['heart', 'Heart'], ['bird', 'Bird']]), pInt('ppN', 'Banners across', 2, 1, 4), pInt('ppRows', 'Rows of banners', 2, 1, 3),
          pSel('ppKind', 'Print as', 'banner', [['banner', 'Coloured banners'], ['cut', 'Cutting template (cut out the grey parts)']]), pCol('ppBg', 'Background', '#2b2340')],
        (g, P, A) => {
          const nc = Math.max(1, Math.round(+P.ppN || 2)), nr = Math.max(1, Math.round(+P.ppRows || 2)), cut = P.ppKind === 'cut', cw = A.w / nc, ch = A.h / nr;
          g.layer('Pattern', () => {
            if (!cut) g.fillRect(A.x, A.y, A.w, A.h, P.ppBg);
            for (let j = 0; j < nr; j++) {
              const sy = A.y + j * ch + ch * 0.06;
              if (!cut) g.line(A.x, sy, A.x + A.w, sy, { c: '#f4f0e6', w: 0.5 });
              for (let i = 0; i < nc; i++) {
                const x = A.x + i * cw + cw * 0.06, y = sy, w = cw * 0.88, h = ch * 0.88, col = PICADO[(i + j * 2) % PICADO.length];
                const hole = cut ? '#bdbdbd' : P.ppBg, paper = cut ? '#ffffff' : col, o = cut ? { c: K, w: 0.4 } : null;
                g.rect(x, y, w, h, cut ? { c: K, w: 0.5 } : null, paper);
                if (cut) g.line(x, y + h * 0.08, x + w, y + h * 0.08, { c: K, w: 0.3, dash: [2, 1.5] });
                const H = (pts) => g.poly(pts, o, true, hole), Cc = (cx, cy, rr) => g.circle(cx, cy, rr, o, hole);
                // scalloped bottom edge
                const nS = Math.max(6, Math.round(w / (h * 0.07))), sw = w / nS;
                for (let k = 0; k < nS; k++) H([[x + k * sw, y + h + 0.01]].concat(arcPts(x + k * sw + sw / 2, y + h, sw / 2, Math.PI, TW, 8)).concat([[x + (k + 1) * sw, y + h + 0.01]]));
                // lace border of small diamonds and dots
                const iy0 = y + h * 0.14, iy1 = y + h * 0.84, bx0 = x + w * 0.07, bx1 = x + w * 0.93, dS = Math.min(w, h) * 0.035;
                for (let u = bx0; u <= bx1; u += dS * 3) { H([[u, iy0 - dS], [u + dS, iy0], [u, iy0 + dS], [u - dS, iy0]]); H([[u, iy1 - dS], [u + dS, iy1], [u, iy1 + dS], [u - dS, iy1]]); }
                for (let v = iy0 + dS * 3; v <= iy1 - dS * 2; v += dS * 3) { Cc(bx0, v, dS * 0.6); Cc(bx1, v, dS * 0.6); }
                const cx = x + w / 2, cy = (iy0 + iy1) / 2, R = Math.min(w * 0.32, (iy1 - iy0) * 0.4);
                if (P.ppMotif === 'flower') { for (let q = 0; q < 8; q++) H(petal(pol(cx, cy, R * 0.28, q / 8 * TW), pol(cx, cy, R, q / 8 * TW), R * 0.16, 8)); Cc(cx, cy, R * 0.16); }
                else if (P.ppMotif === 'star') { for (let q = 0; q < 8; q++) H([[cx, cy].map((v, t) => v + (t ? Math.sin : Math.cos)(q / 8 * TW) * R * 0.25), pol(cx, cy, R, q / 8 * TW + 0.18), pol(cx, cy, R * 0.55, q / 8 * TW + TW / 16)]); Cc(cx, cy, R * 0.14); }
                else if (P.ppMotif === 'heart') { const pts = []; for (let q = 0; q < 40; q++) { const t = q / 40 * TW; pts.push([cx + R * 0.06 * 16 * Math.pow(Math.sin(t), 3), cy - R * 0.06 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]); } H(pts); }
                else {
                  const parts = [ellPts(cx, cy + R * 0.1, R * 0.55, R * 0.26, -0.15, 30), ellPts(cx + R * 0.55, cy - R * 0.2, R * 0.17, R * 0.17, 0, 20), [[cx - R * 0.4, cy + R * 0.1], [cx - R * 0.95, cy - R * 0.15], [cx - R * 0.85, cy + R * 0.35]], petal([cx - R * 0.1, cy], [cx - R * 0.35, cy - R * 0.85], R * 0.18, 10), [[cx + R * 0.68, cy - R * 0.24], [cx + R * 0.92, cy - R * 0.14], [cx + R * 0.7, cy - R * 0.1]]];
                  if (cut) parts.forEach(pp => g.poly(pp, { c: K, w: 0.8 }, true, hole));
                  parts.forEach(pp => g.poly(pp, null, true, hole));
                  g.circle(cx + R * 0.6, cy - R * 0.24, R * 0.04, null, paper);
                }
                // corner sprigs
                [[x + w * 0.2, cy - R * 0.6], [x + w * 0.8, cy - R * 0.6], [x + w * 0.2, cy + R * 0.6], [x + w * 0.8, cy + R * 0.6]].forEach(([px, py]) => { for (let q = 0; q < 4; q++) H(petal([px, py], pol(px, py, R * 0.3, q / 4 * TW + TW / 8), R * 0.06, 5)); });
              }
            }
          });
          return '';
        });

      /* ---------- 643 Talavera tiles ---------- */
      defTemplate(643, 'talavera', 'Talavera tiles', CAT,
        'From Puebla, Mexico, and Talavera de la Reina, Spain: glazed tiles with a central flower, corner quarter-flowers that join into new flowers where four tiles meet, and bands of colour. Choose the tile size and colours.',
        [pLen('tvSize', 'Tile size', 50, 20, 150, 1), pCol('tvBg', 'Background', '#fbf7ec'), pCol('tvA', 'Colour 1', '#1f3f8f'), pCol('tvB', 'Colour 2', '#f0a51f'), pCol('tvC', 'Colour 3', '#2f7a4a'), ...COLOURING],
        (g, P, A) => {
          const S = Math.max(8, +P.tvSize || 50);
          return allOver(g, P, A, P.tvBg, L => {
            const lw = Math.max(0.3, S * 0.008), E = { c: P.tvA, w: lw };
            for (let j = 0; j * S < A.h + S; j++) for (let i = 0; i * S < A.w + S; i++) {
              const x = A.x + i * S, y = A.y + j * S, cx = x + S / 2, cy = y + S / 2;
              for (const [kx, ky] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const px = x + kx * S, py = y + ky * S, a0 = Math.atan2(cy - py, cx - px); L.fill([[px, py]].concat(arcPts(px, py, S * 0.26, a0 - Math.PI / 4, a0 + Math.PI / 4, 8)), P.tvA); L.fill([[px, py]].concat(arcPts(px, py, S * 0.14, a0 - Math.PI / 4, a0 + Math.PI / 4, 6)), P.tvB); }
              for (let q = 0; q < 4; q++) { const a = q / 4 * TW; L.fill(petal(pol(cx, cy, S * 0.27, a), pol(cx, cy, S * 0.47, a), S * 0.035, 6), P.tvC, E); }
              for (let q = 0; q < 8; q++) { const a = (q + 0.5) / 8 * TW; L.fill(petal([cx, cy], pol(cx, cy, S * 0.3, a), S * 0.06, 8), P.tvA); }
              for (let q = 0; q < 8; q++) { const a = q / 8 * TW; L.fill(petal([cx, cy], pol(cx, cy, S * 0.22, a), S * 0.05, 8), P.tvB, E); }
              L.circle(cx, cy, S * 0.07, P.tvA); L.circle(cx, cy, S * 0.035, P.tvB);
              if (!L.out) g.rect(x, y, S, S, { c: '#d8d2c0', w: 0.25 });
            }
            if (L.out) { const s = []; for (let i = 0; i * S < A.w + S; i++) s.push([A.x + i * S, A.y, A.x + i * S, A.y + A.h]); for (let j = 0; j * S < A.h + S; j++) s.push([A.x, A.y + j * S, A.x + A.w, A.y + j * S]); g.lines(s, L.OL); }
          });
        });

      /* ---------- 644 wycinanki ---------- */
      defTemplate(644, 'wycinanki', 'Wycinanki (paper cuts)', CAT,
        'From Poland: layered paper cuts in bright colours, either a round star (gwiazda) or a tree of life (leluja), each layer cut from a folded sheet so both halves match. Print the finished picture or each layer separately to cut out.',
        [pSel('wyKind', 'Design', 'star', [['star', 'Round star (gwiazda)'], ['tree', 'Tree of life (leluja)']]), pSel('wyShow', 'Show', 'whole', [['whole', 'Finished picture'], ['layers', 'Each layer separately, to cut out']]),
          pCol('wyBg', 'Background', '#f6f1e4'), pCol('wyA', 'Colour 1', '#1d1d1d'), pCol('wyB', 'Colour 2', '#c8322f'), pCol('wyC', 'Colour 3', '#2f7a4a'), pCol('wyD', 'Colour 4', '#f0b52a'), pCol('wyE', 'Colour 5', '#2f5db5')],
        (g, P, A) => {
          const C = [P.wyA, P.wyB, P.wyC, P.wyD, P.wyE];
          // each layer: a list of closed outlines in a unit box centred on 0, all the same colour
          const layers = [];
          if (P.wyKind !== 'tree') {
            const lobes = (n, r0, r1, sh) => { const o = []; for (let k = 0; k < n * 8; k++) { const t = k / (n * 8) * TW, m = Math.pow(Math.abs(Math.cos(t * n / 2)), sh); o.push(pol(0, 0, r0 + (r1 - r0) * m, t)); } return [o]; };
            layers.push(lobes(16, 0.84, 1, 0.6), lobes(8, 0.45, 0.88, 1.6), lobes(8, 0.3, 0.66, 3).map(p => p.map(q => [q[0] * Math.cos(TW / 16) - q[1] * Math.sin(TW / 16), q[0] * Math.sin(TW / 16) + q[1] * Math.cos(TW / 16)])), lobes(12, 0.2, 0.32, 1), [ellPts(0, 0, 0.12, 0.12, 0, 30)]);
          } else {
            const base = [[[-0.035, 0.95], [0.035, 0.95], [0.035, -0.6], [-0.035, -0.6]]];
            for (let k = 0; k < 4; k++) { const y = 0.7 - k * 0.38, L0 = 0.55 - k * 0.08; base.push(petal([0, y], [L0, y - 0.25], 0.09, 10), petal([0, y], [-L0, y - 0.25], 0.09, 10)); }
            base.push(ellPts(0, -0.72, 0.24, 0.24, 0, 30));
            const flowers = [[0, -0.72, 0.2]]; for (let k = 0; k < 3; k++) { const y = 0.7 - k * 0.38 - 0.25, L0 = 0.55 - k * 0.08; flowers.push([L0, y, 0.12], [-L0, y, 0.12]); }
            base.push(...flowers.slice(1).map(([x, y, s]) => ellPts(x, y, s, s, 0, 24)));
            layers.push(base);
            layers.push(flowers.flatMap(([x, y, s]) => { const o = []; for (let q = 0; q < 6; q++) o.push(petal([x, y], pol(x, y, s * 0.95, q / 6 * TW), s * 0.18, 6)); return o; }));
            layers.push(flowers.map(([x, y, s]) => ellPts(x, y, s * 0.5, s * 0.5, 0, 20)));
            layers.push([0, 1, 2, 3].flatMap(k => { const y = 0.7 - k * 0.38, L0 = 0.45 - k * 0.08; return [petal([0.08, y - 0.04], [L0, y - 0.22], 0.04, 8), petal([-0.08, y - 0.04], [-L0, y - 0.22], 0.04, 8)]; }));
            layers.push(flowers.map(([x, y, s]) => ellPts(x, y, s * 0.2, s * 0.2, 0, 14)));
          }
          g.layer('Pattern', () => {
            g.fillRect(A.x, A.y, A.w, A.h, P.wyBg);
            if (P.wyShow === 'layers') {
              const n = layers.length, cols = n > 4 ? 3 : 2, rows = Math.ceil(n / cols), cw = A.w / cols, ch = A.h / rows, R = Math.min(cw, ch) * 0.44;
              layers.forEach((ly, k) => { const x = A.x + (k % cols + 0.5) * cw, y = A.y + (Math.floor(k / cols) + 0.5) * ch; ly.forEach(pl => g.poly(place(pl, x, y, R), { c: K, w: 0.4 }, true, mix(C[k % 5], '#ffffff', 0.55))); g.line(x, y - R * 1.02, x, y + R * 1.02, { c: '#777777', w: 0.25, dash: [2, 1.5] }); g.text(String(k + 1), A.x + (k % cols) * cw + 3, A.y + Math.floor(k / cols) * ch + 5, { size: 4, bold: true, free: true, c: P.textCol }); });
            } else {
              const R = Math.min(A.w, A.h) * 0.46, cx = A.x + A.w / 2, cy = A.y + A.h / 2;
              layers.forEach((ly, k) => ly.forEach(pl => g.poly(place(pl, cx, cy, R), null, true, C[k % 5])));
            }
          });
          return '';
        });

      /* ---------- 645 hex signs ---------- */
      defTemplate(645, 'hex-sign', 'Hex signs', CAT,
        'From the Pennsylvania Dutch, USA: barn stars, a compass rosette of pointed petals inside a ring with a border of teeth, scallops or dots. Choose the points, the border and how many on the page; prints well as a colouring sheet.',
        [pInt('hxPoints', 'Points', 8, 4, 16), pSel('hxBorder', 'Border', 'scallop', [['scallop', 'Scallops'], ['teeth', 'Teeth'], ['dots', 'Dots'], ['plain', 'Plain ring']]), pSel('hxCount', 'Signs on the page', '1', [['1', 'One'], ['2', 'Two'], ['4', 'Four'], ['6', 'Six']]),
          pCol('hxBg', 'Background', '#f4efe2'), pCol('hxA', 'Colour 1', '#c8322f'), pCol('hxB', 'Colour 2', '#f0b52a'), pCol('hxC', 'Colour 3', '#2f6db5'), pCol('hxD', 'Colour 4', '#2f7a4a'), ...COLOURING],
        (g, P, A) => {
          const n = Math.max(3, Math.round(+P.hxPoints || 8)), cnt = +P.hxCount || 1, cols = cnt === 1 ? 1 : 2, rows = Math.ceil(cnt / cols), cw = A.w / cols, ch = A.h / rows;
          return allOver(g, P, A, P.hxBg, L => {
            const E = { c: K, w: 0.5 };
            for (let k = 0; k < cnt; k++) {
              const cx = A.x + (k % cols + 0.5) * cw, cy = A.y + (Math.floor(k / cols) + 0.5) * ch, R = Math.min(cw, ch) * 0.45;
              L.circle(cx, cy, R, P.hxC, E);
              if (P.hxBorder === 'scallop') { const m = n * 3; for (let q = 0; q < m; q++) { const a = q / m * TW, p = pol(cx, cy, R * 0.9, a); L.fill([[cx, cy].map((v, t) => v + (t ? Math.sin : Math.cos)(a - Math.PI / m) * R * 0.82)].concat(arcPts(p[0], p[1], R * Math.PI / m * 0.9, a - Math.PI / 2, a + Math.PI / 2, 8)).concat([pol(cx, cy, R * 0.82, a + Math.PI / m)]), P.hxB, E); } }
              else if (P.hxBorder === 'teeth') { const m = n * 4; for (let q = 0; q < m; q++) { const a = q / m * TW; L.fill([pol(cx, cy, R * 0.8, a - Math.PI / m), pol(cx, cy, R * 0.97, a), pol(cx, cy, R * 0.8, a + Math.PI / m)], P.hxB, E); } }
              else if (P.hxBorder === 'dots') { const m = n * 3; for (let q = 0; q < m; q++) { const p = pol(cx, cy, R * 0.89, q / m * TW); L.circle(p[0], p[1], R * 0.055, P.hxB, E); } }
              L.circle(cx, cy, R * 0.8, P.hxBg, E);
              for (let q = 0; q < n; q++) { const a = q / n * TW - Math.PI / 2; L.fill(petal([cx, cy], pol(cx, cy, R * 0.78, a), R * 0.08 * 8 / n * 1.2, 10), q % 2 ? P.hxA : P.hxD, E); }
              for (let q = 0; q < n; q++) { const a = (q + 0.5) / n * TW - Math.PI / 2; L.fill(petal(pol(cx, cy, R * 0.2, a), pol(cx, cy, R * 0.5, a), R * 0.04, 6), P.hxB, E); }
              L.circle(cx, cy, R * 0.13, P.hxB, E); L.circle(cx, cy, R * 0.06, P.hxA, E);
            }
          });
        });

      /* ---------- 646 pysanka bands ---------- */
      defTemplate(646, 'pysanka-bands', 'Pysanka bands', CAT,
        'From Ukraine: Easter eggs decorated with wax and dye in bands of waves, wolf teeth, stars, ladders and dots. Type the order of the bands and print them flat or on an egg.',
        [pText('pyBands', 'Bands: w waves, t wolf teeth, s stars, l ladder, d dots, x crosses', 'wtsldtxs'), pSel('pyShape', 'Shape', 'egg', [['egg', 'On an egg'], ['flat', 'Flat bands']]), pLen('pyH', 'Band height', 14, 6, 50, 0.5),
          pCol('pyBg', 'Background', '#1b1b1b'), pCol('pyEgg', 'Egg colour', '#b8261f'), pCol('pyMotif', 'Motif colour', '#f0c33a'), ...COLOURING],
        (g, P, A) => {
          const h = Math.max(4, +P.pyH || 14), L = look(g, P), lw = Math.max(0.5, h * 0.07);
          g.layer('Pattern', () => {
            if (P.pyShape === 'flat') { L.bg(A, P.pyEgg); g.clip(A.x, A.y, A.w, A.h, () => bands(g, L, A, P.pyBands, h, P.pyMotif, P.pyEgg, lw)); if (L.out) L.frame(A); return; }
            L.bg(A, P.pyBg);
            const ry = Math.min(A.h * 0.46, A.w * 0.62), rx = ry * 0.74, cx = A.x + A.w / 2, cy = A.y + A.h / 2, egg = [];
            for (let k = 0; k < 90; k++) { const t = k / 90 * TW; egg.push([cx + rx * Math.sin(t) * (1 - 0.13 * Math.cos(t)), cy - ry * Math.cos(t)]); }
            L.fill(egg, P.pyEgg);
            clipTo(g, egg, () => bands(g, L, { x: cx - rx * 1.2, y: cy - ry, w: rx * 2.4, h: ry * 2 }, P.pyBands, h, P.pyMotif, P.pyEgg, lw));
            g.poly(egg, L.out ? L.OL : { c: K, w: 0.5 }, true);
          });
          return '';
        });

      /* ---------- 647 azulejo ---------- */
      const AZ = {
        flower: (F, c1, c2) => { F(petal([0, 0], [0.62, 0], 0.13, 10), c1); F(petal([0, 0], [0.42, 0.42], 0.09, 10), c2); F(ellPts(0, 0, 0.14, 0.14, 0, 20), c2); F(arcPts(1, 1, 0.42, Math.PI, Math.PI * 1.5, 10).concat(arcPts(1, 1, 0.3, Math.PI * 1.5, Math.PI, 10)), c1); F(petal([0.66, 0.98], [0.75, 0.68], 0.05, 6), c2); F(petal([0.98, 0.66], [0.68, 0.75], 0.05, 6), c2); },
        star: (F, c1, c2) => { F([[0, 0], [0.7, 0], [0.32, 0.13], [0.5, 0.5], [0.13, 0.32], [0, 0.7]], c1); F([[0, 0], [0.32, 0.13], [0.5, 0.5], [0.13, 0.32]], c2); F([[1, 0.55], [0.55, 1], [1, 1]], c1); F([[0.75, 0], [1, 0], [1, 0.25]], c2); F([[0, 0.75], [0, 1], [0.25, 1]], c2); },
        vine: (F, c1, c2, Ln) => { const sp = []; for (let k = 0; k <= 30; k++) { const t = k / 30, a = t * TW * 1.1; sp.push([0.5 + Math.cos(a) * 0.32 * (1 - t * 0.8), 0.5 + Math.sin(a) * 0.32 * (1 - t * 0.8)]); } Ln(sp, c1); Ln([[0, 0], [0.5, 0.18]], c1); F(petal([0.18, 0.06], [0.4, 0.02], 0.05, 6), c2); F(petal([0.82, 0.82], [0.98, 0.98], 0.05, 6), c2); F(ellPts(0.5, 0.5, 0.06, 0.06, 0, 14), c2); F(petal([0.05, 0.6], [0.05, 0.95], 0.04, 6), c1); F(petal([0.6, 0.05], [0.95, 0.05], 0.04, 6), c1); }
      };
      defTemplate(647, 'azulejo', 'Azulejo tiles', CAT,
        'From Portugal and Spain: glazed tiles whose quarter design is mirrored into all four corners, so tiles meet in larger stars and flowers across a wall. Choose the motif, the tile size and the colours.',
        [pSel('azMotif', 'Motif', 'flower', [['flower', 'Flower'], ['star', 'Star'], ['vine', 'Curling vine']]), pLen('azSize', 'Tile size', 45, 15, 150, 1), pCol('azBg', 'Background', '#f8f6ef'), pCol('azA', 'Colour 1', '#1f4b9a'), pCol('azB', 'Colour 2', '#6f9fd8'), ...COLOURING],
        (g, P, A) => {
          const S = Math.max(6, +P.azSize || 45), h = S / 2, motif = AZ[P.azMotif] || AZ.flower;
          return allOver(g, P, A, P.azBg, L => {
            for (let j = 0; j * S < A.h + S; j++) for (let i = 0; i * S < A.w + S; i++) {
              const cx = A.x + i * S + h, cy = A.y + j * S + h;
              for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
                const T = pts => pts.map(p => [cx + p[0] * h * sx, cy + p[1] * h * sy]);
                motif((pts, c) => L.fill(T(pts), c), P.azA, P.azB, (pts, c) => L.line(T(pts), c, Math.max(0.5, S * 0.02)));
              }
              if (!L.out) g.rect(cx - h, cy - h, S, S, { c: '#c9cdd6', w: 0.25 });
            }
            if (L.out) { const s = []; for (let i = 0; i * S < A.w + S; i++) s.push([A.x + i * S, A.y, A.x + i * S, A.y + A.h]); for (let j = 0; j * S < A.h + S; j++) s.push([A.x, A.y + j * S, A.x + A.w, A.y + j * S]); g.lines(s, L.OL); }
          });
        });

      /* ---------- 648 Cosmatesque ---------- */
      defTemplate(648, 'cosmatesque', 'Cosmatesque inlay', CAT,
        'From medieval Rome and Italy: church floors of coloured stone, great roundels linked by bands (the quincunx) set among triangles within triangles. Choose the layout, how deep the triangles go and the colours.',
        [pSel('cmLayout', 'Layout', 'quincunx', [['quincunx', 'Five roundels (quincunx)'], ['band', 'Bands of triangles']]), pInt('cmDepth', 'Triangles within triangles', 3, 0, 5),
          pCol('cmBg', 'Background', '#f1ebe0'), pCol('cmA', 'Colour 1', '#8c1f2a'), pCol('cmB', 'Colour 2', '#2f5a3a'), pCol('cmC', 'Colour 3', '#d4b26a'), ...COLOURING],
        (g, P, A) => {
          const d = Math.max(0, Math.min(5, Math.round(+P.cmDepth || 0)));
          const sier = (L, a, b, c, k, c1, c2) => { if (k <= 0) return; const ab = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], bc = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2], ca = [(c[0] + a[0]) / 2, (c[1] + a[1]) / 2]; L.fill([ab, bc, ca], c2); sier(L, a, ab, ca, k - 1, c1, c2); sier(L, ab, b, bc, k - 1, c1, c2); sier(L, ca, bc, c, k - 1, c1, c2); };
          const triField = (L, B, s, c1, c2) => { const h = s * 0.866; for (let j = 0; j * h < B.h + h; j++) for (let i = -1; i * s < B.w + s; i++) { const x = B.x + i * s + (j % 2 ? s / 2 : 0), y = B.y + j * h, a = [x, y + h], b = [x + s / 2, y], c = [x + s, y + h]; L.fill([a, b, c], c1); sier(L, a, b, c, d, c1, c2); } };
          return allOver(g, P, A, P.cmBg, L => {
            if (P.cmLayout === 'band') {
              const bh = Math.min(A.w, A.h) / 6;
              for (let y = A.y, k = 0; y < A.y + A.h; y += bh, k++) {
                if (k % 2 === 0) clipTo(g, rectPts(A.x, y, A.w, bh), () => triField(L, { x: A.x, y, w: A.w, h: bh }, bh / 0.866 / 1, k % 4 ? P.cmA : P.cmB, P.cmBg));
                else { for (let x = A.x; x < A.x + A.w; x += bh) L.fill([[x + bh / 2, y + bh * 0.08], [x + bh * 0.92, y + bh / 2], [x + bh / 2, y + bh * 0.92], [x + bh * 0.08, y + bh / 2]], P.cmC); }
                L.line([[A.x, y], [A.x + A.w, y]], P.cmA, Math.max(0.5, bh * 0.04));
              }
              return;
            }
            const s = Math.min(A.w, A.h) / 7;
            triField(L, A, s, P.cmB, P.cmBg);
            const cx = A.x + A.w / 2, cy = A.y + A.h / 2, R = Math.min(A.w, A.h) * 0.26, rr = R * 0.5, off = Math.min(A.w / 2 - rr * 1.25, A.h / 2 - rr * 1.25);
            const rounds = [[cx, cy, R], [cx - off, cy - off, rr], [cx + off, cy - off, rr], [cx - off, cy + off, rr], [cx + off, cy + off, rr]];
            const ring = (x, y, r) => { L.circle(x, y, r * 1.22, P.cmC); const n = Math.max(12, Math.round(r * 0.9)); for (let q = 0; q < n; q++) { const a0 = q / n * TW, a1 = (q + 1) / n * TW; L.fill([pol(x, y, r * 1.02, a0), pol(x, y, r * 1.2, (a0 + a1) / 2), pol(x, y, r * 1.02, a1)], q % 2 ? P.cmA : P.cmB); } L.circle(x, y, r, P.cmA); L.circle(x, y, r * 0.55, P.cmB); };
            const band = []; rounds.slice(1).forEach(([x, y]) => band.push([[[cx, cy], [x, y]], rr * 0.45]));
            L.bars(band, P.cmC, 'butt');
            rounds.forEach(([x, y, r]) => ring(x, y, r));
          });
        });

      /* ---------- 649 tapa cloth ---------- */
      defTemplate(649, 'tapa', 'Tapa cloth', CAT,
        'From Tonga, Fiji, Samoa and across the Pacific: bark beaten into cloth and painted in squares of hatching, triangles, stars, fish bones and zigzags in brown and black. Choose the grid and the colours.',
        [pInt('tpCols', 'Squares across', 4, 1, 12), pInt('tpRows', 'Squares down', 6, 1, 16), pCol('tpBg', 'Background', '#efe0c2'), pCol('tpA', 'Colour 1', '#6b3417'), pCol('tpB', 'Colour 2', '#1d1410'), SEED, ...COLOURING],
        (g, P, A) => {
          const r = rngOf(P, 49), nc = Math.max(1, Math.round(+P.tpCols || 4)), nr = Math.max(1, Math.round(+P.tpRows || 6)), cw = A.w / nc, ch = A.h / nr;
          return allOver(g, P, A, P.tpBg, L => {
            const lw = Math.max(0.4, Math.min(cw, ch) * 0.02);
            for (let j = 0; j < nr; j++) for (let i = 0; i < nc; i++) {
              const m = Math.min(cw, ch) * 0.1, x = A.x + i * cw + m, y = A.y + j * ch + m, w = cw - 2 * m, h = ch - 2 * m, kind = Math.floor(r() * 6), c1 = r() < 0.5 ? P.tpA : P.tpB;
              clipTo(g, rectPts(x, y, w, h), () => {
                if (kind === 0) { const s = []; for (let u = -h; u < w; u += lw * 3) s.push([x + u, y + h, x + u + h, y]); L.lines(s, c1, lw); }
                else if (kind === 1) { const n = 5, tw = w / n; for (let q = 0; q < n; q++) { L.fill([[x + q * tw, y + h], [x + (q + 0.5) * tw, y + h * 0.5], [x + (q + 1) * tw, y + h]], c1); L.fill([[x + q * tw, y], [x + (q + 0.5) * tw, y + h * 0.45], [x + (q + 1) * tw, y]], P.tpA === c1 ? P.tpB : P.tpA); } }
                else if (kind === 2) { const cx = x + w / 2, cy = y + h / 2, R = Math.min(w, h) * 0.45, pts = []; for (let q = 0; q < 16; q++) pts.push(pol(cx, cy, q % 2 ? R * 0.35 : R, q / 16 * TW)); L.fill(pts, c1); L.circle(cx, cy, R * 0.15, P.tpBg); }
                else if (kind === 3) { const s = [[x + w / 2, y, x + w / 2, y + h]]; for (let v = 0; v < h; v += lw * 4) s.push([x + w / 2, y + v, x + w * 0.1, y + v + h * 0.2], [x + w / 2, y + v, x + w * 0.9, y + v + h * 0.2]); L.lines(s, c1, lw); }
                else if (kind === 4) { for (let v = 0; v < h; v += h / 4) { const pts = []; for (let u = 0, k = 0; u <= w + 1; u += w / 8, k++) pts.push([x + u, y + v + (k % 2 ? h * 0.18 : h * 0.04)]); L.line(pts, c1, lw * 1.6); } }
                else { for (let v = h / 8; v < h; v += h / 4) for (let u = w / 8; u < w; u += w / 4) L.circle(x + u, y + v, Math.min(w, h) * 0.06, c1); }
              });
              L.line(rectPts(x, y, w, h).concat([[x, y]]), P.tpB, lw * 1.5);
            }
          });
        });

      /* ---------- 650 bandhani ---------- */
      defTemplate(650, 'bandhani', 'Bandhani (tie-dye dots)', CAT,
        'From Gujarat and Rajasthan, India: cloth pinched and tied in thousands of tiny knots before dyeing, leaving dots that make rosettes, diamonds and waves. Choose the design, the dot size and the colours.',
        [pSel('bdMotif', 'Design', 'rosettes', [['rosettes', 'Rosettes'], ['diamonds', 'Diamonds'], ['waves', 'Waves']]), pLen('bdDot', 'Dot size', 2, 0.8, 6, 0.1), SIZE('bdSize', 34, 12, 120),
          pCol('bdBg', 'Background', '#b51f3a'), pCol('bdA', 'Dot colour', '#f7efd8'), pCol('bdB', 'Dot centre colour', '#f0b52a'), ...COLOURING],
        (g, P, A) => {
          const ds = Math.max(0.5, +P.bdDot || 2), S = Math.max(5, +P.bdSize || 34);
          return allOver(g, P, A, P.bdBg, L => {
            const dot = (x, y, k) => { L.circle(x, y, ds / 2, k ? P.bdB : P.bdA); if (!L.out) g.dots([[x, y]], ds * 0.16, k ? P.bdA : P.bdB); };
            if (P.bdMotif === 'waves') {
              for (let y = A.y; y < A.y + A.h + S; y += S / 3) for (let x = A.x; x < A.x + A.w; x += ds * 1.6) dot(x, y + Math.sin((x - A.x) / S * TW) * S * 0.12, Math.round((y - A.y) / (S / 3)) % 3 === 0);
              return;
            }
            for (let j = 0; j * S < A.h + S; j++) for (let i = 0; i * S < A.w + S; i++) {
              const cx = A.x + i * S + (j % 2 ? S / 2 : 0), cy = A.y + j * S;
              if (P.bdMotif === 'rosettes') {
                dot(cx, cy, 1);
                [[0.12, 6, 0], [0.24, 12, 1], [0.36, 18, 0]].forEach(([rr, n, k]) => { for (let q = 0; q < n; q++) { const p = pol(cx, cy, rr * S, q / n * TW); dot(p[0], p[1], k); } });
              } else {
                [0.16, 0.32, 0.46].forEach((rr, k) => { const R = rr * S, n = Math.max(1, Math.round(R * 4 / (ds * 1.7))); const pts = [[cx, cy - R], [cx + R, cy], [cx, cy + R], [cx - R, cy]]; for (let q = 0; q < 4; q++) for (let t = 0; t < n / 4; t++) { const a = pts[q], b = pts[(q + 1) % 4], f = t / (n / 4); dot(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, k % 2); } });
              }
            }
          });
        });

      /* ======================= Architecture and design styles ======================= */
      const vary = (r, c, k) => mix(c, r() < 0.5 ? '#ffffff' : '#000000', r() * k);

      // herringbone of L × w planks: lattice (w, w) and (L, -L), turned 45° so the V columns stand upright
      function herring(A, Lh, w, fn) {
        const q = Math.SQRT1_2, T = (ox, oy, pts) => pts.map(([x, y]) => [ox + (x - y) * q, oy + (x + y) * q]);
        const di = Lh / q, dj = w / q, m = Math.ceil(Lh * 2 / dj) + 2;
        for (let i = -2; i * di < A.w + di * 2; i++) for (let j = -m; j * dj < A.h + m * dj; j++) {
          const ox = A.x + i * di, oy = A.y + j * dj;
          if (oy < A.y - Lh * 2 || oy > A.y + A.h + Lh * 2) continue;
          fn(T(ox, oy, rectPts(0, 0, Lh, w)), 0, i, j);
          fn(T(ox, oy, rectPts(Lh, w - Lh, w, Lh)), 1, i, j);
        }
      }
      /* ---------- 651 brick bonds ---------- */
      defTemplate(651, 'brick-bonds', 'Brick bonds', CAT,
        'Bricklaying worldwide: the ways bricks are laid so the joints never line up: running (stretcher), stack, English, Flemish and herringbone bonds. Choose the bond, the brick size and the colours.',
        [pSel('bkBond', 'Bond', 'running', [['running', 'Running (stretcher) bond'], ['english', 'English bond'], ['flemish', 'Flemish bond'], ['stack', 'Stack bond'], ['herring', 'Herringbone']]),
          pLen('bkLen', 'Brick length', 30, 10, 120, 1), pLen('bkGap', 'Mortar joint', 1.4, 0.3, 5, 0.1), pCol('bkMortar', 'Mortar colour', '#cfc8ba'), pCol('bkBrick', 'Brick colour', '#a8482f'), pNum('bkVar', 'Colour variety', 0.25, 0, 0.6, 0.05, '×'), SEED, ...COLOURING],
        (g, P, A) => {
          const r = rngOf(P, 51), Lb = Math.max(4, +P.bkLen || 30), m = Math.max(0.2, +P.bkGap || 1.4), hb = Lb * 0.3, hd = Lb / 2, v = +P.bkVar || 0;
          return allOver(g, P, A, P.bkMortar, L => {
            const brick = (x, y, w, h) => L.rect(x + m / 2, y + m / 2, w - m, h - m, vary(r, P.bkBrick, v));
            if (P.bkBond === 'herring') { herring(A, Lb, hb, pts => L.fill(shrink(pts, m / 2), vary(r, P.bkBrick, v))); return; }
            for (let j = 0, y = A.y; y < A.y + A.h; j++, y += hb) {
              if (P.bkBond === 'english' && j % 2) { for (let x = A.x - (j % 4 === 1 ? hd / 2 : 0); x < A.x + A.w; x += hd) brick(x, y, hd, hb); continue; }
              if (P.bkBond === 'flemish') { let x = A.x - (j % 2 ? (Lb + hd) / 2 : 0), k = 0; while (x < A.x + A.w) { const w = k % 2 ? hd : Lb; brick(x, y, w, hb); x += w; k++; } continue; }
              const off = P.bkBond === 'stack' ? 0 : (j % 2 ? Lb / 2 : 0);
              for (let x = A.x - off; x < A.x + A.w; x += Lb) brick(x, y, Lb, hb);
            }
          });
        });

      /* ---------- 652 parquet ---------- */
      defTemplate(652, 'parquet', 'Parquet floors', CAT,
        'Wood floors of France and Europe: short planks laid in herringbone, chevron, basketweave or ladder patterns. Choose the pattern, the plank size and the wood colours.',
        [pSel('pqKind', 'Pattern', 'herring', [['herring', 'Herringbone'], ['chevron', 'Chevron'], ['basket', 'Basketweave'], ['ladder', 'Ladder (brick)']]), pLen('pqLen', 'Plank length', 40, 12, 150, 1),
          pCol('pqA', 'Wood colour 1', '#b07a45'), pCol('pqB', 'Wood colour 2', '#8a5a30'), pCol('pqGap', 'Gap colour', '#4a2e18'), SEED, ...COLOURING],
        (g, P, A) => {
          const r = rngOf(P, 52), Lp = Math.max(4, +P.pqLen || 40), wp = Lp / 4, gap = Math.max(0.2, Lp / 160);
          return allOver(g, P, A, P.pqGap, L => {
            const plank = (pts, c) => L.fill(shrink(pts, gap / 2), vary(r, c, 0.12));
            if (P.pqKind === 'basket') {
              for (let j = 0; j * Lp < A.h + Lp; j++) for (let i = 0; i * Lp < A.w + Lp; i++) for (let q = 0; q < 4; q++) {
                const x = A.x + i * Lp, y = A.y + j * Lp;
                plank((i + j) % 2 ? rectPts(x + q * wp, y, wp, Lp) : rectPts(x, y + q * wp, Lp, wp), (i + j) % 2 ? P.pqA : P.pqB);
              }
            } else if (P.pqKind === 'ladder') {
              for (let j = 0; j * wp < A.h + wp; j++) for (let x = A.x - (j % 2 ? Lp / 2 : 0); x < A.x + A.w; x += Lp) plank(rectPts(x, A.y + j * wp, Lp, wp), j % 2 ? P.pqA : P.pqB);
            } else if (P.pqKind === 'chevron') {
              const d = Lp * 0.7071, h = wp / 0.7071;
              for (let i = 0; i * 2 * d < A.w + 2 * d; i++) for (let j = -2; j * h < A.h + 2 * d; j++) {
                const x = A.x + i * 2 * d, y = A.y + j * h;
                plank([[x, y], [x + d, y + d], [x + d, y + d + h], [x, y + h]], P.pqA);
                plank([[x + d, y + d], [x + 2 * d, y], [x + 2 * d, y + h], [x + d, y + d + h]], P.pqB);
              }
            } else herring(A, Lp, wp, (pts, k) => plank(pts, k ? P.pqB : P.pqA));
          });
        });

      /* ---------- polar fans: rows of semicircles, the back rows drawn first ---------- */
      function fanRows(A, W, fn) {
        const h = W / 2;
        for (let j = -1; j * h < A.h + W; j++) for (let i = -1; i * W < A.w + W; i++) fn(A.x + i * W + (j % 2 ? W / 2 : 0), A.y + j * h + h, j);
      }

      /* ---------- 653 cobblestone fans ---------- */
      defTemplate(653, 'cobble-fans', 'Cobblestone fans', CAT,
        'Streets of Germany, Portugal and Europe: small square setts laid in overlapping fans (segmental arcs), so carts and rain spread out. Choose the fan size, the stone size and the colours.',
        [pLen('cfFan', 'Fan width', 70, 25, 250, 1), pLen('cfStone', 'Stone size', 7, 3, 25, 0.5), pCol('cfJoint', 'Joint colour', '#4a4743'), pCol('cfStoneCol', 'Stone colour', '#9a958c'), SEED, ...COLOURING],
        (g, P, A) => {
          const r = rngOf(P, 53), W = Math.max(8, +P.cfFan || 70), st = Math.max(1.5, +P.cfStone || 7), R = W * 0.72, gap = st * 0.12;
          return allOver(g, P, A, P.cfJoint, L => fanRows(A, W, (cx, cy) => {
            L.fill([[cx - R, cy]].concat(arcPts(cx, cy, R, Math.PI, TW, 30)).concat([[cx + R, cy]]), P.cfJoint);
            for (let rr = st * 0.6; rr + st <= R + 0.01; rr += st) {
              const n = Math.max(1, Math.round(Math.PI * (rr + st / 2) / st));
              for (let k = 0; k < n; k++) {
                const a0 = Math.PI + k / n * Math.PI, a1 = Math.PI + (k + 1) / n * Math.PI;
                const cell = [pol(cx, cy, rr, a0), pol(cx, cy, rr + st, a0), pol(cx, cy, rr + st, a1), pol(cx, cy, rr, a1)];
                L.fill(shrink(cell, gap), vary(r, P.cfStoneCol, 0.2));
              }
            }
          }));
        });

      /* ---------- 654 Art Deco fans ---------- */
      defTemplate(654, 'art-deco-fans', 'Art Deco fans', CAT,
        'Art Deco, 1920s and 1930s: rows of overlapping sunburst fans with rays and stepped arcs, in black, gold and jewel colours. Choose the fan size and the colours; prints well as a colouring sheet.',
        [pLen('adFan', 'Fan width', 40, 15, 160, 1), pInt('adRays', 'Rays', 9, 3, 24), pCol('adBg', 'Background', '#141414'), pCol('adA', 'Colour 1', '#1f6b64'), pCol('adB', 'Colour 2', '#d9b45a'), pCol('adC', 'Colour 3', '#f2ead6'), ...COLOURING],
        (g, P, A) => {
          const W = Math.max(6, +P.adFan || 40), R = W * 0.5, n = Math.max(2, Math.round(+P.adRays || 9));
          return allOver(g, P, A, P.adBg, L => fanRows(A, W, (cx, cy) => {
            const semi = (rr, c) => L.fill([[cx - rr, cy]].concat(arcPts(cx, cy, rr, Math.PI, TW, 26)), c);
            semi(R, P.adB); semi(R * 0.92, P.adA);
            for (let k = 0; k < n; k++) { const a0 = Math.PI + (k + 0.15) / n * Math.PI, a1 = Math.PI + (k + 0.85) / n * Math.PI; L.fill([[cx, cy], pol(cx, cy, R * 0.86, a0), pol(cx, cy, R * 0.86, a1)], k % 2 ? P.adB : P.adC); }
            semi(R * 0.42, P.adB); semi(R * 0.3, P.adBg); semi(R * 0.18, P.adC);
          }));
        });

      /* ---------- 655 Chinese Chippendale ---------- */
      defTemplate(655, 'chinese-chippendale', 'Chinese Chippendale fretwork', CAT,
        'From 18th-century England, after Chinese railings: a lattice of straight bars crossing on the square and the diagonal. Choose the design, the size and the colours.',
        [pSel('ccKind', 'Design', 'cross', [['cross', 'Crossed squares'], ['diamond', 'Diamonds in squares'], ['railing', 'Railing panels']]), SIZE('ccSize', 30, 10, 120), pLen('ccBar', 'Bar width', 2.2, 0.6, 8, 0.1),
          pCol('ccBg', 'Background', '#2f5a4a'), pCol('ccBarCol', 'Bar colour', '#f4efe2'), ...COLOURING],
        (g, P, A) => {
          const S = Math.max(4, +P.ccSize || 30), bw = Math.max(0.4, +P.ccBar || 2.2), bars = [], seg = (a, b, w) => bars.push([[a, b], w || bw]);
          for (let j = -1; j * S < A.h + S; j++) for (let i = -1; i * S < A.w + S; i++) {
            const x = A.x + i * S, y = A.y + j * S;
            seg([x, y], [x + S, y]); seg([x, y], [x, y + S]);
            if (P.ccKind === 'cross') { if ((i + j) % 2 === 0) { seg([x, y], [x + S, y + S], bw * 0.8); seg([x + S, y], [x, y + S], bw * 0.8); } else { const q = S * 0.25; bars.push([rectPts(x + q, y + q, S - 2 * q, S - 2 * q).concat([[x + q, y + q]]), bw * 0.8]); } }
            else if (P.ccKind === 'diamond') { bars.push([[[x + S / 2, y], [x + S, y + S / 2], [x + S / 2, y + S], [x, y + S / 2], [x + S / 2, y]], bw * 0.8]); }
            else if ((Math.floor(i / 2) + Math.floor(j / 2)) % 2 === 0) { seg([x, y], [x + S, y + S], bw * 0.8); seg([x + S, y], [x, y + S], bw * 0.8); seg([x + S / 2, y], [x + S / 2, y + S], bw * 0.6); }
            else { seg([x, y + S / 2], [x + S, y + S / 2], bw * 0.6); seg([x + S / 2, y], [x + S / 2, y + S], bw * 0.6); }
          }
          return allOver(g, P, A, P.ccBg, L => L.bars(bars, P.ccBarCol, 'square'));
        });

      /* ---------- 656 stained glass ---------- */
      const GLASS = { jewel: ['#b8233a', '#2f4f9a', '#e0a92a', '#2f7a4a', '#7a3a9a', '#2fa0b8', '#e06a2a'], pastel: ['#f2b8c6', '#b8d8f0', '#f6e3a0', '#c6e6b8', '#d8c6f0', '#f6d0b0'], blue: ['#1f3f8f', '#2f6db5', '#6fa8dc', '#a9cbe8', '#2fa0b8', '#d8e8f4'] };
      defTemplate(656, 'stained-glass-pattern', 'Stained glass', CAT,
        'Church and house windows worldwide: pieces of coloured glass held in black lead lines. Choose the window shape, the number of pieces and the colours; prints well as a colouring sheet. (Template 98 is blank cartoon paper.)',
        [pSel('sgShape', 'Window shape', 'arch', [['arch', 'Arched'], ['round', 'Round (rose window)'], ['rect', 'Rectangle']]), pInt('sgPieces', 'Pieces of glass', 70, 10, 400), pLen('sgLead', 'Lead line width', 1.6, 0.4, 5, 0.1),
          pSel('sgPal', 'Colours', 'jewel', [['jewel', 'Jewel colours'], ['pastel', 'Pale colours'], ['blue', 'Blues']]), pCol('sgWall', 'Wall colour', '#e9e3d6'), SEED, ...COLOURING],
        (g, P, A) => {
          const r = rngOf(P, 56), L = look(g, P), lead = Math.max(0.3, +P.sgLead || 1.6), pal = GLASS[P.sgPal] || GLASS.jewel, n = Math.max(3, Math.round(+P.sgPieces || 70));
          const cx = A.x + A.w / 2, cy = A.y + A.h / 2;
          let win;
          if (P.sgShape === 'round') { const R = Math.min(A.w, A.h) * 0.47; win = ellPts(cx, cy, R, R, 0, 90); }
          else if (P.sgShape === 'arch') { const w = A.w * 0.8, h = A.h * 0.92, x0 = cx - w / 2, y0 = cy - h / 2; win = [[x0, y0 + h]].concat(arcPts(cx, y0 + w / 2, w / 2, Math.PI, TW, 40)).concat([[x0 + w, y0 + h]]); }
          else win = rectPts(A.x + A.w * 0.06, A.y + A.h * 0.04, A.w * 0.88, A.h * 0.92);
          const xs = win.map(p => p[0]), ys = win.map(p => p[1]), B = [Math.min(...xs) - 1, Math.min(...ys) - 1, Math.max(...xs) + 1, Math.max(...ys) + 1];
          const sp = Math.sqrt((B[2] - B[0]) * (B[3] - B[1]) / n), sites = [];
          if (P.sgShape === 'round') { sites.push([cx, cy]); for (let ring = 1; ring * sp < (B[2] - B[0]) / 2 + sp; ring++) { const m = Math.max(6, Math.round(TW * ring)); const ph = r() * 0.3; for (let k = 0; k < m; k++) sites.push(pol(cx, cy, ring * sp * 0.95, (k + ph) / m * TW)); } }
          else for (let y = B[1]; y < B[3] + sp; y += sp) for (let x = B[0]; x < B[2] + sp; x += sp) sites.push([x + (r() - 0.5) * sp * 0.8, y + (r() - 0.5) * sp * 0.8]);
          const cells = voronoi(sites, B, sp * 3.5);
          g.layer('Pattern', () => {
            L.bg(A, P.sgWall);
            L.fill(win, '#1b1b1b');
            clipTo(g, win, () => {
              if (!L.out) g.poly(win, null, true, '#1b1b1b');
              cells.forEach(c => { const s = shrink(c, lead / 2); if (s.length > 2) L.fill(s, pick(r, pal)); });
            });
            g.poly(win, L.out ? Object.assign({}, L.OL, { w: L.lw * 2 }) : { c: '#1b1b1b', w: lead * 2.5 }, true);
          });
          return '';
        });

      /* ---------- 657 garden trellis ---------- */
      defTemplate(657, 'garden-trellis', 'Garden trellis', CAT,
        'Gardens worldwide: wooden slats crossing over and under in diamonds or squares, sometimes with a climbing vine. Choose the layout, the gap and the colours.',
        [pSel('gtKind', 'Layout', 'diamond', [['diamond', 'Diamonds'], ['square', 'Squares']]), SIZE('gtSize', 30, 10, 120), pLen('gtSlat', 'Slat width', 3, 0.8, 10, 0.1), pBool('gtVine', 'Climbing vine', true),
          pCol('gtBg', 'Background', '#e8eadf'), pCol('gtWood', 'Wood colour', '#f4f1ea'), pCol('gtLeaf', 'Leaf colour', '#4f8a3a'), SEED, ...COLOURING],
        (g, P, A) => {
          const r = rngOf(P, 57), S = Math.max(4, +P.gtSize || 30), w = Math.max(0.6, +P.gtSlat || 3), dia = P.gtKind !== 'square';
          return allOver(g, P, A, P.gtBg, L => {
            const a = [], b = [], D = A.w + A.h;
            for (let k = -Math.ceil(D / S); k * S < D + S; k++) {
              if (dia) { a.push([[[A.x + k * S, A.y], [A.x + k * S + A.h, A.y + A.h]], w]); b.push([[[A.x + k * S, A.y], [A.x + k * S - A.h, A.y + A.h]], w]); }
              else { a.push([[[A.x + k * S, A.y - 1], [A.x + k * S, A.y + A.h + 1]], w]); b.push([[[A.x - 1, A.y + k * S], [A.x + A.w + 1, A.y + k * S]], w]); }
            }
            if (!L.out) { g.lines(b.map(([p]) => [p[0][0] + w * 0.25, p[0][1] + w * 0.25, p[1][0] + w * 0.25, p[1][1] + w * 0.25]), { c: '#000000', w, a: 0.18 }); }
            L.bars(b, shade(P.gtWood, -0.08), 'butt'); L.bars(a, P.gtWood, 'butt');
            if (P.gtVine) {
              const bars = [], leaves = [];
              for (let v = 0; v < 2; v++) {
                let p = [A.x + A.w * (0.25 + v * 0.5), A.y + A.h + 2], ang = -Math.PI / 2;
                for (let k = 0; k < 60 && p[1] > A.y - 5; k++) {
                  ang += (r() - 0.5) * 0.6 + (-Math.PI / 2 - ang) * 0.15; const q = pol(p[0], p[1], A.h / 40, ang); bars.push([[p, q], Math.max(0.6, w * 0.35)]);
                  if (k % 2 === 0) { const s = r() < 0.5 ? -1 : 1; leaves.push(petal(q, pol(q[0], q[1], S * 0.32, ang + s * 1.1), S * 0.07, 8)); }
                  p = q;
                }
              }
              L.bars(bars, shade(P.gtLeaf, -0.3), 'round');
              leaves.forEach(lf => L.fill(lf, vary(r, P.gtLeaf, 0.2), L.out ? null : { c: shade(P.gtLeaf, -0.35), w: 0.25 }));
            }
          });
        });

      /* ---------- 658 terrazzo ---------- */
      defTemplate(658, 'terrazzo', 'Terrazzo', CAT,
        'From Venice, Italy: chips of marble and glass set in cement and polished flat. Choose the chip size, how many chips and the colours.',
        [pLen('tzChip', 'Chip size', 6, 1.5, 30, 0.5), pNum('tzDense', 'How many chips', 1, 0.2, 3, 0.1, '×'), pCol('tzBg', 'Background', '#efe9df'), pCol('tzA', 'Colour 1', '#c96f4a'), pCol('tzB', 'Colour 2', '#3f6f7a'), pCol('tzC', 'Colour 3', '#d9b45a'), pCol('tzD', 'Colour 4', '#8f8a80'), SEED, ...COLOURING],
        (g, P, A) => {
          const r = rngOf(P, 58), s = Math.max(1, +P.tzChip || 6), C = [P.tzA, P.tzB, P.tzC, P.tzD];
          const n = Math.min(6000, Math.round(A.w * A.h / (s * s) * 0.35 * Math.max(0.1, +P.tzDense || 1)));
          return allOver(g, P, A, P.tzBg, L => {
            for (let k = 0; k < n; k++) {
              const x = A.x + r() * A.w, y = A.y + r() * A.h, size = s * (r() < 0.15 ? 1.6 : 0.3 + r() * 0.8), m = 4 + Math.floor(r() * 4), a0 = r() * TW, pts = [];
              for (let q = 0; q < m; q++) pts.push(pol(x, y, size * (0.5 + r() * 0.5), a0 + q / m * TW + (r() - 0.5) * 0.6));
              L.fill(pts, vary(r, pick(r, C), 0.15));
            }
          });
        });

      /* ---------- 659 crazy paving ---------- */
      defTemplate(659, 'crazy-paving', 'Crazy paving', CAT,
        'Garden paths worldwide: broken flagstones of every shape fitted together with mortar between. Choose the stone size, the joint width and the colours; prints well as a colouring sheet.',
        [SIZE('czSize', 30, 10, 120), pLen('czGap', 'Joint width', 1.8, 0.4, 6, 0.1), pCol('czMortar', 'Mortar colour', '#6b665e'), pCol('czStone', 'Stone colour', '#c9b79a'), SEED, ...COLOURING],
        (g, P, A) => {
          const r = rngOf(P, 59), S = Math.max(4, +P.czSize || 30), B = grow(A, S), sites = [];
          jgrid(A, S, S * 0.45, r, true, S).forEach(p => { sites.push(p); if (r() < 0.3) sites.push([p[0] + (r() - 0.5) * S * 0.7, p[1] + (r() - 0.5) * S * 0.7]); });
          const cells = voronoi(sites, [B.x, B.y, B.x + B.w, B.y + B.h], S * 2.6);
          return allOver(g, P, A, P.czMortar, L => cells.forEach(c => { const s = shrink(c, Math.max(0.2, +P.czGap || 1.8) / 2); if (s.length > 2) L.fill(roughen(s, r, S * 0.012, S * 0.15), vary(r, P.czStone, 0.18)); }));
        });

      /* ---------- 660 fish-scale shingles ---------- */
      defTemplate(660, 'fish-scale-shingles', 'Fish-scale shingles', CAT,
        'Victorian houses and old roofs of Europe and North America: rows of wooden or slate shingles with rounded, pointed or cut ends, each row half a shingle along. Choose the shape, the size and the colours.',
        [pSel('fsShape', 'Shingle ends', 'round', [['round', 'Round (fish scale)'], ['point', 'Pointed'], ['hex', 'Cut corners (hexagon)'], ['square', 'Square']]), pLen('fsW', 'Shingle width', 18, 6, 80, 0.5),
          pCol('fsA', 'Colour 1', '#6f8a9a'), pCol('fsB', 'Colour 2', '#4f6a7a'), pCol('fsEdge', 'Edge colour', '#2a3a44'), pNum('fsVar', 'Colour variety', 0.15, 0, 0.6, 0.05, '×'), SEED, ...COLOURING],
        (g, P, A) => {
          const r = rngOf(P, 60), w = Math.max(3, +P.fsW || 18), h = w * 0.62, sh = P.fsShape;
          const end = (x, y) => { // the visible lower edge of a shingle whose top corners are (x, y) and (x + w, y)
            const b = y + h * 1.6;
            if (sh === 'round') return [[x, y], [x + w, y], [x + w, b - w / 2]].concat(arcPts(x + w / 2, b - w / 2, w / 2, 0, Math.PI, 14)).concat([[x, b - w / 2]]);
            if (sh === 'point') return [[x, y], [x + w, y], [x + w, b - w * 0.45], [x + w / 2, b], [x, b - w * 0.45]];
            if (sh === 'hex') return [[x, y], [x + w, y], [x + w, b - w * 0.3], [x + w * 0.7, b], [x + w * 0.3, b], [x, b - w * 0.3]];
            return rectPts(x, y, w, b - y);
          };
          return allOver(g, P, A, P.fsEdge, L => {
            for (let j = Math.ceil(A.h / h) + 1; j >= -2; j--) for (let i = -1; i * w < A.w + w; i++) {
              const x = A.x + i * w + (j % 2 ? w / 2 : 0), y = A.y + j * h - h * 0.6;
              L.fill(end(x, y), vary(r, (i + j) % 3 ? P.fsA : P.fsB, +P.fsVar || 0), { c: P.fsEdge, w: Math.max(0.3, w * 0.03) });
            }
          });
        });

      /* ---------- 661 breeze blocks ---------- */
      defTemplate(661, 'breeze-blocks', 'Breeze blocks', CAT,
        'Mid-century buildings of the 1950s and 1960s, from Florida to Australia: concrete screen blocks with cut-out shapes that let the breeze through. Choose the cut-out, the block size and the colours.',
        [pSel('bbkKind', 'Cut-out', 'circles', [['circles', 'Four circles'], ['quatrefoil', 'Four-leaf (quatrefoil)'], ['diamond', 'Diamonds'], ['flower', 'Flower']]), pLen('bbkSize', 'Block size', 40, 12, 150, 1),
          pCol('bbkBlock', 'Block colour', '#ede6d6'), pCol('bbkHole', 'Shadow colour', '#3f5a5a'), ...COLOURING],
        (g, P, A) => {
          const S = Math.max(4, +P.bbkSize || 40), m = S * 0.04;
          return allOver(g, P, A, shade(P.bbkBlock, -0.25), L => {
            for (let j = 0; j * S < A.h + S; j++) for (let i = 0; i * S < A.w + S; i++) {
              const x = A.x + i * S, y = A.y + j * S, cx = x + S / 2, cy = y + S / 2, H = pts => L.fill(pts, P.bbkHole);
              L.rect(x + m / 2, y + m / 2, S - m, S - m, P.bbkBlock);
              if (P.bbkKind === 'circles') [[1, 1], [3, 1], [1, 3], [3, 3]].forEach(([u, v]) => H(ellPts(x + u * S / 4, y + v * S / 4, S * 0.17, S * 0.17, 0, 28)));
              else if (P.bbkKind === 'quatrefoil') { for (let q = 0; q < 4; q++) { const p = pol(cx, cy, S * 0.16, q * Math.PI / 2); H(ellPts(p[0], p[1], S * 0.15, S * 0.15, 0, 24)); } H(ellPts(cx, cy, S * 0.17, S * 0.17, 0, 24)); [[x + S * 0.08, y + S * 0.08], [x + S * 0.92, y + S * 0.08], [x + S * 0.08, y + S * 0.92], [x + S * 0.92, y + S * 0.92]].forEach(([px, py]) => H(ellPts(px, py, S * 0.05, S * 0.05, 0, 12))); }
              else if (P.bbkKind === 'diamond') { const d = S * 0.38; H([[cx, cy - d], [cx + d, cy], [cx, cy + d], [cx - d, cy]]); [[x + S * 0.12, y + S * 0.12], [x + S * 0.88, y + S * 0.12], [x + S * 0.12, y + S * 0.88], [x + S * 0.88, y + S * 0.88]].forEach(([px, py]) => { const e = S * 0.08; H([[px, py - e], [px + e, py], [px, py + e], [px - e, py]]); }); }
              else { for (let q = 0; q < 8; q++) H(petal(pol(cx, cy, S * 0.1, q / 8 * TW), pol(cx, cy, S * 0.43, q / 8 * TW), S * 0.07, 8)); }
            }
          });
        });

      /* ---------- 662 atomic age ---------- */
      defTemplate(662, 'atomic-age', 'Atomic age', CAT,
        'Mid-century design of the 1950s: boomerangs, starbursts, atoms and little stars scattered on a pale ground, as on diners, fabrics and tabletops. Choose the size and the colours; prints well as a colouring sheet.',
        [SIZE('atSize', 30, 10, 120), pCol('atBg', 'Background', '#f3ead4'), pCol('atA', 'Colour 1', '#2fa59a'), pCol('atB', 'Colour 2', '#e0752f'), pCol('atC', 'Colour 3', '#e3b23c'), pCol('atD', 'Colour 4', '#2b2b2b'), SEED, ...COLOURING],
        (g, P, A) => {
          const r = rngOf(P, 62), S = Math.max(4, +P.atSize || 30), C = [P.atA, P.atB, P.atC, P.atD];
          return allOver(g, P, A, P.atBg, L => packCircles(r, grow(A, S), S * 0.25, S * 0.6, Math.round(A.w * A.h / (S * S) * 12), S * 0.12).forEach(([x, y, R]) => {
            const kind = Math.floor(r() * 4), a = r() * TW, col = pick(r, C);
            if (kind === 0) { // boomerang
              const pts = pathPts('M-11,4 C-9,-1 -4,-6 0,-7 C4,-6 9,-1 11,4 C9,6 7,5 6,3 C4,0 2,-2 0,-2 C-2,-2 -4,0 -6,3 C-7,5 -9,6 -11,4Z', 8)[0];
              L.fill(place(pts, x, y, R / 10, a), col);
            } else if (kind === 1) { // starburst
              const lines = []; for (let q = 0; q < 12; q++) { const e = pol(x, y, R * (q % 2 ? 0.6 : 1), q / 12 * TW + a); lines.push([x, y, e[0], e[1]]); }
              L.lines(lines, col, Math.max(0.4, R * 0.06)); L.circle(x, y, R * 0.12, col);
              lines.forEach(([, , ex, ey], q) => { if (q % 2 === 0) L.circle(ex, ey, R * 0.07, col); });
            } else if (kind === 2) { // atom
              for (let q = 0; q < 3; q++) L.line(ellPts(x, y, R, R * 0.33, a + q * Math.PI / 3, 32).concat([ellPts(x, y, R, R * 0.33, a + q * Math.PI / 3, 32)[0]]), col, Math.max(0.4, R * 0.05));
              L.circle(x, y, R * 0.16, pick(r, C));
            } else { // four-point sparkle
              const pts = []; for (let q = 0; q < 8; q++) pts.push(pol(x, y, q % 2 ? R * 0.16 : R * 0.8, q / 8 * TW + a)); L.fill(pts, col);
            }
          }));
        });

      /* ---------- 663 Bauhaus tiles ---------- */
      defTemplate(663, 'bauhaus-tiles', 'Bauhaus tiles', CAT,
        'From the Bauhaus school, Germany, 1919 to 1933: squares filled with circles, half circles, quarter circles and triangles in red, yellow, blue and black. Choose the grid and the colours.',
        [pInt('bhCols', 'Squares across', 5, 1, 16), pCol('bhBg', 'Background', '#f2ece0'), pCol('bhA', 'Colour 1', '#d1392b'), pCol('bhB', 'Colour 2', '#f0b72a'), pCol('bhC', 'Colour 3', '#1f4b9a'), pCol('bhD', 'Colour 4', '#1b1b1b'), SEED, ...COLOURING],
        (g, P, A) => {
          const r = rngOf(P, 63), nc = Math.max(1, Math.round(+P.bhCols || 5)), S = A.w / nc, nr = Math.ceil(A.h / S), C = [P.bhA, P.bhB, P.bhC, P.bhD, P.bhBg];
          return allOver(g, P, A, P.bhBg, L => {
            for (let j = 0; j < nr; j++) for (let i = 0; i < nc; i++) {
              const x = A.x + i * S, y = A.y + j * S, c1 = pick(r, C), c2 = pick(r, C.filter(c => c !== c1)), rot = Math.floor(r() * 4), kind = Math.floor(r() * 5);
              const T = pts => pts.map(([u, v]) => { const q = [[u, v], [1 - v, u], [1 - u, 1 - v], [v, 1 - u]][rot]; return [x + q[0] * S, y + q[1] * S]; });
              L.fill(T(rectPts(0, 0, 1, 1)), c1);
              if (kind === 0) L.fill(T([[0, 0]].concat(arcPts(0, 0, 1, 0, Math.PI / 2, 16))), c2);
              else if (kind === 1) L.fill(T([[0, 1]].concat(arcPts(0.5, 1, 0.5, Math.PI, TW, 16))), c2);
              else if (kind === 2) L.fill(T([[0, 0], [1, 0], [0, 1]]), c2);
              else if (kind === 3) { L.fill(T(ellPts(0.5, 0.5, 0.38, 0.38, 0, 32)), c2); L.fill(T(ellPts(0.5, 0.5, 0.16, 0.16, 0, 20)), c1); }
              else { L.fill(T(rectPts(0, 0, 0.5, 1)), c2); L.fill(T([[0.5, 0]].concat(arcPts(0.5, 0.5, 0.5, -Math.PI / 2, Math.PI / 2, 16))), pick(r, C)); }
            }
          });
        });

      /* ---------- 664 Memphis ---------- */
      defTemplate(664, 'memphis', 'Memphis design', CAT,
        'From the Memphis group, Milan, 1980s: squiggles, confetti, zigzags, dotted grids, circles and triangles in bright colours. Choose the size and the colours; prints well as a colouring sheet.',
        [SIZE('mpSize', 26, 10, 100), pCol('mpBg', 'Background', '#fbf6ea'), pCol('mpA', 'Colour 1', '#f05a7e'), pCol('mpB', 'Colour 2', '#2fb5c8'), pCol('mpC', 'Colour 3', '#f6c12e'), pCol('mpD', 'Colour 4', '#1b1b1b'), SEED, ...COLOURING],
        (g, P, A) => {
          const r = rngOf(P, 64), S = Math.max(4, +P.mpSize || 26), C = [P.mpA, P.mpB, P.mpC, P.mpD];
          return allOver(g, P, A, P.mpBg, L => packCircles(r, grow(A, S), S * 0.2, S * 0.55, Math.round(A.w * A.h / (S * S) * 14), S * 0.15).forEach(([x, y, R]) => {
            const kind = Math.floor(r() * 6), a = r() * TW, col = pick(r, C), lw = Math.max(0.5, R * 0.14);
            if (kind === 0) { const pts = []; for (let q = 0; q <= 24; q++) { const t = q / 24; pts.push([-R + 2 * R * t, Math.sin(t * TW * 1.5) * R * 0.3]); } L.line(place(pts, x, y, 1, a), col, lw); }
            else if (kind === 1) { const pts = []; for (let q = 0; q <= 6; q++) pts.push([-R + q * R / 3, q % 2 ? -R * 0.3 : R * 0.3]); L.line(place(pts, x, y, 1, a), col, lw); }
            else if (kind === 2) { L.fill(place([[0, -R], [R * 0.87, R * 0.5], [-R * 0.87, R * 0.5]], x, y, 0.9, a), col); }
            else if (kind === 3) { L.circle(x, y, R * 0.8, col); if (!L.out) { const s = []; for (let q = -3; q <= 3; q++) s.push([x - R, y + q * R * 0.25, x + R, y + q * R * 0.25]); clipTo(g, ellPts(x, y, R * 0.8, R * 0.8, 0, 30), () => g.lines(s, { c: pick(r, C.filter(c => c !== col)), w: R * 0.08 })); } }
            else if (kind === 4) { for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) L.circle(x + u * R * 0.55, y + v * R * 0.55, R * 0.1, col); }
            else { L.fill(place(rectPts(-R * 0.8, -R * 0.15, R * 1.6, R * 0.3), x, y, 1, a), col); }
          }));
        });

      /* ---------- 665 De Stijl ---------- */
      defTemplate(665, 'de-stijl', 'De Stijl', CAT,
        'From the Netherlands, 1917 to 1931 (Mondrian, van Doesburg): rectangles divided by thick black lines, a few filled with red, yellow and blue. Choose how many rectangles, the line width and the colours.',
        [pInt('dsN', 'Rectangles', 12, 3, 60), pLen('dsLine', 'Line width', 3, 0.8, 10, 0.1), pNum('dsFill', 'Share in colour', 0.35, 0, 1, 0.05, '×'),
          pCol('dsBg', 'Background', '#f4f1e8'), pCol('dsA', 'Colour 1', '#d1262b'), pCol('dsB', 'Colour 2', '#f2c418'), pCol('dsC', 'Colour 3', '#1d4fa0'), pCol('dsLineCol', 'Line colour', '#111111'), SEED, ...COLOURING],
        (g, P, A) => {
          const r = rngOf(P, 65), n = Math.max(2, Math.round(+P.dsN || 12)), lw = Math.max(0.4, +P.dsLine || 3), rects = [[A.x, A.y, A.w, A.h]];
          while (rects.length < n) {
            let bi = 0, ba = 0; rects.forEach((q, i) => { const a = q[2] * q[3] * (0.6 + r()); if (a > ba) { ba = a; bi = i; } });
            const [x, y, w, h] = rects[bi], f = 0.3 + r() * 0.4;
            if ((w > h) === (r() < 0.8)) rects.splice(bi, 1, [x, y, w * f, h], [x + w * f, y, w * (1 - f), h]);
            else rects.splice(bi, 1, [x, y, w, h * f], [x, y + h * f, w, h * (1 - f)]);
          }
          return allOver(g, P, A, P.dsLineCol, L => rects.forEach(([x, y, w, h]) => { const c = r() < (+P.dsFill || 0) ? pick(r, [P.dsA, P.dsB, P.dsC, P.dsA]) : P.dsBg; L.fill(rectPts(x + lw / 2, y + lw / 2, w - lw, h - lw), c); }));
        });

      /* ======================= Camouflage ======================= */
      const CAMO = { woodland: ['#6b7a45', '#3d4a2a', '#8a7650', '#1e1e18'], desert: ['#d8c49a', '#b59a6a', '#8f7a54', '#e8dcc0'], snow: ['#f2f4f4', '#c9ced2', '#8f969c', '#5e6469'], urban: ['#9a9a9a', '#6a6a6a', '#c8c8c8', '#2e2e2e'] };
      defTemplate(666, 'woodland-camo', 'Woodland camouflage', CAT,
        'Used by armies, hunters and animals: soft-edged blotches in three or four colours that break up a shape against woods, desert, snow or a city. Choose the colours and the blotch size; prints well as a colouring sheet.',
        [pSel('wcPal', 'Colours', 'woodland', [['woodland', 'Woodland'], ['desert', 'Desert'], ['snow', 'Snow'], ['urban', 'City']]), SIZE('wcSize', 40, 10, 150), SEED, ...COLOURING],
        (g, P, A) => {
          const r = rngOf(P, 66), S = Math.max(4, +P.wcSize || 40), pal = CAMO[P.wcPal] || CAMO.woodland;
          return allOver(g, P, A, pal[0], L => {
            [[1, 1, 0.55], [2, 0.7, 0.6], [3, 0.45, 0.8]].forEach(([ci, k, dens]) => {
              const n = Math.round(A.w * A.h / (S * S * k * k) * dens);
              for (let q = 0; q < n; q++) { const x = A.x - S + r() * (A.w + 2 * S), y = A.y - S + r() * (A.h + 2 * S); L.fill(blob(r, x, y, S * k * (0.5 + r() * 0.6), S * k * (0.25 + r() * 0.3), r() * Math.PI, 0.55, 14), pal[ci]); }
            });
          });
        });

      const DAZZLE = { greys: ['#f4f2ea', '#1f2226', '#8a9198'], blues: ['#2c3e57', '#b9c9d6', '#5f7f9a'], pale: ['#f4f2ea', '#56687a', '#a9b8c4'], dark: ['#1f2226', '#8fa3b3', '#4a5a66'] };
      const SHIP = [
        [[4, 50], [95, 50], [87, 71], [16, 71], [9, 60]],
        [[24, 50], [24, 42], [70, 42], [70, 50]],
        [[34, 42], [34, 33], [58, 33], [58, 42]],
        [[40, 33], [40, 24], [50, 24], [50, 33]],
        [[44, 24], [44, 14], [49, 14], [49, 24]],
        [[74, 50], [74, 45], [84, 45], [84, 50]],
        [[12, 50], [12, 46], [20, 46], [20, 50]]
      ];
      defTemplate(667, 'dazzle-camo', 'Dazzle camouflage', CAT,
        'From the First World War (Britain and the USA, Norman Wilkinson): ships painted in clashing stripes and zones, not to hide them but to make their speed and heading hard to judge. Choose the colours, or print a blank ship to design your own.',
        [pSel('dzShow', 'Show', 'dazzle', [['dazzle', 'Painted ship'], ['own', 'Blank ship with zones, to design your own']]), pInt('dzCuts', 'Zone lines', 5, 2, 10),
          pSel('dzScheme', 'Colours', 'greys', [['greys', 'Black, white and grey'], ['blues', 'Blues'], ['pale', 'Pale blue-grey'], ['dark', 'Dark']]), pCol('dzSea', 'Sea colour', '#5f7888'), pCol('dzSky', 'Sky colour', '#e3e5df'), SEED, ...COLOURING],
        (g, P, A) => {
          const r = rngOf(P, 67), L = look(g, P), sc = DAZZLE[P.dzScheme] || DAZZLE.greys, own = P.dzShow === 'own';
          const k = Math.min(A.w / 100, A.h / 80), ox = A.x + (A.w - 100 * k) / 2, oy = A.y + (A.h - 80 * k) / 2 - 4 * k, T = pts => pts.map(p => [ox + p[0] * k, oy + p[1] * k]);
          const parts = SHIP.map(T), seaY = oy + 64 * k;
          let zones = [rectPts(ox, oy + 10 * k, 100 * k, 65 * k)];
          for (let c = 0; c < Math.max(1, Math.round(+P.dzCuts || 5)); c++) {
            const px = ox + (10 + r() * 80) * k, py = oy + (20 + r() * 50) * k, a = r() * Math.PI, nx = Math.cos(a), ny = Math.sin(a), cc = nx * px + ny * py, nz = [];
            zones.forEach(z => { const z1 = clipHP(z, nx, ny, cc), z2 = clipHP(z, -nx, -ny, -cc); if (z1.length > 2) nz.push(z1); if (z2.length > 2) nz.push(z2); });
            zones = nz;
          }
          g.layer('Pattern', () => {
            if (!L.out) { g.fillRect(A.x, A.y, A.w, seaY - A.y, P.dzSky); g.fillRect(A.x, seaY, A.w, A.y + A.h - seaY, P.dzSea); const w = []; for (let y = seaY + 3 * k; y < A.y + A.h; y += 4 * k) w.push([A.x, y, A.x + A.w, y]); g.lines(w, { c: mix(P.dzSea, '#ffffff', 0.25), w: 0.3 }); }
            else { g.line(A.x, seaY, A.x + A.w, seaY, L.OL); }
            g.line(ox + 46.5 * k, oy + 14 * k, ox + 46.5 * k, oy + 4 * k, { c: L.out ? K : '#1f2226', w: L.out ? L.lw : 0.6, abs: L.out });
            parts.forEach(part => clipTo(g, part, () => {
              zones.forEach(z => {
                if (own) { L.fill(z, '#ffffff'); return; }
                const base = pick(r, sc), other = pick(r, sc.filter(c => c !== base)), a = r() * Math.PI, sw = (2 + r() * 4) * k, nx = Math.cos(a), ny = Math.sin(a), m = centroid(z);
                L.fill(z, base);
                for (let t = -60 * k; t < 60 * k; t += sw * 2) { const c0 = nx * m[0] + ny * m[1] + t, band = clipHP(clipHP(z, nx, ny, c0 + sw), -nx, -ny, -c0); if (band.length > 2) L.fill(band, other); }
              });
            }));
            parts.forEach(part => g.poly(part, L.out ? L.OL : { c: '#1f2226', w: 0.5 }, true));
            if (own) parts.forEach(part => clipTo(g, part, () => zones.forEach(z => g.poly(z, { c: '#888888', w: 0.3, dash: [1.5, 1] }, true))));
          });
          return '';
        });


      return { look, allOver, mix, shade };
    })();
