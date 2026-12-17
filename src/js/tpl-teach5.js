    /**
     * V5.0: more printables for K–8 teachers: clock faces for telling the time, nets of prisms, pyramids, cylinders
     * and cones, a substitute teacher plan, a visual daily schedule with pictures, and dot-to-dot puzzles.
     * Generated sheets are seeded, so the same settings always make the same sheet.
     */
    (() => {
      const MATHS = 'Maths, science & technical', NETS = 'Paper models & nets', ORG = 'Organizers, planning & forms', GAMES = 'Games & puzzles';
      const KEYC = '#c0392b';
      const ink = P => P.ink2 || '#3f75a6';
      const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
      const pad2 = n => String(n).padStart(2, '0');
      const listOf = s => String(s || '').split(/[;\n]+/).map(t => t.trim()).filter(Boolean);
      const commaList = s => String(s || '').split(/[,;\n]+/).map(t => t.trim()).filter(Boolean);
      const onIf = (p, f) => Object.assign(p, { on: f });
      function fitText(g, str, x, y, maxW, o) {
        let size = o.size || 3; const min = o.min || 1.8;
        while (size > min && g.textWidth(str, size) > maxW) size -= 0.1;
        let s = String(str);
        if (g.textWidth(s, size) > maxW) { while (s.length > 1 && g.textWidth(s + '…', size) > maxW) s = s.slice(0, -1); s += '…'; }
        g.text(s, x, y, Object.assign({}, o, { size }));
      }
      const wrap = I18N.wrapper(function (g, str, maxW, size) {
        const out = []; let cur = '';
        String(str || '').split(/\s+/).filter(Boolean).forEach(t => { const s = cur ? cur + ' ' + t : t; if (g.textWidth(s, size) > maxW && cur) { out.push(cur); cur = t; } else cur = s; });
        if (cur) out.push(cur); return out;
      }, 1);
      const HEAD = def => [pText('sheetTitle', 'Title', def), pBool('nameLine', 'Name and date line', true)];
      // name and date line, then the title; returns the area below
      function top(g, P, A, sub) {
        let y = A.y;
        if (P.nameLine) {
          const w = A.w; g.text('Name:', A.x, y + 5, { size: 3, bold: true, c: P.textCol }); g.line(A.x + 12, y + 5.6, A.x + w * 0.62, y + 5.6, { c: P.ink, w: 0.2 });
          g.text('Date:', A.x + w * 0.66, y + 5, { size: 3, bold: true, c: P.textCol }); g.line(A.x + w * 0.66 + 11, y + 5.6, A.x + w, y + 5.6, { c: P.ink, w: 0.2 }); y += 8;
        }
        if (P.sheetTitle || sub) { fitText(g, (P.sheetTitle || '') + (sub ? ' ' + sub : ''), A.x + A.w / 2, y + 6.5, A.w, { size: 5.5, bold: true, align: 'center', c: P.textCol }); y += 10; }
        return { x: A.x, y, w: A.w, h: A.y + A.h - y };
      }
      // "8:30", "8.30", "3:15 pm", "15:45" -> [hour 1-12, minute, minutes since midnight]
      function parseTime(t) {
        // 8:30, 8.30, 1:15 pm, or Quebec style 13 h 15 and 15 h
        const m = /^(\d{1,2})(?:[:.](\d{2})|\s*h\s*(\d{2})?)?\s*(a\.?m\.?|p\.?m\.?)?$/i.exec(String(t).trim()); if (!m) return null;
        let h = +m[1]; const mi = +(m[2] || m[3] || 0); if (h > 23 || mi > 59) return null;
        if (m[4]) h = h % 12 + (/p/i.test(m[4]) ? 12 : 0);
        return [h % 12 || 12, mi, h * 60 + mi];
      }
      // "8:30 Arrival" -> { time: '8:30', what: 'Arrival', hm }
      function splitTimed(s) {
        const m = /^(\d{1,2}(?:[:.]\d{2}|\s*h(?:\s*\d{2})?)?\s*(?:[ap]\.?m\.?)?)(?:\s*[-–—]\s*|\s+)(.*)$/i.exec(s.trim());
        if (m && /[:.]\d{2}|[ap]\.?m|\dh|\d\s+h/i.test(m[1]) && parseTime(m[1])) return { time: m[1].trim(), what: m[2].trim(), hm: parseTime(m[1]) };
        return { time: '', what: s.trim(), hm: null };
      }

      /* ---------- clock face (shared by 397 and 401) ---------- */
      function clockFace(g, P, cx, cy, R, o) {
        o = o || {};
        const col = P.textCol, segs = [], big = [];
        g.circle(cx, cy, R, { c: col, w: Math.max(0.35, R * 0.03) }, '#ffffff');
        for (let k = 0; k < 60; k++) { const a = k * 6 * DEG, b = k % 5 === 0, r0 = R * (b ? 0.86 : 0.92); (b ? big : segs).push([cx + Math.sin(a) * r0, cy - Math.cos(a) * r0, cx + Math.sin(a) * R * 0.97, cy - Math.cos(a) * R * 0.97]); }
        g.lines(segs, { c: col, w: Math.max(0.12, R * 0.008) }); g.lines(big, { c: col, w: Math.max(0.25, R * 0.022) });
        if (o.numbers !== false) for (let h = 1; h <= 12; h++) { const a = h * 30 * DEG; g.text(String(h), cx + Math.sin(a) * R * 0.7, cy - Math.cos(a) * R * 0.7, { size: R * 0.2, bold: true, align: 'center', base: 'middle', c: col }); }
        if (o.minNums) for (let h = 1; h <= 12; h++) { const a = h * 30 * DEG; g.text(String((h * 5) % 60), cx + Math.sin(a) * R * 1.1, cy - Math.cos(a) * R * 1.1, { size: R * 0.1, align: 'center', base: 'middle', c: ink(P) }); }
        if (o.hands) {
          const [h, m] = o.hands, hc = o.handCol || col;
          const hand = (a, L, w) => {
            const dx = Math.sin(a), dy = -Math.cos(a), px = -dy, py = dx, tail = R * 0.1, at = (s, q) => [cx + dx * s + px * q, cy + dy * s + py * q];
            g.poly([at(-tail, w * 0.6), at(0, w), at(L * 0.84, w * 0.55), at(L, 0), at(L * 0.84, -w * 0.55), at(0, -w), at(-tail, -w * 0.6)], null, true, hc);
          };
          hand(((h % 12) + m / 60) * 30 * DEG, R * 0.5, R * 0.06);   // the hour hand moves on between the hours
          hand(m * 6 * DEG, R * 0.8, R * 0.035);
        }
        g.circle(cx, cy, Math.max(0.5, R * 0.045), null, o.handCol || col);
      }

      /* ---------- 397 telling the time ---------- */
      const ckTyped = P => commaList(P.ckList).map(parseTime).filter(Boolean);
      const ckSheets = P => P.ckSource === 'list' ? Math.max(1, Math.ceil(ckTyped(P).length / +P.ckPer)) : 1;
      function ckTimesFor(P, sheet) {
        const per = +P.ckPer;
        if (P.ckSource === 'list') return ckTyped(P).slice(sheet * per, sheet * per + per);
        const r = makeRng(P.ckSeed * 613 + 29), st = +P.ckStep, out = [], seen = new Set();
        for (let i = 0, tries = 0; i < per && tries < 500; tries++) {
          const h = ri(r, 1, 12), m = st >= 60 ? 0 : ri(r, 0, 60 / st - 1) * st, k = h * 60 + m;
          if (seen.has(k) && tries < 400) continue; seen.add(k); out.push([h, m]); i++;
        }
        return out;
      }
      defTemplate(397, 'clock-times', 'Telling the time: clock faces', MATHS,
        'Clock faces with the numbers and minute marks. Read it: the hands are drawn and children write the time. Draw it: the time is printed and children draw the hands. Random times (to the hour, half hour, quarter hour, 5 minutes or any minute) or your own list. The key page gives the answers.',
        HEAD('What time is it?').concat([pSel('ckMode', 'Task', 'read', [['read', 'Read it: write the time'], ['draw', 'Draw it: draw the hands']]), pSel('ckPer', 'Clocks per page', '6', [['4', '4'], ['6', '6'], ['9', '9'], ['12', '12']]),
          pSel('ckSource', 'Times', 'random', [['random', 'Random'], ['list', 'My own list']]),
          onIf(pSel('ckStep', 'Random times to the', '15', [['60', 'Hour (3:00)'], ['30', 'Half hour (3:30)'], ['15', 'Quarter hour (3:15)'], ['5', 'Five minutes (3:25)'], ['1', 'Minute (3:27)']]), P => P.ckSource !== 'list'),
          onIf(pText('ckList', 'My times (commas between them)', '3:15, 7:40, 12:00, 9:30, 1:45, 6:05'), P => P.ckSource === 'list'),
          pBool('ckMinNums', 'Minute numbers around the outside (5, 10, 15 …)', false),
          onIf(pInt('ckSeed', 'Shuffle number (new times)', 1, 1, 9999), P => P.ckSource !== 'list'), pBool('ckKey', 'Add an answer-key page', true)]),
        (g, P, A0, local) => {
          const sheets = ckSheets(P), key = P.ckKey && local >= sheets, sheet = local % sheets, times = ckTimesFor(P, sheet), per = +P.ckPer;
          const P2 = P.ckMode === 'draw' && P.sheetTitle === 'What time is it?' ? Object.assign({}, P, { sheetTitle: 'Draw the hands' }) : P;
          const A = top(g, P2, A0, key ? '(answer key)' : ''), cols = per <= 6 ? 2 : 3, rows = Math.ceil(per / cols), cw = A.w / cols, ch = A.h / rows;
          const lab = Math.min(13, ch * 0.22), R = Math.max(5, Math.min(cw * 0.4, (ch - lab - 4) / 2) / (P.ckMinNums ? 1.16 : 1.02));
          times.forEach(([h, m], i) => {
            const x = A.x + (i % cols) * cw, y = A.y + Math.floor(i / cols) * ch, cx = x + cw / 2, cy = y + 2 + (ch - lab - 2) / 2, ly = y + ch - lab * 0.35;
            g.text(`${i + 1}.`, x + 1, y + 4, { size: 3.2, c: '#888888' });
            const read = P.ckMode === 'read', str = `${h}:${pad2(m)}`;
            clockFace(g, P, cx, cy, R, { minNums: P.ckMinNums, hands: read || key ? [h, m] : null, handCol: !read && key ? KEYC : null });
            if (read) {
              const w = Math.min(16, cw * 0.2), ts = Math.min(6, lab * 0.5);
              g.line(cx - w - 2, ly, cx - 2, ly, { c: P.ink, w: 0.25 }); g.line(cx + 2, ly, cx + w + 2, ly, { c: P.ink, w: 0.25 });
              g.text(':', cx, ly - 1, { size: ts, bold: true, align: 'center', c: P.textCol });
              if (key) { g.text(String(h), cx - 2 - w / 2, ly - 1, { size: ts, bold: true, align: 'center', c: KEYC }); g.text(pad2(m), cx + 2 + w / 2, ly - 1, { size: ts, bold: true, align: 'center', c: KEYC }); }
            } else {
              const ts = Math.min(7, lab * 0.6), bw = g.textWidth(str, ts) + 6;
              g.rect(cx - bw / 2, ly - ts * 0.95, bw, ts * 1.25, { c: ink(P), w: 0.35 });
              g.text(str, cx, ly - ts * 0.33, { size: ts, bold: true, align: 'center', base: 'middle', c: P.textCol });
            }
          });
          if (!times.length) return 'Type some times, for example 3:15, 7:40, 12:00.';
          return `${times.length} clocks${P.ckSource === 'list' ? ` (sheet ${sheet + 1} of ${sheets})` : ''}; ${P.ckMode === 'read' ? 'children write the time' : 'children draw the hands'}.`;
        }, { pages: P => ckSheets(P) * (P.ckKey ? 2 : 1) });

      /* ---------- 398 more nets: prisms, pyramids, cylinders and cones ---------- */
      const SOLID2 = { prism3: 'Triangular prism', prism4: 'Rectangular prism', pyr4: 'Square pyramid', cyl: 'Cylinder', cone: 'Cone' };
      const R4 = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
      const centroid = pts => pts.reduce((s, p) => [s[0] + p[0] / pts.length, s[1] + p[1] / pts.length], [0, 0]);
      const circlePts = (cx, cy, r, n) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos(i * TAU / n), cy + r * Math.sin(i * TAU / n)]);
      // a glue tab (trapezoid) on edge p-q, on the side away from point c
      function tabQuad(p, q, c, t) {
        const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l; let nx = -uy, ny = ux;
        if (((p[0] + q[0]) / 2 - c[0]) * nx + ((p[1] + q[1]) / 2 - c[1]) * ny < 0) { nx = -nx; ny = -ny; }
        const k = Math.min(t * 0.9, l * 0.3);
        return [p, [p[0] + ux * k + nx * t, p[1] + uy * k + ny * t], [q[0] - ux * k + nx * t, q[1] - uy * k + ny * t], q];
      }
      // polygons that share exact edges: shared edges fold, listed edges get a tab, the rest are cut
      function polyNet(faces, tabEdges, t) {
        const K = p => Math.round(p[0] * 100) + ',' + Math.round(p[1] * 100), ek = (a, b) => { const x = K(a), y = K(b); return x < y ? x + '|' + y : y + '|' + x; };
        const cnt = new Map(); faces.forEach(f => f.pts.forEach((a, i) => { const k = ek(a, f.pts[(i + 1) % f.pts.length]); cnt.set(k, (cnt.get(k) || 0) + 1); }));
        const tabK = new Set(tabEdges.map(([a, b]) => ek(a, b))), out = { cut: [], fold: [], tabs: [] }, done = new Set();
        faces.forEach(f => { const c = centroid(f.pts); f.pts.forEach((a, i) => {
          const b = f.pts[(i + 1) % f.pts.length], k = ek(a, b); if (done.has(k)) return; done.add(k);
          if (cnt.get(k) > 1) out.fold.push([a, b]);
          else if (t && tabK.has(k)) { const tp = tabQuad(a, b, c, t); out.fold.push([a, b]); out.tabs.push(tp); out.cut.push(tp); }
          else out.cut.push([a, b]);
        }); });
        return out;
      }
      // a row of glue teeth along a path (straight or curved), pointing away from point ref
      function teeth(path, ref, t, n, out) {
        const cum = [0]; for (let i = 1; i < path.length; i++) cum.push(cum[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
        const L = cum[cum.length - 1], at = s => { let j = 0; while (j < cum.length - 2 && cum[j + 1] < s) j++; const f = (s - cum[j]) / Math.max(1e-9, cum[j + 1] - cum[j]); return [path[j][0] + (path[j + 1][0] - path[j][0]) * f, path[j][1] + (path[j + 1][1] - path[j][1]) * f]; };
        for (let k = 0; k < n; k++) {
          const s0 = L * k / n, s1 = L * (k + 1) / n, sub = [at(s0)];
          for (let i = 0; i < path.length; i++) if (cum[i] > s0 + 1e-6 && cum[i] < s1 - 1e-6) sub.push(path[i]);
          sub.push(at(s1));
          const tp = tabQuad(sub[0], sub[sub.length - 1], ref, t);
          out.fold.push(sub); out.cut.push(tp); out.tabs.push(tp.concat(sub.slice(1, -1).reverse()));
        }
      }
      function buildSolid(P) {
        const tabs = P.snTabs, kind = P.snShape;
        if (kind === 'prism3' || kind === 'prism4' || kind === 'pyr4') {
          let faces = [], tabE = [], minD;
          if (kind === 'prism3') {
            const a = P.snSide, L = P.snLen, h = a * Math.sqrt(3) / 2; minD = Math.min(a, L);
            for (let i = 0; i < 3; i++) faces.push({ pts: R4(i * a, h, a, L), name: 'Side', side: true });
            const t1 = [[a, h], [2 * a, h], [1.5 * a, 0]], t2 = [[a, h + L], [1.5 * a, 2 * h + L], [2 * a, h + L]];
            faces.push({ pts: t1, name: 'Base' }, { pts: t2, name: 'Base' });
            tabE = [[t1[1], t1[2]], [t1[2], t1[0]], [t2[0], t2[1]], [t2[1], t2[2]], [[3 * a, h], [3 * a, h + L]]];
          } else if (kind === 'prism4') {
            const a = P.snSide, b = P.snSide2, L = P.snLen; minD = Math.min(a, b, L);
            [[a, 'Front'], [b, 'Side'], [a, 'Back'], [b, 'Side']].reduce((x, [w, nm]) => { faces.push({ pts: R4(x, b, w, L), name: nm, side: true }); return x + w; }, 0);
            faces.push({ pts: R4(0, 0, a, b), name: 'Top' }, { pts: R4(0, b + L, a, b), name: 'Bottom' });
            tabE = [[[0, 0], [0, b]], [[0, 0], [a, 0]], [[a, 0], [a, b]], [[0, b + L], [0, 2 * b + L]], [[0, 2 * b + L], [a, 2 * b + L]], [[a, b + L], [a, 2 * b + L]], [[2 * a + 2 * b, b], [2 * a + 2 * b, b + L]]];
          } else {
            const s = P.snSide, H = P.snHt, sl = Math.hypot(H, s / 2), e = Math.hypot(sl, s / 2), beta = 2 * Math.atan(s / 2 / sl), f0 = Math.PI / 2 - 1.5 * beta; minD = Math.min(s, sl);
            const V = Array.from({ length: 5 }, (_, i) => [e * Math.cos(f0 + i * beta), e * Math.sin(f0 + i * beta)]), O = [0, 0];
            for (let i = 0; i < 4; i++) faces.push({ pts: [O, V[i], V[i + 1]], name: 'Side', side: true });
            const dx = V[2][0] - V[1][0], dy = V[2][1] - V[1][1], l = Math.hypot(dx, dy); let nx = -dy / l, ny = dx / l;
            const mx = (V[1][0] + V[2][0]) / 2, my = (V[1][1] + V[2][1]) / 2; if (mx * nx + my * ny < 0) { nx = -nx; ny = -ny; }
            const sq = [V[1], [V[1][0] + nx * s, V[1][1] + ny * s], [V[2][0] + nx * s, V[2][1] + ny * s], V[2]];
            faces.push({ pts: sq, name: 'Base' });
            tabE = [[O, V[4]], [sq[0], sq[1]], [sq[1], sq[2]], [sq[2], sq[3]]];
          }
          const t = Math.max(3, Math.min(7, minD * 0.25)), net = polyNet(faces, tabE, tabs ? t : 0);
          return Object.assign(net, { faces });
        }
        const out = { cut: [], fold: [], tabs: [], faces: [] }, r = P.snRad, H = P.snHt, t = Math.max(3, Math.min(7, r * 0.3)), gap = tabs ? t + 3 : 0;
        if (kind === 'cyl') {
          const C = TAU * r, rect = R4(0, 0, C, H), mid = [C / 2, H / 2], n = Math.max(6, Math.round(C / 12));
          out.faces.push({ pts: rect, name: 'Curved surface', side: true });
          out.cut.push([[0, 0], [0, H]]);
          if (tabs) { teeth([[0, 0], [C, 0]], mid, t, n, out); teeth([[0, H], [C, H]], mid, t, n, out); const tp = tabQuad([C, 0], [C, H], mid, t); out.fold.push([[C, 0], [C, H]]); out.cut.push(tp); out.tabs.push(tp); }
          else out.cut.push([[0, 0], [C, 0]], [[0, H], [C, H]], [[C, 0], [C, H]]);
          [[C / 2, -gap - r, 'Top'], [C / 2, H + gap + r, 'Bottom']].forEach(([x, y, nm]) => { const c = circlePts(x, y, r, 120); out.faces.push({ pts: c, name: nm, at: [x, y] }); out.cut.push(c.concat([c[0]])); });
          out.info = `curved surface ${fmtLen(C, P)} × ${fmtLen(H, P)} (its width is the circumference of the circles, 2 × π × radius)`;
          return out;
        }
        const L = Math.hypot(r, H), th = TAU * r / L, a0 = Math.PI / 2 - th / 2, m = Math.max(24, Math.ceil(th / TAU * 120));
        const arc = Array.from({ length: m + 1 }, (_, i) => { const a = a0 + th * i / m; return [L * Math.cos(a), L * Math.sin(a)]; }), O = [0, 0];
        out.faces.push({ pts: [O].concat(arc), name: 'Curved surface', side: true, at: [0, L * 0.62] });
        out.cut.push([O, arc[m]]);
        if (tabs) {
          const p = arc[0], inner = [p[0] / 2 + Math.cos(a0 + Math.PI / 2), p[1] / 2 + Math.sin(a0 + Math.PI / 2)], tp = tabQuad(O, p, inner, t);
          out.fold.push([O, p]); out.cut.push(tp); out.tabs.push(tp);
          teeth(arc, O, t, Math.max(6, Math.round(TAU * r / 12)), out);
        } else out.cut.push([O, arc[0]], arc);
        const c = circlePts(0, L + gap + r, r, 120); out.faces.push({ pts: c, name: 'Base', at: [0, L + gap + r] }); out.cut.push(c.concat([c[0]]));
        out.info = `slant height ${fmtLen(L, P)}, sector angle ${Math.round(th / DEG * 10) / 10}° (360° × radius ÷ slant height)`;
        return out;
      }
      const SN_SIDE = P => /^(prism3|prism4|pyr4)$/.test(P.snShape), SN_ROUND = P => P.snShape === 'cyl' || P.snShape === 'cone';
      defTemplate(398, 'solid-nets-2', 'More 3D nets: prisms, pyramids, cylinders and cones', NETS,
        'Nets of a triangular prism, rectangular prism, square pyramid, cylinder and cone at the sizes you choose. Cut on the solid lines, fold on the dashed lines, and glue each tab under the edge it meets. Edges that meet are the same length, so the model closes.',
        [pSel('snShape', 'Solid', 'prism3', Object.keys(SOLID2).map(k => [k, SOLID2[k]])),
          onIf(pLen('snSide', 'Side of the base', 40, 10, 150), SN_SIDE), onIf(pLen('snSide2', 'Other side of the base', 30, 10, 150), P => P.snShape === 'prism4'),
          onIf(pLen('snLen', 'Length of the prism', 80, 10, 250), P => P.snShape === 'prism3' || P.snShape === 'prism4'),
          onIf(pLen('snRad', 'Radius of the circle', 25, 5, 100), SN_ROUND), onIf(pLen('snHt', 'Height', 60, 10, 250), P => P.snShape === 'pyr4' || SN_ROUND(P)),
          pBool('snTabs', 'Glue tabs', true), pBool('snFit', 'Shrink to fit the page if needed', true), pBool('snNames', 'Name the faces', false), pBool('snCol', 'Colour the faces', false)],
        (g, P, A0) => {
          const S = buildSolid(P), A = { x: A0.x, y: A0.y, w: A0.w, h: A0.h - 8 };
          const all = S.faces.flatMap(f => f.pts).concat(S.tabs.flat()), xs = all.map(p => p[0]), ys = all.map(p => p[1]);
          const minX = Math.min(...xs), minY = Math.min(...ys), w = Math.max(...xs) - minX, h = Math.max(...ys) - minY;
          const s1 = Math.min(A.w / w, A.h / h), s2 = Math.min(A.w / h, A.h / w);
          let rot = s2 > s1 * 1.05, s = 1;
          if (P.snFit) s = Math.min(1, rot ? s2 : s1); else rot = (w > A.w || h > A.h) && h <= A.w && w <= A.h;
          const W = (rot ? h : w) * s, Hh = (rot ? w : h) * s, ox = A.x + (A.w - W) / 2, oy = A.y + Math.max(0, (A.h - Hh) / 2);
          const T = p => rot ? [ox + (p[1] - minY) * s, oy + (w - (p[0] - minX)) * s] : [ox + (p[0] - minX) * s, oy + (p[1] - minY) * s];
          g.layer('Faces', () => {
            if (P.snCol) S.faces.forEach(f => g.poly(f.pts.map(T), null, true, f.side ? '#d0e0e3' : '#fff2cc'));
            S.tabs.forEach(tp => g.poly(tp.map(T), null, true, '#eeeeee'));
          });
          g.layer('Fold lines', () => g.polys(S.fold.map(l => l.map(T)), { c: P.ink2, w: 0.25, dash: [1.6, 1] }));
          g.layer('Cut lines', () => g.polys(S.cut.map(l => l.map(T)), { c: '#000000', w: 0.4, join: 'round' }));
          if (P.snNames) g.layer('Names', () => S.faces.forEach(f => { const c = T(f.at || centroid(f.pts)); g.text(f.name, c[0], c[1], { size: Math.max(2, Math.min(4, 12 * s)), align: 'center', base: 'middle', c: '#777777' }); }));
          const pct = Math.round(s * 1000) / 10, tooBig = !P.snFit && (W > A.w + 0.5 || Hh > A.h + 0.5);
          const note = 'Cut on the solid lines and fold on the dashed lines.' + (P.snTabs ? ' Glue each tab under the edge it meets.' : '') + (SN_ROUND(P) ? ' Cut out the circle' + (P.snShape === 'cyl' ? 's' : '') + ' too.' : '') + (s < 1 ? ` Printed at ${pct} % to fit the page.` : '');
          fitText(g, note, A0.x, A0.y + A0.h - 2, A0.w, { size: 2.8, italic: true, c: P.textCol });
          const dims = P.snShape === 'prism3' ? `side ${fmtLen(P.snSide, P)}, length ${fmtLen(P.snLen, P)}` : P.snShape === 'prism4' ? `${fmtLen(P.snSide, P)} × ${fmtLen(P.snSide2, P)} × ${fmtLen(P.snLen, P)}` : P.snShape === 'pyr4' ? `base ${fmtLen(P.snSide, P)}, height ${fmtLen(P.snHt, P)}` : `radius ${fmtLen(P.snRad, P)}, height ${fmtLen(P.snHt, P)}`;
          return `${SOLID2[P.snShape]}: ${dims}${S.info ? '; ' + S.info : ''}.${s < 1 ? ` Shrunk to ${pct} % to fit.` : ''}${tooBig ? ' Too big for this page: turn on “Shrink to fit” or choose a larger page.' : ''}`;
        });

      /* ---------- shared: class roster table (as in the class lists) ---------- */
      const INFO_H = 8;
      function areaH(P) {
        const H = pageDims(P)[1]; let h = H - P.mt - P.mb; if (h < 10) h = H - 4;
        if (P.header && P.header !== 'none') h -= (P.header === 'full' ? 17 : (P.header === 'title' || P.header === 'nameDate') ? 8.5 : 0) + 2;
        if (P.ruler) h -= 10;
        return h;
      }
      const fitPer = (n, per) => (n > per && n <= Math.floor(per * 1.45)) ? n : per;
      const pagesFor = (n, per) => Math.max(1, Math.ceil(n / fitPer(n, per)));
      function rosterTable(g, P, A, o) {
        const thin = { c: P.ink, w: 0.15 }, bold = { c: P.ink2, w: 0.35 };
        const numW = 7, nameW = Math.min(o.nameW, A.w * 0.45), x0 = A.x, x1 = A.x + A.w, gx = x0 + numW + nameW, gw = x1 - gx;
        const tw = o.cols.reduce((s, c) => s + (c.wt || 1), 0), xs = [gx]; o.cols.forEach(c => xs.push(xs[xs.length - 1] + gw * (c.wt || 1) / tw));
        const n = o.names.length, headH = o.headH, rowH = Math.min(o.rowH, (A.h - headH) / Math.max(1, n)), yBody = A.y + headH, yEnd = yBody + n * rowH;
        g.layer('Shading', () => { for (let r = 1; r < n; r += 2) g.fillRect(x0, yBody + r * rowH, A.w, rowH, '#f0f0f0', 1); g.fillRect(x0, A.y, A.w, headH, '#f6f6f6', 1); });
        g.layer('Headings', () => {
          g.text('#', x0 + numW / 2, A.y + headH - 2.5, { size: 2.6, bold: true, align: 'center', c: P.textCol });
          g.text('Name', x0 + numW + 1.5, A.y + headH - 2.5, { size: 2.8, bold: true, c: P.textCol });
          o.cols.forEach((c, i) => fitText(g, c.t, (xs[i] + xs[i + 1]) / 2, A.y + headH - 2.5, xs[i + 1] - xs[i] - 1, { size: 2.8, bold: true, align: 'center', c: P.textCol }));
        });
        g.layer('Names', () => o.names.forEach((nm, r) => {
          const y = yBody + r * rowH;
          g.text(String(o.first + r + 1), x0 + numW / 2, y + rowH / 2, { size: Math.min(2.6, rowH * 0.42), align: 'center', base: 'middle', c: P.ink });
          if (nm) fitText(g, nm, x0 + numW + 1.5, y + rowH / 2, nameW - 3, { size: Math.min(3.4, rowH * 0.5), base: 'middle', c: P.textCol });
        }));
        g.layer('Grid', () => {
          const segs = [];
          for (let r = 1; r < n; r++) segs.push([x0, yBody + r * rowH, x1, yBody + r * rowH]);
          xs.forEach((x, i) => { if (i > 0 && i < xs.length - 1) segs.push([x, A.y, x, yEnd]); });
          segs.push([x0 + numW, A.y, x0 + numW, yEnd]);
          g.lines(segs, thin); g.line(x0, yBody, x1, yBody, { c: P.ink2, w: 0.25 });
          g.rect(x0, A.y, A.w, yEnd - A.y, bold); g.line(gx, A.y, gx, yEnd, bold);
        });
      }

      /* ---------- 400 substitute teacher plan ---------- */
      const SP_HEAD = 10 + INFO_H, SP_FIX = SP_HEAD + 9 + 1;
      const spPer = P => Math.max(1, Math.floor((areaH(P) - SP_FIX) / P.spRowH));
      function spSections(P) {
        const out = [];
        if (P.spSched) out.push({ k: 'sched' });
        if (P.spProc) out.push({ k: 'proc' });
        if (P.spRoster) { const n = namesFor(P).length, pp = pagesFor(n, spPer(P)); for (let p = 0; p < pp; p++) out.push({ k: 'roster', p, of: pp }); }
        return out.length ? out : [{ k: 'sched' }];
      }
      function spHead(g, P, A, sub) {
        g.text('Substitute teacher plan', A.x, A.y + 6, { size: 5.5, bold: true, c: P.textCol });
        g.text(sub, A.x + A.w, A.y + 6, { size: 3.6, italic: true, align: 'right', c: ink(P) });
        const f = [['Teacher', P.spTeacher], ['Class', P.spClass], ['Date', P.spDate]], w = A.w / f.length, y = A.y + 15;
        f.forEach(([lab, val], i) => {
          const x = A.x + i * w, lw = g.textWidth(lab + ':', 2.8) + 1.5;
          g.text(lab + ':', x, y, { size: 2.8, bold: true, c: P.textCol });
          if (val) fitText(g, val, x + lw, y, w - lw - 3, { size: 3.2, c: P.textCol }); else g.line(x + lw, y + 0.6, x + w - 4, y + 0.6, { c: P.ink, w: 0.2 });
        });
        return { x: A.x, y: A.y + SP_HEAD, w: A.w, h: A.h - SP_HEAD };
      }
      // a box with a heading, any given text, then writing lines
      function noteBox(g, P, x, y, w, h, label, text, gap) {
        g.rect(x, y, w, h, { c: ink(P), w: 0.4 }); g.fillRect(x, y, w, 6.5, '#eef2f6', 1); g.rect(x, y, w, 6.5, { c: ink(P), w: 0.4 });
        fitText(g, label, x + 2, y + 4.6, w - 4, { size: 3.3, bold: true, c: P.textCol });
        let yy = y + 6.5;
        if (text) { const L = wrap(g, text, w - 5, 3); L.forEach((l, i) => { if (yy + 4.3 < y + h) g.text(l, x + 2.5, yy + 4.3, { size: 3, c: P.textCol }); yy += 4.3; }); yy += 1; }
        for (let l = yy + gap; l < y + h - 1.5; l += gap) g.line(x + 2.5, l, x + w - 2.5, l, { c: P.ink, w: 0.15 });
      }
      const SP_DAY = '8:30 Arrival and attendance\n8:45 Reading\n10:15 Recess\n10:30 Math\n11:45 Lunch\n12:30 Writing\n1:30 Science\n2:15 Gym\n3:00 Dismissal';
      const spRosterOn = P => !!P.spRoster;
      defTemplate(400, 'sub-plan', 'Substitute teacher plan', ORG,
        'Everything a substitute teacher needs: the day’s timetable and key information (office contacts, emergency procedures, helpful students), the class routines with room to write, and the class list with notes columns. Choose which pages to print.',
        [pText('spTeacher', 'Teacher', ''), pText('spClass', 'Class', ''), pText('spDate', 'Date', ''),
          pBool('spSched', 'Page: timetable and key information', true),
          onIf(Object.assign(pText('spDay', 'Timetable (one per line: time, then what happens)', SP_DAY), { multi: true }), P => P.spSched),
          onIf(pText('spOffice', 'Office contacts', ''), P => P.spSched), onIf(pText('spEmerg', 'Emergency procedures (fire, lockdown)', ''), P => P.spSched),
          onIf(pText('spHelpers', 'Helpful students', ''), P => P.spSched), onIf(pText('spMedical', 'Medical needs and allergies', ''), P => P.spSched),
          pBool('spProc', 'Page: routines and procedures', true),
          onIf(Object.assign(pText('spProcList', 'Routines (one per line; “Heading: what to do” prints your note)', 'Attendance\nWashroom\nDismissal\nBehaviour\nIf you finish early\nNotes'), { multi: true }), P => P.spProc),
          pBool('spRoster', 'Page: class list with notes', true)]
          .concat(NAME_PARAMS.map(p => Object.assign({}, p, { on: p.on ? P => spRosterOn(P) && p.on(P) : spRosterOn })),
            [onIf(pText('spCols', 'Class list columns (commas between them)', 'Bus or pickup, Allergies and medical, Notes'), spRosterOn), onIf(pLen('spRowH', 'Row height', 7, 4, 20, 0.5), spRosterOn)]),
        (g, P, A0, local) => {
          const secs = spSections(P), sec = secs[Math.min(local, secs.length - 1)];
          if (sec.k === 'sched') {
            const A = spHead(g, P, A0, 'Timetable and key information'), rows = listOf(P.spDay).map(splitTimed), gapB = 3;
            const tH = Math.min(A.h * 0.56, 9 + Math.max(1, rows.length) * 11), x = A.x, w = A.w, hh = 8, rh = (tH - hh) / Math.max(1, rows.length);
            const c1 = 22, c2 = w * 0.42, o = { c: ink(P), w: 0.4 };
            g.fillRect(x, A.y, w, hh, '#eef2f6', 1);
            [['Time', x + 2], ['What happens', x + c1 + 2], ['Notes, and where to find things', x + c1 + c2 + 2]].forEach(([t, tx]) => g.text(t, tx, A.y + 5.5, { size: 3.2, bold: true, c: P.textCol }));
            rows.forEach((r, i) => {
              const y = A.y + hh + i * rh;
              if (/lunch|recess|break|d[îi]ner|r[ée]cr[ée]|pause|almuerzo|recreo|descanso/i.test(r.what)) g.fillRect(x, y, w, rh, '#f4f4f4', 1);
              if (r.time) fitText(g, r.time, x + 2, y + rh / 2, c1 - 3, { size: Math.min(3.6, rh * 0.45), base: 'middle', bold: true, c: P.textCol });
              fitText(g, r.what, x + c1 + 2, y + rh / 2, c2 - 4, { size: Math.min(3.6, rh * 0.45), base: 'middle', c: P.textCol });
              if (i) g.line(x, y, x + w, y, { c: P.ink, w: 0.2 });
            });
            g.rect(x, A.y, w, tH, o); g.line(x, A.y + hh, x + w, A.y + hh, o); g.line(x + c1, A.y, x + c1, A.y + tH, { c: P.ink, w: 0.25 }); g.line(x + c1 + c2, A.y, x + c1 + c2, A.y + tH, { c: P.ink, w: 0.25 });
            const by = A.y + tH + 5, bh = (A.y + A.h - by - gapB) / 2, bw = (w - gapB) / 2;
            [['Office contacts', P.spOffice], ['Emergency procedures', P.spEmerg], ['Helpful students', P.spHelpers], ['Medical needs and allergies', P.spMedical]].forEach(([lab, txt], i) =>
              noteBox(g, P, x + (i % 2) * (bw + gapB), by + Math.floor(i / 2) * (bh + gapB), bw, bh, lab, txt, 7));
            return `${rows.length} timetable rows; ${secs.length} page${secs.length > 1 ? 's' : ''} in all.`;
          }
          if (sec.k === 'proc') {
            const A = spHead(g, P, A0, 'Routines and procedures'), items = listOf(P.spProcList).map(s => { const i = s.indexOf(':'); return i < 0 ? [s, ''] : [s.slice(0, i).trim(), s.slice(i + 1).trim()]; });
            const gap = 3, n = Math.max(1, items.length), bh = (A.h - gap * (n - 1)) / n;
            items.forEach(([lab, txt], i) => noteBox(g, P, A.x, A.y + i * (bh + gap), A.w, bh, lab, txt, 7.5));
            return `${items.length} routines.`;
          }
          const names = namesFor(P), per = fitPer(names.length, spPer(P)), list = names.slice(sec.p * per, sec.p * per + per);
          const A = spHead(g, P, A0, 'Class list' + (sec.of > 1 ? ` (${sec.p + 1} of ${sec.of})` : ''));
          rosterTable(g, P, A, { names: list, first: sec.p * per, nameW: 52, cols: commaList(P.spCols).map(t => ({ t, wt: /note|allerg|medical/i.test(t) ? 1.6 : 1 })), headH: 9, rowH: P.spRowH });
          return (names.note ? names.note + ' ' : '') + `${names.real} students.`;
        }, { pages: P => spSections(P).length });

      /* ---------- 401 visual daily schedule ---------- */
      // the pictures are picked from the words of each item, in English, French or Spanish
      const ICON_WORDS = [
        [/home|good-?bye|end of (the )?day|maison|départ|fin de (la )?journée|au revoir|casa|salida|adiós|fin del día/i, 'house'], [/bus|dismiss|autobus|autobús|camion/i, 'bus'], [/lunch|snack|eat|breakfast|nutrition|d[îi]ner|collation|repas|déjeuner|go[ûu]ter|almuerzo|refrigerio|merienda|desayuno|comida/i, 'apple'],
        [/read|book|library|story|literacy|language|guided|lecture|lire|livre|biblioth|histoire|conte|français|leer|lectura|libro|cuento|biblioteca|español/i, 'book'], [/writ|spell|journal|printing|word work|phonics|écri|dictée|orthographe|escrit|escrib|ortograf|dictado/i, 'pencil'],
        [/math|numer|number|count|math|nombre|compter|matem|números|contar/i, 'numbers'], [/music|sing|song|band|choir|musique|chant|chanson|música|canto|canción/i, 'music'], [/scien|experiment|stem|\blab\b|scien|cienc|expérience|experimento/i, 'flask'],
        [/\bart\b|paint|draw|craft|colou?r|arts? plastiques|peinture|dessin|bricolage|arte|pintura|dibujo|manualidades/i, 'brush'], [/computer|tech|coding|ipad|tablet|media|ordinateur|informatique|tablette|computadora|informática|tableta/i, 'computer'],
        [/recess|outside|outdoor|nature|walk|sun|récré|dehors|extérieur|recreo|afuera|aire libre/i, 'sun'], [/gym|phys|\bp\.?e\.?\b|sport|ball|play|dance|éducation physique|éduc|sport|jeu|danse|educación física|deporte|juego|baile/i, 'ball'],
        [/arriv|morning|meeting|circle|assembly|carpet|community|social|friend|group|welcome|share|arrivée|accueil|matin|causerie|rassemblement|cercle|llegada|bienvenida|mañana|asamblea|círculo/i, 'people']];
      const iconFor = s => (ICON_WORDS.find(([re]) => re.test(s)) || [0, 'star'])[1];
      // simple line pictures in a box of size s centred on (cx, cy); coordinates run from -10 to 10
      function drawIcon(g, P, kind, cx, cy, s) {
        const u = s / 20, X = (x, y) => [cx + x * u, cy + y * u], o = { c: P.textCol, w: Math.max(0.35, u * 0.55), cap: 'round', join: 'round' }, ol = Object.assign({}, o, { w: o.w * 0.6 });
        const pl = (pts, closed, fill) => g.poly(pts.map(p => X(p[0], p[1])), o, closed, fill);
        const rot = (pts, a) => pts.map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]);
        switch (kind) {
          case 'book':
            pl([[0, -5], [-4, -7], [-9.5, -6.5], [-9.5, 6], [-4, 5.5], [0, 7.5]], true, '#ffffff'); pl([[0, -5], [4, -7], [9.5, -6.5], [9.5, 6], [4, 5.5], [0, 7.5]], true, '#ffffff');
            g.lines([-1, 1].flatMap(sg => [-3, -0.5, 2].map(y => { const a = X(sg * 2, y - 0.6), b = X(sg * 7.5, y - 0.8); return [a[0], a[1], b[0], b[1]]; })), ol); break;
          case 'pencil': {
            const a = -45 * DEG, P2 = q => rot(q, a);
            pl(P2([[-10, 0], [-5, -2.2], [7, -2.2], [7, 2.2], [-5, 2.2]]), true, '#ffffff'); pl(P2([[7, -2.2], [9.6, -2.2], [9.6, 2.2], [7, 2.2]]), true, '#e6e6e6');
            pl(P2([[-5, -2.2], [-5, 2.2]]), false); pl(P2([[-10, 0], [-8.2, -0.8], [-8.2, 0.8]]), true, P.textCol); pl(P2([[-5, 0], [7, 0]]), false); break;
          }
          case 'numbers':
            g.poly(roundPts(cx - 9.5 * u, cy - 6.5 * u, 19 * u, 13 * u, 2.5 * u), o, true, '#ffffff');
            g.text('123', cx, cy + 0.3 * u, { size: 9 * u, bold: true, align: 'center', base: 'middle', c: P.textCol }); break;
          case 'apple': {
            const pts = []; for (let k = 0; k < 72; k++) { const t = k / 72 * TAU - Math.PI, d1 = t + Math.PI / 2, d2 = t - Math.PI / 2, r = 8 * (1 - 0.22 * Math.exp(-d1 * d1 / 0.12) - 0.07 * Math.exp(-d2 * d2 / 0.1)); pts.push([r * Math.cos(t) * 1.05, 2 + r * Math.sin(t)]); }
            pl(pts, true, '#ffffff'); pl([[0, -4.6], [0.8, -9]], false); pl([[1, -7.5], [4, -9.5], [7, -8.6], [4.5, -6.6]], true, '#ffffff'); break;
          }
          case 'ball':
            g.circle(cx, cy, 8 * u, o, '#ffffff'); g.line(cx - 8 * u, cy, cx + 8 * u, cy, ol); g.line(cx, cy - 8 * u, cx, cy + 8 * u, ol);
            g.arc(cx - 13 * u, cy, 10 * u, -0.33, 0.33, ol); g.arc(cx + 13 * u, cy, 10 * u, Math.PI - 0.33, Math.PI + 0.33, ol); break;
          case 'music':
            g.ellipse(cx - 5 * u, cy + 6 * u, 2.6 * u, 1.9 * u, -0.4, o, P.textCol); g.ellipse(cx + 5 * u, cy + 4 * u, 2.6 * u, 1.9 * u, -0.4, o, P.textCol);
            pl([[-2.6, 5.5], [-2.6, -7]], false); pl([[7.4, 3.5], [7.4, -9]], false); pl([[-2.6, -7], [7.4, -9], [7.4, -6.6], [-2.6, -4.6]], true, P.textCol); break;
          case 'flask':
            pl([[-2.5, -8.5], [-2.5, -3], [-8.5, 8.5], [8.5, 8.5], [2.5, -3], [2.5, -8.5]], false); pl([[-8.5, 8.5], [8.5, 8.5]], false);
            pl([[-3.8, -8.5], [3.8, -8.5]], false); pl([[-5.6, 3], [-2, 2.2], [2, 3.4], [5.6, 3]], false);
            g.circle(cx - 1.5 * u, cy + 5.6 * u, 0.9 * u, ol); g.circle(cx + 2 * u, cy + 6.2 * u, 0.6 * u, ol); g.circle(cx + 0.5 * u, cy - 1 * u, 0.6 * u, ol); break;
          case 'brush': {
            const a = -45 * DEG, P2 = q => rot(q, a);
            pl(P2([[-2, -1.2], [9.5, -0.8], [10, 0], [9.5, 0.8], [-2, 1.2]]), true, '#ffffff'); pl(P2([[-5.2, -2.2], [-2, -2.2], [-2, 2.2], [-5.2, 2.2]]), true, '#e6e6e6');
            pl(P2([[-5.2, -2.4], [-8.5, -1.8], [-10.5, 0], [-8.5, 1.8], [-5.2, 2.4]]), true, P.textCol); break;
          }
          case 'house':
            pl([[-8, 9], [-8, -1], [0, -9], [8, -1], [8, 9]], true, '#ffffff'); pl([[-2.2, 9], [-2.2, 3], [2.2, 3], [2.2, 9]], false);
            pl([[3.5, -1], [6.5, -1], [6.5, 2], [3.5, 2]], true); pl([[-6.5, -1], [-3.5, -1], [-3.5, 2], [-6.5, 2]], true); break;
          case 'bus':
            pl([[-10, -6], [9, -6], [10, -4], [10, 5], [-10, 5]], true, '#ffffff');
            [-8.5, -4.5, -0.5, 3.5].forEach(x => pl([[x, -4.5], [x + 3, -4.5], [x + 3, -0.8], [x, -0.8]], true)); pl([[7, -4.5], [9, -4.5], [9, 5]], false);
            pl([[-10, 1.5], [7, 1.5]], false); g.circle(cx - 5.5 * u, cy + 5.5 * u, 2.3 * u, o, '#ffffff'); g.circle(cx + 5.5 * u, cy + 5.5 * u, 2.3 * u, o, '#ffffff'); break;
          case 'computer':
            g.poly(roundPts(cx - 9.5 * u, cy - 8.5 * u, 19 * u, 13 * u, 1.2 * u), o, true, '#ffffff'); pl([[-7.5, -6.5], [7.5, -6.5], [7.5, 2.5], [-7.5, 2.5]], true);
            pl([[-1.8, 4.5], [-2.6, 8], [2.6, 8], [1.8, 4.5]], false); pl([[-6, 8.5], [6, 8.5]], false); break;
          case 'people':
            [[-4.5, 0, 1], [4.5, 0, 1]].forEach(([x]) => {
              g.circle(cx + x * u, cy - 4 * u, 2.9 * u, o, '#ffffff');
              const b = []; for (let k = 0; k <= 16; k++) { const t = Math.PI + k / 16 * Math.PI; b.push([x + 4.6 * Math.cos(t), 8.5 + 6.6 * Math.sin(t)]); } pl(b, true, '#ffffff');
            }); break;
          case 'sun': {
            g.circle(cx, cy, 4.6 * u, o, '#ffffff'); const segs = [];
            for (let k = 0; k < 8; k++) { const a = k * 45 * DEG; segs.push([cx + 6.6 * u * Math.cos(a), cy + 6.6 * u * Math.sin(a), cx + 9.6 * u * Math.cos(a), cy + 9.6 * u * Math.sin(a)]); }
            g.lines(segs, o); break;
          }
          default:
            pl(Array.from({ length: 10 }, (_, k) => { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? 4 : 9.5; return [q * Math.cos(a), 0.6 + q * Math.sin(a)]; }), true, '#ffffff');
        }
      }
      function roundPts(x, y, w, h, r) { const pts = [], arc = (cx, cy, a0) => { for (let k = 0; k <= 6; k++) { const a = (a0 + k * 15) * DEG; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } }; arc(x + w - r, y + r, -90); arc(x + w - r, y + h - r, 0); arc(x + r, y + h - r, 90); arc(x + r, y + r, 180); return pts; }
      const VS_DEF = '8:30 Arrival; 9:00 Reading; 10:15 Recess; 10:30 Math; 11:45 Lunch; 12:30 Music; 1:15 Science; 2:15 Gym; 3:00 Home time';
      const vsItems = P => listOf(P.vsList).map(splitTimed);
      const vsPer = P => P.vsLayout === 'cards' ? +P.vsCards : P.vsRows;
      defTemplate(401, 'visual-schedule', 'Visual daily schedule', ORG,
        'The day in order, each part with a large label, its time and a simple picture chosen from the words (book for reading, apple for lunch, ball for gym, bus or house for home time …). Print it as a list for the wall or as cards to cut out and move around.',
        [pText('vsTitle', 'Title', 'Our day'), Object.assign(pText('vsList', 'The day (time, then what happens; one per line or separated by ;)', VS_DEF), { multi: true }),
          pSel('vsLayout', 'Print as', 'list', [['list', 'A list down the page'], ['cards', 'Cards to cut out']]),
          onIf(pInt('vsRows', 'Rows on a page', 9, 3, 16), P => P.vsLayout !== 'cards'), onIf(pSel('vsCards', 'Cards on a page', '8', [['4', '4'], ['6', '6'], ['8', '8'], ['12', '12']]), P => P.vsLayout === 'cards'),
          pBool('vsIcons', 'Pictures', true), pBool('vsTimes', 'Times', true), pBool('vsClock', 'Small clock face for each time', false), onIf(pBool('vsCheck', 'Box to tick when it is done', false), P => P.vsLayout !== 'cards')],
        (g, P, A, local) => {
          const items = vsItems(P), per = vsPer(P), mine = items.slice(local * per, local * per + per);
          if (!items.length) { g.text('Type the parts of the day, for example 9:00 Reading.', A.x, A.y + 6, { size: 3.4, c: P.textCol }); return 'Type the parts of the day.'; }
          const o = { c: ink(P), w: 0.45 };
          if (P.vsLayout === 'cards') {
            const cols = per <= 8 ? 2 : 3, rows = Math.ceil(per / cols), cw = A.w / cols, ch = A.h / rows, usedR = Math.ceil(mine.length / cols), cuts = [];
            for (let c = 0; c <= cols; c++) cuts.push([A.x + c * cw, A.y, A.x + c * cw, A.y + usedR * ch]);
            for (let r = 0; r <= usedR; r++) cuts.push([A.x, A.y + r * ch, A.x + cols * cw, A.y + r * ch]);
            g.lines(cuts, { c: '#888888', w: 0.25, dash: [2, 1.2] });
            mine.forEach((it, i) => {
              const x = A.x + (i % cols) * cw, y = A.y + Math.floor(i / cols) * ch, pad = 3;
              g.poly(roundPts(x + pad, y + pad, cw - 2 * pad, ch - 2 * pad, 4), o, true);
              const showT = P.vsTimes && it.time, clock = P.vsClock && it.hm, tH = clock ? Math.min(24, ch * 0.3) : showT ? Math.min(14, ch * 0.16) : 0;
              const labS = Math.min(12, ch * 0.13), icS = P.vsIcons ? Math.min(cw - 16, ch - 2 * pad - labS * 1.6 - tH - 8) : 0;
              let yy = y + pad + 4;
              if (icS > 4) { drawIcon(g, P, iconFor(it.what), x + cw / 2, yy + icS / 2, icS); yy += icS + 2; }
              const ly = P.vsIcons ? yy + labS * 0.85 : y + (ch - tH) / 2 + labS * 0.35;
              fitText(g, it.what, x + cw / 2, ly, cw - 2 * pad - 4, { size: labS, bold: true, align: 'center', c: P.textCol });
              const ty = y + ch - pad - tH / 2 - 1;
              if (clock) { const R = tH * 0.46; clockFace(g, P, x + cw / 2 - (showT ? R + 2 : 0), ty, R, { hands: it.hm, numbers: R > 6 }); }
              if (showT) g.text(it.time, x + cw / 2 + (clock ? 2 : 0), ty, { size: Math.min(6, tH * 0.55), bold: true, align: clock ? 'left' : 'center', base: 'middle', c: ink(P) });
            });
            return `${items.length} cards, ${per} a page. Cut on the dashed lines.`;
          }
          let y0 = A.y; if (P.vsTitle) { fitText(g, P.vsTitle, A.x + A.w / 2, A.y + 8, A.w, { size: 9, bold: true, align: 'center', c: P.textCol }); y0 += 13; }
          const rh = (A.y + A.h - y0) / per, gap = Math.min(2.5, rh * 0.1), h = rh - gap;
          const chkW = P.vsCheck ? Math.min(14, h * 0.6) + 6 : 0, timeW = P.vsTimes || P.vsClock ? Math.min(40, Math.max(26, h * 1.1)) : 0, icS = P.vsIcons ? Math.min(h * 0.82, 40) : 0;
          mine.forEach((it, i) => {
            const y = y0 + i * rh, x = A.x, cy = y + h / 2;
            g.poly(roundPts(x, y, A.w, h, Math.min(4, h * 0.2)), o, true);
            let tx = x + 4;
            if (timeW) {
              const clock = P.vsClock && it.hm, showT = P.vsTimes && it.time;
              if (clock && showT) { const R = Math.min(h * 0.32, timeW * 0.3); clockFace(g, P, tx + timeW / 2 - 2, y + h * 0.42, R, { hands: it.hm, numbers: R > 6 }); g.text(it.time, tx + timeW / 2 - 2, y + h * 0.42 + R + Math.min(4.5, h * 0.14), { size: Math.min(4.5, h * 0.16), bold: true, align: 'center', c: ink(P) }); }
              else if (clock) clockFace(g, P, tx + timeW / 2 - 2, cy, Math.min(h * 0.42, timeW * 0.4), { hands: it.hm, numbers: h > 18 });
              else if (showT) fitText(g, it.time, tx, cy, timeW - 4, { size: Math.min(9, h * 0.32), bold: true, base: 'middle', c: ink(P) });
              tx += timeW; g.line(tx - 2, y + 2, tx - 2, y + h - 2, { c: P.ink, w: 0.25 });
            }
            if (icS) { drawIcon(g, P, iconFor(it.what), tx + icS / 2 + 1, cy, icS); tx += icS + 6; }
            fitText(g, it.what, tx, cy, x + A.w - chkW - tx - 3, { size: Math.min(14, h * 0.45), bold: true, base: 'middle', c: P.textCol });
            if (chkW) { const b = chkW - 6; g.rect(x + A.w - chkW + 1, cy - b / 2, b, b, { c: ink(P), w: 0.45 }); }
          });
          const pages = Math.ceil(items.length / per);
          return `${items.length} parts of the day${pages > 1 ? `, page ${local + 1} of ${pages}` : ''}.`;
        }, { pages: P => Math.max(1, Math.ceil(vsItems(P).length / vsPer(P))) });

      /* ---------- 403 dot-to-dot ---------- */
      // shapes on a 100 × 100 grid; [x, y] is a corner, [x, y, 1] a point the line curves through
      const starPts = Array.from({ length: 10 }, (_, k) => { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 19 : 48; return [50 + r * Math.cos(a), 54 + r * Math.sin(a)]; });
      const MAPLE = [[50, 2], [59, 18], [68, 14], [64.5, 39.5], [76, 29], [79, 35.5], [93, 33], [88.5, 48], [94, 51], [71.5, 70], [74, 79], [52.5, 76], [52, 98], [48, 98], [47.5, 76], [26, 79], [28.5, 70], [6, 51], [11.5, 48], [7, 33], [21, 35.5], [24, 29], [35.5, 39.5], [32, 14], [41, 18]];
      const ellipsePts = (cx, cy, rx, ry, n) => Array.from({ length: n + 1 }, (_, i) => [cx + rx * Math.cos(i * TAU / n), cy + ry * Math.sin(i * TAU / n)]);
      const DOTS = {
        star: { name: 'Star', pts: starPts },
        heart: { name: 'Heart', pts: [[50, 28], [60, 14, 1], [76, 8, 1], [92, 18, 1], [96, 36, 1], [86, 58, 1], [68, 76, 1], [50, 92], [32, 76, 1], [14, 58, 1], [4, 36, 1], [8, 18, 1], [24, 8, 1], [40, 14, 1]] },
        house: { name: 'House', pts: [[50, 8], [64, 20], [64, 8], [74, 8], [74, 28.6], [92, 44], [82, 44], [82, 92], [60, 92], [60, 66], [40, 66], [40, 92], [18, 92], [18, 44], [8, 44]],
          extra: [[[24, 52], [34, 52], [34, 61], [24, 61], [24, 52]], [[29, 52], [29, 61]], [[24, 56.5], [34, 56.5]], [[66, 52], [76, 52], [76, 61], [66, 61], [66, 52]], [[71, 52], [71, 61]], [[66, 56.5], [76, 56.5]]] },
        fish: { name: 'Fish', pts: [[78, 40], [96, 22], [88, 50], [96, 78], [78, 60], [60, 74, 1], [36, 77, 1], [16, 67, 1], [5, 51, 1], [14, 36, 1], [34, 25, 1], [58, 26, 1]],
          extra: [ellipsePts(20, 45, 2.6, 2.6, 16), [[33, 37], [36.5, 50], [33, 63]]] },
        boat: { name: 'Sailboat', pts: [[8, 70], [24, 86], [76, 86], [92, 70], [52, 70], [52, 64], [86, 64], [52, 16], [52, 11], [64, 7.5], [52, 4], [48, 4], [48, 18], [20, 62], [48, 62], [48, 70]] },
        rocket: { name: 'Rocket', pts: [[50, 4], [60, 16, 1], [64, 30], [64, 64], [78, 80], [78, 92], [64, 84], [58, 84], [60, 94], [40, 94], [42, 84], [36, 84], [22, 92], [22, 80], [36, 64], [36, 30], [40, 16, 1]],
          extra: [ellipsePts(50, 40, 6, 6, 24), ellipsePts(50, 40, 4, 4, 24)] },
        cat: { name: 'Cat', pts: [[20, 6], [38, 26], [50, 23, 1], [62, 26], [80, 6], [84, 36], [90, 56, 1], [82, 78, 1], [64, 90, 1], [50, 92, 1], [36, 90, 1], [18, 78, 1], [10, 56, 1], [16, 36]],
          extra: [ellipsePts(36, 52, 4.5, 5, 20), ellipsePts(64, 52, 4.5, 5, 20), [[46, 64], [54, 64], [50, 69], [46, 64]], [[50, 69], [50, 73], [44, 77]], [[50, 73], [56, 77]], [[40, 68], [22, 64]], [[40, 71], [22, 74]], [[60, 68], [78, 64]], [[60, 71], [78, 74]]] },
        butterfly: { name: 'Butterfly', pts: [[50, 28], [58, 22, 1], [74, 8, 1], [90, 10, 1], [96, 24, 1], [88, 40, 1], [70, 48, 1], [56, 50], [72, 58, 1], [80, 72, 1], [74, 86, 1], [62, 86, 1], [54, 74, 1], [50, 80], [46, 74, 1], [38, 86, 1], [26, 86, 1], [20, 72, 1], [28, 58, 1], [44, 50], [30, 48, 1], [12, 40, 1], [4, 24, 1], [10, 10, 1], [26, 8, 1], [42, 22, 1]],
          extra: [ellipsePts(50, 51, 2.4, 20, 28), [[48.8, 25.5], [45, 17], [42, 12]], [[51.2, 25.5], [55, 17], [58, 12]]] },
        tree: { name: 'Tree', pts: [[50, 4], [68, 28], [60, 28], [78, 52], [66, 52], [88, 78], [56, 78], [56, 94], [44, 94], [44, 78], [12, 78], [34, 52], [22, 52], [40, 28], [32, 28]] },
        maple: { name: 'Maple leaf', pts: MAPLE },
      };
      // the outline as a dense closed path, with the indices of its corners
      function densePath(def) {
        const pts = def.pts, n = pts.length, corners = []; pts.forEach((p, i) => { if (!p[2]) corners.push(i); });
        const out = [], cIdx = [];
        for (let c = 0; c < corners.length; c++) {
          const i0 = corners[c], i1 = corners[(c + 1) % corners.length], run = [];
          for (let i = i0; ; i = (i + 1) % n) { run.push(pts[i]); if (i === i1 && run.length > 1) break; }
          cIdx.push(out.length);
          if (run.length === 2) { out.push([run[0][0], run[0][1]]); continue; }
          const q = [run[0]].concat(run, [run[run.length - 1]]);
          for (let s = 1; s < q.length - 2; s++) for (let k = 0; k < 10; k++) {
            const t = k / 10, p0 = q[s - 1], p1 = q[s], p2 = q[s + 1], p3 = q[s + 2], t2 = t * t, t3 = t2 * t;
            out.push([0, 1].map(d => 0.5 * (2 * p1[d] + (-p0[d] + p2[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * t3)));
          }
        }
        return { path: out, corners: cIdx };
      }
      // n dots: every corner gets one, the rest are spread along each run by arc length
      function placeDots(path, corners, n) {
        const N = path.length, seg = i => Math.hypot(path[(i + 1) % N][0] - path[i][0], path[(i + 1) % N][1] - path[i][1]);
        const along = (from, to, k) => { // k dots strictly inside the run from index from to index to
          const idx = []; for (let i = from; ; i = (i + 1) % N) { idx.push(i); if (i === to && idx.length > 1) break; if (idx.length > N + 1) break; }
          const cum = [0]; for (let j = 0; j < idx.length - 1; j++) cum.push(cum[j] + seg(idx[j]));
          const L = cum[cum.length - 1], out = [];
          for (let m = 1; m <= k; m++) { const s = L * m / (k + 1); let j = 0; while (j < cum.length - 2 && cum[j + 1] < s) j++; const f = (s - cum[j]) / Math.max(1e-9, cum[j + 1] - cum[j]), a = path[idx[j]], b = path[idx[j + 1]]; out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); }
          return { out, L };
        };
        if (n < corners.length) { const r = along(0, 0, n - 1); return [path[0]].concat(r.out); }
        const runs = corners.map((c, i) => ({ from: c, to: corners[(i + 1) % corners.length] }));
        runs.forEach(r => { r.L = along(r.from, r.to, 0).L; });
        const total = runs.reduce((s, r) => s + r.L, 0), extra = n - corners.length;
        runs.forEach(r => { r.exact = extra * r.L / total; r.k = Math.floor(r.exact); });
        let left = extra - runs.reduce((s, r) => s + r.k, 0);
        runs.slice().sort((a, b) => (b.exact - b.k) - (a.exact - a.k)).forEach(r => { if (left > 0) { r.k++; left--; } });
        const dots = []; runs.forEach(r => { dots.push(path[r.from]); along(r.from, r.to, r.k).out.forEach(p => dots.push(p)); });
        return dots;
      }
      function inPoly(pt, poly) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > pt[1]) !== (b[1] > pt[1]) && pt[0] < (b[0] - a[0]) * (pt[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
      function segHitsRect(x1, y1, x2, y2, r) {
        let t0 = 0, t1 = 1; const dx = x2 - x1, dy = y2 - y1;
        for (const [p, q] of [[-dx, x1 - r.x0], [dx, r.x1 - x1], [-dy, y1 - r.y0], [dy, r.y1 - y1]]) {
          if (Math.abs(p) < 1e-12) { if (q < 0) return false; continue; }
          const t = q / p; if (p < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; }
        }
        return true;
      }
      const DT_KEYS = Object.keys(DOTS), dtList = P => P.dtShape === 'all' ? DT_KEYS : [P.dtShape];
      const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      defTemplate(403, 'dot-to-dot', 'Dot-to-dot puzzles', GAMES,
        'Numbered dots around a picture: a star, heart, house, fish, sailboat, rocket, cat, butterfly, tree or maple leaf. Choose 10 to 100 dots and count by 1s, 2s, 5s or 10s, or use the letters A to Z. The start is circled, and the key page joins the dots.',
        HEAD('Dot-to-dot').concat([pSel('dtShape', 'Picture', 'star', DT_KEYS.map(k => [k, DOTS[k].name]).concat([['all', 'All ten, one a page']])), pInt('dtN', 'Dots', 30, 10, 100),
          pSel('dtCount', 'Label the dots', '1', [['1', 'Count by 1s'], ['2', 'Count by 2s'], ['5', 'Count by 5s'], ['10', 'Count by 10s'], ['abc', 'Letters A to Z (26 dots at most)']]),
          onIf(pInt('dtFrom', 'First number (0 = the counting step)', 0, 0, 999), P => P.dtCount !== 'abc'), pLen('dtSize', 'Number size', 3, 2, 6, 0.1), pLen('dtDot', 'Dot size', 0.8, 0.4, 2, 0.1),
          pBool('dtHints', 'Draw the small details (eyes, windows …)', true), pBool('dtKey', 'Add an answer-key page', true)]),
        (g, P, A0, local) => {
          const shapes = dtList(P), ns = shapes.length, key = P.dtKey && local >= ns, def = DOTS[shapes[local % ns]] || DOTS.star;
          const A1 = top(g, P, A0, key ? '(answer key)' : '');
          g.text('Join the dots in order, starting at the circled dot. Then join the last dot back to the start.', A1.x, A1.y + 3, { size: 3, italic: true, c: P.textCol });
          g.text('I drew a', A1.x, A1.y + A1.h - 2, { size: 3.6, bold: true, c: P.textCol }); g.line(A1.x + 17, A1.y + A1.h - 1.4, A1.x + A1.w * 0.6, A1.y + A1.h - 1.4, { c: P.ink, w: 0.2 });
          const n = P.dtCount === 'abc' ? Math.min(26, P.dtN) : P.dtN, step = P.dtCount === 'abc' ? 1 : +P.dtCount, first = P.dtFrom || step;
          const lab = i => P.dtCount === 'abc' ? ALPHA[i] : String(first + i * step);
          const D = densePath(def), xs = D.path.map(p => p[0]), ys = D.path.map(p => p[1]), mx = Math.min(...xs), my = Math.min(...ys), w = Math.max(...xs) - mx, h = Math.max(...ys) - my;
          const pad = 9, A = { x: A1.x + pad, y: A1.y + 6 + pad, w: A1.w - 2 * pad, h: A1.h - 14 - 2 * pad }, s = Math.min(A.w / w, A.h / h), ox = A.x + (A.w - w * s) / 2, oy = A.y + (A.h - h * s) / 2;
          const T = p => [ox + (p[0] - mx) * s, oy + (p[1] - my) * s], path = D.path.map(T), dots = placeDots(D.path, D.corners, n).map(T);
          const extra = P.dtHints && def.extra ? def.extra.map(l => l.map(T)) : [];
          const per = path.reduce((t, p, i) => t + Math.hypot(path[(i + 1) % path.length][0] - p[0], path[(i + 1) % path.length][1] - p[1]), 0);
          const size = Math.min(P.dtSize, Math.max(1.8, per / n * 0.55)), dr = P.dtDot;
          if (extra.length) g.layer('Details', () => g.polys(extra, { c: P.textCol, w: 0.35, cap: 'round', join: 'round' }));
          if (key) g.layer('Answer', () => g.poly(path, { c: KEYC, w: 0.5, join: 'round' }, true));
          // labels: outward from the picture, moved round if they would sit on a line, a dot or another label
          const segs = []; path.forEach((p, i) => { const q = path[(i + 1) % path.length]; segs.push([p[0], p[1], q[0], q[1]]); });
          extra.forEach(l => l.forEach((p, i) => { if (i) segs.push([l[i - 1][0], l[i - 1][1], p[0], p[1]]); }));
          const placed = [], hit = r => segs.some(sg => segHitsRect(sg[0], sg[1], sg[2], sg[3], r)) || dots.some(d => d[0] > r.x0 - dr && d[0] < r.x1 + dr && d[1] > r.y0 - dr && d[1] < r.y1 + dr) || placed.some(q => q.x0 < r.x1 && r.x0 < q.x1 && q.y0 < r.y1 && r.y0 < q.y1);
          g.layer('Dots', () => dots.forEach((d, i) => {
            const pv = dots[(i + n - 1) % n], nx0 = dots[(i + 1) % n]; let tx = nx0[0] - pv[0], ty = nx0[1] - pv[1]; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
            let nx = ty, ny = -tx; if (inPoly([d[0] + nx * 0.6, d[1] + ny * 0.6], path)) { nx = -nx; ny = -ny; }
            const t = lab(i), bs = i === 0 ? size * 1.1 : size, tw = g.textWidth(t, bs), hw = tw / 2 + 0.3, hh = bs * 0.4, rr = i === 0 ? dr * 2.6 : dr;
            let best = null;
            for (const dist of [1, 1.7, 2.6]) { for (const da of [0, 25, -25, 50, -50, 80, -80, 115, -115, 180]) {
              const a = da * DEG, ux = nx * Math.cos(a) - ny * Math.sin(a), uy = nx * Math.sin(a) + ny * Math.cos(a), off = (rr + 0.7 + Math.abs(ux) * hw + Math.abs(uy) * hh) * dist;
              const cx = d[0] + ux * off, cy = d[1] + uy * off, r = { x0: cx - hw, x1: cx + hw, y0: cy - hh, y1: cy + hh };
              if (!hit(r)) { best = { cx, cy, r }; break; } } if (best) break; }
            if (!best) { const off = rr + 0.7 + Math.abs(nx) * hw + Math.abs(ny) * hh, cx = d[0] + nx * off, cy = d[1] + ny * off; best = { cx, cy, r: { x0: cx - hw, x1: cx + hw, y0: cy - hh, y1: cy + hh } }; }
            placed.push(best.r);
            g.circle(d[0], d[1], dr, null, P.textCol);
            if (i === 0) g.circle(d[0], d[1], dr * 2.6, { c: ink(P), w: 0.4 });
            g.text(t, best.cx, best.cy, { size: bs, bold: i === 0, align: 'center', base: 'middle', c: i === 0 ? ink(P) : P.textCol });
          }));
          const last = lab(n - 1);
          return `${def.name}: ${n} dots, ${P.dtCount === 'abc' ? 'A to ' + last : lab(0) + ' to ' + last}${P.dtCount === 'abc' && P.dtN > 26 ? ' (letters stop at Z)' : ''}${ns > 1 ? `; puzzle ${local % ns + 1} of ${ns}` : ''}.`;
        }, { pages: P => dtList(P).length * (P.dtKey ? 2 : 1) });
    })();
