    /**
     * V7 gallery build (Dave approved the gallery on 17 Dec 2026): colouring sheets from simple (big shapes for young
     * colourers) to super detailed (for teens and adults), templates 730-759, category 'Colouring sheets'.
     * Drawn with the kit in tpl-mathpat.js (MATHPAT.K). Every random sheet takes a design number, so the same settings
     * always print the same sheet.
     * The pictures are drawn on a canvas whose short side is 100 units; tall or wide pages get more room round them.
     */
    const COLOURING = ((Math) => { // Math passed in: a local name is quicker to reach in the hot loops
      const CAT = 'Colouring sheets';
      const K = MATHPAT.K;
      const { Doc, render, circD, polyD, lineD, segD, cr, starPts, inPoly, bbOf, pat, fillWith, rng, top, sitesIn, clipHP, INK, WHITE, F, PI } = K;
      const pick = (r, a) => a[Math.floor(r() * a.length)];
      const shuffle = (r, a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };

      /* ---------- drawing helpers (all in canvas units) ---------- */
      const S = (D, d, w, more) => D.path(d, Object.assign({ s: INK, w, cap: 'round', join: 'round' }, more || {}));
      const PW = (D, d, w, f) => D.path(d, { f: f || WHITE, s: INK, w, join: 'round' });
      const C = (D, x, y, r, w, f) => D.path(circD(x, y, r), { f: f || WHITE, s: INK, w });
      const DOT = (D, x, y, r) => D.path(circD(x, y, r), { f: INK });
      const E = (D, x, y, rx, ry, w, rot, f) => D.ellipse(x, y, rx, ry, rot || 0, { f: f || WHITE, s: INK, w });
      const RC = (D, x, y, wd, ht, w, f) => D.rect(x, y, wd, ht, { f: f || WHITE, s: INK, w });
      // a cloud, a bush or a tree top: circles merged into one outline
      const blob = (D, cs, w) => { let a = '', b = ''; cs.forEach(c => { a += circD(c[0], c[1], c[2] + w / 2); b += circD(c[0], c[1], Math.max(0.1, c[2] - w / 2)); }); D.path(a, { f: INK }); D.path(b, { f: WHITE }); };
      const starD = (x, y, R, rr, n, rot) => polyD(starPts(x, y, R, rr, n || 5, rot));
      const heartD = (x, y, q) => `M${F(x)} ${F(y + q * 0.8)}C${F(x - q * 1.6)} ${F(y - q * 0.1)} ${F(x - q * 0.6)} ${F(y - q * 1.2)} ${F(x)} ${F(y - q * 0.35)}C${F(x + q * 0.6)} ${F(y - q * 1.2)} ${F(x + q * 1.6)} ${F(y - q * 0.1)} ${F(x)} ${F(y + q * 0.8)}Z`;
      const leafD = (x, y, a, l, fat) => { fat = fat || 1 / 3; const c = Math.cos(a), s = Math.sin(a), P = (u, v) => F(x + u * c - v * s) + ' ' + F(y + u * s + v * c); return `M${P(0, 0)}Q${P(l / 2, -l * fat)} ${P(l, 0)}Q${P(l / 2, l * fat)} ${P(0, 0)}Z`; };
      const flowerAt = (D, x, y, q, w, n) => { n = n || 5; for (let k = 0; k < n; k++) { const t = k * 2 * PI / n - PI / 2; C(D, x + Math.cos(t) * q * 0.55, y + Math.sin(t) * q * 0.55, q * 0.42, w); } C(D, x, y, q * 0.32, w); };
      // small extras scattered in the free room round a picture: stars, hearts, flowers, bubbles, sparkles, clouds
      function sprinkle(D, r, W, H, busy, kinds, n, w, q0, q1) {
        const placed = [];
        for (let t = 0; t < n * 40 && placed.length < n; t++) {
          const q = q0 + r() * (q1 - q0), x = q * 1.3 + r() * (W - q * 2.6), y = q * 1.3 + r() * (H - q * 2.6);
          if (busy(x, y, q * 1.3)) continue;
          if (placed.some(p => Math.hypot(p[0] - x, p[1] - y) < (p[2] + q) * 1.5)) continue;
          placed.push([x, y, q]);
          const k = pick(r, kinds);
          if (k === 'star') PW(D, starD(x, y, q, q * 0.45, 5, -PI / 2 + r() * 0.5), w);
          else if (k === 'heart') PW(D, heartD(x, y, q * 0.85), w);
          else if (k === 'flower') flowerAt(D, x, y, q, w);
          else if (k === 'bubble') { C(D, x, y, q * 0.7, w); S(D, `M${F(x - q * 0.4)} ${F(y - q * 0.1)}A${F(q * 0.4)} ${F(q * 0.4)} 0 0 1 ${F(x - q * 0.1)} ${F(y - q * 0.4)}`, w * 0.7); }
          else if (k === 'sparkle') S(D, `M${F(x - q * 0.6)} ${F(y)}H${F(x + q * 0.6)}M${F(x)} ${F(y - q * 0.6)}V${F(y + q * 0.6)}`, w);
          else if (k === 'cloud') blob(D, [[x - q * 0.7, y + q * 0.1, q * 0.5], [x, y - q * 0.2, q * 0.65], [x + q * 0.7, y + q * 0.1, q * 0.5]], w);
          else if (k === 'bird') S(D, `M${F(x - q * 0.7)} ${F(y)}Q${F(x - q * 0.35)} ${F(y - q * 0.45)} ${F(x)} ${F(y)}Q${F(x + q * 0.35)} ${F(y - q * 0.45)} ${F(x + q * 0.7)} ${F(y)}`, w);
        }
        return placed.length;
      }
      const outBox = (b, pad) => (x, y, q) => x + q > b[0] - pad && x - q < b[2] + pad && y + q > b[1] - pad && y - q < b[3] + pad;

      /* ---------- a stroke font for bubble letters (A-Z, 0-9, ! ? - '); glyphs 6 units tall ---------- */
      const GL = {
        A: [4, [[0, 6], [2, 0], [4, 6]], [[0.7, 4], [3.3, 4]]], B: [4, [[0, 6], [0, 0], [2.6, 0], [3.5, 0.7], [3.5, 2.2], [2.6, 3], [0, 3]], [[2.6, 3], [3.8, 3.8], [3.8, 5.2], [2.8, 6], [0, 6]]],
        C: [4, [[4, 1], [3, 0], [1, 0], [0, 1.2], [0, 4.8], [1, 6], [3, 6], [4, 5]]], D: [4, [[0, 0], [0, 6], [2.2, 6], [3.6, 5], [4, 3], [3.6, 1], [2.2, 0], [0, 0]]],
        E: [3.6, [[3.6, 0], [0, 0], [0, 6], [3.6, 6]], [[0, 3], [2.8, 3]]], F: [3.6, [[3.6, 0], [0, 0], [0, 6]], [[0, 3], [2.8, 3]]],
        G: [4, [[4, 1], [3, 0], [1, 0], [0, 1.2], [0, 4.8], [1, 6], [3, 6], [4, 5], [4, 3.4], [2.4, 3.4]]], H: [4, [[0, 0], [0, 6]], [[4, 0], [4, 6]], [[0, 3], [4, 3]]],
        I: [0, [[0, 0], [0, 6]]], J: [4, [[4, 0], [4, 4.6], [3, 6], [1, 6], [0, 4.8]]], K: [4, [[0, 0], [0, 6]], [[4, 0], [0, 3.6]], [[1.3, 2.5], [4, 6]]],
        L: [3.6, [[0, 0], [0, 6], [3.6, 6]]], M: [5, [[0, 6], [0, 0], [2.5, 3.6], [5, 0], [5, 6]]], N: [4, [[0, 6], [0, 0], [4, 6], [4, 0]]],
        O: [4.4, [[2.2, 0], [3.7, 0.6], [4.4, 2], [4.4, 4], [3.7, 5.4], [2.2, 6], [0.7, 5.4], [0, 4], [0, 2], [0.7, 0.6], [2.2, 0]]],
        P: [4, [[0, 6], [0, 0], [2.8, 0], [4, 0.9], [4, 2.3], [2.8, 3.2], [0, 3.2]]], Q: [4.4, [[2.2, 0], [3.7, 0.6], [4.4, 2], [4.4, 4], [3.7, 5.4], [2.2, 6], [0.7, 5.4], [0, 4], [0, 2], [0.7, 0.6], [2.2, 0]], [[2.8, 4.4], [4.5, 6.2]]],
        R: [4, [[0, 6], [0, 0], [2.8, 0], [4, 0.9], [4, 2.3], [2.8, 3.2], [0, 3.2]], [[2, 3.2], [4, 6]]],
        S: [4, [[4, 0.9], [3, 0], [1, 0], [0, 0.9], [0, 2.1], [1, 3], [3, 3], [4, 3.9], [4, 5.1], [3, 6], [1, 6], [0, 5.1]]],
        T: [4, [[0, 0], [4, 0]], [[2, 0], [2, 6]]], U: [4, [[0, 0], [0, 4.6], [1, 6], [3, 6], [4, 4.6], [4, 0]]], V: [4, [[0, 0], [2, 6], [4, 0]]],
        W: [5, [[0, 0], [1.2, 6], [2.5, 2.2], [3.8, 6], [5, 0]]], X: [4, [[0, 0], [4, 6]], [[4, 0], [0, 6]]], Y: [4, [[0, 0], [2, 3]], [[4, 0], [2, 3], [2, 6]]], Z: [4, [[0, 0], [4, 0], [0, 6], [4, 6]]],
        0: [4, [[2, 0], [3.4, 0.6], [4, 2], [4, 4], [3.4, 5.4], [2, 6], [0.6, 5.4], [0, 4], [0, 2], [0.6, 0.6], [2, 0]]], 1: [2.5, [[0, 1], [1.5, 0], [1.5, 6]]],
        2: [4, [[0, 1], [1, 0], [3, 0], [4, 1], [4, 2.3], [0, 6], [4, 6]]], 3: [4, [[0, 0.8], [1, 0], [3, 0], [4, 0.9], [4, 2.1], [3, 3], [1.6, 3]], [[3, 3], [4, 3.9], [4, 5.1], [3, 6], [1, 6], [0, 5.2]]],
        4: [4, [[3, 6], [3, 0], [0, 4.2], [4, 4.2]]], 5: [4, [[4, 0], [0.4, 0], [0, 3], [2.8, 2.6], [4, 3.6], [4, 5], [3, 6], [1, 6], [0, 5.2]]],
        6: [4, [[3.6, 0.4], [2.6, 0], [1.2, 0], [0, 1.5], [0, 4.8], [1, 6], [3, 6], [4, 5], [4, 3.8], [3, 3], [1, 3], [0, 4]]], 7: [4, [[0, 0], [4, 0], [1.5, 6]]],
        8: [4, [[2, 3], [0.6, 2.3], [0.6, 0.8], [1.4, 0], [2.6, 0], [3.4, 0.8], [3.4, 2.3], [2, 3], [0.2, 3.9], [0.2, 5.1], [1.2, 6], [2.8, 6], [3.8, 5.1], [3.8, 3.9], [2, 3]]],
        9: [4, [[4, 2], [3, 3], [1, 3], [0, 2], [0, 1], [1, 0], [3, 0], [4, 1], [4, 4.5], [2.8, 6], [1, 6], [0.3, 5.4]]],
        '!': [0, [[0, 0], [0, 3.8]], [[0, 5.9], [0, 6]]], '?': [4, [[0, 1], [1, 0], [3, 0], [4, 1], [4, 2], [2, 3.2], [2, 4.1]], [[2, 5.9], [2, 6]]], '-': [3, [[0, 3], [3, 3]]], '\'': [0, [[0, 0], [0, 1.6]]]
      };
      // a word (or a few lines) as stroke centre-lines fitted into box [x, y, w, h]; returns {d, bb: [boxes per letter], T: stroke width}
      function bubbleText(text, x, y, w, h, fat) {
        const clean = String(text || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
        const T = fat, gap = T + 1.1, sp = 2.5 + T;
        const measure = s => { let wd = 0; s.split('').forEach((ch, i) => { const g = GL[ch]; wd += ch === ' ' ? sp : g ? g[0] + (i ? gap : 0) : 0; }); return wd; };
        const words = clean.split(/\s+/).filter(Boolean);
        if (!words.length) return { d: '', letters: [], T };
        // fill lines greedily for 1..3 lines; keep the layout with the biggest letters
        let best = null;
        for (let nl = 1; nl <= Math.min(3, words.length); nl++) {
          const lines = [], per = Math.ceil(words.length / nl);
          for (let i = 0; i < words.length; i += per) lines.push(words.slice(i, i + per).join(' '));
          const lw = Math.max(...lines.map(measure)) + T, lh = lines.length * (6 + T) + (lines.length - 1) * gap;
          const k = Math.min(w / lw, h / lh);
          if (!best || k > best.k) best = { k, lines, lh };
        }
        const { k, lines, lh } = best, letters = [];
        let d = '', yy = y + (h - lh * k) / 2 + T * k / 2;
        lines.forEach(line => {
          let xx = x + (w - (measure(line) + T) * k) / 2 + T * k / 2, first = true;
          line.split('').forEach(ch => {
            if (ch === ' ') { xx += sp * k; first = true; return; }
            const g = GL[ch]; if (!g) return;
            if (!first) xx += gap * k; first = false;
            let ld = '';
            for (let s = 1; s < g.length; s++) ld += lineD(g[s].map(p => [xx + p[0] * k, yy + p[1] * k]));
            letters.push({ d: ld, bb: [xx - T * k / 2, yy - T * k / 2, xx + (g[0] + T / 2) * k, yy + (6 + T / 2) * k] });
            d += ld; xx += g[0] * k;
          });
          yy += (6 + T + gap) * k;
        });
        return { d, letters, T: T * k };
      }

      /* ---------- the page ---------- */
      const LWM = { thick: 1.4, med: 1, thin: 0.7 };
      const LW = pSel('lw', 'Line weight', 'med', [['thick', 'Thick'], ['med', 'Medium'], ['thin', 'Thin']]);
      const SEEDC = pInt('seed', 'Design number (each number gives a new picture)', 1, 1, 9999);
      const TAIL = [LW, pText('sheetTitle', 'Title', ''), pBool('nameLine', 'Name and date line', false), pBool('frame', 'Frame round the picture', false)];
      // a canvas filling the area, its short side 100 units
      const canvasOf = A => { const s = Math.min(A.w, A.h) / 100; return { k: s, W: A.w / s, H: A.h / s, x0: A.x, y0: A.y }; };
      // defTemplate for a colouring sheet: fn(D, P, W, H, r, w) draws in units and may return info text
      function sheet(n, id, name, desc, params, base, fn, seeded) {
        defTemplate(n, id, name, CAT, desc, params.concat(seeded === false ? [] : [SEEDC], TAIL), (g, P, A0) => {
          const A = top(g, P, A0), V = canvasOf(A), D = Doc(), r = rng(P.seed || 1, n), w = base * (LWM[P.lw] || 1);
          const info = fn(D, P, V.W, V.H, r, w);
          if (P.frame) D.rect(0, 0, V.W, V.H, { s: INK, w: w * 1.2 });
          render(g, D, V);
          return info;
        });
      }
      // place a picture drawn in a 100 x 100 box: centred, or standing on the bottom; returns its box in canvas units
      const place = (D, W, H, at, fn, size) => { size = size || 100; const x = (W - size) / 2, y = at === 'bottom' ? H - size : (H - size) / 2; D.group({ t: [x, y], s: [size / 100] }, fn); return [x, y, x + size, y + size]; };

      /* =============================== SIMPLE =============================== */

      /* ---------- 730 Build-a-creature ---------- */
      function eyesAt(D, pts, er, kind, w) {
        pts.forEach(([x, y]) => {
          if (kind === 'sleepy') { PW(D, `M${F(x - er)} ${F(y)}A${F(er)} ${F(er)} 0 0 0 ${F(x + er)} ${F(y)}Z`, w); S(D, `M${F(x - er * 0.7)} ${F(y + er * 0.75)}l${F(-er * 0.25)} ${F(er * 0.35)}M${F(x)} ${F(y + er)}v${F(er * 0.4)}M${F(x + er * 0.7)} ${F(y + er * 0.75)}l${F(er * 0.25)} ${F(er * 0.35)}`, w * 0.7); }
          else if (kind === 'big') { C(D, x, y, er * 1.15, w); C(D, x + er * 0.1, y + er * 0.1, er * 0.62, w); DOT(D, x + er * 0.1, y + er * 0.1, er * 0.32); C(D, x - er * 0.3, y - er * 0.35, er * 0.18, w * 0.5); }
          else { C(D, x, y, er, w); C(D, x + er * 0.1, y + er * 0.1, er * 0.45, w); DOT(D, x + er * 0.22, y - er * 0.04, er * 0.15); }
        });
      }
      function bellyAt(D, x, y, rx, ry, kind, w, r) {
        const d = `M${F(x + rx)} ${F(y)}A${F(rx)} ${F(ry)} 0 1 1 ${F(x - rx)} ${F(y)}A${F(rx)} ${F(ry)} 0 1 1 ${F(x + rx)} ${F(y)}Z`;
        PW(D, d, w);
        if (kind === 'feathers') { let s = ''; for (let j = 0, yy = y - ry * 0.55; yy < y + ry; yy += ry * 0.4, j++) for (let xx = x - rx - (j % 2) * rx * 0.2; xx < x + rx; xx += rx * 0.4) s += `M${F(xx)} ${F(yy)}q${F(rx * 0.2)} ${F(ry * 0.3)} ${F(rx * 0.4)} 0`; D.group({ clip: d }, () => S(D, s, w * 0.8)); }
        else if (kind === 'heart') PW(D, heartD(x, y + ry * 0.05, Math.min(rx, ry) * 0.55), w);
      }
      sheet(730, 'creature', 'Build-a-creature', 'Picture colouring for ages 4 and up: a friendly animal put together from big parts with thick outlines. Choose the animal (owl, cat or bear), the eyes and the belly, and whether stars and hearts fill the space round it.',
        [pSel('crAnimal', 'Animal', 'owl', [['owl', 'Owl'], ['cat', 'Cat'], ['bear', 'Bear']]), pSel('crEyes', 'Eyes', 'round', [['round', 'Round'], ['big', 'Big and shiny'], ['sleepy', 'Sleepy']]),
          pSel('crBelly', 'Belly', 'feathers', [['plain', 'Plain'], ['feathers', 'Feathers or fur'], ['heart', 'A heart']]), pBool('crExtras', 'Stars and hearts round it', true)], 0.75,
        (D, P, W, H, r, w) => {
          const box = place(D, W, H, H > 120 ? 'bottom' : 'mid', () => {
            const a = P.crAnimal;
            if (a === 'cat') {
              PW(D, 'M68 88 C88 90 94 70 86 58 C84 55 80 56 81 60 C86 70 84 82 68 82Z', w);
              PW(D, 'M34 56 C24 70 26 88 30 94 H70 C74 88 76 70 66 56Z', w);
              PW(D, 'M33 30 L29 7 L47 21Z', w); PW(D, 'M67 30 L71 7 L53 21Z', w);
              C(D, 50, 38, 20, w); S(D, 'M34 25 L32 13 L41 20 M66 25 L68 13 L59 20', w * 0.7);
              bellyAt(D, 50, 77, 10, 11, P.crBelly, w, r);
              E(D, 40, 95, 7, 4, w); E(D, 60, 95, 7, 4, w);
              eyesAt(D, [[42, 36], [58, 36]], 5.5, P.crEyes, w);
              PW(D, 'M47.5 45 H52.5 L50 48Z', w); S(D, 'M50 48 v2 q-2.5 2.5 -5 0 M50 50 q2.5 2.5 5 0 M43 46 L30 44 M43 49 L31 51 M57 46 L70 44 M57 49 L69 51', w * 0.7);
            } else if (a === 'bear') {
              C(D, 33, 21, 8, w); C(D, 67, 21, 8, w); C(D, 33, 21, 4, w); C(D, 67, 21, 4, w);
              E(D, 26, 66, 7, 12, w, 25); E(D, 74, 66, 7, 12, w, -25);
              E(D, 50, 74, 22, 20, w);
              bellyAt(D, 50, 76, 12, 12, P.crBelly, w, r);
              E(D, 36, 93, 10, 6, w); E(D, 64, 93, 10, 6, w); C(D, 36, 93, 2.5, w * 0.8); C(D, 64, 93, 2.5, w * 0.8);
              C(D, 50, 38, 20, w); E(D, 50, 46, 9, 7, w); E(D, 50, 43, 3.6, 2.4, 0, 0, INK); S(D, 'M50 45.5 v3 q-2.5 2.5 -5 0 M50 48.5 q2.5 2.5 5 0', w * 0.8);
              eyesAt(D, [[42, 33], [58, 33]], 4.5, P.crEyes, w);
            } else {
              PW(D, 'M10 89 Q4 79 15 76 Q18 85 10 89Z', w); PW(D, 'M90 89 Q96 79 85 76 Q82 85 90 89Z', w);
              D.rect(5, 88, 90, 7, { f: WHITE, s: INK, w }); E(D, 42, 89, 5.5, 3, w); E(D, 58, 89, 5.5, 3, w);
              PW(D, 'M24 46 L21 13 L38 28 Q50 24 62 28 L79 13 L76 46 C80 70 70 88 50 88 C30 88 20 70 24 46Z', w);
              S(D, 'M27 52 C17 63 20 79 33 85 M73 52 C83 63 80 79 67 85', w);
              bellyAt(D, 50, 72, 13, 12, P.crBelly, w, r);
              eyesAt(D, [[39, 43], [61, 43]], 8.5, P.crEyes, w);
              PW(D, 'M46 53 L54 53 L50 60Z', w);
            }
          });
          if (P.crExtras) sprinkle(D, r, W, H, outBox(box, 2), ['star', 'heart', 'star', 'sparkle'], 14, w, 4, 7);
        });

      /* ---------- 731 My name in bubble letters ---------- */
      sheet(731, 'bubble-name', 'My name in bubble letters', 'Lettering colouring for ages 4 and up: type a name or a short word and it is drawn in fat outlined letters, with stars and hearts round it. Choose the letter thickness and the extras.',
        [pText('bnWord', 'Name or word', 'Maya'), pSel('bnFat', 'Letters', 'fat', [['fat', 'Extra fat'], ['mid', 'Fat'], ['slim', 'Slimmer']]), pSel('bnExtras', 'Round the letters', 'both', [['both', 'Stars and hearts'], ['stars', 'Stars'], ['none', 'Nothing']])], 0.7,
        (D, P, W, H, r, w) => {
          const fat = { fat: 2.6, mid: 2, slim: 1.4 }[P.bnFat] || 2.6, m = 10, bh = Math.min(H - 2 * m, W * 0.75);
          const t = bubbleText(P.bnWord, m, (H - bh) / 2, W - 2 * m, bh, fat);
          if (!t.d) return;
          D.tube(t.d, t.T + w * 2, w);
          const bb = t.letters.reduce((a, l) => [Math.min(a[0], l.bb[0]), Math.min(a[1], l.bb[1]), Math.max(a[2], l.bb[2]), Math.max(a[3], l.bb[3])], [1e9, 1e9, -1e9, -1e9]);
          if (P.bnExtras !== 'none') sprinkle(D, r, W, H, outBox(bb, 1), P.bnExtras === 'both' ? ['star', 'heart', 'star', 'sparkle'] : ['star', 'star', 'sparkle'], 18, w, 3.5, 7);
        });

      /* ---------- 732 Big flower garden ---------- */
      sheet(732, 'big-garden', 'Big flower garden', 'Picture colouring for ages 4 and up: three to six large flowers on a hill under the sun. Choose how many flowers and their kinds (daisy, tulip, round or mixed); the design number places them.',
        [pInt('gaN', 'Flowers', 3, 3, 6), pSel('gaKind', 'Flower kind', 'mixed', [['mixed', 'Mixed'], ['daisy', 'Daisies'], ['tulip', 'Tulips'], ['round', 'Round flowers']]), pBool('gaSun', 'Sun', true)], 0.75,
        (D, P, W, H, r, w) => {
          const n = Math.round(P.gaN), gy = H - 12, hill = x => gy + 3 * Math.sin(x / W * 2 * PI * 1.5 + 1);
          if (P.gaSun) { C(D, W - 10, 10, 9, w); for (let k = 0; k < 6; k++) { const t = PI / 2 + k * PI / 10 + 0.15; S(D, segD(W - 10 + 12 * Math.cos(t), 10 + 12 * Math.sin(t), W - 10 + 18 * Math.cos(t), 10 + 18 * Math.sin(t)), w); } }
          blob(D, [[18, 16, 5], [25, 13, 6.5], [32, 16, 5]], w);
          const sp = W / n, q = Math.min(sp * 0.44, 22);
          for (let i = 0; i < n; i++) {
            const x = sp * (i + 0.5) + (r() - 0.5) * sp * 0.15, top = H * 0.32 + r() * H * 0.2 + (i % 2) * 8, base = hill(x) + 2;
            S(D, `M${F(x)} ${F(base)}Q${F(x + (r() - 0.5) * 8)} ${F((top + base) / 2)} ${F(x)} ${F(top)}`, w);
            const ly = top + (base - top) * (0.45 + r() * 0.2), side = i % 2 ? 1 : -1;
            PW(D, leafD(x, ly, side > 0 ? -0.5 : PI + 0.5, q * 1.25, 0.38), w); PW(D, leafD(x, ly + (base - ly) * 0.45, side > 0 ? PI + 0.5 : -0.5, q, 0.38), w);
            const kind = P.gaKind === 'mixed' ? ['daisy', 'tulip', 'round'][i % 3] : P.gaKind;
            if (kind === 'daisy') { const N = 9; for (let k = 0; k < N; k++) E(D, x + q * 0.62 * Math.cos(k * 2 * PI / N), top + q * 0.62 * Math.sin(k * 2 * PI / N), q * 0.42, q * 0.2, w, k * 360 / N); C(D, x, top, q * 0.38, w); }
            else if (kind === 'tulip') PW(D, `M${F(x - q * 0.6)} ${F(top - q * 0.5)}L${F(x - q * 0.3)} ${F(top - q * 0.1)}L${F(x)} ${F(top - q * 0.7)}L${F(x + q * 0.3)} ${F(top - q * 0.1)}L${F(x + q * 0.6)} ${F(top - q * 0.5)}Q${F(x + q * 0.7)} ${F(top + q * 0.6)} ${F(x)} ${F(top + q * 0.65)}Q${F(x - q * 0.7)} ${F(top + q * 0.6)} ${F(x - q * 0.6)} ${F(top - q * 0.5)}Z`, w);
            else { for (let k = 0; k < 6; k++) C(D, x + q * 0.6 * Math.cos(k * PI / 3), top + q * 0.6 * Math.sin(k * PI / 3), q * 0.45, w); C(D, x, top, q * 0.42, w); }
          }
          let g = `M0 ${F(hill(0))}`; for (let x = 4; x <= W + 4; x += 4) g += `L${F(x)} ${F(hill(x))}`; PW(D, g + `V${F(H + 2)}H0Z`, w);
          for (let k = 0; k < 8; k++) { const x = 5 + r() * (W - 10), y = hill(x) + 4 + r() * 5; S(D, `M${F(x)} ${F(y)}l-1.2 -3M${F(x + 1)} ${F(y)}l0.3 -3.6M${F(x + 2)} ${F(y)}l1.4 -3`, w * 0.6); }
        });

      /* ---------- 733 My house and garden ---------- */
      sheet(733, 'house', 'My house and garden', 'Picture colouring for ages 4 and up: a house with a door, windows, roof, tree, sun and cloud, all in big shapes. Choose the house shape, the number of windows and what is in the garden.',
        [pSel('hoShape', 'House', 'house', [['house', 'House'], ['tall', 'Tall house'], ['wide', 'Bungalow']]), pInt('hoWin', 'Windows', 2, 1, 4), pSel('hoGarden', 'Garden', 'all', [['tree', 'A tree'], ['flowers', 'Flowers'], ['fence', 'A fence'], ['all', 'All of them']])], 0.75,
        (D, P, W, H, r, w) => {
          const gy = H - 14, cx = W * 0.42, shp = P.hoShape, hw = shp === 'wide' ? 30 : shp === 'tall' ? 18 : 23, hh = shp === 'tall' ? 52 : shp === 'wide' ? 28 : 38;
          C(D, 12, 12, 7, w); for (let k = 0; k < 7; k++) { const t = k * PI / 6 - 0.3; S(D, segD(12 + 10 * Math.cos(t), 12 + 10 * Math.sin(t), 12 + 15 * Math.cos(t), 12 + 15 * Math.sin(t)), w); }
          blob(D, [[W * 0.5, 15, 5], [W * 0.5 + 7, 12, 6.5], [W * 0.5 + 14, 15, 5]], w);
          const yTop = gy - hh, x0 = cx - hw, x1 = cx + hw;
          RC(D, x1 - hw * 0.5, yTop - hw * 0.75, 6, 14, w);
          RC(D, x0, yTop, hw * 2, hh, w);
          PW(D, `M${F(x0 - 6)} ${F(yTop + 1)}L${F(cx)} ${F(yTop - hw * 1.1)}L${F(x1 + 6)} ${F(yTop + 1)}Z`, w);
          PW(D, `M${F(cx - 6)} ${F(gy)}V${F(gy - 17)}Q${F(cx)} ${F(gy - 24)} ${F(cx + 6)} ${F(gy - 17)}V${F(gy)}`, w); DOT(D, cx + 3.5, gy - 9, 1.1);
          // window places (left edge, top), in the order they are used
          const side = (hw - 6 - 9) / 2, Lx = x0 + side, Rx = cx + 6 + side;
          const slots = shp === 'tall' ? [[cx - 15.5, yTop + 6], [cx + 6.5, yTop + 6], [Lx, yTop + 25], [Rx, yTop + 25], [cx - 4.5, yTop + 6]]
            : shp === 'wide' ? [[x0 + 4, yTop + 7], [x1 - 13, yTop + 7], [x0 + 14.5, yTop + 7], [x1 - 23.5, yTop + 7]]
              : [[Lx, yTop + 8], [Rx, yTop + 8], ['roof']];
          slots.slice(0, Math.round(P.hoWin)).forEach(([x, y]) => {
            if (x === 'roof') { const ry = yTop - hw * 0.45; C(D, cx, ry, 4.5, w); S(D, `M${F(cx - 4.5)} ${F(ry)}h9M${F(cx)} ${F(ry - 4.5)}v9`, w * 0.8); return; }
            RC(D, x, y, 9, 9, w); S(D, `M${F(x + 4.5)} ${F(y)}v9M${F(x)} ${F(y + 4.5)}h9`, w * 0.8);
          });
          const gd = P.hoGarden, tx = Math.min(W - 14, x1 + 22);
          if (gd === 'tree' || gd === 'all') { RC(D, tx - 3.5, gy - 30, 7, 30, w); blob(D, [[tx, gy - 40, 11], [tx - 8, gy - 34, 8], [tx + 9, gy - 34, 8], [tx, gy - 50, 8]], w); }
          if (gd === 'fence' || gd === 'all') { let f = ''; for (let x = 2; x < x0 - 8; x += 6) f += `M${F(x)} ${F(gy)}V${F(gy - 12)}l2 -2.5l2 2.5V${F(gy)}Z`; PW(D, f, w * 0.8); if (f) S(D, `M1 ${F(gy - 8)}H${F(x0 - 9)}M1 ${F(gy - 4)}H${F(x0 - 9)}`, w * 0.8); }
          S(D, `M0 ${F(gy)}H${F(W)}`, w);
          PW(D, `M${F(cx - 6)} ${F(gy)}L${F(cx + 6)} ${F(gy)}L${F(cx + 12)} ${F(H)}L${F(cx - 12)} ${F(H)}Z`, w);
          if (gd === 'flowers' || gd === 'all') for (let k = 0; k < 5; k++) { const x = k < 3 ? 6 + k * 9 : W - 8 - (k - 3) * 10, y = gy + 6 + (k % 2) * 3; S(D, `M${F(x)} ${F(y + 2)}V${F(y + 7)}`, w * 0.8); flowerAt(D, x, y, 3, w * 0.8); }
        });

      /* ---------- 734 Under the sea, big shapes ---------- */
      function bigFish(D, x, y, s, flip, w) {
        D.group({ t: [x, y], s: [flip ? -s : s, s] }, () => {
          const v = w / s;
          PW(D, 'M46 0 L64 -13 L60 0 L64 13Z', v); PW(D, 'M0 0 C10 -17 38 -19 48 0 C38 19 10 17 0 0Z', v); PW(D, 'M20 -13 Q28 -26 37 -12', v);
          S(D, 'M17 -10 Q22 0 17 10 M32 -13 Q37 0 32 13', v); C(D, 10, -3, 3.5, v); DOT(D, 9.5, -3, 1.4);
        });
      }
      sheet(734, 'sea-simple', 'Under the sea, big shapes', 'Picture colouring for ages 4 and up: big fish, seaweed, a shell, a starfish and bubbles. Choose how many fish and plants; the design number moves them about.',
        [pInt('seFish', 'Fish', 2, 1, 4), pInt('sePlants', 'Seaweed', 3, 1, 5)], 0.7,
        (D, P, W, H, r, w) => {
          const gy = H - 10, nP = Math.round(P.sePlants);
          for (let i = 0; i < nP; i++) { const x = (i + 0.5) * W / nP + (r() - 0.5) * 8, h = H * (0.25 + r() * 0.2), ph = r() * 6, p = []; for (let y = gy + 4; y >= gy - h; y -= 6) p.push([x + 3 * Math.sin(y / 5 + ph), y]); D.tube(cr(p, false), 7, w); }
          let g = `M0 ${F(gy)}`; for (let x = 0; x <= W; x += 10) g += `Q${F(x + 5)} ${F(gy + (x / 10 % 2 ? 3 : -3))} ${F(x + 10)} ${F(gy)}`; PW(D, g + `V${F(H + 2)}H0Z`, w);
          PW(D, `M${F(W * 0.2)} ${F(H - 2)} l-8 -7 q0 -8 8 -9 q8 1 8 9Z`, w); S(D, `M${F(W * 0.2)} ${F(H - 2)} l-4 -14 M${F(W * 0.2)} ${F(H - 2)} v-16 M${F(W * 0.2)} ${F(H - 2)} l4 -14`, w * 0.7);
          PW(D, starD(W * 0.62, H - 5, 6.5, 3), w);
          const nF = Math.round(P.seFish), fishBoxes = [];
          for (let i = 0; i < nF; i++) {
            const s = i === 0 ? 1.25 : 0.6 + r() * 0.3, fw = 64 * s, flip = r() < 0.5;
            let x = 0, y = 0;
            for (let t = 0; t < 60; t++) { x = 4 + r() * Math.max(1, W - 8 - fw); y = 6 + 20 * s + r() * Math.max(1, gy - 30 - 40 * s); if (!fishBoxes.some(b => x < b[2] + 2 && x + fw > b[0] - 2 && y - 20 * s < b[3] + 2 && y + 20 * s > b[1] - 2)) break; }
            bigFish(D, flip ? x + fw : x, y, s, flip, w); fishBoxes.push([x, y - 20 * s, x + fw, y + 20 * s]);
          }
          sprinkle(D, r, W, H * 0.75, (x, y, q) => fishBoxes.some(b => outBox(b, 2)(x, y, q)), ['bubble'], 8, w * 0.8, 2, 4);
        });

      /* ---------- 735 Rocket and planets ---------- */
      sheet(735, 'rocket', 'Rocket and planets', 'Picture colouring for ages 4 and up: a rocket blasting off past a ringed planet, the moon and stars. Choose the rocket shape, the number of windows and planets.',
        [pSel('roShape', 'Rocket', 'classic', [['classic', 'Classic'], ['round', 'Round'], ['tall', 'Tall and thin']]), pInt('roWin', 'Windows', 1, 1, 3), pInt('roPlanets', 'Planets', 2, 0, 3)], 0.75,
        (D, P, W, H, r, w) => {
          const bw = P.roShape === 'round' ? 15 : P.roShape === 'tall' ? 9 : 12, top = H * 0.08, bot = H * 0.66, cx = W / 2;
          PW(D, `M${F(cx - 8)} ${F(bot + 5)}Q${F(cx - 11)} ${F(bot + 18)} ${F(cx)} ${F(bot + 30)}Q${F(cx + 11)} ${F(bot + 18)} ${F(cx + 8)} ${F(bot + 5)}Z`, w); S(D, `M${F(cx - 4)} ${F(bot + 5)}Q${F(cx - 4)} ${F(bot + 14)} ${F(cx)} ${F(bot + 22)}Q${F(cx + 4)} ${F(bot + 14)} ${F(cx + 4)} ${F(bot + 5)}`, w * 0.8);
          PW(D, `M${F(cx - bw)} ${F(bot - 16)}L${F(cx - bw - 11)} ${F(bot + 2)}L${F(cx - bw - 11)} ${F(bot + 10)}L${F(cx - bw)} ${F(bot + 2)}Z`, w); PW(D, `M${F(cx + bw)} ${F(bot - 16)}L${F(cx + bw + 11)} ${F(bot + 2)}L${F(cx + bw + 11)} ${F(bot + 10)}L${F(cx + bw)} ${F(bot + 2)}Z`, w);
          RC(D, cx - 8, bot - 1, 16, 6, w);
          const k = P.roShape === 'round' ? 0.75 : 0.62;
          PW(D, `M${F(cx)} ${F(top)}C${F(cx + bw * 1.1)} ${F(top + (bot - top) * 0.15)} ${F(cx + bw * 1.15)} ${F(top + (bot - top) * k)} ${F(cx + bw * 0.95)} ${F(bot)}H${F(cx - bw * 0.95)}C${F(cx - bw * 1.15)} ${F(top + (bot - top) * k)} ${F(cx - bw * 1.1)} ${F(top + (bot - top) * 0.15)} ${F(cx)} ${F(top)}Z`, w);
          S(D, `M${F(cx - bw * 0.78)} ${F(top + (bot - top) * 0.22)}H${F(cx + bw * 0.78)}`, w * 0.8);
          const nw = Math.round(P.roWin), wr = Math.min(bw * 0.55, (bot - top) * 0.55 / (nw * 2.4));
          for (let i = 0; i < nw; i++) { const y = top + (bot - top) * (0.42 + i * 0.6 / Math.max(nw, 1.6)) - (nw - 1) * wr * 0.4; C(D, cx, y, wr, w); C(D, cx, y, wr * 0.6, w); }
          const busy = [[cx - bw - 14, top - 2, cx + bw + 14, bot + 32]], np = Math.round(P.roPlanets);
          PW(D, `M${F(W - 16)} 6 A12 12 0 1 0 ${F(W - 5)} 25 A9 9 0 1 1 ${F(W - 16)} 6Z`, w); busy.push([W - 30, 0, W, 30]);
          const spots = [[W * 0.18, H * 0.2], [W * 0.82, H * 0.55], [W * 0.18, H * 0.75]];
          for (let i = 0; i < np; i++) {
            const [x, y] = spots[i], R0 = 9 + r() * 4;
            if (i === 0) { // a ringed planet: the back of the ring, the planet, then the front of the ring over it
              E(D, x, y, R0 * 1.8, R0 * 0.5, w, -20, 'none'); C(D, x, y, R0, w);
              D.group({ t: [x, y], r: -20 }, () => D.group({ clip: `M${F(-R0 * 3)} 0H${F(R0 * 3)}V${F(R0 * 3)}H${F(-R0 * 3)}Z` }, () => D.ellipse(0, 0, R0 * 1.8, R0 * 0.5, 0, { s: INK, w })));
            }
            else { C(D, x, y, R0, w); S(D, `M${F(x - R0 * 0.6)} ${F(y - R0 * 0.3)}q${F(R0 * 0.6)} ${F(R0 * 0.25)} ${F(R0 * 1.2)} 0M${F(x - R0 * 0.7)} ${F(y + R0 * 0.3)}q${F(R0 * 0.7)} ${F(R0 * 0.25)} ${F(R0 * 1.4)} 0`, w * 0.8); }
            busy.push([x - R0 * 1.8, y - R0 * 1.1, x + R0 * 1.8, y + R0 * 1.1]);
          }
          sprinkle(D, r, W, H, (x, y, q) => busy.some(b => outBox(b, 1)(x, y, q)), ['star', 'star', 'sparkle'], 12, w, 3, 6);
        });

      /* ---------- 736 Scribble loop ---------- */
      sheet(736, 'scribble', 'Scribble loop', 'Scribble art for ages 4 and up: one looping line that crosses itself and makes big spaces to colour, like a grown-up scribble. Choose how many loops and how wide the line is; colour each space a different colour.',
        [pInt('scN', 'Loops', 10, 4, 24)], 0.8,
        (D, P, W, H, r, w) => {
          const n = Math.round(P.scN), p = [], cols = Math.max(2, Math.round(Math.sqrt(n * W / H))), rows = Math.ceil(n / cols), spots = [];
          for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) spots.push([(i + 0.5) * W / cols, (j + 0.5) * H / rows]);
          shuffle(r, spots).slice(0, n).forEach(([x, y]) => p.push([x + (r() - 0.5) * W / cols * 0.6, y + (r() - 0.5) * H / rows * 0.6]));
          S(D, cr(p, true, 0.22), w * 1.2);
        });
      /* =============================== MEDIUM =============================== */
      const DOODLES = ['stripes', 'dots', 'zig', 'waves', 'scales', 'bdots', 'grid', 'loops', 'checks'];
      // fill a closed outline with a doodle pattern and draw the outline over it
      const doodleIn = (D, d, bb, r, sp, sw, w, kinds) => { fillWith(D, d, pick(r, kinds || DOODLES), sp, sw, r, bb); S(D, d, w); };

      /* ---------- 737 Patterned turtle, snail or ladybug ---------- */
      sheet(737, 'pattern-turtle', 'Patterned turtle, snail or ladybug', 'Pattern-filled colouring for ages 7 and up: an animal whose shell or spots each hold a simple pattern of stripes, dots or zigzags. Choose the animal (turtle, snail or ladybug), bigger or smaller spaces, and whether the patterns are drawn in or left for the child to add.',
        [pSel('ptAnimal', 'Animal', 'turtle', [['turtle', 'Turtle'], ['snail', 'Snail'], ['ladybug', 'Ladybug']]), pSel('ptSize', 'Spaces', 'more', [['fewer', 'Fewer, bigger'], ['more', 'More, smaller']]), pBool('ptPats', 'Patterns drawn in', true)], 0.5,
        (D, P, W, H, r, w) => {
          const many = P.ptSize !== 'fewer', pats = P.ptPats, sp = 2.4, sw = w * 0.55;
          const cell = (d, bb) => { PW(D, d, w); if (pats) doodleIn(D, d, bb, r, sp, sw, w * 0.9, ['stripes', 'dots', 'zig', 'waves', 'scales', 'bdots']); };
          const box = place(D, W, H, 'mid', () => {
            if (P.ptAnimal === 'snail') {
              // the foot and head, then a spiral shell cut into spaces
              PW(D, 'M8 84 C6 72 14 62 22 64 C26 66 28 74 32 80 L86 80 C94 80 96 86 90 88 L14 88 C10 88 8 86 8 84Z', w);
              S(D, 'M14 66 L8 50 M21 64 L20 48', w); C(D, 8, 49, 2.5, w); C(D, 20, 47, 2.5, w); DOT(D, 15, 72, 1.1); S(D, 'M12 77 q3 2 6 0', w * 0.8);
              const cx = 58, cy = 50, R0 = 30, b = 0.2, rad = t => R0 * Math.exp(-b * t), nS = many ? 9 : 6, turns = many ? 3 : 2.2;
              PW(D, circD(cx, cy, R0 + 0.01), w);
              for (let t = 0; t < turns * 2 * PI - 1e-6; t += 2 * PI / nS) {
                const pts = [], t1 = t + 2 * PI / nS;
                for (let u = t; u <= t1 + 1e-6; u += (t1 - t) / 6) pts.push([cx + rad(u) * Math.cos(u), cy + rad(u) * Math.sin(u)]);
                for (let u = t1; u >= t - 1e-6; u -= (t1 - t) / 6) pts.push([cx + rad(u + 2 * PI) * Math.cos(u), cy + rad(u + 2 * PI) * Math.sin(u)]);
                cell(polyD(pts), bbOf(pts, 1));
              }
              C(D, cx, cy, rad(turns * 2 * PI) * 1.02, w);
            } else if (P.ptAnimal === 'ladybug') {
              S(D, 'M38 24 Q32 10 24 8 M62 24 Q68 10 76 8', w); C(D, 24, 8, 2, w); C(D, 76, 8, 2, w);
              for (let k = 0; k < 3; k++) { const y = 46 + k * 16; S(D, `M20 ${y} l-10 ${-4 + k * 5} M80 ${y} l10 ${-4 + k * 5}`, w); }
              PW(D, 'M32 30 A18 16 0 0 1 68 30Z', w);
              const body = circD(50, 58, 32); PW(D, body, w);
              S(D, 'M50 28 V90', w);
              const spots = many ? [[36, 42, 6], [64, 42, 6], [30, 60, 7], [70, 60, 7], [40, 76, 6], [60, 76, 6], [42, 56, 3.5], [58, 56, 3.5], [27, 47, 3], [73, 47, 3], [33, 82, 3], [67, 82, 3]] : [[37, 44, 8], [63, 44, 8], [31, 66, 9], [69, 66, 9], [44, 82, 5], [56, 82, 5]];
              spots.forEach(([x, y, q]) => cell(circD(x, y, q), [x - q, y - q, x + q, y + q]));
              C(D, 42, 34, 3, w); C(D, 58, 34, 3, w);
            } else {
              const T = (pts, wd) => PW(D, pts, wd);
              E(D, 26, 72, 6, 8, w); E(D, 72, 72, 6, 8, w); T('M14 62 L6 66 L15 67Z', w);
              E(D, 86, 56, 9, 7.5, w); DOT(D, 89, 53.5, 1.3); S(D, 'M88 59.5 q2.5 1.8 5 -0.5', w * 0.8);
              T('M14 62 H86 Q86 68 80 68 H20 Q14 68 14 62Z', w);
              T('M16 62 A34 30 0 0 1 84 62Z', w);
              const inner = 'M22 62 A28 24 0 0 1 78 62Z', a = many ? 6.4 : 8.6, h = a * Math.sqrt(3);
              D.group({ clip: inner }, () => {
                for (let j = 0; j < 5; j++) for (let i = -5; i <= 5; i++) {
                  const x = 50 + (i + (j % 2) / 2) * h, y = 62 - j * a * 1.5;
                  if (((x - 50) / 32) ** 2 + ((y - 62) / 28) ** 2 > 1.1) continue;
                  const hx = []; for (let k = 0; k < 6; k++) hx.push([x + a * Math.cos(PI / 6 + k * PI / 3), y + a * Math.sin(PI / 6 + k * PI / 3)]);
                  cell(polyD(hx), [x - a, y - a, x + a, y + a]);
                }
              });
              S(D, inner, w);
              for (let k = 1; k < 10; k++) { const t = PI + k * PI / 10; S(D, segD(50 + 28 * Math.cos(t), 62 + 24 * Math.sin(t), 50 + 34 * Math.cos(t), 62 + 30 * Math.sin(t)), w); }
              S(D, 'M20 65 H80', w * 0.6, { dash: [1.5, 1.5] });
            }
          });
          const gy = box[1] + ({ turtle: 80, snail: 88, ladybug: 94 }[P.ptAnimal] || 80); S(D, `M0 ${F(gy)} Q${F(W / 4)} ${F(gy - 2)} ${F(W / 2)} ${F(gy)} T${F(W)} ${F(gy - 1)}`, w);
          sprinkle(D, r, W, gy - 4, outBox(box, 2), ['cloud', 'bird', 'bird'], 6, w, 4, 7); sprinkle(D, r, W, H, (x, y, q) => y - q < gy + 3, ['flower'], 6, w, 3, 5);
        });

      /* ---------- 738 Mirror butterfly ---------- */
      const WINGS = {
        round: [[[52, 46], [58, 26], [72, 13], [90, 12], [95, 24], [90, 40], [72, 50]], [[52, 53], [72, 54], [86, 64], [86, 80], [74, 90], [62, 84], [54, 68]]],
        pointed: [[[52, 46], [60, 28], [78, 10], [97, 6], [92, 22], [86, 38], [70, 49]], [[52, 53], [70, 55], [84, 62], [88, 76], [78, 84], [64, 80], [55, 66]]],
        swallow: [[[52, 46], [58, 26], [72, 12], [92, 10], [95, 24], [88, 40], [70, 50]], [[52, 53], [68, 55], [80, 62], [82, 74], [80, 96], [72, 84], [62, 80], [54, 68]]]
      };
      sheet(738, 'butterfly', 'Mirror butterfly', 'Symmetry colouring for ages 7 and up: a butterfly whose two sides match, with veins, spots and a border to colour. Choose the wing shape, the number of veins and spots; or print a draw-the-other-half worksheet on a dot grid.',
        [pSel('bfWing', 'Wing shape', 'round', [['round', 'Round'], ['pointed', 'Pointed'], ['swallow', 'Swallowtail']]), pInt('bfVeins', 'Veins in each wing', 6, 3, 9), pInt('bfSpots', 'Spots in each wing', 5, 0, 8),
          pSel('bfMode', 'Print', 'whole', [['whole', 'The whole butterfly'], ['half', 'Half: draw the other half']])], 0.5,
        (D, P, W, H, r, w) => {
          const half = P.bfMode === 'half', [up, lo] = WINGS[P.bfWing] || WINGS.round;
          // point at fraction f round a wing outline (a polygon)
          const along = (pts, f) => { const n = pts.length - 1, x = f * n, i = Math.min(n - 1, Math.floor(x)), t = x - i; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t]; };
          const wing = () => {
            [up, lo].forEach((pts, wi) => {
              const d = cr(pts, true), c = wi ? [53, 54] : [53, 47];
              const inn = pts.map(p => [c[0] + (p[0] - c[0]) * 0.74, c[1] + (p[1] - c[1]) * 0.74]);
              PW(D, d, w); S(D, cr(inn, true), w * 0.8);
              let v = ''; const nv = Math.round(P.bfVeins);
              for (let i = 1; i <= nv; i++) { const p = along(pts, i / (nv + 1)); v += segD(c[0], c[1], p[0] + (p[0] - c[0]) * 0.2, p[1] + (p[1] - c[1]) * 0.2); }
              D.group({ clip: d }, () => S(D, v, w * 0.7));
              const ns = Math.round(P.bfSpots);
              for (let i = 0; i < ns; i++) { const p = along(pts, (i + 0.5) / ns * 0.86 + 0.07), q = [c[0] + (p[0] - c[0]) * 0.87, c[1] + (p[1] - c[1]) * 0.87]; C(D, q[0], q[1], 1.9, w * 0.7); }
              const sp = [c[0] + (pts[3][0] - c[0]) * 0.42, c[1] + (pts[3][1] - c[1]) * 0.42];
              C(D, sp[0], sp[1], wi ? 4 : 5, w * 0.8); C(D, sp[0], sp[1], wi ? 2 : 2.5, w * 0.7);
            });
          };
          const box = place(D, W, H, 'mid', () => {
            if (half) { let dots = ''; for (let y = 4; y <= 98; y += 4) for (let x = 4; x <= 98; x += 4) dots += circD(x, y, 0.32); D.path(dots, { f: '#8a8a8a' }); }
            D.group({ t: [100, 0], s: [-1, 1] }, wing);
            if (!half) wing();
            S(D, 'M49 30 Q42 14 36 10 M51 30 Q58 14 64 10', w * 0.8); C(D, 36, 10, 1.6, w * 0.8); C(D, 64, 10, 1.6, w * 0.8);
            E(D, 50, 56, 3.4, 24, w); C(D, 50, 30, 4, w); S(D, 'M47 42 h6 M47 50 h6 M47 58 h6 M47.5 66 h5', w * 0.7);
            if (half) S(D, 'M50 2 V98', w * 0.6, { dash: [2, 1.5], s: '#9c2f1e' });
          });
          if (!half) sprinkle(D, r, W, H, outBox(box, -4), ['flower', 'flower', 'sparkle'], 8, w, 4, 7);
        });

      /* ---------- 739 City skyline at night ---------- */
      sheet(739, 'skyline', 'City skyline at night', 'Picture colouring for ages 7 and up: two rows of tall buildings full of windows, with a moon and stars. Choose how many buildings, how tall they are, the window size and the roof shapes.',
        [pSel('skCount', 'Buildings', 'some', [['few', 'A few wide ones'], ['some', 'Some'], ['many', 'Many narrow ones']]), pSel('skTall', 'Height', 'tall', [['low', 'Low'], ['tall', 'Tall'], ['sky', 'Skyscrapers']]),
          pSel('skWin', 'Windows', 'small', [['small', 'Small'], ['big', 'Big']]), pBool('skRoofs', 'Mixed roofs (spires, aerials, peaks)', true)], 0.45,
        (D, P, W, H, r, w) => {
          const gy = H - 8, wf = { few: 1.5, some: 1, many: 0.7 }[P.skCount] || 1, hf = { low: 0.65, tall: 1, sky: 1.3 }[P.skTall] || 1, big = P.skWin === 'big';
          PW(D, 'M14 6 A8 8 0 1 0 22 20 A6 6 0 1 1 14 6Z', w);
          for (let k = 0; k < 12; k++) { const x = 30 + r() * (W - 34), y = 4 + r() * H * 0.18; if (k % 3) S(D, `M${F(x - 1.8)} ${F(y)}h3.6M${F(x)} ${F(y - 1.8)}v3.6`, w * 0.8); else PW(D, starD(x, y, 2.4, 1.1), w * 0.8); }
          const bld = (x, wd, top, ww, back) => {
            const roof = P.skRoofs ? Math.floor(r() * 4) : 0;
            if (roof === 1) PW(D, `M${F(x)} ${F(top)}L${F(x + wd / 2)} ${F(top - wd * 0.45)}L${F(x + wd)} ${F(top)}Z`, ww);
            if (roof === 2) { RC(D, x + wd * 0.2, top - 5, wd * 0.6, 5, ww); S(D, `M${F(x + wd / 2)} ${F(top - 5)}v-7`, ww); }
            if (roof === 3) { S(D, `M${F(x + wd * 0.3)} ${F(top)}v-8`, ww); DOT(D, x + wd * 0.3, top - 8.5, 0.8); }
            RC(D, x, top, wd, gy - top, ww);
            const cw = (back ? 2.4 : 3) * (big ? 1.5 : 1), chh = (back ? 3 : 3.6) * (big ? 1.4 : 1), gx = back ? 1.6 : 2, gyy = 2.2;
            const n = Math.floor((wd - gx) / (cw + gx)), off = (wd - n * (cw + gx) + gx) / 2;
            let d = ''; for (let y = top + 3; y < gy - 6; y += chh + gyy) for (let i = 0; i < n; i++) d += `M${F(x + off + i * (cw + gx))} ${F(y)}h${F(cw)}v${F(chh)}h${F(-cw)}Z`;
            S(D, d, ww * 0.6);
            if (!back) PW(D, `M${F(x + wd / 2 - 2.5)} ${F(gy)}v-6h5v6`, ww * 0.8);
          };
          let x = -2; while (x < W) { const wd = (10 + r() * 7) * wf; bld(x, wd, gy - (40 + r() * 34) * hf * H / 100, w * 0.85, true); x += wd + r() * 2; }
          x = -4; while (x < W) { const wd = (12 + r() * 9) * wf; bld(x, wd, gy - (22 + r() * 22) * hf * H / 100, w, false); x += wd + 1 + r() * 4; }
          RC(D, -1, gy, W + 2, 9, w); let dsh = ''; for (let xx = 4; xx < W; xx += 14) dsh += `M${F(xx)} ${F(gy + 4)}h6`; S(D, dsh, w * 0.8);
        });

      /* ---------- 740 Mushroom house ---------- */
      sheet(740, 'mushroom-house', 'Mushroom house', 'Fantasy house colouring for ages 7 and up: a spotted mushroom, a teapot or a tree stump made into a little house, with a door, round windows, a chimney, flowers and stepping stones. Choose the house and the extras.',
        [pSel('mhHouse', 'House', 'mushroom', [['mushroom', 'Mushroom'], ['teapot', 'Teapot'], ['stump', 'Tree stump']]), pBool('mhExtras', 'Flowers, stones and a little mushroom', true)], 0.5,
        (D, P, W, H, r, w) => {
          const box = place(D, W, H, 'bottom', () => {
            const h = P.mhHouse;
            if (h === 'teapot') {
              RC(D, 62, 14, 6, 13, w); S(D, 'M65 12 q-4 -3 0 -5 q4 -2 0 -5', w * 0.8);
              PW(D, 'M14 58 C4 52 2 40 8 34 L12 38 C10 44 12 50 18 54Z', w);
              PW(D, 'M84 50 C98 48 100 72 86 76 L84 70 C92 68 92 56 84 56Z', w);
              PW(D, 'M50 92 C22 92 14 80 14 64 C14 46 30 36 50 36 C70 36 86 46 86 64 C86 80 78 92 50 92Z', w);
              PW(D, 'M28 38 Q50 18 72 38Z', w); C(D, 50, 24, 4, w); S(D, 'M18 50 H82 M16 78 H84', w * 0.7);
            } else if (h === 'stump') {
              PW(D, 'M12 92 Q18 86 22 80 L22 34 L78 34 L78 80 Q82 86 90 92Z', w);
              E(D, 50, 34, 28, 8, w); E(D, 50, 34, 19, 5, w * 0.7); E(D, 50, 34, 10, 2.6, w * 0.7);
              S(D, 'M28 46 q2 10 0 20 M72 44 q-2 12 0 22 M34 70 q1 6 0 10 M66 72 q-1 5 0 9', w * 0.7);
              PW(D, 'M60 26 C56 14 74 12 76 22 Q68 26 60 26Z', w); S(D, 'M64 26 V34 M70 25 V33', w * 0.8);
            } else {
              RC(D, 62, 12, 7, 14, w); S(D, 'M65 10 q-4 -3 0 -5 q4 -2 0 -5', w * 0.8);
              PW(D, 'M28 50 C26 70 24 84 22 92 H78 C76 84 74 70 72 50Z', w);
              PW(D, 'M8 50 C8 16 92 16 92 50 C80 57 20 57 8 50Z', w * 1.2);
              [[22, 36, 5, 4], [40, 26, 4.5, 3.5], [58, 32, 6, 4.5], [77, 38, 4.5, 3.5], [33, 46, 3, 2.2], [66, 48, 3.2, 2.2], [84, 46, 2.4, 2]].forEach(e => E(D, e[0], e[1], e[2], e[3], w));
            }
            PW(D, 'M42 92 V76 A8 8 0 0 1 58 76 V92', w); S(D, 'M50 68 V92 M42 82 H58', w * 0.6); DOT(D, 54.5, 85, 0.9);
            [[33, 68], [67, 68]].forEach(([x, y]) => { C(D, x, y, 5, w); S(D, `M${x - 5} ${y}h10M${x} ${y - 5}v10`, w * 0.7); });
            S(D, 'M-50 92 H150', w);
            if (P.mhExtras) {
              PW(D, 'M82 92 C84 86 86 82 86 78 H92 C92 82 94 86 95 92Z', w); PW(D, 'M78 79 C78 66 100 66 100 79 Q89 82 78 79Z', w); E(D, 86, 73, 2, 1.5, w * 0.7); E(D, 93, 75, 1.6, 1.2, w * 0.7);
              [[46, 96, 6, 2.6], [58, 98.5, 5, 1.6]].forEach(e => E(D, e[0], e[1], e[2], e[3], w));
              for (let k = 0; k < 6; k++) { const x = 2 + k * 3 + r() * 2; S(D, `M${F(x)} 92 l-1.5 -5 M${F(x + 1)} 92 l1.2 -6`, w * 0.7); }
              [[10, 82], [22, 86], [72, 86]].forEach(([x, y]) => { S(D, `M${x} ${y + 2}V92`, w * 0.7); for (let k = 0; k < 5; k++) C(D, x + 2.2 * Math.cos(k * 1.2566), y + 2.2 * Math.sin(k * 1.2566), 1.5, w * 0.7); C(D, x, y, 1.1, w * 0.7); });
            }
          });
          sprinkle(D, r, W, H, outBox(box, 1), ['cloud', 'bird', 'bird'], 5, w, 4, 8);
        });

      /* ---------- 741 Colour-by-symbol picture ---------- */
      const SYMS = ['bar', 'dot', 'plus', 'tri', 'x', 'wave', 'ring', 'sq'];
      function symbolGrid(D, map, cols, nx, ny, x0, y0, cs, sw, hint) {
        const sym = cols.map(() => ''), by = {};
        for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
          const k = map(i, j), x = x0 + i * cs, y = y0 + j * cs, cx = x + cs / 2, cy = y + cs / 2, q = cs * 0.26;
          if (hint(i, j)) (by[cols[k]] = by[cols[k]] || []).push(`M${F(x)} ${F(y)}h${F(cs)}v${F(cs)}h${F(-cs)}Z`);
          sym[k] += symD(SYMS[k], cx, cy, q);
        }
        Object.keys(by).forEach(c => D.path(by[c].join(''), { f: c }));
        let grid = ''; for (let i = 0; i <= nx; i++) grid += segD(x0 + i * cs, y0, x0 + i * cs, y0 + ny * cs); for (let j = 0; j <= ny; j++) grid += segD(x0, y0 + j * cs, x0 + nx * cs, y0 + j * cs);
        D.path(grid, { s: INK, w: sw * 0.7 });
        sym.forEach((d, k) => { if (d) D.path(d, SYMS[k] === 'dot' ? { f: INK } : { s: INK, w: sw, cap: 'round', join: 'round' }); });
      }
      function symD(s, cx, cy, q) {
        switch (s) {
          case 'dot': return circD(cx, cy, q * 0.45);
          case 'tri': return `M${F(cx)} ${F(cy - q)}L${F(cx + q)} ${F(cy + q * 0.8)}L${F(cx - q)} ${F(cy + q * 0.8)}Z`;
          case 'ring': return circD(cx, cy, q);
          case 'x': return `M${F(cx - q)} ${F(cy - q)}L${F(cx + q)} ${F(cy + q)}M${F(cx + q)} ${F(cy - q)}L${F(cx - q)} ${F(cy + q)}`;
          case 'plus': return `M${F(cx - q)} ${F(cy)}H${F(cx + q)}M${F(cx)} ${F(cy - q)}V${F(cy + q)}`;
          case 'sq': return `M${F(cx - q * 0.8)} ${F(cy - q * 0.8)}h${F(q * 1.6)}v${F(q * 1.6)}h${F(-q * 1.6)}Z`;
          case 'wave': return `M${F(cx - q)} ${F(cy)}Q${F(cx - q / 2)} ${F(cy - q * 0.8)} ${F(cx)} ${F(cy)}T${F(cx + q)} ${F(cy)}`;
          default: return segD(cx - q, cy, cx + q, cy);
        }
      }
      // pictures: rows of digits, each digit the colour number (0 is symbol 0, a bar, and so on)
      const SYPICS = {
        heart: { rows: ['000000000000', '001100001100', '011110011110', '112111111121', '122111111112', '111111111111', '011111111110', '001111111100', '000111111000', '000011110000', '000001100000', '000000000000'], key: '012', cols: ['#b9d9ef', '#e06c75', '#f7c6cf'] },
        boat: { rows: ['440000000000', '440001000000', '000001100000', '000001110000', '000001111000', '000001111100', '000002000000', '022222222220', '002222222200', '333333333333', '333333333333', '333333333333'], key: '01234', cols: ['#cfe8f6', '#fbfbf5', '#a0522d', '#2f6fa8', '#f6c945'] },
        fish: { rows: ['000000000000', '000001100000', '000111111001', '001111111101', '012111111111', '011111111111', '001111111101', '000111111001', '000001100000', '000000000000', '333333333333', '333333333333'], key: '0123', cols: ['#7fc4e6', '#f28c28', '#2b2620', '#e8d29a'] },
        house: { rows: ['000000000000', '000001100000', '000011110000', '000111111000', '001111111100', '011111111110', '002222222200', '002332233200', '002332233200', '002224422200', '555224422555', '555555555555'], key: '012345', cols: ['#cfe8f6', '#c0392b', '#f3e3bd', '#f6c945', '#7a4a2a', '#6aa84f'] }
      };
      function symbolKey(D, cols, x, y, cs, sw, wMax) {
        const step = Math.min(cs * 3.2, wMax / cols.length);
        cols.forEach((c, k) => { const xx = x + k * step; D.rect(xx, y, cs, cs, { f: c, s: INK, w: sw * 0.7 }); D.path(symD(SYMS[k], xx + cs * 1.9, y + cs / 2, cs * 0.26), SYMS[k] === 'dot' ? { f: INK } : { s: INK, w: sw, cap: 'round' }); D.rect(xx + cs * 1.4, y, cs, cs, { s: INK, w: sw * 0.7 }); });
      }
      sheet(741, 'symbol-small', 'Colour-by-symbol picture', 'Hidden-picture colouring for ages 7 and up: colour each square by the symbol in it and a picture appears. Choose the picture (heart, boat, fish or house), a normal or finer grid, and whether one corner is coloured in as a start.',
        [pSel('syPic', 'Picture', 'heart', [['heart', 'Heart'], ['boat', 'Boat'], ['fish', 'Fish'], ['house', 'House']]), pSel('syGrid', 'Grid', '1', [['1', '12 by 12'], ['2', '24 by 24 (finer)']]), pBool('syHint', 'Colour one corner as a start', true)], 0.3,
        (D, P, W, H, r, w) => {
          const pic = SYPICS[P.syPic] || SYPICS.heart, m = +P.syGrid || 1, N = 12 * m, cs = Math.min((W - 8) / N, (H - 22) / N), x0 = (W - N * cs) / 2, y0 = Math.max(4, (H - 18 - N * cs) / 2);
          const val = (i, j) => Math.max(0, pic.key.indexOf((pic.rows[Math.floor(j / m)] || '')[Math.floor(i / m)] || pic.key[0]));
          symbolGrid(D, val, pic.cols, N, N, x0, y0, cs, Math.max(w, cs * 0.06), (i, j) => P.syHint && i + j < 3 * m);
          const ks = Math.min(7, cs * 1.1);
          symbolKey(D, pic.cols, x0, y0 + N * cs + 6, ks, w * 1.4, N * cs);
        }, false);

      /* ---------- 742 Hot-air balloons ---------- */
      sheet(742, 'balloons', 'Hot-air balloons', 'Picture colouring for ages 7 and up: balloons with panels and patterned bands floating among clouds and birds. Choose how many balloons, how big they are and the band pattern.',
        [pInt('blN', 'Balloons', 3, 1, 5), pSel('blSize', 'Size', 'mixed', [['mixed', 'Big and small'], ['big', 'All big']]), pSel('blBand', 'Bands', 'zig', [['zig', 'Zigzag'], ['waves', 'Waves'], ['dots', 'Dots'], ['plain', 'Plain']])], 0.5,
        (D, P, W, H, r, w) => {
          const n = Math.round(P.blN), placed = [];
          const bal = (cx, cy, sz) => {
            const env = `M${F(cx - sz * 0.35)} ${F(cy + sz * 1.1)}C${F(cx - sz * 1.15)} ${F(cy + sz * 0.45)} ${F(cx - sz * 1.1)} ${F(cy - sz)} ${F(cx)} ${F(cy - sz)}C${F(cx + sz * 1.1)} ${F(cy - sz)} ${F(cx + sz * 1.15)} ${F(cy + sz * 0.45)} ${F(cx + sz * 0.35)} ${F(cy + sz * 1.1)}Z`;
            let gd = ''; for (let k = -2; k <= 2; k++) if (k) gd += `M${F(cx)} ${F(cy - sz)}Q${F(cx + k * sz * 0.5)} ${F(cy + sz * 0.1)} ${F(cx + k * sz * 0.14)} ${F(cy + sz * 1.1)}`;
            const y1 = cy + sz * 0.05, y2 = cy + sz * 0.38;
            gd += `M${F(cx - sz * 1.2)} ${F(y1)}Q${F(cx)} ${F(y1 + sz * 0.2)} ${F(cx + sz * 1.2)} ${F(y1)}M${F(cx - sz * 1.2)} ${F(y2)}Q${F(cx)} ${F(y2 + sz * 0.2)} ${F(cx + sz * 1.2)} ${F(y2)}`;
            let z = '';
            if (P.blBand === 'zig') { z = `M${F(cx - sz * 1.2)} ${F(y1 + sz * 0.2)}`; for (let k = 1; k <= 12; k++) z += `L${F(cx - sz * 1.2 + k * sz * 0.2)} ${F(y1 + sz * (k % 2 ? 0.08 : 0.3))}`; }
            else if (P.blBand === 'waves') { z = `M${F(cx - sz * 1.2)} ${F(y1 + sz * 0.2)}`; for (let k = 1; k <= 6; k++) z += `Q${F(cx - sz * 1.2 + (k - 0.5) * sz * 0.4)} ${F(y1 + sz * (k % 2 ? 0.05 : 0.38))} ${F(cx - sz * 1.2 + k * sz * 0.4)} ${F(y1 + sz * 0.2)}`; }
            else if (P.blBand === 'dots') for (let k = 0; k < 9; k++) z += circD(cx - sz * 1.05 + k * sz * 0.26, y1 + sz * 0.21, sz * 0.06);
            PW(D, env, w); D.group({ clip: env }, () => { S(D, gd, w * 0.7); if (z) S(D, z, w * 0.6); });
            const by = cy + sz * 1.45, bw = sz * 0.32;
            S(D, `M${F(cx - sz * 0.35)} ${F(cy + sz * 1.1)}L${F(cx - bw)} ${F(by)}M${F(cx + sz * 0.35)} ${F(cy + sz * 1.1)}L${F(cx + bw)} ${F(by)}`, w * 0.7);
            RC(D, cx - bw, by, 2 * bw, sz * 0.3, w); S(D, `M${F(cx - bw)} ${F(by + sz * 0.15)}h${F(2 * bw)}`, w * 0.6);
            placed.push([cx - sz * 1.2, cy - sz * 1.05, cx + sz * 1.2, by + sz * 0.32]);
          };
          // sizes, then places that do not overlap (biggest first)
          const sizes = []; for (let i = 0; i < n; i++) sizes.push(P.blSize === 'big' ? 15 + r() * 4 : i === 0 ? 25 : 8 + r() * 10);
          sizes.sort((a, b) => b - a).forEach(sz => {
            for (let t = 0; t < 200; t++) {
              const cx = sz * 1.3 + r() * (W - sz * 2.6), cy = sz * 1.2 + r() * (H - sz * 3.2), bb = [cx - sz * 1.3, cy - sz * 1.15, cx + sz * 1.3, cy + sz * 1.9];
              if (t < 199 && placed.some(p => bb[0] < p[2] && bb[2] > p[0] && bb[1] < p[3] && bb[3] > p[1])) continue;
              bal(cx, cy, sz); break;
            }
          });
          sprinkle(D, r, W, H, (x, y, q) => placed.some(b => outBox(b, 1)(x, y, q)), ['cloud', 'cloud', 'bird'], 7, w, 4, 9);
        });

      /* ---------- 743 Robot builder ---------- */
      sheet(743, 'robot', 'Robot builder', 'A robot built from a head, body, arms and legs, with dials, buttons, a screen and gears, for ages 7 and up. Pick each part or leave it on Surprise me, and the design number builds one: no two robots alike.',
        [pSel('rbHead', 'Head', 'any', [['any', 'Surprise me'], ['box', 'Box'], ['round', 'Round'], ['dome', 'Dome']]), pSel('rbBody', 'Body', 'any', [['any', 'Surprise me'], ['box', 'Box'], ['barrel', 'Barrel'], ['tv', 'Screen']]),
          pSel('rbLegs', 'Legs', 'any', [['any', 'Surprise me'], ['legs', 'Legs'], ['wheels', 'Wheels'], ['tracks', 'Tracks']]), pBool('rbGears', 'Gears round it', true)], 0.5,
        (D, P, W, H, r, w) => {
          const ch = (v, opts) => v === 'any' || !opts.includes(v) ? pick(r, opts) : v;
          const head = ch(P.rbHead, ['box', 'round', 'dome']), body = ch(P.rbBody, ['box', 'barrel', 'tv']), legs = ch(P.rbLegs, ['legs', 'wheels', 'tracks']);
          const gear = (x, y, R, n) => { const a = []; for (let k = 0; k < n * 4; k++) { const t = k * PI / (n * 2), q = (k % 4 < 2) ? R : R * 0.78; a.push([x + q * Math.cos(t), y + q * Math.sin(t)]); } PW(D, polyD(a), w); C(D, x, y, R * 0.35, w); };
          const box = place(D, W, H, 'mid', () => {
            // legs
            if (legs === 'wheels') { RC(D, 36, 75, 28, 6, w); [[38, 88], [62, 88]].forEach(([x, y]) => { C(D, x, y, 7, w); C(D, x, y, 2.5, w); }); }
            else if (legs === 'tracks') { PW(D, 'M28 82 H72 A7 7 0 0 1 72 96 H28 A7 7 0 0 1 28 82Z', w); [32, 44, 56, 68].forEach(x => C(D, x, 89, 4, w * 0.8)); RC(D, 42, 75, 16, 7, w); }
            else { RC(D, 40, 74, 7, 14, w); RC(D, 53, 74, 7, 14, w); PW(D, 'M36 94 V90 Q36 87 39 87 H48 V94Z', w); PW(D, 'M52 94 V87 H61 Q64 87 64 90 V94Z', w); }
            // arms
            const claw = r() < 0.5;
            D.tube('M30 47 L20 58 L20 68', 5, w); D.tube('M70 47 L80 58 L80 68', 5, w);
            if (claw) { PW(D, 'M15 68 h10 l-1 6 h-3 v-3 h-2 v3 h-3Z', w); PW(D, 'M75 68 h10 l-1 6 h-3 v-3 h-2 v3 h-3Z', w); } else { C(D, 20, 71, 4, w); C(D, 80, 71, 4, w); }
            // body
            if (body === 'barrel') { PW(D, 'M32 42 H68 Q74 58 68 76 H32 Q26 58 32 42Z', w); S(D, 'M30 50 H70 M30 68 H70', w * 0.7); [38, 46, 54, 62].forEach(x => C(D, x, 59, 2.4, w * 0.8)); }
            else if (body === 'tv') { D.rect(30, 42, 40, 33, { f: WHITE, s: INK, w }); D.rect(34, 46, 32, 20, { f: WHITE, s: INK, w }); S(D, 'M37 58 q4 -8 8 0 t8 0 t8 0', w * 0.8); [40, 50, 60].forEach(x => C(D, x, 70, 2, w * 0.8)); }
            else { D.rect(30, 42, 40, 33, { f: WHITE, s: INK, w }); D.rect(35, 47, 18, 12, { f: WHITE, s: INK, w }); S(D, 'M37 54 l3 -3 l3 4 l3 -5 l3 4 l2 -2', w * 0.7); C(D, 61, 51, 4, w); S(D, 'M61 51 l2.2 -2.2', w * 0.7); C(D, 59, 64, 2.2, w); C(D, 65, 64, 2.2, w); PW(D, 'M38 63 h12 v7 h-12Z', w); S(D, 'M42 63v7M46 63v7', w * 0.6); }
            // neck and head
            RC(D, 45, 38, 10, 4, w);
            if (head === 'round') { C(D, 50, 26, 13, w); C(D, 36, 26, 3, w); C(D, 64, 26, 3, w); }
            else if (head === 'dome') { PW(D, 'M34 38 V28 A16 16 0 0 1 66 28 V38Z', w); S(D, 'M36 28 H64', w * 0.7); }
            else { D.rect(34, 14, 32, 24, { f: WHITE, s: INK, w }); C(D, 30.5, 26, 3.5, w); C(D, 69.5, 26, 3.5, w); }
            S(D, 'M50 14 V6', w); C(D, 50, 5, 2.5, w);
            C(D, 43, 24, 4.5, w); C(D, 57, 24, 4.5, w); C(D, 43, 24, 1.8, w); C(D, 57, 24, 1.8, w);
            D.rect(43, 31, 14, 4, { f: WHITE, s: INK, w }); S(D, 'M46.5 31v4M50 31v4M53.5 31v4', w * 0.6);
            S(D, 'M-60 96 H160', w);
          });
          if (P.rbGears) { const spots = [[12, 14, 9, 8], [W - 12, H - 16, 8, 7], [W - 10, 12, 6, 6], [10, H - 14, 6, 6]]; spots.forEach(([x, y, R0, n]) => { if (!outBox(box, 0)(x, y, R0)) gear(x, y, R0, n); }); }
        });
      // @@COLOUR-MEDIUM-END
      /* =============================== COMPLEX =============================== */
      // bands across a shape, each filled with its own doodle: dir 'h' (bands one above the other) or 'v'
      function bandsIn(D, shapeD, bb, n, dir, r, sp, sw, w, kinds) {
        const [x0, y0, x1, y1] = bb, L = dir === 'h' ? y1 - y0 : x1 - x0, cuts = [];
        for (let i = 1; i < n; i++) cuts.push((dir === 'h' ? y0 : x0) + L * i / n + (r() - 0.5) * L / n * 0.3);
        const curve = (c, ph) => { const p = []; for (let t = -10; t <= 110; t += 10) { const u = (dir === 'h' ? x0 : y0) + ((dir === 'h' ? x1 - x0 : y1 - y0)) * t / 100, o = c + 2.2 * Math.sin(u / 8 + ph); p.push(dir === 'h' ? [u, o] : [o, u]); } return p; };
        const curves = cuts.map((c, i) => curve(c, i * 1.7));
        const ks = shuffle(r, (kinds || DOODLES).slice());
        D.group({ clip: shapeD }, () => {
          for (let i = 0; i <= cuts.length; i++) {
            const a = i ? curves[i - 1] : curve((dir === 'h' ? y0 : x0) - 20, 0), b = i < cuts.length ? curves[i] : curve((dir === 'h' ? y1 : x1) + 20, 0);
            const reg = a.concat(b.slice().reverse());
            fillWith(D, polyD(reg), ks[i % ks.length], ks[i % ks.length] === 'checks' ? sp * 0.8 : sp, sw, r, bbOf(reg, 1));
          }
          S(D, curves.map(c => cr(c, false)).join(''), w * 0.8);
        });
        S(D, shapeD, w);
      }

      /* ---------- 744 Pattern-filled animal ---------- */
      sheet(744, 'pattern-cat', 'Pattern-filled animal', 'Pattern-filled colouring (doodle art) for ages 10 and up: an animal outline cut into bands, each filled with a different doodle pattern. Choose the animal (cat, owl or fish) and the number of bands.',
        [pSel('paAnimal', 'Animal', 'cat', [['cat', 'Cat'], ['owl', 'Owl'], ['fish', 'Fish']]), pInt('paBands', 'Bands', 5, 3, 9)], 0.35,
        (D, P, W, H, r, w) => {
          const n = Math.round(P.paBands), sp = 2.8, sw = w * 0.55;
          const box = place(D, W, H, 'mid', () => {
            if (P.paAnimal === 'owl') {
              S(D, 'M2 90 H98', w * 2.2); PW(D, 'M10 89 Q4 79 15 76 Q18 85 10 89Z', w); PW(D, 'M90 89 Q96 79 85 76 Q82 85 90 89Z', w);
              const body = 'M24 46 L21 13 L38 28 Q50 24 62 28 L79 13 L76 46 C80 70 70 88 50 88 C30 88 20 70 24 46Z';
              PW(D, body, w); bandsIn(D, body, [18, 52, 82, 90], n, 'h', r, sp, sw, w);
              D.group({ clip: body }, () => { PW(D, 'M14 34 C22 30 28 30 34 36 C40 30 60 30 66 36 C72 30 78 30 86 34 L86 56 H14Z', w); fillWith(D, 'M21 13 L38 28 Q50 24 62 28 L79 13 L80 40 H20Z', 'bdots', 2.2, sw, r, [18, 10, 82, 40]); });
              S(D, body, w);
              [[39, 43], [61, 43]].forEach(([x, y]) => { C(D, x, y, 10, w); fillWith(D, circD(x, y, 10), 'rings', 1.6, sw, r, [x - 10, y - 10, x + 10, y + 10]); C(D, x, y, 4.5, w); DOT(D, x + 1, y - 1, 1.6); });
              PW(D, 'M46 53 L54 53 L50 60Z', w);
              S(D, 'M27 52 C17 63 20 79 33 85 M73 52 C83 63 80 79 67 85', w);
              E(D, 42, 89, 5.5, 3, w); E(D, 58, 89, 5.5, 3, w);
            } else if (P.paAnimal === 'fish') {
              const tail = 'M76 50 L97 30 L91 50 L97 70Z', body = 'M6 50 C20 20 62 16 80 50 C62 84 20 80 6 50Z';
              PW(D, tail, w); fillWith(D, tail, 'stripes', 2, sw, () => 0.25, [74, 28, 98, 72]); S(D, tail, w);
              PW(D, 'M30 26 Q44 6 60 26Z', w); fillWith(D, 'M30 26 Q44 6 60 26Z', 'waves', 2, sw, r, [28, 8, 62, 28]); S(D, 'M30 26 Q44 6 60 26Z', w);
              PW(D, 'M36 76 Q46 92 58 74Z', w);
              PW(D, body, w); bandsIn(D, body, [26, 14, 82, 86], n, 'v', r, sp, sw, w);
              PW(D, 'M8 50 C10 38 18 32 26 30 Q22 50 26 70 C18 68 10 62 8 50Z', w);
              C(D, 17, 45, 4, w); DOT(D, 16.5, 45, 1.8); S(D, 'M7 54 q4 2 7 0', w);
            } else {
              const head = circD(50, 30, 16), ears = 'M35 25 L35 6 L49 17Z M65 25 L65 6 L51 17Z', body = 'M38 40 C26 52 22 80 26 92 L74 92 C78 80 74 52 62 40Z', tail = 'M72 90 C92 92 97 72 89 60 C86 56 81 58 83 63 C89 73 86 85 71 84Z';
              PW(D, tail, w); fillWith(D, tail, 'stripes', 2.4, sw, () => 0.3, [68, 55, 98, 94]); S(D, tail, w);
              PW(D, ears, w); PW(D, body, w); bandsIn(D, body, [22, 42, 78, 94], n, 'h', r, sp, sw, w);
              PW(D, head, w); fillWith(D, 'M38 22 L38 11 L46 18Z M62 22 L62 11 L54 18Z', 'bdots', 1.6, sw, r, [36, 9, 64, 24]); S(D, 'M38 22 L38 11 L46 18Z M62 22 L62 11 L54 18Z', w * 0.8);
              PW(D, 'M38 28 Q43 23 48 28 Q43 32 38 28Z', w); PW(D, 'M52 28 Q57 23 62 28 Q57 32 52 28Z', w); E(D, 43, 28, 1.2, 2.3, 0, 0, INK); E(D, 57, 28, 1.2, 2.3, 0, 0, INK);
              PW(D, 'M47.5 34 H52.5 L50 37Z', w); S(D, 'M50 37 v2 q-2 2 -4 0 M50 39 q2 2 4 0 M44 36 L30 34 M44 38 L31 40 M56 36 L70 34 M56 38 L69 40', w * 0.7);
              E(D, 41, 91, 7, 4, w); E(D, 59, 91, 7, 4, w); S(D, 'M38.5 88 v4 M43.5 88 v4 M56.5 88 v4 M61.5 88 v4 M-50 95 H150', w * 0.8);
            }
          });
          sprinkle(D, r, W, H, outBox(box, 0), ['flower', 'star', 'heart', 'sparkle'], 12, w, 3, 6);
        });

      /* ---------- 745 Patterned name poster ---------- */
      // the inside of fat letters as an area (for clipping): a capsule per stroke piece, all wound the same way
      function strokeArea(d, h) {
        let out = '';
        d.split('M').filter(Boolean).forEach(part => {
          const pts = part.split('L').map(s => s.trim().split(/\s+/).map(Number));
          pts.forEach((p, i) => {
            out += circD(p[0], p[1], h);
            if (i) {
              const q = pts[i - 1], dx = p[0] - q[0], dy = p[1] - q[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * h, ny = dx / L * h;
              let a = [[q[0] + nx, q[1] + ny], [p[0] + nx, p[1] + ny], [p[0] - nx, p[1] - ny], [q[0] - nx, q[1] - ny]];
              let s2 = 0; for (let k = 0; k < 4; k++) { const u = a[k], v = a[(k + 1) % 4]; s2 += u[0] * v[1] - v[0] * u[1]; }
              if (s2 < 0) a = a.reverse();
              out += polyD(a);
            }
          });
        });
        return out;
      }
      sheet(745, 'pattern-name', 'Patterned name poster', 'Lettering and doodle art for ages 10 and up: a name or word in fat letters, each letter filled with two doodle patterns, on a background of little stars, hearts and swirls. Choose the word, the letter thickness and the background.',
        [pText('pnWord', 'Name or word', 'Joy'), pSel('pnFat', 'Letters', 'fat', [['fat', 'Extra fat'], ['mid', 'Fat']]), pSel('pnBack', 'Background', 'doodles', [['doodles', 'Little doodles'], ['waves', 'Waves'], ['none', 'Plain']])], 0.35,
        (D, P, W, H, r, w) => {
          const fat = P.pnFat === 'mid' ? 2.2 : 2.9, m = 6, bh = Math.min(H - 2 * m, W * 0.9);
          const t = bubbleText(P.pnWord, m, (H - bh) / 2, W - 2 * m, bh, fat);
          if (P.pnBack === 'waves') { const p = pat('waves', 3, r, [0, 0, W, H]); S(D, p.d, w * 0.6); }
          else if (P.pnBack === 'doodles') {
            for (let k = 0; k < W * H / 220; k++) {
              const x = r() * W, y = r() * H, tt = Math.floor(r() * 4), q = 1.5 + r() * 2.5;
              if (tt === 0) PW(D, starD(x, y, q, q * 0.45), w * 0.8); else if (tt === 1) { C(D, x, y, q * 0.7, w * 0.8); C(D, x, y, q * 0.3, w * 0.8); }
              else if (tt === 2) PW(D, heartD(x, y, q * 0.6), w * 0.8);
              else S(D, `M${F(x)} ${F(y)}a${F(q * 0.3)} ${F(q * 0.3)} 0 1 1 ${F(q * 0.6)} 0a${F(q * 0.6)} ${F(q * 0.6)} 0 1 1 ${F(-q * 1.2)} 0a${F(q * 0.9)} ${F(q * 0.9)} 0 1 1 ${F(q * 1.8)} 0`, w * 0.8);
            }
          }
          if (!t.d) return;
          D.tube(t.d, t.T + w * 2, w);
          const inside = t.T / 2 - w * 0.2;
          t.letters.forEach(l => {
            const area = strokeArea(l.d, inside), [x0, y0, x1, y1] = l.bb, my = (y0 + y1) / 2 + (r() - 0.5) * (y1 - y0) * 0.2, k1 = pick(r, DOODLES), k2 = pick(r, DOODLES.filter(k => k !== k1));
            D.group({ clip: area }, () => {
              D.group({ clip: `M${F(x0 - 5)} ${F(y0 - 5)}H${F(x1 + 5)}V${F(my)}H${F(x0 - 5)}Z` }, () => { const p = pat(k1, 2.6, r, [x0, y0, x1, my]); S(D, p.d, w * 0.55); D.path(p.b, { f: INK }); });
              D.group({ clip: `M${F(x0 - 5)} ${F(my)}H${F(x1 + 5)}V${F(y1 + 5)}H${F(x0 - 5)}Z` }, () => { const p = pat(k2, 2.6, r, [x0, my, x1, y1]); S(D, p.d, w * 0.55); D.path(p.b, { f: INK }); });
              S(D, segD(x0 - 5, my, x1 + 5, my), w * 0.9);
            });
          });
        });

      /* ---------- 746 Stained-glass window picture ---------- */
      sheet(746, 'cs-stained-glass', 'Stained-glass window picture', 'Stained-glass style colouring for ages 10 and up: a window with a picture in the middle and the background cut into many glass pieces by thick lead lines. Choose the picture (flower, tree or sun over the sea), the window shape and the number of pieces.',
        [pSel('sgPic', 'Picture', 'flower', [['flower', 'Flower'], ['tree', 'Tree'], ['sun', 'Sun over the sea']]), pSel('sgShape', 'Window', 'arch', [['arch', 'Arched'], ['round', 'Round'], ['square', 'Square']]), pInt('sgPieces', 'Lead lines', 24, 6, 40)], 0.45,
        (D, P, W, H, r, w) => {
          const cx = W / 2, sh = P.sgShape, Wd = W - 12, top = 6, bot = H - 6;
          const win = inset => {
            if (sh === 'round') { const R = Math.min(W, H) / 2 - 6 - inset; return circD(cx, H / 2, R); }
            if (sh === 'square') return `M${F(6 + inset)} ${F(top + inset)}H${F(W - 6 - inset)}V${F(bot - inset)}H${F(6 + inset)}Z`;
            const R = Wd / 2 - inset; return `M${F(cx - R)} ${F(bot - inset)}V${F(top + Wd / 2)}A${F(R)} ${F(R)} 0 0 1 ${F(cx + R)} ${F(top + Wd / 2)}V${F(bot - inset)}Z`;
          };
          const outer = win(0), inner = win(5);
          PW(D, outer, w * 1.4);
          // the frame: short ticks between the two outlines
          D.group({ clip: outer }, () => { let tk = ''; const n = 70; for (let k = 0; k < n; k++) { const a = k * 2 * PI / n; tk += segD(cx, H / 2, cx + 400 * Math.cos(a), H / 2 + 400 * Math.sin(a)); } S(D, tk, w * 0.8); });
          PW(D, inner, w * 1.4);
          const pcx = cx, pcy = sh === 'arch' ? top + Wd / 2 + (bot - top - Wd / 2) * 0.35 : H / 2;
          D.group({ clip: inner }, () => {
            // the glass pieces: Voronoi cells round evenly spread points, so no thin slivers
            let g = ''; const st = sitesIn(r, Math.round(P.sgPieces * 1.5), W, H, 'even', 0.5);
            st.forEach((p, i) => {
              let pg = [[0, 0], [W, 0], [W, H], [0, H]];
              for (let j = 0; j < st.length && pg.length > 2; j++) { if (j === i) continue; const q = st[j]; pg = clipHP(pg, q[0] - p[0], q[1] - p[1], (q[0] * q[0] + q[1] * q[1] - p[0] * p[0] - p[1] * p[1]) / 2); }
              if (pg.length > 2) g += polyD(pg);
            });
            S(D, g, w * 1.6);
            const q = Math.min(W, H) * 0.32, lw = w * 1.6;
            if (P.sgPic === 'tree') {
              PW(D, `M${F(pcx - q * 0.12)} ${F(H)}L${F(pcx - q * 0.1)} ${F(pcy)}L${F(pcx + q * 0.1)} ${F(pcy)}L${F(pcx + q * 0.12)} ${F(H)}Z`, lw);
              S(D, `M${F(pcx)} ${F(pcy + q * 0.2)}L${F(pcx - q * 0.45)} ${F(pcy - q * 0.35)}M${F(pcx)} ${F(pcy + q * 0.35)}L${F(pcx + q * 0.5)} ${F(pcy - q * 0.25)}`, lw);
              [[0, -0.55, 0.42], [-0.5, -0.3, 0.34], [0.5, -0.3, 0.34], [-0.3, -0.85, 0.3], [0.32, -0.82, 0.3]].forEach(([dx, dy, rr]) => C(D, pcx + dx * q, pcy + dy * q, rr * q, lw));
              PW(D, `M${F(0)} ${F(H * 0.86)}Q${F(cx)} ${F(H * 0.8)} ${F(W)} ${F(H * 0.86)}V${F(H)}H0Z`, lw);
            } else if (P.sgPic === 'sun') {
              const sy = pcy - q * 0.1;
              for (let k = 0; k < 12; k++) { const a = k * PI / 6; PW(D, polyD([[pcx + q * 0.5 * Math.cos(a - 0.15), sy + q * 0.5 * Math.sin(a - 0.15)], [pcx + q * 0.85 * Math.cos(a), sy + q * 0.85 * Math.sin(a)], [pcx + q * 0.5 * Math.cos(a + 0.15), sy + q * 0.5 * Math.sin(a + 0.15)]]), lw); }
              C(D, pcx, sy, q * 0.45, lw); C(D, pcx, sy, q * 0.25, lw);
              const sea = sy + q * 0.6; PW(D, `M0 ${F(sea)}H${F(W)}V${F(H)}H0Z`, lw);
              let wv = ''; for (let y = sea + 6; y < H; y += 7) { wv += `M-4 ${F(y)}`; for (let x = -4; x < W + 8; x += 8) wv += `q2 -2.5 4 0 t4 0`; } S(D, wv, lw * 0.8);
            } else {
              D.tube(`M${F(pcx)} ${F(H)} C${F(pcx - 2)} ${F(pcy + q * 0.9)} ${F(pcx + 2)} ${F(pcy + q * 0.5)} ${F(pcx)} ${F(pcy + q * 0.3)}`, 4.5, lw);
              PW(D, `M${F(pcx)} ${F(pcy + q * 1.1)}C${F(pcx - q * 0.4)} ${F(pcy + q * 1.05)} ${F(pcx - q * 0.7)} ${F(pcy + q * 0.8)} ${F(pcx - q * 0.75)} ${F(pcy + q * 0.55)}C${F(pcx - q * 0.35)} ${F(pcy + q * 0.55)} ${F(pcx - q * 0.08)} ${F(pcy + q * 0.8)} ${F(pcx)} ${F(pcy + q * 1.1)}Z`, lw);
              PW(D, `M${F(pcx)} ${F(pcy + q * 0.85)}C${F(pcx + q * 0.4)} ${F(pcy + q * 0.8)} ${F(pcx + q * 0.7)} ${F(pcy + q * 0.55)} ${F(pcx + q * 0.75)} ${F(pcy + q * 0.3)}C${F(pcx + q * 0.35)} ${F(pcy + q * 0.3)} ${F(pcx + q * 0.08)} ${F(pcy + q * 0.55)} ${F(pcx)} ${F(pcy + q * 0.85)}Z`, lw);
              for (let k = 0; k < 10; k++) E(D, pcx + q * 0.36 * Math.cos(k * PI / 5), pcy + q * 0.36 * Math.sin(k * PI / 5), q * 0.25, q * 0.12, lw, k * 36);
              C(D, pcx, pcy, q * 0.22, lw); C(D, pcx, pcy, q * 0.11, lw);
            }
          });
          S(D, inner, w * 1.4);
        }, true);

      /* ---------- 747 Coral reef scene ---------- */
      function reefFish(D, x, y, sz, dir, kind, w) {
        D.group({ t: [x, y], s: [dir * sz, sz] }, () => {
          const v = w / sz, body = 'M-1 0 C-0.6 -0.7 0.5 -0.7 0.8 0 C0.5 0.7 -0.6 0.7 -1 0Z';
          PW(D, 'M0.75 0 L1.35 -0.5 L1.2 0 L1.35 0.5Z', v); PW(D, 'M-0.3 -0.48 Q0 -0.95 0.35 -0.42', v); PW(D, body, v);
          D.group({ clip: body }, () => {
            if (kind === 0) S(D, 'M-0.45 -0.6 Q-0.3 0 -0.45 0.6 M-0.05 -0.6 Q0.1 0 -0.05 0.6 M0.15 -0.6 Q0.3 0 0.15 0.6 M0.45 -0.5 Q0.55 0 0.45 0.5', v);
            else if (kind === 1) { let d = ''; for (let yy = -0.6; yy < 0.7; yy += 0.18) for (let xx = -0.4 + (Math.round(yy * 10) % 2) * 0.09; xx < 0.8; xx += 0.18) d += `M${F(xx)} ${F(yy)}a0.09 0.09 0 0 0 0.18 0`; S(D, d, v * 0.7); }
            else { S(D, 'M-0.5 -0.2 H0.7 M-0.5 0.2 H0.7', v); let d = ''; for (let xx = -0.3; xx < 0.7; xx += 0.2) d += circD(xx, 0, 0.06); D.path(d, { f: INK }); }
          });
          S(D, body, v); S(D, 'M-0.55 -0.4 Q-0.45 0 -0.55 0.4', v); C(D, -0.72, -0.1, 0.1, v); DOT(D, -0.72, -0.1, 0.04);
        });
      }
      sheet(747, 'reef', 'Coral reef scene', 'Picture colouring for ages 10 and up: patterned fish, branching and brain coral, a sea fan, seaweed, shells and sand. Choose how many fish and how crowded the reef is.',
        [pInt('rfFish', 'Fish', 5, 2, 10), pSel('rfCrowd', 'Reef', 'full', [['some', 'Some coral'], ['full', 'Crowded']])], 0.35,
        (D, P, W, H, r, w) => {
          const gy = H - 10, full = P.rfCrowd === 'full';
          const coral = (x0, base, s) => { const segs = []; const br = (x, y, a, l, wd, dep) => { const x2 = x + l * Math.cos(a), y2 = y + l * Math.sin(a); segs.push([x, y, x2, y2, wd]); if (dep) { br(x2, y2, a - 0.45 - r() * 0.2, l * 0.78, wd * 0.75, dep - 1); br(x2, y2, a + 0.45 + r() * 0.2, l * 0.78, wd * 0.75, dep - 1); } }; br(x0, base, -PI / 2, 12 * s, 5 * s, 4); segs.forEach(q => D.path(segD(q[0], q[1], q[2], q[3]), { s: INK, w: q[4] + w * 2, cap: 'round' })); segs.forEach(q => D.path(segD(q[0], q[1], q[2], q[3]), { s: WHITE, w: q[4], cap: 'round' })); };
          const weed = (x, h, ph) => { const p = []; for (let y = gy + 4; y >= gy - h; y -= 5) p.push([x + 2.5 * Math.sin(y / 4 + ph), y]); D.tube(cr(p, false), 4.5, w); };
          const fan = (x, y, R) => { let f = ''; for (let k = 0; k <= 8; k++) { const t = -PI + 0.35 + k * (PI - 0.7) / 8; f += segD(x, y, x + R * Math.cos(t), y + R * Math.sin(t)); } for (let q = R / 3; q <= R; q += R / 4) f += `M${F(x + q * Math.cos(-PI + 0.35))} ${F(y + q * Math.sin(-PI + 0.35))}A${F(q)} ${F(q)} 0 0 1 ${F(x + q * Math.cos(-0.35))} ${F(y + q * Math.sin(-0.35))}`; S(D, f, w * 0.8); };
          const brain = (x, y, R) => { const d = `M${F(x - R)} ${F(y)}C${F(x - R)} ${F(y - R * 1.3)} ${F(x + R)} ${F(y - R * 1.3)} ${F(x + R)} ${F(y)}Z`; PW(D, d, w); let m = ''; for (let yy = y - R; yy < y; yy += 2.2) { m += `M${F(x - R)} ${F(yy)}`; for (let xx = x - R; xx < x + R; xx += 2) m += `L${F(xx + 2)} ${F(yy + Math.sin(xx * 1.3 + yy) * 0.9)}`; } D.group({ clip: d }, () => S(D, m, w * 0.6)); };
          fan(W * 0.72, gy - 20, 18);
          for (let i = 0; i < (full ? 6 : 3); i++) weed(r() * W, 20 + r() * 30, r() * 6);
          coral(W * 0.2, gy + 2, 1); if (full) { coral(W * 0.9, gy + 2, 0.8); coral(W * 0.45, gy + 2, 0.6); }
          brain(W * 0.66, gy + 1, 13); if (full) brain(W * 0.08, gy + 1, 7);
          let sand = `M0 ${F(gy)}`; for (let x = 0; x < W; x += 20) sand += `Q${F(x + 10)} ${F(gy + (x / 20 % 2 ? -4 : 3))} ${F(x + 20)} ${F(gy)}`; PW(D, sand + `V${F(H + 2)}H0Z`, w);
          for (let k = 0; k < W / 6; k++) E(D, r() * W, gy + 3 + r() * 6, 0.8 + r() * 1.2, 0.5 + r() * 0.6, w * 0.7);
          PW(D, starD(W * 0.34, gy + 4, 4.5, 1.9), w); PW(D, `M${F(W * 0.55)} ${F(gy + 8)}l4 -7l4 7Z`, w);
          const nF = Math.round(P.rfFish), boxes = [];
          for (let i = 0; i < nF; i++) {
            const sz = i === 0 ? 17 : 7 + r() * 6; let x = 0, y = 0;
            for (let t = 0; t < 80; t++) { x = sz * 1.2 + r() * (W - sz * 2.6); y = sz + r() * (gy - 30 - sz * 2); if (!boxes.some(b => Math.abs(b[0] - x) < (b[2] + sz) * 1.4 && Math.abs(b[1] - y) < (b[2] + sz) * 0.8)) break; }
            boxes.push([x, y, sz]); reefFish(D, x, y, sz, r() < 0.5 ? 1 : -1, i % 3, w);
          }
          sprinkle(D, r, W, gy - 30, (x, y, q) => boxes.some(b => Math.abs(b[0] - x) < b[2] * 1.5 + q && Math.abs(b[1] - y) < b[2] + q), ['bubble'], 10, w * 0.8, 1, 2.5);
        });

      /* ---------- 748 Crowded flower garden ---------- */
      sheet(748, 'flower-garden', 'Crowded flower garden', 'Picture colouring for ages 10 and up: flowers of five kinds and leaves overlapping to fill the whole page. Choose how big the flowers are and how crowded.',
        [pSel('fgSize', 'Flowers', 'mid', [['small', 'Small'], ['mid', 'Medium'], ['big', 'Big']]), pSel('fgCrowd', 'Leaves', 'many', [['few', 'A few'], ['many', 'Many']])], 0.32,
        (D, P, W, H, r, w) => {
          const sz = { small: 0.7, mid: 1, big: 1.45 }[P.fgSize] || 1, nL = Math.round(W * H / 100 * (P.fgCrowd === 'few' ? 0.25 : 0.5));
          for (let k = 0; k < nL; k++) { const x = r() * W, y = r() * H, a = r() * 2 * PI, l = (8 + r() * 6) * sz; PW(D, leafD(x, y, a, l), w); S(D, segD(x, y, x + l * 0.9 * Math.cos(a), y + l * 0.9 * Math.sin(a)), w * 0.7); }
          const step = 20 * sz, pts = [];
          for (let j = 0; j * step < H + step; j++) for (let i = 0; i * step < W + step; i++) pts.push([i * step + (j % 2) * step * 0.3 + (r() - 0.5) * step * 0.4, j * step + (r() - 0.5) * step * 0.4, (7 + r() * 5) * sz]);
          pts.sort((a, b) => a[2] - b[2]);
          pts.forEach(([x, y, q], n) => {
            const t = n % 5;
            if (t === 0) { const N = 14; for (let k = 0; k < N; k++) E(D, x + q * 0.6 * Math.cos(k * 2 * PI / N), y + q * 0.6 * Math.sin(k * 2 * PI / N), q * 0.42, q * 0.16, w, k * 360 / N); C(D, x, y, q * 0.3, w); fillWith(D, circD(x, y, q * 0.3), 'bdots', q * 0.12, w * 0.6, r, [x - q * 0.3, y - q * 0.3, x + q * 0.3, y + q * 0.3]); }
            else if (t === 1) { C(D, x, y, q * 0.95, w); let d = ''; for (let a = 0; a < 6 * PI; a += 0.25) { const rr = q * 0.9 * (1 - a / (6 * PI)); d += (a ? 'L' : 'M') + F(x + rr * Math.cos(a)) + ' ' + F(y + rr * Math.sin(a)); } S(D, d, w); }
            else if (t === 2) { for (let k = 0; k < 8; k++) { const a = k * PI / 4; D.group({ t: [x, y], r: a * 180 / PI }, () => { PW(D, `M0 0 C${F(q * 0.4)} ${F(-q * 0.5)} ${F(q)} ${F(-q * 0.4)} ${F(q)} 0 C${F(q)} ${F(q * 0.4)} ${F(q * 0.4)} ${F(q * 0.5)} 0 0Z`, w); S(D, `M${F(q * 0.25)} 0 H${F(q * 0.8)}`, w * 0.7); }); } C(D, x, y, q * 0.22, w); }
            else if (t === 3) { for (let ring = 0; ring < 2; ring++) { const N = 10, rr = q * (ring ? 0.4 : 0.68); for (let k = 0; k < N; k++) E(D, x + rr * Math.cos((k + ring / 2) * 2 * PI / N), y + rr * Math.sin((k + ring / 2) * 2 * PI / N), q * (ring ? 0.28 : 0.34), q * (ring ? 0.12 : 0.16), w, (k + ring / 2) * 360 / N); } C(D, x, y, q * 0.22, w); }
            else { for (let k = 0; k < 6; k++) C(D, x + q * 0.55 * Math.cos(k * PI / 3), y + q * 0.55 * Math.sin(k * PI / 3), q * 0.45, w); for (let k = 0; k < 6; k++) C(D, x + q * 0.3 * Math.cos(k * PI / 3 + PI / 6), y + q * 0.3 * Math.sin(k * PI / 3 + PI / 6), q * 0.25, w); C(D, x, y, q * 0.2, w); }
          });
        });

      /* ---------- 749 Fantasy hill town ---------- */
      sheet(749, 'fantasy-town', 'Fantasy hill town', 'Fantasy house colouring for ages 10 and up: little houses and towers with tiled roofs, piled up a hill. Choose how many houses, how many towers and the roof patterns.',
        [pInt('ftHouses', 'Houses', 40, 10, 80), pInt('ftTowers', 'Towers', 4, 0, 10), pSel('ftRoof', 'Roofs', 'mixed', [['mixed', 'Mixed'], ['scales', 'Round tiles'], ['grid', 'Square tiles'], ['stripes', 'Stripes']])], 0.3,
        (D, P, W, H, r, w) => {
          const hill = x => H * 0.86 - H * 0.52 * Math.exp(-((x - W / 2) ** 2) / (W * W * 0.1));
          C(D, 14, 14, 6, w); S(D, `M${F(W * 0.7)} 12 q4 -4 8 0 q4 -4 8 0 q3 -3 6 0 M${F(W * 0.58)} 22 q3 -3 6 0 q3 -3 6 0`, w);
          let hp = `M0 ${F(hill(0))}`; for (let x = 0; x <= W; x += 4) hp += `L${F(x)} ${F(hill(x))}`; PW(D, hp + `V${F(H + 2)}H0Z`, w);
          const roofK = () => P.ftRoof === 'mixed' ? pick(r, ['grid', 'stripes', 'scales']) : P.ftRoof;
          const house = (x, base, wd, ht, tower) => {
            if (tower) {
              const roof = `M${F(x - 1.5)} ${F(base - ht)}L${F(x + wd / 2)} ${F(base - ht - wd * 1.4)}L${F(x + wd + 1.5)} ${F(base - ht)}Z`;
              S(D, `M${F(x + wd / 2)} ${F(base - ht - wd * 1.4)}v-5`, w); PW(D, `M${F(x + wd / 2)} ${F(base - ht - wd * 1.4 - 5)}l4 1.2l-4 1.2Z`, w);
              RC(D, x, base - ht, wd, ht, w); PW(D, roof, w); fillWith(D, roof, 'scales', 1.6, w * 0.6, r, [x - 2, base - ht - wd * 1.5, x + wd + 2, base - ht]); S(D, roof, w);
              PW(D, `M${F(x + wd / 2 - 1.2)} ${F(base - ht * 0.55)}v-2.5a1.2 1.2 0 0 1 2.4 0v2.5Z`, w * 0.8); PW(D, `M${F(x + wd / 2 - 1.2)} ${F(base - ht * 0.25)}v-2.5a1.2 1.2 0 0 1 2.4 0v2.5Z`, w * 0.8);
              return;
            }
            const roof = `M${F(x - 1.5)} ${F(base - ht)}L${F(x + wd / 2)} ${F(base - ht - wd * 0.7)}L${F(x + wd + 1.5)} ${F(base - ht)}Z`;
            RC(D, x + wd * 0.65, base - ht - wd * 0.6, 2, wd * 0.4, w);
            RC(D, x, base - ht, wd, ht, w); PW(D, roof, w); fillWith(D, roof, roofK(), 1.4, w * 0.6, r, [x - 2, base - ht - wd, x + wd + 2, base - ht]); S(D, roof, w);
            PW(D, `M${F(x + wd * 0.35)} ${F(base)}v-3.6a1.4 1.4 0 0 1 2.8 0v3.6`, w * 0.8);
            if (wd > 7) { RC(D, x + wd * 0.68, base - ht * 0.75, 2, 2.4, w * 0.75); RC(D, x + wd * 0.12, base - ht * 0.75, 2, 2.4, w * 0.75); }
          };
          const items = [], nH = Math.round(P.ftHouses), nT = Math.round(P.ftTowers);
          for (let i = 0; i < nH + nT; i++) {
            const x = r() * (W - 8) - 2, hy = hill(x + 4), base = hy + 6 + r() * (H + 4 - hy);
            items.push([x, Math.min(H + 4, base), i < nT ? 7 + r() * 3 : 6 + r() * 5, i < nT ? 14 + r() * 8 : 5 + r() * 5, i < nT]);
          }
          items.sort((a, b) => a[1] - b[1]).forEach(h => house(...h));
        });

      /* ---------- 750 Autumn leaf pile ---------- */
      const LEAF = [
        () => { const a = []; for (let k = 0; k <= 40; k++) { const t = k / 40 * 2 * PI, x = Math.cos(t), y = Math.sin(t) * 0.45 * (1 - 0.3 * Math.cos(t)), sr = (k % 2) ? 1 : 0.93; a.push([x * sr, y * sr]); } return { d: polyD(a), v: 'M-1 0H1' + [-0.6, -0.3, 0, 0.3, 0.6].map(x => `M${x} 0L${F(x + 0.25)} -0.3M${x} 0L${F(x + 0.25)} 0.3`).join('') }; },
        () => { const a = []; for (let k = 0; k < 60; k++) { const t = k / 60 * 2 * PI, x = Math.cos(t), y = Math.sin(t) * 0.5 * (0.7 + 0.3 * Math.abs(Math.sin(t * 3.5))); a.push([x, y]); } return { d: cr(a, true), st: 'M-1.25 0H-0.9', v: 'M-1 0H1' + [-0.5, 0, 0.5].map(x => `M${x} 0L${F(x + 0.2)} -0.4M${x} 0L${F(x + 0.2)} 0.4`).join('') }; },
        () => { const h = [[0, -1], [0.12, -0.66], [0.3, -0.74], [0.22, -0.36], [0.62, -0.62], [0.92, -0.5], [0.7, -0.26], [0.82, -0.06], [0.42, 0.04], [0.66, 0.38], [0.3, 0.3], [0.12, 0.46], [0, 0.38]]; const a = h.concat(h.slice(1, -1).reverse().map(([x, y]) => [-x, y])); return { d: polyD(a), st: 'M0 0.38V1', v: 'M0 0.38V0' + [[0, -1], [0.92, -0.5], [-0.92, -0.5], [0.66, 0.38], [-0.66, 0.38]].map(([x, y]) => `M0 0.38L${x} ${y}`).join('') }; },
        () => ({ d: 'M-0.08 0.45 L-0.9 -0.3 Q-0.55 -0.95 -0.06 -0.8 L0 -0.5 L0.06 -0.8 Q0.55 -0.95 0.9 -0.3 L0.08 0.45Z', st: 'M0 0.45V1', v: 'M0 0.45V0.3' + [-0.75, -0.5, -0.25, 0.25, 0.5, 0.75].map(x => `M0 0.45L${F(x)} ${F(-0.62 - 0.12 * (1 - Math.abs(x)))}`).join('') })
      ].map(f => f());
      sheet(750, 'leaves', 'Autumn leaf pile', 'Nature colouring for ages 10 and up: overlapping leaves of elm, oak, maple and ginkgo shapes with their veins. Choose the leaf kinds, their size and how thick the pile is.',
        [pSel('lvKind', 'Leaves', 'mixed', [['mixed', 'Mixed'], ['0', 'Elm'], ['1', 'Oak'], ['2', 'Maple'], ['3', 'Ginkgo']]), pSel('lvSize', 'Size', 'mid', [['small', 'Small'], ['mid', 'Medium'], ['big', 'Big']]), pSel('lvPile', 'Pile', 'thick', [['thin', 'Thin'], ['thick', 'Thick']])], 0.33,
        (D, P, W, H, r, w) => {
          const sz = { small: 0.7, mid: 1, big: 1.5 }[P.lvSize] || 1, step = 16 * sz * (P.lvPile === 'thin' ? 1.35 : 1), pts = [];
          for (let j = -1; j * step < H + step; j++) for (let i = -1; i * step < W + step; i++) pts.push([i * step + (r() - 0.3) * step * 0.6, j * step + (r() - 0.3) * step * 0.6]);
          shuffle(r, pts).forEach(([x, y], n) => {
            const sh = LEAF[P.lvKind === 'mixed' ? n % 4 : +P.lvKind || 0], q = (9 + r() * 6) * sz, a = r() * 360;
            D.group({ t: [x, y], r: a, s: [q] }, () => { PW(D, sh.d, w / q); D.group({ clip: sh.d }, () => S(D, sh.v, w * 0.65 / q)); if (sh.st) S(D, sh.st, w * 0.65 / q); });
          });
        });
      // @@COLOUR-COMPLEX-END
      /* =========================== SUPER DETAILED =========================== */
      // circles packed edge to edge, biggest first (a grid of buckets keeps the checks quick)
      function packCircles(r, W, H, Rmax, Rmin, gap, inside, effort) {
        const cs = [], cell = 2 * Rmax + gap, nx = Math.ceil(W / cell) + 1, B = new Map();
        const free = (x, y, R) => {
          const i0 = Math.floor(x / cell), j0 = Math.floor(y / cell);
          for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = i0 - 1; i <= i0 + 1; i++) { const b = B.get(j * nx + i); if (b) for (const c of b) { const dx = c[0] - x, dy = c[1] - y, m = c[2] + R + gap; if (dx * dx + dy * dy < m * m) return false; } }
          return true;
        };
        for (let R = Rmax; R >= Rmin; R *= 0.93) {
          const tries = Math.round(W * H / (R * R) * 0.5 * (effort || 1)) + 20;
          for (let t = 0; t < tries; t++) {
            const x = R + r() * (W - 2 * R), y = R + r() * (H - 2 * R);
            if (inside && !inside(x, y, R)) continue;
            if (!free(x, y, R)) continue;
            const c = [x, y, R]; cs.push(c); const k = Math.floor(y / cell) * nx + Math.floor(x / cell); let b = B.get(k); if (!b) B.set(k, b = []); b.push(c);
          }
        }
        return cs;
      }

      /* ---------- 751 Everything doodle ---------- */
      sheet(751, 'everything-doodle', 'Everything doodle', 'Doodle art for teens and adults: hundreds of little circles packed edge to edge, each holding its own doodle: spirals, flowers, stars, suns, hearts and rings. Choose the biggest and smallest circle and the doodle kinds.',
        [pNum('edMax', 'Biggest circles (units)', 10, 4, 20, 1), pNum('edMin', 'Smallest circles (units)', 0.9, 0.6, 3, 0.1), pSel('edKinds', 'Doodles', 'all', [['all', 'All kinds'], ['flowers', 'Flowers and suns'], ['geo', 'Rings, spirals and stars']])], 0.17,
        (D, P, W, H, r, w) => {
          const cs = packCircles(r, W, H, Math.max(P.edMax, P.edMin + 0.5), P.edMin, 0.4, null, 1);
          const kinds = P.edKinds === 'flowers' ? [2, 4, 8, 6] : P.edKinds === 'geo' ? [0, 1, 3, 5] : [0, 1, 2, 3, 4, 5, 6, 7, 8];
          let d = '', b = '';
          cs.forEach(([x, y, R], n) => {
            d += circD(x, y, R);
            const t = R < 2.2 ? (n % 2 ? 9 : 10) : pick(r, kinds);
            if (t === 0) for (let q = R - 0.9; q > 0.4; q -= 0.9) d += circD(x, y, q);
            else if (t === 1) { d += `M${F(x)} ${F(y)}`; for (let a = 0.3; a < 200; a += 0.3) { const q = a * 0.95 / (2 * PI); if (q > R - 0.5) break; d += `L${F(x + q * Math.cos(a))} ${F(y + q * Math.sin(a))}`; } }
            else if (t === 2) { const N = Math.max(5, Math.round(R * 1.4)); for (let k = 0; k < N; k++) d += circD(x + R * 0.6 * Math.cos(k * 2 * PI / N), y + R * 0.6 * Math.sin(k * 2 * PI / N), R * 0.34); d += circD(x, y, R * 0.22); }
            else if (t === 3) { d += starD(x, y, R * 0.85, R * 0.38); d += circD(x, y, R * 0.2); }
            else if (t === 4) { const N = Math.round(R * 3); d += circD(x, y, R * 0.35); for (let k = 0; k < N; k++) { const a = k * 2 * PI / N; d += segD(x + R * 0.45 * Math.cos(a), y + R * 0.45 * Math.sin(a), x + R * 0.9 * Math.cos(a), y + R * 0.9 * Math.sin(a)); } }
            else if (t === 5) { d += circD(x, y, R * 0.65); const N = Math.round(R * 2.5); for (let k = 0; k < N; k++) b += circD(x + R * 0.83 * Math.cos(k * 2 * PI / N), y + R * 0.83 * Math.sin(k * 2 * PI / N), 0.22); d += circD(x, y, R * 0.3); }
            else if (t === 6) d += heartD(x, y + R * 0.1, R * 0.55);
            else if (t === 7) { const q = R * 0.8; d += `M${F(x - q)} ${F(y + q * 0.5)}Q${F(x - q * 0.3)} ${F(y - q * 0.9)} ${F(x + q)} ${F(y - q * 0.5)}Q${F(x + q * 0.3)} ${F(y + q * 0.9)} ${F(x - q)} ${F(y + q * 0.5)}Z`; for (let k = 1; k < 4; k++) { const mx = x - q + k * q * 0.42, my = y + q * 0.5 - k * q * 0.25; d += `M${F(mx)} ${F(my)}l${F(q * 0.1)} ${F(-q * 0.35)}M${F(mx)} ${F(my)}l${F(q * 0.3)} ${F(q * 0.2)}`; } }
            else if (t === 8) { const N = Math.max(6, Math.round(R * 2)); for (let k = 0; k < N; k++) { const a1 = k * 2 * PI / N, a2 = (k + 1) * 2 * PI / N; d += `M${F(x + R * Math.cos(a1))} ${F(y + R * Math.sin(a1))}Q${F(x + R * 0.55 * Math.cos((a1 + a2) / 2))} ${F(y + R * 0.55 * Math.sin((a1 + a2) / 2))} ${F(x + R * Math.cos(a2))} ${F(y + R * Math.sin(a2))}`; } d += circD(x, y, R * 0.3); }
            else if (t === 9) d += circD(x, y, R * 0.45);
            else b += circD(x, y, R * 0.3);
          });
          S(D, d, w); D.path(b, { f: INK });
          return I18N.T('{1} circles.', cs.length);
        });

      /* ---------- 752 Patterned feathers ---------- */
      sheet(752, 'feathers', 'Patterned feathers', 'Pattern-filled colouring (zentangle style) for teens and adults: feathers split into dozens of sections, each with its own fine pattern. Choose the number of feathers, how many sections and how fine the patterns are.',
        [pInt('feN', 'Feathers', 3, 1, 5), pSel('feCuts', 'Sections', 'many', [['few', 'Fewer, bigger'], ['many', 'Many']]), pSel('feFine', 'Patterns', 'fine', [['fine', 'Fine'], ['finer', 'Very fine'], ['open', 'Open']])], 0.2,
        (D, P, W, H, r, w) => {
          const sp0 = { fine: 1.8, finer: 1.3, open: 2.6 }[P.feFine] || 1.8, cut = P.feCuts === 'few' ? 0.1 : 0.06;
          const feather = (x0, y0, x1, y1, Wd) => {
            const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
            const at = (u, v) => [x0 + dx * u + nx * v, y0 + dy * u + ny * v];
            const wd = u => u < 0.14 ? 0 : Wd * Math.pow(Math.sin(PI * Math.min(1, (u - 0.14) / 0.88)), 0.7) * (0.75 + 0.25 * u);
            [1, -1].forEach(side => {
              const cuts = [0.14]; let u = 0.14; while (u < 0.92) { u += cut + r() * cut; cuts.push(Math.min(u, 0.96)); }
              cuts.push(1);
              for (let i = 0; i < cuts.length - 1; i++) {
                const a = cuts[i], bq = cuts[i + 1], reg = [at(a, 0)];
                for (let q = a + 0.07; q <= bq + 0.07 + 1e-6; q += 0.01) { const qq = Math.min(1, q); reg.push(at(qq, side * wd(qq))); }
                reg.push(at(bq, 0));
                const dp = polyD(reg);
                PW(D, dp, w * 1.3); fillWith(D, dp, pick(r, ['stripes', 'waves', 'scales', 'zig', 'bdots', 'grid', 'loops', 'tri', 'checks']), sp0 * (0.8 + r() * 0.5), w, r, bbOf(reg, 0.5)); S(D, dp, w * 1.3);
              }
            });
            const s0 = at(0, 0), e = at(1, 0); D.tube(segD(s0[0], s0[1], e[0], e[1]), 1.8, w * 1.2);
          };
          const n = Math.round(P.feN), big = Math.min(W, H) * 0.16;
          // the main feather corner to corner; the others beside it, smaller
          const spots = [[0.12, 0.95, 0.88, 0.06, 1], [0.04, 0.6, 0.38, 0.04, 0.5], [0.62, 0.97, 0.97, 0.45, 0.5], [0.05, 0.98, 0.22, 0.62, 0.32], [0.75, 0.38, 0.97, 0.03, 0.32]];
          spots.slice(0, n).forEach(([a, b, c, d2, s]) => feather(a * W, b * H, c * W, d2 * H, big * s));
        });

      /* ---------- 753 Paisley-filled shape ---------- */
      const PAISLEY = (() => { const segs = [[[0, 1], [-1.15, 1], [-1.15, -0.35], [-0.2, -0.6]], [[-0.2, -0.6], [0.35, -0.75], [0.45, -1.1], [0.1, -1.3]], [[0.1, -1.3], [0.95, -1.05], [1.05, -0.2], [0.82, 0.3]], [[0.82, 0.3], [0.62, 0.78], [0.4, 1], [0, 1]]]; const U = []; segs.forEach(sg => { for (let i = 0; i < 12; i++) { const t = i / 12, m = 1 - t; U.push([0, 1].map(c => m * m * m * sg[0][c] + 3 * m * m * t * sg[1][c] + 3 * m * t * t * sg[2][c] + t * t * t * sg[3][c])); } }); return U; })();
      sheet(753, 'paisley-heart', 'Paisley-filled shape', 'Paisley and doodle art for teens and adults: a big shape packed with paisleys, flowers and dots, each paisley with rings and dots inside, on a wavy background. Choose the outer shape (heart, circle or leaf) and how densely it is packed.',
        [pSel('phShape', 'Shape', 'heart', [['heart', 'Heart'], ['circle', 'Circle'], ['leaf', 'Leaf']]), pSel('phDense', 'Packing', 'dense', [['open', 'Open'], ['dense', 'Dense']]), pBool('phWaves', 'Wavy background', true)], 0.2,
        (D, P, W, H, r, w) => {
          const S0 = Math.min(W * 1.05, H * 0.8), cx = W / 2, cy = H / 2, Hp = [];
          for (let k = 0; k < 90; k++) {
            const t = k / 90 * 2 * PI;
            if (P.phShape === 'circle') Hp.push([cx + S0 / 2 * Math.cos(t), cy + S0 / 2 * Math.sin(t)]);
            else if (P.phShape === 'leaf') { Hp.push([cx + S0 * 0.3 * Math.sin(t) * (1 - 0.15 * Math.cos(t)), cy - S0 * 0.55 * Math.cos(t)]); }
            else Hp.push([cx + S0 / 35 * 16 * Math.pow(Math.sin(t), 3), cy - S0 / 35 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) - S0 * 0.03]);
          }
          if (P.phWaves) { const p = pat('waves', 2, r, [0, 0, W, H]); S(D, p.d, w * 0.75); }
          if (P.phShape === 'leaf') S(D, `M${F(cx)} ${F(cy + S0 * 0.55)}Q${F(cx + 2)} ${F(cy + S0 * 0.62)} ${F(cx + 5)} ${F(H)}`, w * 3);
          const outline = polyD(Hp); PW(D, outline, w * 3);
          const bb = bbOf(Hp), inH = (x, y, R) => { if (!inPoly(x, y, Hp)) return false; for (const p of Hp) if ((p[0] - x) ** 2 + (p[1] - y) ** 2 < (R + 0.9) ** 2) return false; return true; };
          const Rmax = S0 * 0.12, cs = packCircles(r, W, H, Rmax, 1.1, P.phDense === 'open' ? 1.2 : 0.35, inH, P.phDense === 'open' ? 1.5 : 4);
          const cen = [0, 0.3];
          let d = '', b = '', thin = '';
          cs.forEach(([x, y, R]) => {
            if (R > 2.8) {
              const k = R / 1.32, a = r() * 2 * PI, ca = Math.cos(a), sa = Math.sin(a);
              const tr = (p, f) => { const u = cen[0] + (p[0] - cen[0]) * f, v = cen[1] + (p[1] - cen[1]) * f; return [x + k * (u * ca - v * sa), y + k * (u * sa + v * ca)]; };
              PW(D, polyD(PAISLEY.map(p => tr(p, 1))), w * 1.3);
              thin += polyD(PAISLEY.map(p => tr(p, 0.72))) + polyD(PAISLEY.map(p => tr(p, 0.42)));
              PAISLEY.forEach((p, i) => { if (i % 3 === 0) { const q = tr(p, 0.86); b += circD(q[0], q[1], Math.max(0.18, k * 0.045)); } });
              const c0 = tr(cen, 0), pr = k * 0.1; for (let q = 0; q < 6; q++) thin += circD(c0[0] + pr * 1.2 * Math.cos(q * PI / 3), c0[1] + pr * 1.2 * Math.sin(q * PI / 3), pr * 0.7);
              if (R > 6) PAISLEY.forEach((p, i) => { if (i % 2) return; const p1 = tr(p, 0.72), p2 = tr(p, 1); thin += segD(p1[0], p1[1], p1[0] + (p2[0] - p1[0]) * 0.45, p1[1] + (p2[1] - p1[1]) * 0.45); });
            } else if (R > 1.9) { for (let q = 0; q < 6; q++) d += circD(x + R * 0.55 * Math.cos(q * PI / 3), y + R * 0.55 * Math.sin(q * PI / 3), R * 0.38); d += circD(x, y, R * 0.2); }
            else { d += circD(x, y, R * 0.75); b += circD(x, y, R * 0.25); }
          });
          S(D, thin, w); PW(D, d, w); D.path(b, { f: INK });
          void bb;
        });

      /* ---------- 754 Flowing line ribbons ---------- */
      // points along a Catmull-Rom curve through p
      function crPts(p, steps) {
        const out = [], n = p.length, g = i => p[Math.max(0, Math.min(n - 1, i))];
        for (let i = 0; i < n - 1; i++) { const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2); for (let s = 0; s < steps; s++) { const t = s / steps, t2 = t * t, t3 = t2 * t; out.push([0, 1].map(k => 0.5 * (2 * b[k] + (-a[k] + c[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * t2 + (-a[k] + 3 * b[k] - 3 * c[k] + e[k]) * t3))); } }
        out.push(p[n - 1]); return out;
      }
      const offsetPts = (pts, o) => pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [p[0] - dy / L * o, p[1] + dx / L * o]; });
      sheet(754, 'ribbons', 'Flowing line ribbons', 'Fine-line art for teens and adults: wide bands of fine parallel lines weave over and under each other across the page, making hundreds of thin strips to colour. Choose the number of ribbons, their width, the line spacing and the background.',
        [pInt('riN', 'Ribbons', 6, 2, 10), pSel('riW', 'Ribbon width', 'mid', [['narrow', 'Narrow'], ['mid', 'Medium'], ['wide', 'Wide']]), pSel('riSp', 'Line spacing', 'mid', [['fine', 'Fine'], ['mid', 'Medium'], ['open', 'Open']]),
          pSel('riBack', 'Background', 'ripples', [['ripples', 'Ripples'], ['dots', 'Dots'], ['none', 'Plain']])], 0.2,
        (D, P, W, H, r, w) => {
          const n = Math.round(P.riN), RW = { narrow: 9, mid: 13, wide: 18 }[P.riW] || 13, sp = { fine: 1.1, mid: 1.5, open: 2.1 }[P.riSp] || 1.5;
          if (P.riBack === 'ripples') { let bg = ''; for (let k = 0; k < W * H / 500; k++) { const x = r() * W, y = r() * H, R = 3 + r() * 6; for (let q = R; q > 0.5; q -= 1.1) bg += circD(x, y, q); } S(D, bg, w * 0.8); }
          else if (P.riBack === 'dots') { const p = pat('bdots', 3, r, [0, 0, W, H]); D.path(p.b, { f: INK }); }
          // centre lines: alternately across and down the page, gently waving
          const lines = [];
          for (let k = 0; k < n; k++) {
            const across = k % 2 === 0, len = across ? W : H, wid = across ? H : W, ph = r() * 6, base = wid * (0.1 + 0.8 * ((k >> 1) + 0.5 + (r() - 0.5) * 0.6) / Math.ceil((across ? n + 1 : n) / 2)), amp = wid * (0.08 + r() * 0.1), p = [];
            for (let i = -1; i <= 6; i++) { const t = i / 5, along = -RW + t * (len + 2 * RW), off = base + amp * Math.sin(i * 1.3 + ph); p.push(across ? [along, off] : [off, along]); }
            lines.push(crPts(p, 16));
          }
          const drawRibbon = pts => {
            const L = offsetPts(pts, -RW / 2), R2 = offsetPts(pts, RW / 2);
            D.path(polyD(L.concat(R2.slice().reverse())), { f: WHITE });
            let inner = ''; for (let o = -RW / 2 + sp; o < RW / 2 - sp * 0.5; o += sp) inner += lineD(offsetPts(pts, o));
            S(D, inner, w * 0.75); S(D, lineD(L) + lineD(R2), w * 1.5);
          };
          // the crossings, and which ribbon goes over at each (over, under, over, ... along every ribbon)
          const cross = [];
          for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
            const A = lines[a], B = lines[b];
            for (let i = 0; i < A.length - 1; i++) {
              const p = A[i], q = A[i + 1];
              for (let j = 0; j < B.length - 1; j++) {
                const s = B[j], t = B[j + 1], d1 = (q[0] - p[0]) * (t[1] - s[1]) - (q[1] - p[1]) * (t[0] - s[0]);
                if (!d1) continue;
                const u = ((s[0] - p[0]) * (t[1] - s[1]) - (s[1] - p[1]) * (t[0] - s[0])) / d1, v = ((s[0] - p[0]) * (q[1] - p[1]) - (s[1] - p[1]) * (q[0] - p[0])) / d1;
                if (u >= 0 && u < 1 && v >= 0 && v < 1) cross.push({ a, b, ia: i + u, ib: j + v, x: p[0] + u * (q[0] - p[0]), y: p[1] + u * (q[1] - p[1]), sn: Math.abs(d1) / (Math.hypot(q[0] - p[0], q[1] - p[1]) * Math.hypot(t[0] - s[0], t[1] - s[1]) || 1) });
              }
            }
          }
          const order = lines.map(() => []);
          cross.forEach(c => { order[c.a].push([c.ia, c]); order[c.b].push([c.ib, c]); });
          order.forEach((l, k) => l.sort((x, y) => x[0] - y[0]).forEach(([, c], i) => { if (c.a === k) c.aOver = (i + k) % 2 === 0; }));
          lines.forEach(drawRibbon);
          // redraw the top ribbon where it lies on the other one: clipped to the under ribbon (a little wider, to hide its
          // edge lines) and to a circle big enough for the whole overlap, even at a shallow crossing
          const band = (pts, hw) => polyD(offsetPts(pts, -hw).concat(offsetPts(pts, hw).reverse()));
          cross.forEach(c => {
            const top = c.aOver ? c.a : c.b, und = c.aOver ? c.b : c.a, R = Math.min(RW * 4, RW * 0.75 / Math.max(0.15, c.sn) + RW * 0.5);
            D.group({ clip: band(lines[und], RW / 2 + w * 1.2) }, () => D.group({ clipC: [c.x, c.y, R] }, () => drawRibbon(lines[top])));
          });
          return I18N.T('{1} crossings.', cross.length);
        });

      /* ---------- 755 Colour-by-symbol landscape ---------- */
      const SCENES = {
        sailboat: { cols: ['#bfe0f2', '#f6c945', '#7a8a6a', '#f4f4f4', '#f2ede2', '#3d7fb0', '#8c5a3c', '#2b5f86'], map: (u, v) => {
          if (v > 0.72) { const wv = Math.sin(u * 22 + (v > 0.84 ? 1.5 : 0)) * 0.012; if (v < 0.79 && u > 0.57 + (v - 0.72) * 0.9 && u < 0.85 - (v - 0.72) * 0.9) return 6; return ((v + wv) * 100 | 0) % 8 < 4 ? 5 : 7; }
          if (u > 0.69 && u < 0.725 && v > 0.33 && v <= 0.72) return 6;
          if (u >= 0.725 && v > 0.36 && v <= 0.7 && (u - 0.725) <= (v - 0.36) * 0.47) return 4;
          if (u <= 0.69 && v > 0.42 && v <= 0.7 && (0.69 - u) <= (v - 0.42) * 0.36) return 4;
          const m1 = 0.68 - 0.42 * Math.max(0, 1 - Math.abs(u - 0.28) / 0.3), m2 = 0.72 - 0.26 * Math.max(0, 1 - Math.abs(u - 0.58) / 0.25);
          if (v > m1 && v < 0.37) return 3;
          if (v > m1 || v > m2) return 2;
          if ((u - 0.78) ** 2 + (v - 0.2) ** 2 < 0.011) return 1;
          return 0;
        } },
        balloon: { cols: ['#bfe0f2', '#d64545', '#f6c945', '#8c5a3c', '#7fb069', '#3f7d4f', '#fbfbf7'], map: (u, v) => {
          if (v > 0.8 + 0.04 * Math.sin(u * 7)) return 5;
          if (v > 0.72 + 0.05 * Math.sin(u * 5 + 1)) return 4;
          if (u > 0.45 && u < 0.55 && v > 0.63 && v < 0.7) return 3;
          if (((u - 0.5) / 0.22) ** 2 + ((v - 0.32) / 0.26) ** 2 < 1 && v < 0.56) return Math.floor((u - 0.28) / 0.074) % 2 ? 2 : 1;
          if ((v > 0.56 && v < 0.63) && Math.abs(u - 0.5) < 0.14 - (v - 0.56) * 0.9 && Math.abs(u - 0.5) > 0.1 - (v - 0.56) * 0.9) return 3;
          const cl = (cx, cy) => ((u - cx) / 0.09) ** 2 + ((v - cy) / 0.035) ** 2 < 1;
          if (cl(0.18, 0.14) || cl(0.82, 0.48) || cl(0.86, 0.12)) return 6;
          return 0;
        } }
      };
      sheet(755, 'symbol-large', 'Colour-by-symbol landscape', 'Hidden-picture colouring for teens and adults: a big grid of tiny symbols that turns into a picture when coloured in: mountains, sun, sea and a sailboat, or a hot-air balloon over the hills. Choose the scene and the grid size (up to 60 by 60).',
        [pSel('slScene', 'Scene', 'sailboat', [['sailboat', 'Sailboat and mountains'], ['balloon', 'Balloon over the hills']]), pInt('slN', 'Squares across', 36, 20, 60), pBool('slHint', 'Colour one corner as a start', true)], 0.2,
        (D, P, W, H, r, w) => {
          const sc = SCENES[P.slScene] || SCENES.sailboat, N = Math.round(P.slN), cs = Math.min((W - 6) / N, (H - 16) / N), x0 = (W - N * cs) / 2, y0 = Math.max(3, (H - 13 - N * cs) / 2);
          symbolGrid(D, (i, j) => sc.map((i + 0.5) / N, (j + 0.5) / N), sc.cols, N, N, x0, y0, cs, Math.max(w * 0.8, cs * 0.07), (i, j) => P.slHint && i + j < N / 6);
          symbolKey(D, sc.cols, x0, y0 + N * cs + 4, Math.min(5, N * cs / sc.cols.length / 3.4), w * 1.5, N * cs);
        }, false);

      /* ---------- 756 Swirling vine filigree ---------- */
      sheet(756, 'filigree', 'Swirling vine filigree', 'Fractal curls in fine lines for teens and adults: vines that curl into spirals, with smaller curls growing from them and leaves along the way, filling the page. Choose how many vines, how many levels of curls and the leaf size.',
        [pInt('fiN', 'Vines', 10, 3, 14), pInt('fiLevels', 'Levels of curls', 2, 1, 3), pSel('fiLeaf', 'Leaves', 'small', [['none', 'None'], ['small', 'Small'], ['big', 'Big']])], 0.2,
        (D, P, W, H, r, w) => {
          const parts = [], lf = { none: 0, small: 0.12, big: 0.18 }[P.fiLeaf] || 0;
          const curl = (x, y, a, len, dir, wd, dep) => {
            const pts = [[x, y]]; let h = a; const n = 80, ds = len / n, kids = [];
            for (let i = 1; i <= n; i++) { const t = i / n; h += dir * ds * (0.15 + 3.5 * t ** 4) / (len * 0.12); x += ds * Math.cos(h); y += ds * Math.sin(h); pts.push([x, y]); if (dep && (i === 20 || i === 36 || i === 50)) kids.push([x, y, h - dir * 0.75, i]); }
            parts.push(['v', cr(pts.filter((_, i) => i % 2 === 0 || i === n), false), wd, pts[n]]);
            if (lf) [12, 28, 44].forEach(i => { if (r() < 0.75) { const la = Math.atan2(pts[i + 1][1] - pts[i - 1][1], pts[i + 1][0] - pts[i - 1][0]) + dir * (1.1 + r() * 0.4); parts.push(['leaf', pts[i][0], pts[i][1], la, Math.max(3, len * lf)]); } });
            if (dep) kids.forEach(([kx, ky, kh, i]) => { if (r() < 0.9) curl(kx, ky, kh, len * (i === 20 ? 0.55 : i === 36 ? 0.45 : 0.33), -dir, wd * 0.7, dep - 1); });
          };
          const starts = [[0.5, 1.04, -PI / 2, 0.85, 1], [0.46, 1.04, -PI / 2 - 0.5, 0.7, -1], [-0.04, 0.3, 0.1, 0.7, 1], [1.04, 0.66, PI - 0.1, 0.72, 1], [1.04, 0.2, PI * 0.9, 0.7, -1], [-0.04, 0.86, -0.5, 0.6, -1], [0.3, -0.04, PI / 2, 0.6, -1], [0.8, 1.04, -PI / 2 - 0.3, 0.5, -1], [0.7, -0.04, PI / 2 + 0.3, 0.6, 1], [-0.04, 0.06, 0.5, 0.5, 1], [1.04, 0.95, PI + 0.4, 0.5, 1], [0.1, 1.04, -1.2, 0.5, 1], [0.95, -0.04, 2, 0.5, -1], [-0.04, 0.55, -0.2, 0.5, 1]];
          const sc = Math.sqrt(W * H) / 100;
          starts.slice(0, Math.round(P.fiN)).forEach(c => curl(c[0] * W, c[1] * H, c[2], c[3] * 100 * sc, c[4], 3.8, Math.round(P.fiLevels) - 1));
          parts.forEach(p => {
            if (p[0] === 'leaf') { const [, x, y, a, L] = p; PW(D, leafD(x, y, a, L, 0.42), w * 1.1); let v = segD(x, y, x + L * 0.9 * Math.cos(a), y + L * 0.9 * Math.sin(a)); [0.25, 0.45, 0.65].forEach(q => { const bx = x + L * q * Math.cos(a), by = y + L * q * Math.sin(a); [1, -1].forEach(sg => { v += segD(bx, by, bx + L * 0.12 * Math.cos(a) - sg * L * 0.18 * Math.sin(a), by + L * 0.12 * Math.sin(a) + sg * L * 0.18 * Math.cos(a)); }); }); S(D, v, w * 0.8); }
            else { D.tube(p[1], p[2], w * 1.1); C(D, p[3][0], p[3][1], p[2] * 0.6, w * 1.1); C(D, p[3][0], p[3][1], p[2] * 0.25, w); }
          });
        });

      /* ---------- 757 Pattern-filled animal, fine ---------- */
      sheet(757, 'pattern-whale', 'Pattern-filled animal, fine', 'Pattern-filled colouring (zentangle style) for teens and adults: a large animal filled with fine pattern bands, set in a sea of tiny waves or on plain paper. Choose the animal (whale, elephant or owl), the number of bands and the background.',
        [pSel('pwAnimal', 'Animal', 'whale', [['whale', 'Whale'], ['elephant', 'Elephant'], ['owl', 'Owl']]), pInt('pwBands', 'Bands', 5, 3, 9), pSel('pwBack', 'Background', 'waves', [['waves', 'Tiny waves'], ['none', 'Plain']])], 0.18,
        (D, P, W, H, r, w) => {
          const n = Math.round(P.pwBands), sp = 1.6, sw = w;
          let box;
          if (P.pwBack === 'waves') { const sea = H * 0.62; D.group({ clip: `M0 ${F(sea)}H${F(W)}V${F(H)}H0Z` }, () => S(D, pat('waves', 2.2, r, [0, sea - 2, W, H]).d, w)); S(D, `M0 ${F(sea)}H${F(W)}`, w * 1.5); let cl = ''; [[0.14, 0.1], [0.44, 0.08], [0.7, 0.18]].forEach(([x, y]) => { cl += `M${F(x * W - 8)} ${F(y * H + 3)} q2 -5 6 -3 q3 -5 8 -1 q5 -2 6 3 Z`; }); S(D, cl, w * 1.2); }
          box = place(D, W, H, 'mid', () => {
            if (P.pwAnimal === 'elephant') {
              S(D, 'M90 50 Q98 58 96 70', w * 2); PW(D, 'M94 69 l4 5 l-6 0Z', w * 1.5);
              const body = 'M34 40 C40 28 80 28 90 42 C95 52 93 66 87 72 L87 92 H77 L76 77 Q66 80 58 78 L58 92 H48 L47 74 C42 72 38 68 36 64Z';
              PW(D, body, w * 2.5); bandsIn(D, body, [36, 26, 96, 94], n, 'v', r, sp, sw, w * 2.5);
              const head = 'M40 62 C34 72 18 70 14 56 C10 42 20 30 34 32 C42 34 46 44 44 54Z';
              PW(D, head, w * 2.5); fillWith(D, head, 'scales', 2, sw, r, [10, 28, 48, 72]); S(D, head, w * 2.5);
              D.tube('M17 60 C13 70 12 80 14 88 Q16 94 23 91', 8, w * 2.5);
              let rings = ''; for (let k = 0; k < 7; k++) { const y = 64 + k * 4; rings += `M${F(11 + k * 0.1)} ${F(y)}q3.5 1.5 7 0`; } S(D, rings, sw);
              const ear = 'M32 36 C44 28 58 34 58 48 C58 62 48 68 38 64 C32 58 30 46 32 36Z';
              PW(D, ear, w * 2.5); fillWith(D, ear, 'flowers', 3, sw, r, [30, 28, 60, 68]); S(D, ear, w * 2.5);
              PW(D, 'M22 66 Q26 75 33 72 Q28 70 27 63Z', w * 2); C(D, 24, 47, 2.2, w * 2); DOT(D, 24.3, 47, 1);
            } else if (P.pwAnimal === 'owl') {
              S(D, 'M2 90 H98', w * 5);
              const body = 'M24 46 L21 13 L38 28 Q50 24 62 28 L79 13 L76 46 C80 70 70 88 50 88 C30 88 20 70 24 46Z';
              PW(D, body, w * 2.5); bandsIn(D, body, [18, 50, 82, 90], n, 'h', r, sp, sw, w * 2.5);
              D.group({ clip: body }, () => { fillWith(D, 'M14 10 H86 V44 H14Z', 'scales', 1.6, sw, r, [14, 10, 86, 44]); });
              S(D, body, w * 2.5);
              [[39, 43], [61, 43]].forEach(([x, y]) => { C(D, x, y, 10, w * 2.5); fillWith(D, circD(x, y, 10), 'rings', 1.2, sw, r, [x - 10, y - 10, x + 10, y + 10]); C(D, x, y, 4.5, w * 2.5); DOT(D, x + 1, y - 1, 1.6); });
              PW(D, 'M46 53 L54 53 L50 60Z', w * 2); E(D, 42, 89, 5.5, 3, w * 2); E(D, 58, 89, 5.5, 3, w * 2);
            } else {
              const whale = 'M8 54 C8 34 28 27 48 31 C64 34 72 46 80 41 C85 38 86 31 84 25 Q78 19 70 21 Q79 13 88 17 Q93 12 99 13 Q93 21 90 26 C91 38 88 52 78 60 C66 70 42 74 26 71 C14 68 8 62 8 54Z';
              PW(D, whale, w * 2.5);
              const belly = 'M9 57 C26 63 56 63 82 54 L95 40';
              D.group({ clip: whale }, () => {
                D.group({ clip: `${belly} L100 0 L0 0Z` }, () => bandsIn(D, 'M0 0H100V100H0Z', [24, 10, 100, 66], n, 'v', r, sp, sw, w * 1.5));
                let groove = ''; for (let k = 1; k < 7; k++) groove += `M${8 + k * 1.5} ${F(57 + k * 2)} C30 ${F(63 + k * 1.5)} 58 ${F(63 + k * 1.2)} 84 ${F(54 + k * 1.2)}`;
                S(D, groove, sw * 1.2); S(D, belly, w * 2.5);
              });
              S(D, whale, w * 2.5);
              C(D, 20, 47, 2.2, w * 2); DOT(D, 20.5, 47, 1); S(D, 'M8 54 Q15 55 24 56', w * 2);
              S(D, 'M34 29 q-3 -8 -8 -10 M34 29 q3 -8 8 -10 M34 29 v-9', w * 1.6);
            }
          });
          void box;
        });
      // @@COLOUR-SUPER-END
      // @@COLOUR-SIMPLE-END
      return { sheet, bubbleText };
    })(Math);
