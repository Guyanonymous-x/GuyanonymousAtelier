    /**
     * V5.0: graphic organizers, assessment and planning sheets, and home–school forms (educator spec, section C).
     * Most are drawn by one small layout engine: labelled boxes with writing lines, picture boxes and arrows.
     */
    const ORG_CAT = 'Organizers, planning & forms';
    (() => {
      const listOf = s => String(s || '').split(/[,;\n]+/).map(t => t.trim()).filter(Boolean);
      const linesOf = s => String(s || '').split(/\n+/).map(t => t.trim()).filter(Boolean);
      const HEAD = def => [pText('sheetTitle', 'Title', def), pBool('nameLine', 'Name and date line', true)];
      const LINES = [pBool('showLines', 'Writing lines in the boxes', true), pLen('lineGap', 'Line spacing', 8, 4, 16, 0.5)];
      const ink = P => P.ink2 || '#3f75a6';
      function fitText(g, str, x, y, maxW, o) {
        let size = o.size || 3; while (size > 1.6 && g.textWidth(str, size) > maxW) size -= 0.1;
        g.text(str, x, y, Object.assign({}, o, { size }));
      }
      const wrap = I18N.wrapper(function (g, str, maxW, size) {
        const out = []; let cur = '';
        String(str || '').split(/\s+/).filter(Boolean).forEach(t => { const tryS = cur ? cur + ' ' + t : t; if (g.textWidth(tryS, size) > maxW && cur) { out.push(cur); cur = t; } else cur = tryS; });
        if (cur) out.push(cur); return out;
      }, 1);
      function para(g, P, str, x, y, maxW, size, o) {
        const L = wrap(g, str, maxW, size); L.forEach((l, i) => g.text(l, x, y + i * size * 1.4, Object.assign({ size, c: P.textCol }, o || {}))); return L.length * size * 1.4;
      }
      // name and date line, then the title; returns the area below
      function top(g, P, A) {
        let y = A.y;
        if (P.nameLine) {
          const w = A.w; g.text('Name:', A.x, y + 5, { size: 3, bold: true, c: P.textCol }); g.line(A.x + 12, y + 5.6, A.x + w * 0.62, y + 5.6, { c: P.ink, w: 0.2 });
          g.text('Date:', A.x + w * 0.66, y + 5, { size: 3, bold: true, c: P.textCol }); g.line(A.x + w * 0.66 + 11, y + 5.6, A.x + w, y + 5.6, { c: P.ink, w: 0.2 }); y += 8;
        }
        if (P.sheetTitle) { fitText(g, P.sheetTitle, A.x + A.w / 2, y + 6.5, A.w, { size: 5.5, bold: true, align: 'center', c: P.textCol }); y += 10; }
        return { x: A.x, y, w: A.w, h: A.y + A.h - y };
      }
      function writeLines(g, P, x, y, w, h, clip) {
        if (P.showLines === false) return;
        const gap = P.lineGap || 8;
        for (let yy = y + gap; yy <= y + h - 1.2; yy += gap) {
          let x0 = x + 2.5, x1 = x + w - 2.5;
          if (clip) { const c = clip(yy); if (!c) continue; x0 = Math.max(x0, c[0]); x1 = Math.min(x1, c[1]); }
          if (x1 - x0 > 4) g.line(x0, yy, x1, yy, { c: P.ink, w: 0.15 });
        }
      }
      function arrowHead(g, P, x, y, ang, s) {
        s = s || 2.4; const a = 0.45;
        g.poly([[x, y], [x - s * Math.cos(ang - a), y - s * Math.sin(ang - a)], [x - s * Math.cos(ang + a), y - s * Math.sin(ang + a)]], { c: ink(P), w: 0.3 }, true, ink(P));
      }
      function arrow(g, P, x1, y1, x2, y2) { g.line(x1, y1, x2, y2, { c: ink(P), w: 0.45 }); arrowHead(g, P, x2, y2, Math.atan2(y2 - y1, x2 - x1)); }
      function roundPts(x, y, w, h, r) {
        const pts = [], arc = (cx, cy, a0) => { for (let k = 0; k <= 6; k++) { const a = (a0 + k * 15) * Math.PI / 180; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
        arc(x + w - r, y + r, -90); arc(x + w - r, y + h - r, 0); arc(x + r, y + h - r, 90); arc(x + r, y + r, 180); return pts;
      }
      // one labelled box. b: { x, y, w, h, label, sub, shape: rect|round|ellipse|diamond|bunTop|bunBottom, draw, drawFrac, lines, num, center, tint }
      function box(g, P, b) {
        const o = { c: ink(P), w: 0.45 }, cx = b.x + b.w / 2, cy = b.y + b.h / 2;
        let clip = null;
        if (b.shape === 'ellipse') { g.ellipse(cx, cy, b.w / 2, b.h / 2, 0, o, b.tint || null); clip = yy => { const t = (yy - cy) / (b.h / 2); if (Math.abs(t) >= 0.92) return null; const hw = b.w / 2 * Math.sqrt(1 - t * t) - 3; return [cx - hw, cx + hw]; }; }
        else if (b.shape === 'diamond') g.poly([[cx, b.y], [b.x + b.w, cy], [cx, b.y + b.h], [b.x, cy]], o, true, b.tint || null);
        else if (b.shape === 'round') g.poly(roundPts(b.x, b.y, b.w, b.h, Math.min(5, b.h * 0.2)), o, true, b.tint || null);
        else if (b.shape === 'bunTop' || b.shape === 'bunBottom') {
          const r = Math.min(b.h * 0.6, b.w * 0.2), pts = [], top2 = b.shape === 'bunTop';
          const arcs = top2 ? [[b.x + r, b.y + r, 180, 270], [b.x + b.w - r, b.y + r, 270, 360]] : [[b.x + b.w - r, b.y + b.h - r, 0, 90], [b.x + r, b.y + b.h - r, 90, 180]];
          if (top2) { pts.push([b.x, b.y + b.h]); arcs.forEach(([ax, ay, a0, a1]) => { for (let k = 0; k <= 8; k++) { const a = (a0 + (a1 - a0) * k / 8) * Math.PI / 180; pts.push([ax + r * Math.cos(a), ay + r * Math.sin(a)]); } }); pts.push([b.x + b.w, b.y + b.h]); }
          else { pts.push([b.x + b.w, b.y]); arcs.forEach(([ax, ay, a0, a1]) => { for (let k = 0; k <= 8; k++) { const a = (a0 + (a1 - a0) * k / 8) * Math.PI / 180; pts.push([ax + r * Math.cos(a), ay + r * Math.sin(a)]); } }); pts.push([b.x, b.y]); }
          g.poly(pts, o, true, b.tint || null);
        }
        else { if (b.tint) g.fillRect(b.x, b.y, b.w, b.h, b.tint, 1); g.rect(b.x, b.y, b.w, b.h, o); }
        let y0 = b.y + 1.5;
        if (b.shape === 'ellipse' || b.shape === 'diamond') y0 = b.y + b.h * 0.22;
        const lx = b.center || b.shape === 'ellipse' || b.shape === 'diamond' ? cx : b.x + (b.num ? 10 : 2.5), al = b.center || b.shape === 'ellipse' || b.shape === 'diamond' ? 'center' : 'left';
        if (b.num) { g.circle(b.x + 5, b.y + 5, 3, { c: ink(P), w: 0.35 }); g.text(String(b.num), b.x + 5, b.y + 5, { size: 3.2, bold: true, align: 'center', base: 'middle', c: P.textCol }); }
        if (b.label) { fitText(g, b.label, lx, y0 + 4.2, b.w - (b.num ? 13 : 5), { size: Math.min(b.labelSize || 3.8, b.h * 0.3), bold: true, align: al, c: P.textCol }); y0 += 6.5; }
        if (b.sub) { const s = 2.7; y0 += para(g, P, b.sub, lx, y0 + 2.6, b.w - 6, s, { italic: true, align: al, c: '#666666' }); }
        if (b.num && !b.label) y0 = Math.max(y0, b.y + 9);
        if (b.draw) { const dh = (b.y + b.h - y0) * (b.drawFrac || 0.55); g.rect(b.x + 3, y0 + 1, b.w - 6, dh - 2, { c: P.ink, w: 0.25, dash: [1.5, 1] }); y0 += dh; }
        if (b.lines !== false && b.shape !== 'diamond') writeLines(g, P, b.x, y0 - (P.lineGap || 8) + 5, b.w, b.y + b.h - y0 + (P.lineGap || 8) - 5, clip);
        if (g.ex && b.ex !== false && b.shape !== 'diamond') { // V10: the finished example
          if (b.shape === 'ellipse' && !b.label) exampleLine(g, cx, cy + 1.4, b.w * 0.82, 4.2, 'center');
          else if (b.lines === false) exampleLine(g, lx + (b.label ? g.textWidth(b.label, 3.8) * 1.07 + 3 : 0), b.y + b.h - 4.2, b.x + b.w - 3 - lx - (b.label ? g.textWidth(b.label, 3.8) * 1.07 + 3 : 0), 4);
          else exampleIn(g, b.x + 3.5, y0 + 5, b.w - 7, b.y + b.h - 1.6, P.lineGap || 8, b.center);
        }
      }
      const headPrompt = s => { const i = s.indexOf(':'); return i < 0 ? [s.trim(), ''] : [s.slice(0, i).trim(), s.slice(i + 1).trim()]; };

      /* ---------- 340 KWL chart ---------- */
      const KWL = { kwl: 'K: What I know\nW: What I want to know\nL: What I learned', kwhl: 'K: What I know\nW: What I want to know\nH: How I will find out\nL: What I learned' };
      defTemplate(340, 'kwl-chart', 'KWL and KWHL charts', ORG_CAT,
        'Columns for what students Know, Want to know, (How they will find out) and Learned, under a topic line. Use your own headings for any column chart.',
        HEAD('KWL chart').concat([pSel('kwl', 'Columns', 'kwl', [['kwl', 'K-W-L'], ['kwhl', 'K-W-H-L'], ['own', 'My own headings']]),
          Object.assign(pText('kwlHeads', 'Headings (one per line, Heading: prompt)', 'Before: What I think\nDuring: What I notice\nAfter: What I know now'), { multi: true, on: P => P.kwl === 'own' }), pText('topicLabel', 'Topic line', 'Topic')], LINES),
        (g, P, A0) => {
          let A = top(g, P, A0);
          if (P.topicLabel) { g.text(P.topicLabel + ':', A.x, A.y + 4, { size: 3.4, bold: true, c: P.textCol }); g.line(A.x + g.textWidth(P.topicLabel + ':', 3.4) + 2, A.y + 4.6, A.x + A.w, A.y + 4.6, { c: P.ink, w: 0.2 }); if (g.ex) exampleLine(g, A.x + g.textWidth(P.topicLabel + ':', 3.4) + 5, A.y + 3.8, A.w * 0.7, 4); A = { x: A.x, y: A.y + 9, w: A.w, h: A.h - 9 }; }
          const heads = linesOf(P.kwl === 'own' ? P.kwlHeads : KWL[P.kwl]).map(headPrompt), n = Math.max(1, heads.length), cw = A.w / n;
          heads.forEach(([h, s], i) => box(g, P, { x: A.x + i * cw, y: A.y, w: cw, h: A.h, label: h, sub: s, center: true, labelSize: 6 }));
          return `${n} columns.`;
        }, { page: { orient: 'landscape' } });

      /* ---------- 341 T-chart ---------- */
      defTemplate(341, 't-chart', 'T-chart, pros and cons, compare', ORG_CAT,
        'Two or three columns under a heading bar: pros and cons, facts and opinions, “text says / I think”, before and after.',
        HEAD('T-chart').concat([pText('tHeads', 'Column headings', 'Pros, Cons'), pText('topicLabel', 'Topic line', 'Topic')], LINES),
        (g, P, A0) => {
          let A = top(g, P, A0);
          if (P.topicLabel) { g.text(P.topicLabel + ':', A.x, A.y + 4, { size: 3.4, bold: true, c: P.textCol }); g.line(A.x + g.textWidth(P.topicLabel + ':', 3.4) + 2, A.y + 4.6, A.x + A.w, A.y + 4.6, { c: P.ink, w: 0.2 }); if (g.ex) exampleLine(g, A.x + g.textWidth(P.topicLabel + ':', 3.4) + 5, A.y + 3.8, A.w * 0.7, 4); A = { x: A.x, y: A.y + 9, w: A.w, h: A.h - 9 }; }
          const heads = listOf(P.tHeads), n = Math.max(1, heads.length), cw = A.w / n, hh = 11;
          g.line(A.x, A.y + hh, A.x + A.w, A.y + hh, { c: ink(P), w: 0.8 });
          heads.forEach((h, i) => { fitText(g, h, A.x + (i + 0.5) * cw, A.y + 7.5, cw - 4, { size: 5.5, bold: true, align: 'center', c: P.textCol }); if (i) g.line(A.x + i * cw, A.y, A.x + i * cw, A.y + A.h, { c: ink(P), w: 0.8 }); writeLines(g, P, A.x + i * cw, A.y + hh, cw, A.h - hh); if (g.ex) exampleIn(g, A.x + i * cw + 4, A.y + hh + (P.lineGap || 8), cw - 8, A.y + A.h - 2, P.lineGap || 8); });
          return `${n} columns.`;
        });

      /* ---------- 342 story map ---------- */
      defTemplate(342, 'story-map', 'Story map', ORG_CAT,
        'Title and author, characters and setting, the problem, the main events in order and the solution, joined by arrows. Picture boxes can be added for younger writers.',
        HEAD('Story map').concat([pInt('events', 'Events', 3, 1, 6), pBool('pics', 'Picture boxes', false)], LINES),
        (g, P, A0) => {
          const A = top(g, P, A0), gap = 6, rows = 4, unit = (A.h - gap * rows) / (rows + 0.6), half = (A.w - gap) / 2;
          let y = A.y;
          box(g, P, { x: A.x, y, w: half, h: unit * 0.6, label: 'Title', lines: false }); box(g, P, { x: A.x + half + gap, y, w: half, h: unit * 0.6, label: 'Author', lines: false });
          g.line(A.x + 14, y + unit * 0.6 - 3, A.x + half - 3, y + unit * 0.6 - 3, { c: P.ink, w: 0.2 }); g.line(A.x + half + gap + 16, y + unit * 0.6 - 3, A.x + A.w - 3, y + unit * 0.6 - 3, { c: P.ink, w: 0.2 });
          y += unit * 0.6 + gap;
          box(g, P, { x: A.x, y, w: half, h: unit, label: 'Characters', draw: P.pics }); box(g, P, { x: A.x + half + gap, y, w: half, h: unit, label: 'Setting', sub: 'Where and when', draw: P.pics });
          arrow(g, P, A.x + A.w / 2, y + unit, A.x + A.w / 2, y + unit + gap); y += unit + gap;
          box(g, P, { x: A.x, y, w: A.w, h: unit, label: 'Problem', draw: P.pics, drawFrac: 0.4 }); arrow(g, P, A.x + A.w / 2, y + unit, A.x + A.w / 2, y + unit + gap); y += unit + gap;
          const n = P.events, ew = (A.w - gap * (n - 1)) / n;
          for (let i = 0; i < n; i++) { box(g, P, { x: A.x + i * (ew + gap), y, w: ew, h: unit, num: i + 1, label: 'Event', draw: P.pics }); if (i < n - 1) arrow(g, P, A.x + i * (ew + gap) + ew, y + unit / 2, A.x + (i + 1) * (ew + gap), y + unit / 2); }
          arrow(g, P, A.x + A.w / 2, y + unit, A.x + A.w / 2, y + unit + gap); y += unit + gap;
          box(g, P, { x: A.x, y, w: A.w, h: A.y + A.h - y, label: 'Solution', draw: P.pics, drawFrac: 0.4 });
          return `${n} events.`;
        });

      /* ---------- 343 beginning, middle, end ---------- */
      defTemplate(343, 'beginning-middle-end', 'Beginning, middle, end', ORG_CAT,
        'Three (or more) panels, each with a picture box above writing lines: retelling, narrative planning or a science sequence.',
        HEAD('Beginning, middle, end').concat([pText('panels', 'Panels', 'Beginning, Middle, End'), pBool('drawBox', 'Picture box in each panel', true), pBool('arrows', 'Arrows between panels', true)], LINES),
        (g, P, A0) => {
          const A = top(g, P, A0), heads = listOf(P.panels), n = Math.max(1, heads.length), gap = P.arrows ? 8 : 4, pw = (A.w - gap * (n - 1)) / n;
          heads.forEach((h, i) => { const x = A.x + i * (pw + gap); box(g, P, { x, y: A.y, w: pw, h: A.h, label: h, center: true, labelSize: 5, draw: P.drawBox, drawFrac: 0.5 }); if (P.arrows && i < n - 1) arrow(g, P, x + pw + 1, A.y + A.h * 0.3, x + pw + gap - 1, A.y + A.h * 0.3); });
          return `${n} panels.`;
        }, { page: { orient: 'landscape' } });

      /* ---------- 344 sequencing ---------- */
      defTemplate(344, 'sequencing', 'Sequencing: first, next, then, last', ORG_CAT,
        'Numbered panels joined by arrows for putting steps or events in order. Up to four panels go in one row; more wrap onto a second row.',
        HEAD('Sequencing').concat([pText('steps', 'Panel words', 'First, Next, Then, Last'), pBool('drawBox', 'Picture box in each panel', true)], LINES),
        (g, P, A0) => {
          const A = top(g, P, A0), heads = listOf(P.steps), n = Math.max(1, heads.length), perRow = n <= 4 ? n : Math.ceil(n / 2), rows = Math.ceil(n / perRow), gx = 8, gy = 8;
          const pw = (A.w - gx * (perRow - 1)) / perRow, ph = (A.h - gy * (rows - 1)) / rows;
          heads.forEach((h, i) => {
            const r = Math.floor(i / perRow), c = i % perRow, x = A.x + c * (pw + gx), y = A.y + r * (ph + gy);
            box(g, P, { x, y, w: pw, h: ph, num: i + 1, label: h, draw: P.drawBox, drawFrac: 0.5 });
            if (i < n - 1) { if (c < perRow - 1) arrow(g, P, x + pw + 1, y + ph * 0.3, x + pw + gx - 1, y + ph * 0.3); else arrow(g, P, x + pw / 2, y + ph + 1, A.x + pw / 2, y + ph + gy - 1); }
          });
          return `${n} steps.`;
        }, { page: { orient: 'landscape' } });

      /* ---------- 345 main idea and details ---------- */
      defTemplate(345, 'main-idea-table', 'Main idea and details (table)', ORG_CAT,
        'The main idea is the tabletop and the supporting details are the legs, with a conclusion line underneath.',
        HEAD('Main idea and details').concat([pInt('legs', 'Details (legs)', 3, 2, 5), pBool('concl', 'Conclusion box', true)], LINES),
        (g, P, A0) => {
          const A = top(g, P, A0), topH = A.h * 0.24, cH = P.concl ? A.h * 0.17 : 0, gap = 6, legH = A.h - topH - cH - (P.concl ? gap : 0) - 2, n = P.legs, lw = (A.w - gap * (n + 1)) / n;
          box(g, P, { x: A.x, y: A.y, w: A.w, h: topH, label: 'Main idea', tint: '#f3f6fa' });
          for (let i = 0; i < n; i++) box(g, P, { x: A.x + gap + i * (lw + gap), y: A.y + topH, w: lw, h: legH, label: `Detail ${i + 1}`, center: true });
          if (P.concl) box(g, P, { x: A.x, y: A.y + A.h - cH, w: A.w, h: cH, label: 'Conclusion' });
          return `${n} details.`;
        });

      /* ---------- 346 cause and effect ---------- */
      defTemplate(346, 'cause-effect', 'Cause and effect', ORG_CAT,
        'Rows of cause and effect boxes joined by arrows, or several causes leading to one effect.',
        HEAD('Cause and effect').concat([pInt('ceRows', 'Rows', 3, 1, 6), pSel('ceMode', 'Layout', 'pairs', [['pairs', 'A cause and an effect in each row'], ['many', 'Many causes, one effect'], ['chain', 'A chain: each effect causes the next']])], LINES),
        (g, P, A0) => {
          const A = top(g, P, A0), n = P.ceRows, gap = 6, gx = 16, bw = (A.w - gx) / 2;
          if (P.ceMode === 'many') {
            const bh = (A.h - gap * (n - 1)) / n, ex = A.x + bw + gx, eh = Math.min(A.h, Math.max(40, bh * 1.6)), ey = A.y + (A.h - eh) / 2;
            for (let i = 0; i < n; i++) { const y = A.y + i * (bh + gap); box(g, P, { x: A.x, y, w: bw, h: bh, label: 'Cause' }); arrow(g, P, A.x + bw + 1, y + bh / 2, ex - 1, ey + eh / 2); }
            box(g, P, { x: ex, y: ey, w: bw, h: eh, label: 'Effect', tint: '#f3f6fa' });
          } else if (P.ceMode === 'chain') {
            const m = n + 1, bh = (A.h - gap * (m - 1)) / m;
            for (let i = 0; i < m; i++) { const y = A.y + i * (bh + gap), x = A.x + (i % 2 ? A.w * 0.3 : 0); box(g, P, { x, y, w: A.w * 0.7, h: bh, label: i === 0 ? 'Cause' : i === m - 1 ? 'Effect' : 'Effect, which causes…' }); if (i < m - 1) arrow(g, P, x + A.w * 0.35 + (i % 2 ? -A.w * 0.1 : A.w * 0.1), y + bh + 0.5, x + A.w * 0.35 + (i % 2 ? -A.w * 0.1 : A.w * 0.1), y + bh + gap - 0.5); }
          } else {
            const bh = (A.h - gap * (n - 1)) / n;
            for (let i = 0; i < n; i++) { const y = A.y + i * (bh + gap); box(g, P, { x: A.x, y, w: bw, h: bh, label: 'Cause' }); box(g, P, { x: A.x + bw + gx, y, w: bw, h: bh, label: 'Effect' }); arrow(g, P, A.x + bw + 1, y + bh / 2, A.x + bw + gx - 1, y + bh / 2); }
          }
          return `${n} rows.`;
        });

      /* ---------- 347 concept web ---------- */
      defTemplate(347, 'concept-web', 'Concept web and bubble map', ORG_CAT,
        'A centre bubble with spokes out to idea bubbles, for brainstorming, describing words or vocabulary.',
        HEAD('Concept web').concat([pInt('spokes', 'Bubbles', 6, 3, 10), pText('centre', 'Centre word (blank to write in)', ''), pBool('webLines', 'Lines in the bubbles', true)]),
        (g, P, A0) => {
          const A = top(g, P, A0), n = P.spokes, cx = A.x + A.w / 2, cy = A.y + A.h / 2, R = Math.min(A.w, A.h) / 2, rx = Math.min(A.w * 0.17, R * 0.42), ry = rx * 0.62;
          const Q = Object.assign({}, P, { showLines: P.webLines, lineGap: Math.max(5, ry * 0.4) });
          for (let i = 0; i < n; i++) {
            const a = -Math.PI / 2 + i * 2 * Math.PI / n, px = cx + (A.w / 2 - rx - 1) * Math.cos(a), py = cy + (A.h / 2 - ry - 1) * Math.sin(a);
            const sx = cx + rx * 1.15 * Math.cos(a), sy = cy + ry * 1.15 * Math.sin(a), ex = px - rx * 0.95 * Math.cos(a), ey = py - ry * 0.95 * Math.sin(a);
            g.line(sx, sy, ex, ey, { c: ink(P), w: 0.45 });
            box(g, Q, { x: px - rx, y: py - ry, w: rx * 2, h: ry * 2, shape: 'ellipse' });
          }
          box(g, Object.assign({}, P, { showLines: false }), { x: cx - rx * 1.2, y: cy - ry * 1.2, w: rx * 2.4, h: ry * 2.4, shape: 'ellipse', tint: '#f3f6fa', lines: false });
          if (P.centre) fitText(g, P.centre, cx, cy, rx * 2.1, { size: 6, bold: true, align: 'center', base: 'middle', c: P.textCol });
          return `${n} bubbles.`;
        }, { page: { orient: 'landscape' } });

      /* ---------- 348 character traits ---------- */
      defTemplate(348, 'character-traits', 'Character traits map', ORG_CAT,
        'The character’s name and picture at the top, then a row for each trait with a box for the evidence from the text that shows it.',
        HEAD('Character traits').concat([pInt('traits', 'Traits', 4, 2, 6), pBool('portrait', 'Picture box for the character', true)], LINES),
        (g, P, A0) => {
          const A = top(g, P, A0), topH = P.portrait ? Math.min(45, A.h * 0.22) : 14, gap = 5, n = P.traits, rh = (A.h - topH - gap * n) / n, tw = A.w * 0.32;
          if (P.portrait) g.rect(A.x, A.y, topH * 0.85, topH, { c: P.ink, w: 0.25, dash: [1.5, 1] });
          const nx = A.x + (P.portrait ? topH * 0.85 + 5 : 0);
          box(g, P, { x: nx, y: A.y, w: A.x + A.w - nx, h: Math.min(topH, 18), label: 'Character', lines: false });
          g.line(nx + 24, A.y + Math.min(topH, 18) - 4, A.x + A.w - 3, A.y + Math.min(topH, 18) - 4, { c: P.ink, w: 0.2 });
          for (let i = 0; i < n; i++) { const y = A.y + topH + gap + i * (rh + gap); box(g, P, { x: A.x, y, w: tw, h: rh, label: 'Trait', lines: true }); box(g, P, { x: A.x + tw + 10, y, w: A.w - tw - 10, h: rh, label: 'Evidence from the text' }); arrow(g, P, A.x + tw + 1, y + rh / 2, A.x + tw + 9, y + rh / 2); }
          return `${n} traits.`;
        });

      /* ---------- 349 hamburger paragraph ---------- */
      defTemplate(349, 'hamburger-paragraph', 'Hamburger paragraph planner', ORG_CAT,
        'The top bun is the topic sentence, the fillings are the details and the bottom bun is the closing sentence.',
        HEAD('Hamburger paragraph').concat([pInt('fillings', 'Details (fillings)', 3, 1, 5), pBool('tintOn', 'Shade the bun and fillings', true)], LINES),
        (g, P, A0) => {
          const A = top(g, P, A0), n = P.fillings, gap = 4, bun = A.h * 0.2, fh = (A.h - 2 * bun - gap * (n + 1)) / n;
          box(g, P, { x: A.x, y: A.y, w: A.w, h: bun, shape: 'bunTop', label: 'Topic sentence', center: true, tint: P.tintOn ? '#f6ead2' : null });
          const tints = ['#e3f0d9', '#f7dcd6', '#fdf3cf', '#e3f0d9', '#f7dcd6'];
          for (let i = 0; i < n; i++) box(g, P, { x: A.x + 4, y: A.y + bun + gap + i * (fh + gap), w: A.w - 8, h: fh, shape: 'round', label: `Detail ${i + 1}`, center: true, tint: P.tintOn ? tints[i] : null });
          box(g, P, { x: A.x, y: A.y + A.h - bun, w: A.w, h: bun, shape: 'bunBottom', label: 'Closing sentence', center: true, tint: P.tintOn ? '#f6ead2' : null });
          return `${n} details.`;
        });

      /* ---------- stacked-box organizers ---------- */
      // each box is a line "Heading: prompt"; "*2" at the end makes it twice as tall, "[draw]" adds a picture box
      function defStack(n, id, name, desc, title, labels, opt) {
        opt = opt || {};
        const params = HEAD(title).concat([Object.assign(pText('boxes', 'Boxes (one per line: Heading: prompt; add *2 for a taller box, [draw] for a picture box)', labels), { multi: true }),
          pSel('stackCols', 'Columns', opt.cols || '1', [['1', '1'], ['2', '2']])], opt.portrait ? [pBool('portrait', 'Picture box at the top', true)] : [], LINES);
        defTemplate(n, id, name, ORG_CAT, desc, params, (g, P, A0) => {
          let A = top(g, P, A0);
          if (opt.portrait && P.portrait) { const ph = Math.min(60, A.h * 0.25), pw = ph * 0.82; g.rect(A.x + (A.w - pw) / 2, A.y, pw, ph, { c: P.ink, w: 0.3, dash: [1.5, 1] }); g.text(opt.portraitLabel || 'Picture', A.x + A.w / 2, A.y + ph + 4, { size: 2.8, italic: true, align: 'center', c: '#777777' }); A = { x: A.x, y: A.y + ph + 7, w: A.w, h: A.h - ph - 7 }; }
          const items = linesOf(P.boxes).map(s => { let wt = 1, draw = false; s = s.replace(/\s*\*\s*(\d+(\.\d+)?)\s*$/, (m, k) => { wt = +k; return ''; }).replace(/\s*\[draw\]\s*/i, () => { draw = true; return ' '; }).trim(); const [h, p] = headPrompt(s); return { h, p, wt, draw }; });
          if (!items.length) return 'Add some boxes.';
          const cols = +P.stackCols, gap = 4, colW = (A.w - gap * (cols - 1)) / cols, per = Math.ceil(items.length / cols);
          for (let c = 0; c < cols; c++) {
            const mine = items.slice(c * per, c * per + per), tw = mine.reduce((s, it) => s + it.wt, 0), unit = (A.h - gap * (mine.length - 1)) / Math.max(0.001, tw);
            let y = A.y; mine.forEach(it => { const h = unit * it.wt; box(g, P, { x: A.x + c * (colW + gap), y, w: colW, h, label: it.h, sub: it.p, draw: it.draw, drawFrac: 0.6 }); if (opt.extra) opt.extra(g, P, it, A.x + c * (colW + gap), y, colW, h); y += h + gap; });
          }
          return `${items.length} boxes.`;
        }, opt.page ? { page: opt.page } : undefined);
      }
      defStack(350, 'oreo-opinion', 'OREO opinion writing planner', 'Opinion, Reason, Examples, Opinion restated: four stacked boxes for planning an opinion paragraph or essay.', 'OREO opinion planner',
        'Opinion: What do I think?\nReason: Why do I think it?\nExamples: What shows that I am right? *1.6\nOpinion: Say it again in a new way.');
      defStack(351, 'essay-outline', 'Five-paragraph essay outline', 'An introduction with the hook and thesis, three body paragraphs each with a point and two pieces of evidence, and a conclusion.', 'Essay outline',
        'Introduction: Hook, then thesis statement *1.3\nBody paragraph 1: Point, evidence, evidence, explanation *1.4\nBody paragraph 2: Point, evidence, evidence, explanation *1.4\nBody paragraph 3: Point, evidence, evidence, explanation *1.4\nConclusion: Restate the thesis, sum up, final thought *1.2');
      defStack(352, 'claim-evidence-reasoning', 'Claim, evidence, reasoning (CER)', 'The question at the top, then boxes for the claim, the evidence and the reasoning that links them: for science and argument writing.', 'Claim, evidence, reasoning',
        'Question: *0.7\nClaim: My answer to the question\nEvidence: The data or facts that support my claim *1.5\nReasoning: Why the evidence supports the claim (the science or the rule) *1.5');
      defStack(353, 'somebody-wanted', 'Somebody, wanted, but, so, then', 'Five rows for summarising a story: who, what they wanted, the problem, what they did about it and how it ended.', 'Story summary',
        'Somebody: Who is the main character?\nWanted: What did they want?\nBut: What was the problem?\nSo: How did they try to solve it?\nThen: How did it end?');
      defStack(354, 'source-analysis', 'Primary-source and document analysis', 'Who, what, when, where, why and how boxes plus questions, for reading a document, photo or artefact closely.', 'Document analysis',
        'Who made it?\nWhat is it?\nWhen was it made?\nWhere was it made?\nWhy was it made?\nHow does it show its time?\nWhat I notice: *1.3\nQuestions I have: *1.3', { cols: '2' });
      defStack(355, 'biography-organizer', 'Biography research organizer', 'A portrait box, then boxes for when and where the person was born and lived, what they are known for, three facts and a quote.', 'Biography',
        'Name:\nBorn (when and where):\nLived (places and times):\nKnown for: *1.4\nThree facts: *1.6\nA quote by or about them:', { cols: '2', portrait: true, portraitLabel: 'Portrait' });
      defStack(366, 'daily-lesson-plan', 'Daily lesson plan', 'Objective, standards, materials, warm-up, the lesson, practice, assessment and notes. Change the boxes to match your own plan.', 'Lesson plan',
        'Date and class:  *0.5\nObjective:\nStandards:  *0.7\nMaterials:  *0.7\nWarm-up:\nLesson: *1.6\nPractice: *1.2\nAssessment:\nNotes and reflection:');
      defStack(370, 'all-about-me', 'All about me', 'A picture box for a self-portrait, then prompts with lines: for the first week of school or an interest survey.', 'All about me',
        'My name is:  *0.6\nMy birthday is:  *0.6\nPeople in my family:\nMy favourite things:\nI am good at:\nI want to learn:\nSomething special about me:', { portrait: true, portraitLabel: 'Draw yourself' });
      defStack(375, 'observation-journal', 'Observation journal page', 'Date and weather, a picture box with labels, then “I notice” and “I wonder”: for science walks and growing plants.', 'Observation journal',
        'Date, time and weather:  *0.5\nWhat I see: Draw and label it [draw] *2.4\nI notice:\nI wonder:');

      /* ---------- 356 lab report ---------- */
      defTemplate(356, 'lab-report', 'Lab report', ORG_CAT,
        'Question, hypothesis, materials, numbered procedure, a data table and the conclusion.',
        HEAD('Lab report').concat([pInt('steps', 'Procedure steps', 5, 2, 10), pInt('dRows', 'Data table rows', 5, 2, 12), pText('dCols', 'Data table columns', 'Trial, Measurement, Notes')], LINES),
        (g, P, A0) => {
          const A = top(g, P, A0), gap = 3, q = A.h * 0.09, hyp = A.h * 0.11, cols = listOf(P.dCols), dH = Math.min(A.h * 0.28, (P.dRows + 1) * 8);
          let y = A.y; const half = (A.w - gap) / 2;
          box(g, P, { x: A.x, y, w: A.w, h: q, label: 'Question' }); y += q + gap;
          box(g, P, { x: A.x, y, w: A.w, h: hyp, label: 'Hypothesis', sub: 'If …, then …, because …' }); y += hyp + gap;
          const procH = A.h - (y - A.y) - dH - A.h * 0.14 - gap * 3 - 5;
          box(g, P, { x: A.x, y, w: half, h: procH, label: 'Materials' });
          box(g, P, { x: A.x + half + gap, y, w: half, h: procH, label: 'Procedure', lines: false, ex: false });
          const sh = (procH - 9) / P.steps;
          for (let i = 0; i < P.steps; i++) { const sy = y + 9 + (i + 1) * sh - 1.5; g.text(`${i + 1}.`, A.x + half + gap + 3, sy - 0.6, { size: 3, c: P.textCol }); g.line(A.x + half + gap + 8, sy, A.x + A.w - 3, sy, { c: P.ink, w: 0.15 }); if (g.ex) exampleLine(g, A.x + half + gap + 9, sy - 1.1, half - 13, 3.6); }
          y += procH + gap;
          g.text('Data', A.x, y + 3.5, { size: 3.8, bold: true, c: P.textCol }); y += 5;
          const rh = dH / (P.dRows + 1), cw = A.w / Math.max(1, cols.length);
          g.fillRect(A.x, y, A.w, rh, '#eef2f6', 1);
          for (let r = 0; r <= P.dRows + 1; r++) g.line(A.x, y + r * rh, A.x + A.w, y + r * rh, { c: r === 0 || r === P.dRows + 1 ? ink(P) : P.ink, w: r === 1 ? 0.45 : 0.2 });
          cols.forEach((c, i) => { fitText(g, c, A.x + (i + 0.5) * cw, y + rh * 0.65, cw - 2, { size: Math.min(3.4, rh * 0.5), bold: true, align: 'center', c: P.textCol }); g.line(A.x + i * cw, y, A.x + i * cw, y + dH, { c: P.ink, w: 0.2 }); });
          g.line(A.x + A.w, y, A.x + A.w, y + dH, { c: P.ink, w: 0.2 });
          if (g.ex) for (let r = 1; r <= P.dRows; r++) for (let i = 0; i < 3; i++) exampleLine(g, A.x + i * cw + 2, y + (r + 0.68) * rh, cw - 4, 3.6);
          y += dH + gap;
          box(g, P, { x: A.x, y, w: A.w, h: A.y + A.h - y, label: 'Conclusion', sub: 'Was my hypothesis right? What did I learn?' });
          return `${P.steps} steps, ${P.dRows} data rows.`;
        });

      /* ---------- 357 cycle diagram ---------- */
      defTemplate(357, 'cycle-diagram', 'Cycle diagram (life cycle, water cycle)', ORG_CAT,
        'Stage boxes round a circle joined by curved arrows, each with a picture box and a line for its name.',
        HEAD('Cycle').concat([pInt('stages', 'Stages', 4, 3, 8), pText('stageNames', 'Stage names (blank to write in)', ''), pBool('drawBox', 'Picture box in each stage', true), pText('centreWord', 'Word in the middle', '')]),
        (g, P, A0) => {
          const A = top(g, P, A0), n = P.stages, names = listOf(P.stageNames), cx = A.x + A.w / 2, cy = A.y + A.h / 2;
          const bw = Math.min(A.w * 0.3, 70), bh = Math.min(A.h * 0.28, 58), Rx = A.w / 2 - bw / 2 - 1, Ry = A.h / 2 - bh / 2 - 1;
          const ang = i => -Math.PI / 2 + i * 2 * Math.PI / n;
          const boxes = Array.from({ length: n }, (_, i) => [cx + Rx * Math.cos(ang(i)) - bw / 2 - 2.5, cy + Ry * Math.sin(ang(i)) - bh / 2 - 2.5, bw + 5, bh + 5]);
          const inside = ([px, py]) => boxes.some(([bx, by, bw2, bh2]) => px > bx && px < bx + bw2 && py > by && py < by + bh2);
          for (let i = 0; i < n; i++) {
            const pts = []; for (let k = 0; k <= 120; k++) { const a = ang(i) + (ang(i + 1) - ang(i)) * k / 120, p = [cx + Rx * Math.cos(a), cy + Ry * Math.sin(a)]; if (!inside(p)) pts.push(p); }
            if (pts.length > 3) { g.poly(pts, { c: ink(P), w: 0.5 }, false); const q = pts[pts.length - 1], p = pts[pts.length - 3]; arrowHead(g, P, q[0], q[1], Math.atan2(q[1] - p[1], q[0] - p[0]), 3); }
          }
          for (let i = 0; i < n; i++) {
            const x = cx + Rx * Math.cos(ang(i)) - bw / 2, y = cy + Ry * Math.sin(ang(i)) - bh / 2;
            box(g, Object.assign({}, P, { showLines: false }), { x, y, w: bw, h: bh, num: i + 1, draw: P.drawBox, drawFrac: 0.72, lines: false, tint: '#ffffff', ex: false });
            if (names[i]) fitText(g, names[i], x + bw / 2, y + bh - 3.5, bw - 6, { size: 3.6, bold: true, align: 'center', c: P.textCol }); else { g.line(x + 4, y + bh - 3, x + bw - 4, y + bh - 3, { c: P.ink, w: 0.2 }); if (g.ex) exampleLine(g, x + bw / 2, y + bh - 4, bw - 8, 4, 'center'); }
          }
          if (P.centreWord) fitText(g, P.centreWord, cx, cy, Rx, { size: 6, bold: true, align: 'center', base: 'middle', c: P.textCol });
          return `${n} stages.`;
        }, { page: { orient: 'landscape' } });

      /* ---------- 358 flowchart ---------- */
      defTemplate(358, 'flowchart', 'Flowchart and process steps', ORG_CAT,
        'Numbered step boxes joined by arrows, from Start to End, with an optional decision diamond (yes or no). Long processes snake into two columns.',
        HEAD('Process steps').concat([pInt('steps', 'Steps', 5, 2, 12), pBool('startEnd', 'Start and End ovals', true), pInt('decision', 'Decision diamond after step (0 = none)', 0, 0, 11)], LINES),
        (g, P, A0) => {
          const A = top(g, P, A0), items = [];
          if (P.startEnd) items.push({ t: 'Start', oval: true });
          for (let i = 1; i <= P.steps; i++) { items.push({ num: i }); if (P.decision === i) items.push({ diamond: true }); }
          if (P.startEnd) items.push({ t: 'End', oval: true });
          const cols = items.length > 7 ? 2 : 1, per = Math.ceil(items.length / cols), gap = 7, colW = cols === 2 ? (A.w - 20) / 2 : A.w * 0.7, mT = cols === 2 ? 6 : 0, h = (A.h - 2 * mT - gap * (per - 1)) / per;
          const pos = items.map((it, i) => { const c = Math.floor(i / per), r = i % per; return { x: A.x + (cols === 2 ? c * (colW + 20) : (A.w - colW) / 2), y: A.y + mT + r * (h + gap), c, r }; });
          items.forEach((it, i) => {
            const { x, y } = pos[i], hh = it.oval ? Math.min(h, 12) : h, yy = y + (h - hh) / 2;
            if (it.oval) { box(g, P, { x: x + colW * 0.25, y: yy, w: colW * 0.5, h: hh, shape: 'ellipse', lines: false }); g.text(it.t, x + colW / 2, yy + hh / 2, { size: 4, bold: true, align: 'center', base: 'middle', c: P.textCol }); }
            else if (it.diamond) { box(g, P, { x: x + colW * 0.2, y, w: colW * 0.6, h, shape: 'diamond', lines: false }); g.text('Yes or no?', x + colW / 2, y + h / 2, { size: 3, italic: true, align: 'center', base: 'middle', c: '#777777' }); g.text('no →', x + colW * 0.82, y + h / 2 - 1.5, { size: 3, c: P.textCol }); g.text('yes ↓', x + colW / 2 + 2, y + h + 4, { size: 3, c: P.textCol }); }
            else box(g, P, { x, y, w: colW, h, num: it.num });
            if (i < items.length - 1) {
              const nx = pos[i + 1];
              if (nx.c === pos[i].c) arrow(g, P, x + colW / 2, y + h - (it.oval ? (h - hh) / 2 : 0) + 0.5, nx.x + colW / 2, nx.y + (items[i + 1].oval ? (h - Math.min(h, 12)) / 2 : 0) - 0.5);
              else { const mx = x + colW + 10; g.line(x + colW / 2, y + h + 1, x + colW / 2, y + h + 3.5, { c: ink(P), w: 0.45 }); g.line(x + colW / 2, y + h + 3.5, mx, y + h + 3.5, { c: ink(P), w: 0.45 }); g.line(mx, y + h + 3.5, mx, A.y + 2, { c: ink(P), w: 0.45 }); g.line(mx, A.y + 2, nx.x + colW / 2, A.y + 2, { c: ink(P), w: 0.45 }); arrowHead(g, P, nx.x + colW / 2, nx.y - 0.5, Math.PI / 2); g.line(nx.x + colW / 2, A.y + 2, nx.x + colW / 2, nx.y - 0.5, { c: ink(P), w: 0.45 }); }
            }
          });
          return `${P.steps} steps.`;
        });

      /* ---------- 359 exit tickets ---------- */
      defTemplate(359, 'exit-tickets', 'Exit tickets (3-2-1 and own prompts)', ORG_CAT,
        'Two, four or six tickets to a page. The 3-2-1 ticket asks for three things learned, two interesting things and one question; or type your own prompts.',
        [pSel('etMode', 'Ticket', '321', [['321', '3-2-1'], ['own', 'My own prompts']]), Object.assign(pText('etPrompts', 'Prompts (one per line; end with *2 for two lines)', 'Today I learned: *2\nI am still wondering:'), { multi: true, on: P => P.etMode === 'own' }),
          pSel('etPer', 'Tickets per page', '4', [['2', '2'], ['4', '4'], ['6', '6']]), pText('etTitle', 'Ticket title', 'Exit ticket')],
        (g, P, A) => {
          const per = +P.etPer, cols = per === 2 ? 1 : 2, rows = per / cols, cw = A.w / cols, ch = A.h / rows;
          const prompts = P.etMode === '321' ? [['3', 'things I learned', 3], ['2', 'things I found interesting', 2], ['1', 'question I still have', 1]] : linesOf(P.etPrompts).map(s => { let k = 1; s = s.replace(/\s*\*\s*(\d+)\s*$/, (m, d) => { k = +d; return ''; }); return ['', s, k]; });
          const segs = [];
          for (let t = 0; t < per; t++) {
            const x = A.x + (t % cols) * cw, y = A.y + Math.floor(t / cols) * ch, w = cw - 6, x0 = x + 3; let yy = y + 4;
            if (t % cols) segs.push([x, y, x, y + ch]); if (Math.floor(t / cols)) segs.push([x, y, x + cw, y]);
            g.text(P.etTitle || '', x0, yy + 4, { size: 4.2, bold: true, c: P.textCol }); g.text('Name:', x0 + w * 0.5, yy + 4, { size: 2.8, c: P.textCol }); g.line(x0 + w * 0.5 + 10, yy + 4.5, x0 + w, yy + 4.5, { c: P.ink, w: 0.2 }); yy += 9;
            const total = prompts.reduce((s, p) => s + p[2] + 0.9, 0), lh = Math.min(13, (y + ch - 4 - yy) / total);
            prompts.forEach(([big, txt, k]) => {
              if (big) { g.text(big, x0 + 1, yy + lh * 0.75, { size: lh * 0.85, bold: true, c: ink(P) }); }
              fitText(g, txt, x0 + (big ? 7 : 0), yy + lh * 0.65, w - (big ? 7 : 0), { size: Math.min(3.2, lh * 0.5), bold: !big, c: P.textCol }); yy += lh * 0.9;
              for (let l = 0; l < k; l++) { yy += lh; g.line(x0 + (big ? 7 : 0), yy, x0 + w, yy, { c: P.ink, w: 0.15 }); }
            });
          }
          if (segs.length) g.lines(segs, { c: '#888888', w: 0.25, dash: [2, 1.5] });
          return `${per} tickets a page.`;
        });

      /* ---------- 360 rubric ---------- */
      defTemplate(360, 'rubric', 'Rubric grid', ORG_CAT,
        'Criteria down the side and levels across the top, with room to describe each level, a points column and a total.',
        HEAD('Rubric').concat([Object.assign(pText('criteria', 'Criteria (one per line)', 'Ideas and content\nOrganisation\nVoice and word choice\nConventions'), { multi: true }),
          pText('levels', 'Levels (left to right)', 'Beginning (1), Developing (2), Proficient (3), Exemplary (4)'), pBool('points', 'Points column and total', true), pBool('describe', 'Lines in each cell', false), pLen('lineGap', 'Line spacing', 6, 4, 12, 0.5)]),
        (g, P, A0) => {
          const A = top(g, P, A0), cr = linesOf(P.criteria), lv = listOf(P.levels), hh = 10, tot = P.points ? 10 : 0, rh = (A.h - hh - tot) / Math.max(1, cr.length);
          const cols = [{ t: 'Criteria', w: 1.3 }].concat(lv.map(t => ({ t, w: 1 }))).concat(P.points ? [{ t: 'Points', w: 0.5 }] : []), tw = cols.reduce((s, c) => s + c.w, 0);
          let x = A.x; const xs = cols.map(c => { const r = [x, A.w * c.w / tw]; x += r[1]; return r; });
          g.fillRect(A.x, A.y, A.w, hh, '#eef2f6', 1);
          xs.forEach(([cx, cw], i) => { fitText(g, cols[i].t, cx + cw / 2, A.y + 6.3, cw - 2, { size: 3.4, bold: true, align: 'center', c: P.textCol }); });
          cr.forEach((c, r) => { const y = A.y + hh + r * rh; para(g, P, c, xs[0][0] + 2, y + 4.5, xs[0][1] - 4, 3.3, { bold: true }); if (P.describe) for (let k = 1; k < xs.length - (P.points ? 1 : 0); k++) writeLines(g, Object.assign({}, P, { showLines: true }), xs[k][0], y, xs[k][1], rh); });
          for (let r = 0; r <= cr.length; r++) g.line(A.x, A.y + hh + r * rh, A.x + A.w, A.y + hh + r * rh, { c: r ? P.ink : ink(P), w: r ? 0.25 : 0.5 });
          g.rect(A.x, A.y, A.w, hh + cr.length * rh, { c: ink(P), w: 0.5 });
          xs.slice(1).forEach(([cx]) => g.line(cx, A.y, cx, A.y + hh + cr.length * rh, { c: P.ink, w: 0.25 }));
          if (P.points) { const [px, pw] = xs[xs.length - 1], y = A.y + hh + cr.length * rh; g.rect(px, y, pw, tot, { c: ink(P), w: 0.5 }); g.text('Total:', px - 2, y + 6.5, { size: 3.6, bold: true, align: 'right', c: P.textCol }); }
          return `${cr.length} criteria, ${lv.length} levels.`;
        }, { page: { orient: 'landscape' } });

      /* ---------- 361 single-point rubric ---------- */
      defTemplate(361, 'single-point-rubric', 'Single-point rubric', ORG_CAT,
        'The criteria in the middle column, with space on the left for what needs work and on the right for evidence of going beyond.',
        HEAD('Single-point rubric').concat([Object.assign(pText('criteria', 'Criteria (one per line)', 'Clear main idea\nDetails support the main idea\nOrganised with a beginning, middle and end\nCorrect capitals and punctuation\nNeat and complete'), { multi: true }),
          pText('spHeads', 'Column headings', 'Needs work, Criteria, Going beyond')], LINES),
        (g, P, A0) => {
          const A = top(g, P, A0), cr = linesOf(P.criteria), hd = listOf(P.spHeads), hh = 10, rh = (A.h - hh) / Math.max(1, cr.length), w0 = A.w * 0.32, w1 = A.w * 0.36;
          const xs = [[A.x, w0], [A.x + w0, w1], [A.x + w0 + w1, A.w - w0 - w1]];
          g.fillRect(A.x, A.y, A.w, hh, '#eef2f6', 1); g.fillRect(xs[1][0], A.y + hh, w1, A.h - hh, '#f7f9fb', 1);
          xs.forEach(([x, w], i) => fitText(g, hd[i] || '', x + w / 2, A.y + 6.5, w - 2, { size: 3.8, bold: true, align: 'center', c: P.textCol }));
          cr.forEach((c, r) => { const y = A.y + hh + r * rh; para(g, P, c, xs[1][0] + 3, y + 5, w1 - 6, 3.4); writeLines(g, P, xs[0][0], y, w0, rh); writeLines(g, P, xs[2][0], y, xs[2][1], rh); g.line(A.x, y, A.x + A.w, y, { c: r ? P.ink : ink(P), w: r ? 0.25 : 0.5 }); });
          g.rect(A.x, A.y, A.w, A.h, { c: ink(P), w: 0.5 }); xs.slice(1).forEach(([x]) => g.line(x, A.y, x, A.y + A.h, { c: ink(P), w: 0.35 }));
          return `${cr.length} criteria.`;
        });

      /* ---------- 362 answer bubble sheet ---------- */
      defTemplate(362, 'bubble-sheet', 'Answer bubble sheet', ORG_CAT,
        'Numbered rows of A to D (or A to E, or true and false) bubbles in columns, with name, class and score boxes. Make a filled-in copy as a key by hand.',
        [pInt('questions', 'Questions', 25, 5, 100), pSel('opts', 'Choices', 'ABCD', [['ABCD', 'A B C D'], ['ABCDE', 'A B C D E'], ['TF', 'True / False'], ['YN', 'Yes / No']]), pInt('bsCols', 'Columns (0 = automatic)', 0, 0, 5), pText('sheetTitle', 'Title', 'Answer sheet')],
        (g, P, A0) => {
          let y = A0.y; const A = A0;
          g.text(P.sheetTitle || '', A.x, y + 6, { size: 5.5, bold: true, c: P.textCol });
          [['Name', 0, 0.55], ['Class', 0.58, 0.78], ['Date', 0.8, 1]].forEach(([t, a, b]) => { g.text(t + ':', A.x + A.w * a, y + 14, { size: 3, bold: true, c: P.textCol }); g.line(A.x + A.w * a + 11, y + 14.6, A.x + A.w * b - 2, y + 14.6, { c: P.ink, w: 0.2 }); });
          g.rect(A.x + A.w - 32, y, 32, 9, { c: ink(P), w: 0.4 }); g.text('Score', A.x + A.w - 30, y + 5.8, { size: 3, bold: true, c: P.textCol }); g.text('/ ' + P.questions, A.x + A.w - 2, y + 5.8, { size: 3, align: 'right', c: P.textCol });
          y += 22;
          const ch = P.opts === 'TF' ? (langNow() === 'en' ? ['T', 'F'] : ['V', 'F']) : P.opts === 'YN' ? ({ fr: ['O', 'N'], es: ['S', 'N'] })[langNow()] || ['Y', 'N'] : P.opts.split(''), H = A.y + A.h - y, n = P.questions;
          const rowH = 7.5, maxRows = Math.max(1, Math.floor(H / rowH)), cols = P.bsCols || Math.max(n > 20 ? 2 : 1, Math.min(5, Math.ceil(n / maxRows))), per = Math.ceil(n / cols), rh = Math.min(rowH * 1.3, H / per), cw = A.w / cols, r = Math.min(rh * 0.36, 2.8);
          for (let q = 0; q < n; q++) {
            const c = Math.floor(q / per), row = q % per, x = A.x + c * cw, yy = y + row * rh + rh / 2;
            if (row % 5 === 4 && row < per - 1) g.line(x + 1, yy + rh / 2, x + cw - 4, yy + rh / 2, { c: '#dddddd', w: 0.2 });
            g.text(`${q + 1}.`, x + 8, yy, { size: Math.min(3.4, rh * 0.5), align: 'right', base: 'middle', bold: true, c: P.textCol });
            ch.forEach((l, k) => { const bx = x + 13 + k * (r * 2 + 2.6); g.circle(bx, yy, r, { c: ink(P), w: 0.3 }); g.text(l, bx, yy + 0.1, { size: r * 1.05, align: 'center', base: 'middle', c: '#888888' }); });
          }
          return `${n} questions in ${cols} columns.`;
        });

      /* ---------- 363 I can self-assessment ---------- */
      function face(g, P, x, y, r, mood) {
        g.circle(x, y, r, { c: ink(P), w: 0.35 }); g.circle(x - r * 0.35, y - r * 0.25, r * 0.08, { c: ink(P), w: 0.3 }, ink(P)); g.circle(x + r * 0.35, y - r * 0.25, r * 0.08, { c: ink(P), w: 0.3 }, ink(P));
        if (mood === 0) g.line(x - r * 0.4, y + r * 0.35, x + r * 0.4, y + r * 0.35, { c: ink(P), w: 0.35 });
        else { const pts = []; for (let k = 0; k <= 12; k++) { const t = -0.5 + k / 12, px = x + t * r * 0.9; pts.push([px, y + r * 0.3 + mood * (r * 0.28 - (t * t) * r * 1.1)]); } g.poly(pts, { c: ink(P), w: 0.35 }, false); }
      }
      defTemplate(363, 'i-can-checklist', '“I can” self-assessment', ORG_CAT,
        'A list of “I can” statements with faces, a 1 to 4 scale or tick boxes for students to rate themselves, and a line for a goal.',
        HEAD('How am I doing?').concat([Object.assign(pText('statements', 'Statements (one per line)', 'I can find the main idea of a paragraph.\nI can use details to support my answer.\nI can explain what a new word means from the text.\nI can retell a story in order.'), { multi: true }),
          pSel('scale', 'Scale', 'faces', [['faces', 'Three faces'], ['four', '1 to 4'], ['ticks', 'Yes / Not yet tick boxes'], ['words', 'I need help / Getting there / I’ve got it']]), pBool('goal', 'Goal line at the bottom', true)]),
        (g, P, A0) => {
          const A = top(g, P, A0), st = linesOf(P.statements), sw = P.scale === 'words' ? A.w * 0.45 : P.scale === 'four' ? A.w * 0.34 : A.w * 0.3, gh = P.goal ? 22 : 0, hh = 8, rh = Math.min(26, (A.h - gh - hh) / Math.max(1, st.length)), x1 = A.x + A.w - sw;
          const heads = P.scale === 'faces' ? ['', '', ''] : P.scale === 'four' ? ['1', '2', '3', '4'] : P.scale === 'ticks' ? ['Yes', 'Not yet'] : ['I need help', 'Getting there', 'I’ve got it'];
          const cw = sw / heads.length;
          heads.forEach((h, k) => { const cx = x1 + (k + 0.5) * cw; if (P.scale === 'faces') face(g, P, cx, A.y + 3, 3.2, k - 1); else fitText(g, h, cx, A.y + 5, cw - 1, { size: 3.4, bold: true, align: 'center', c: P.textCol }); });
          st.forEach((s, i) => {
            const y = A.y + hh + i * rh; g.line(A.x, y, A.x + A.w, y, { c: '#cccccc', w: 0.2 });
            const L = wrap(g, s, x1 - A.x - 4, 3.8); L.forEach((l, k) => g.text(l, A.x + 1, y + rh / 2 + (k - (L.length - 1) / 2) * 5.2, { size: 3.8, base: 'middle', c: P.textCol }));
            heads.forEach((h, k) => { const cx = x1 + (k + 0.5) * cw, cy = y + rh / 2, r = Math.min(rh * 0.3, 5.5); if (P.scale === 'faces') face(g, P, cx, cy, r, k - 1); else if (P.scale === 'ticks') g.rect(cx - r * 0.7, cy - r * 0.7, r * 1.4, r * 1.4, { c: ink(P), w: 0.35 }); else g.circle(cx, cy, r * 0.7, { c: ink(P), w: 0.35 }); });
          });
          if (P.goal) { const y = A.y + A.h - gh + 6; g.text('My next goal:', A.x, y, { size: 3.6, bold: true, c: P.textCol }); g.line(A.x + 25, y + 0.6, A.x + A.w, y + 0.6, { c: P.ink, w: 0.2 }); g.line(A.x, y + 9, A.x + A.w, y + 9, { c: P.ink, w: 0.2 }); }
          return `${st.length} statements.`;
        });

      /* ---------- 364 two stars and a wish ---------- */
      function star(g, P, x, y, r, fill) { g.poly(Array.from({ length: 10 }, (_, k) => { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * 0.45 : r; return [x + q * Math.cos(a), y + q * Math.sin(a)]; }), { c: ink(P), w: 0.3 }, true, fill || null); }
      defTemplate(364, 'stars-and-wish', 'Two stars and a wish (peer feedback)', ORG_CAT,
        'Feedback cards with two stars for things done well and a wish for something to improve, with “for” and “from” lines.',
        [pSel('swPer', 'Cards per page', '4', [['2', '2'], ['4', '4'], ['6', '6']]), pText('swTitle', 'Card title', 'Two stars and a wish'), pText('starWord', 'Star prompt', 'I liked…'), pText('wishWord', 'Wish prompt', 'I wish…'), pLen('lineGap', 'Line spacing', 7, 4, 14, 0.5)],
        (g, P, A) => {
          const per = +P.swPer, cols = per === 2 ? 1 : 2, rows = per / cols, cw = A.w / cols, ch = A.h / rows, segs = [];
          for (let t = 0; t < per; t++) {
            const x = A.x + (t % cols) * cw + 3, y = A.y + Math.floor(t / cols) * ch + 3, w = cw - 6, h = ch - 6;
            if (t % cols) segs.push([x - 3, y - 3, x - 3, y - 3 + ch]); if (Math.floor(t / cols)) segs.push([x - 3, y - 3, x - 3 + cw, y - 3]);
            fitText(g, P.swTitle || '', x + w / 2, y + 5, w, { size: 4.4, bold: true, align: 'center', c: P.textCol });
            g.text('For:', x, y + 11, { size: 2.8, c: P.textCol }); g.line(x + 7, y + 11.5, x + w * 0.48, y + 11.5, { c: P.ink, w: 0.2 }); g.text('From:', x + w * 0.52, y + 11, { size: 2.8, c: P.textCol }); g.line(x + w * 0.52 + 9, y + 11.5, x + w, y + 11.5, { c: P.ink, w: 0.2 });
            const sh = (h - 15) / 3;
            for (let k = 0; k < 3; k++) {
              const yy = y + 15 + k * sh, r = Math.min(5, sh * 0.2);
              if (k < 2) star(g, P, x + r + 0.5, yy + r + 1, r, '#fdf3cf'); else { g.circle(x + r + 0.5, yy + r + 1, r * 0.8, { c: ink(P), w: 0.3 }, '#e8f0fa'); g.line(x + r * 1.1, yy + r * 1.6, x + r * 2.6, yy + r * 3.4, { c: ink(P), w: 0.35 }); }
              g.text(k < 2 ? P.starWord : P.wishWord, x + r * 2 + 3, yy + r + 2, { size: 3.2, italic: true, c: P.textCol });
              for (let l = yy + r * 2 + P.lineGap * 0.6; l < yy + sh - 1; l += P.lineGap) g.line(x + r * 2 + 3, l, x + w, l, { c: P.ink, w: 0.15 });
            }
          }
          if (segs.length) g.lines(segs, { c: '#888888', w: 0.25, dash: [2, 1.5] });
          return `${per} cards a page.`;
        });

      /* ---------- 365 weekly lesson plan ---------- */
      defTemplate(365, 'weekly-lesson-plan', 'Weekly lesson plan', ORG_CAT,
        'Days across the top and periods or subjects down the side, with a “week of” line and a notes row.',
        [pText('sheetTitle', 'Title', 'Weekly plan'), pText('days', 'Days', 'Monday, Tuesday, Wednesday, Thursday, Friday'), Object.assign(pText('periods', 'Periods or subjects (one per line; add a time if you like)', 'Morning meeting\nReading\nWriting\nMaths\nLunch\nScience / Social studies\nSpecials'), { multi: true }),
          pBool('shadeBreaks', 'Shade rows named lunch, break or recess', true), pBool('notesRow', 'Notes row', true)],
        (g, P, A) => {
          const days = listOf(P.days), per = linesOf(P.periods).concat(P.notesRow ? ['Notes'] : []), hh = 9;
          g.text(P.sheetTitle || '', A.x, A.y + 6, { size: 5.5, bold: true, c: P.textCol }); g.text('Week of:', A.x + A.w * 0.55, A.y + 6, { size: 3.4, bold: true, c: P.textCol }); g.line(A.x + A.w * 0.55 + 16, A.y + 6.6, A.x + A.w, A.y + 6.6, { c: P.ink, w: 0.2 });
          const y0 = A.y + 11, H = A.h - 11, lw = Math.min(38, A.w * 0.16), cw = (A.w - lw) / Math.max(1, days.length), rh = (H - hh) / Math.max(1, per.length);
          g.fillRect(A.x, y0, A.w, hh, '#eef2f6', 1);
          days.forEach((d, i) => fitText(g, d, A.x + lw + (i + 0.5) * cw, y0 + 6, cw - 2, { size: 3.6, bold: true, align: 'center', c: P.textCol }));
          per.forEach((p, r) => { const y = y0 + hh + r * rh; if (P.shadeBreaks && /lunch|break|recess|playtime|d[îi]ner|r[ée]cr[ée]|pause|almuerzo|recreo|descanso/i.test(p)) g.fillRect(A.x + lw, y, A.w - lw, rh, '#f2f2f2', 1); para(g, P, p, A.x + 2, y + 4.5, lw - 4, 3.2, { bold: true }); g.line(A.x, y, A.x + A.w, y, { c: r ? P.ink : ink(P), w: r ? 0.25 : 0.5 }); });
          g.rect(A.x, y0, A.w, H, { c: ink(P), w: 0.5 }); g.line(A.x + lw, y0, A.x + lw, y0 + H, { c: ink(P), w: 0.5 });
          days.forEach((_, i) => { if (i) g.line(A.x + lw + i * cw, y0, A.x + lw + i * cw, y0 + H, { c: P.ink, w: 0.25 }); });
          return `${days.length} days × ${per.length} rows.`;
        }, { page: { orient: 'landscape' } });

      /* ---------- 367 homework agenda ---------- */
      defTemplate(367, 'homework-agenda', 'Homework agenda (weekly planner)', ORG_CAT,
        'Subjects down the side and the school days across, with a tick box in each cell, a parent-initials row and a notes box.',
        HEAD('My homework').concat([pText('subjects', 'Subjects', 'Reading, Spelling, Maths, Science, Other'), pText('days', 'Days', 'Mon, Tue, Wed, Thu, Fri'), pBool('initials', 'Parent initials row', true), pBool('notesBox', 'Notes box', true)]),
        (g, P, A0) => {
          const A = top(g, P, A0), sub = listOf(P.subjects), days = listOf(P.days), nb = P.notesBox ? 30 : 0, rows = sub.length + (P.initials ? 1 : 0), hh = 9, lw = Math.min(30, A.w * 0.2), cw = (A.w - lw) / Math.max(1, days.length);
          g.text('Week of:', A.x, A.y + 4, { size: 3.4, bold: true, c: P.textCol }); g.line(A.x + 16, A.y + 4.6, A.x + A.w * 0.5, A.y + 4.6, { c: P.ink, w: 0.2 });
          const y0 = A.y + 9, H = A.h - 9 - nb - (nb ? 4 : 0), rh = (H - hh) / Math.max(1, rows);
          g.fillRect(A.x, y0, A.w, hh, '#eef2f6', 1);
          days.forEach((d, i) => fitText(g, d, A.x + lw + (i + 0.5) * cw, y0 + 6, cw - 2, { size: 3.6, bold: true, align: 'center', c: P.textCol }));
          sub.concat(P.initials ? ['Parent initials'] : []).forEach((s, r) => {
            const y = y0 + hh + r * rh, last = P.initials && r === rows - 1; if (last) g.fillRect(A.x, y, A.w, rh, '#f7f7f7', 1);
            para(g, P, s, A.x + 2, y + 5, lw - 4, 3.4, { bold: true }); g.line(A.x, y, A.x + A.w, y, { c: r ? P.ink : ink(P), w: r ? 0.25 : 0.5 });
            if (!last) days.forEach((_, i) => { g.rect(A.x + lw + (i + 1) * cw - 6, y + 2, 4, 4, { c: P.ink, w: 0.25 }); for (let l = y + 11; l < y + rh - 1; l += 6) g.line(A.x + lw + i * cw + 2, l, A.x + lw + (i + 1) * cw - 2, l, { c: '#dddddd', w: 0.15 }); });
          });
          g.rect(A.x, y0, A.w, H, { c: ink(P), w: 0.5 }); g.line(A.x + lw, y0, A.x + lw, y0 + H, { c: ink(P), w: 0.5 });
          days.forEach((_, i) => { if (i) g.line(A.x + lw + i * cw, y0, A.x + lw + i * cw, y0 + H, { c: P.ink, w: 0.25 }); });
          if (nb) box(g, Object.assign({}, P, { showLines: true, lineGap: 7 }), { x: A.x, y: A.y + A.h - nb, w: A.w, h: nb, label: 'Notes' });
          return `${sub.length} subjects × ${days.length} days.`;
        });

      /* ---------- 368 permission slip ---------- */
      defTemplate(368, 'permission-slip', 'Permission slip with tear-off', ORG_CAT,
        'A note home about a trip or event (what, when, cost, return-by date and your message) and a tear-off reply slip for a parent’s name, choice and signature. One or two to a page.',
        [pText('event', 'Event', 'Class trip to the science museum'), pText('when', 'Date and time', 'Friday, 9:00 to 2:30'), pText('cost', 'Cost', '$5'), pText('returnBy', 'Return by', 'Wednesday'),
          Object.assign(pText('message', 'Message', 'Our class is going on a trip. Students will travel by bus and should bring a packed lunch and wear comfortable shoes. Please return the slip below.'), { multi: true }),
          pText('from', 'From (teacher and class)', ''), pSel('psPer', 'Slips per page', '2', [['1', '1'], ['2', '2']]), pBool('volunteer', 'Ask for volunteers', true)],
        (g, P, A) => {
          const per = +P.psPer, sh = A.h / per;
          for (let s = 0; s < per; s++) {
            const y0 = A.y + s * sh, h = sh - (per > 1 && s === 0 ? 4 : 0), x = A.x, w = A.w, big = per === 1 ? 1.25 : 1;
            if (s) g.line(x - 5, y0 - 2, x + w + 5, y0 - 2, { c: '#999999', w: 0.3, dash: [2, 1.5] });
            let y = y0 + 6 * big; g.text('Permission slip', x + w / 2, y, { size: 5.5 * big, bold: true, align: 'center', c: P.textCol }); y += 8 * big;
            [['Event', P.event], ['When', P.when], ['Cost', P.cost], ['Please return by', P.returnBy]].forEach(([k, v]) => { if (!v) return; g.text(k + ':', x, y, { size: 3.4 * big, bold: true, c: P.textCol }); g.text(v, x + g.textWidth(k + ':', 3.4 * big) * 1.07 + 2, y, { size: 3.4 * big, c: P.textCol }); y += 5 * big; });
            y += 1; y += para(g, P, P.message, x, y, w, 3.3 * big); if (P.from) { g.text('— ' + P.from, x + w, y + 1, { size: 3.2 * big, italic: true, align: 'right', c: P.textCol }); y += 5 * big; }
            const cut = y0 + h * (per === 1 ? 0.52 : 0.5); y = Math.max(y + 2, cut);
            g.line(x - 5, y, x + w + 5, y, { c: '#777777', w: 0.35, dash: [2.2, 1.4] }); g.text('✂', x - 4, y - 0.8, { size: 4, c: '#777777' }); g.text('cut here and return', x + w / 2, y - 1.2, { size: 2.6, italic: true, align: 'center', c: '#777777' });
            y += 7 * big; g.text(`Reply slip: ${P.event || ''}`, x, y, { size: 3.8 * big, bold: true, c: P.textCol }); y += 8 * big;
            const L = (lab, x0, x1) => { g.text(lab, x0, y, { size: 3.2 * big, c: P.textCol }); g.line(x0 + g.textWidth(lab, 3.2 * big) + 2, y + 0.6, x1, y + 0.6, { c: P.ink, w: 0.2 }); };
            L('Student’s name:', x, x + w); y += 8 * big;
            g.rect(x, y - 3 * big, 3.5 * big, 3.5 * big, { c: ink(P), w: 0.3 }); g.text('I give permission for my child to take part.', x + 5 * big, y, { size: 3.2 * big, c: P.textCol }); y += 6 * big;
            g.rect(x, y - 3 * big, 3.5 * big, 3.5 * big, { c: ink(P), w: 0.3 }); g.text('I do not give permission.', x + 5 * big, y, { size: 3.2 * big, c: P.textCol }); y += 6 * big;
            if (P.volunteer) { g.rect(x, y - 3 * big, 3.5 * big, 3.5 * big, { c: ink(P), w: 0.3 }); g.text('I can help on the day. Phone:', x + 5 * big, y, { size: 3.2 * big, c: P.textCol }); g.line(x + 5 * big + g.textWidth('I can help on the day. Phone:', 3.2 * big) + 2, y + 0.6, x + w, y + 0.6, { c: P.ink, w: 0.2 }); y += 6 * big; }
            if (P.cost) { L(`Payment enclosed (${P.cost}):`, x, x + w * 0.5); y += 8 * big; }
            y += 2; L('Parent or guardian signature:', x, x + w * 0.66); L('Date:', x + w * 0.7, x + w);
          }
          return `${per} slip${per > 1 ? 's' : ''} a page.`;
        });

      /* ---------- 369 student information form ---------- */
      defTemplate(369, 'student-info-form', 'Student information form', ORG_CAT,
        'Labelled lines for the details a school asks families for. Fields marked “*2” get two lines; a line ending “:” alone starts a new section.',
        HEAD('Student information').concat([Object.assign(pText('fields', 'Fields (one per line)', 'Student:\nFull name\nPreferred name\nDate of birth\nAddress *2\nParent or guardian 1:\nName\nRelationship\nPhone\nEmail\nParent or guardian 2:\nName\nRelationship\nPhone\nEmail\nHealth and safety:\nAllergies and medical needs *2\nWho may pick up my child *2\nEmergency contact (name and phone)\nAnything else we should know *2'), { multi: true }), pLen('lineGap', 'Line spacing', 8.5, 6, 14, 0.5)]),
        (g, P, A0) => {
          const A = top(g, P, A0), fl = linesOf(P.fields);
          const items = fl.map(s => { if (/:\s*$/.test(s)) return { head: s.replace(/:\s*$/, '') }; let k = 1; s = s.replace(/\s*\*\s*(\d+)\s*$/, (m, d) => { k = +d; return ''; }); return { t: s, k }; });
          const units = items.reduce((s, it) => s + (it.head ? 1.3 : it.k), 0), gap = Math.min(P.lineGap, A.h / Math.max(1, units));
          let y = A.y;
          items.forEach(it => {
            if (it.head) { y += gap * 0.9; g.text(it.head, A.x, y, { size: 4, bold: true, c: ink(P) }); g.line(A.x, y + 1.5, A.x + A.w, y + 1.5, { c: ink(P), w: 0.35 }); y += gap * 0.4; return; }
            y += gap; g.text(it.t + ':', A.x + 2, y - 0.8, { size: 3.2, c: P.textCol }); const lx = A.x + 2 + Math.min(A.w * 0.45, g.textWidth(it.t + ':', 3.2) + 3);
            g.line(lx, y, A.x + A.w, y, { c: P.ink, w: 0.2 }); for (let k = 1; k < it.k; k++) { y += gap; g.line(A.x + 2, y, A.x + A.w, y, { c: P.ink, w: 0.2 }); }
          });
          return `${items.filter(i => !i.head).length} fields.`;
        });

      /* ---------- 371 positive notes home ---------- */
      defTemplate(371, 'positive-notes', 'Positive notes home', ORG_CAT,
        'Cards that start “Dear …” and say something good about the day, with your message or lines to write it, and a “from” line. Two or four to a page; one for each student from a class list if you like.',
        NAME_PARAMS.filter(p => p.k !== 'blankRows').concat([pText('pnTitle', 'Heading', 'Good news!'), pText('pnText', 'Message (blank for lines)', 'I wanted to let you know that today'), pText('pnFrom', 'From', ''), pSel('pnPer', 'Notes per page', '4', [['2', '2'], ['4', '4']]), pBool('pnStars', 'Stars in the corners', true)]),
        (g, P, A, local, { pageIdx }) => {
          const names = namesFor(P, { noBlanks: true }).filter(Boolean), per = +P.pnPer, list = names.length ? names : Array(per).fill(''), mine = list.slice(pageIdx * per, pageIdx * per + per);
          const cols = 1, rows = per, ch = A.h / rows, segs = [];
          mine.forEach((nm, t) => {
            const x = A.x + 3, y = A.y + t * ch + 3, w = A.w - 6, h = ch - 6; if (t) segs.push([A.x - 5, A.y + t * ch, A.x + A.w + 5, A.y + t * ch]);
            g.poly(roundPts(x, y, w, h, 4), { c: ink(P), w: 0.6 }, true);
            if (P.pnStars) [[x + 6, y + 6], [x + w - 6, y + 6], [x + 6, y + h - 6], [x + w - 6, y + h - 6]].forEach(([sx, sy]) => star(g, P, sx, sy, 3.2, '#fdf3cf'));
            const s = per === 2 ? 1.3 : 1;
            fitText(g, P.pnTitle || '', x + w / 2, y + 9 * s, w - 24, { size: 6.5 * s, bold: true, align: 'center', c: P.textCol });
            let yy = y + 17 * s; g.text('Dear', x + 12, yy, { size: 3.6 * s, c: P.textCol }); if (nm) g.text(`family of ${nm.split(' ')[0]},`, x + 12 + g.textWidth('Dear ', 3.6 * s), yy, { size: 3.6 * s, c: P.textCol }); else g.line(x + 22 * s, yy + 0.6, x + w * 0.6, yy + 0.6, { c: P.ink, w: 0.2 });
            yy += 7 * s; if (P.pnText) { yy += para(g, P, P.pnText, x + 12, yy, w - 24, 3.6 * s) - 1; }
            const fy = y + h - 8; for (let l = yy + 2; l < fy - 6; l += 7.5 * s) g.line(x + 12, l, x + w - 12, l, { c: P.ink, w: 0.15 });
            g.text('From:', x + w * 0.5, fy, { size: 3.4 * s, c: P.textCol }); if (P.pnFrom) g.text(P.pnFrom, x + w * 0.5 + 12 * s, fy, { size: 3.4 * s, italic: true, c: P.textCol }); else g.line(x + w * 0.5 + 11 * s, fy + 0.6, x + w - 12, fy + 0.6, { c: P.ink, w: 0.2 });
          });
          if (segs.length) g.lines(segs, { c: '#888888', w: 0.25, dash: [2, 1.5] });
          return `${list.length} notes, ${per} a page.`;
        }, { pages: P => { const n = namesFor(P, { noBlanks: true }).filter(Boolean).length; return Math.max(1, Math.ceil(n / +P.pnPer)); } });

      /* ---------- 372 award certificate ---------- */
      function certBorder(g, P, x, y, w, h, style, col) {
        const o = { c: col, w: 0.5 };
        g.rect(x, y, w, h, { c: col, w: 1.2 }); g.rect(x + 4, y + 4, w - 8, h - 8, o);
        const band = (x0, y0, len, horiz) => { const n = Math.max(4, Math.round(len / 9)), s = len / n;
          for (let i = 0; i < n; i++) { const cx = horiz ? x0 + (i + 0.5) * s : x0, cy = horiz ? y0 : y0 + (i + 0.5) * s;
            if (style === 'stars') star(g, { ink2: col }, cx, cy, 1.9, null);
            else if (style === 'circles') { g.circle(cx, cy, 1.6, o); g.circle(cx, cy, 0.5, o, col); }
            else g.poly([[cx - (horiz ? s / 2 : 1.8), cy - (horiz ? 1.8 : s / 2) * (horiz ? 1 : 1)], [cx + (horiz ? 0 : 1.8), cy + (horiz ? -1.8 : 0)], [cx + (horiz ? s / 2 : 0), cy + (horiz ? 0 : s / 2)]].map(p => p), o, false); } };
        if (style !== 'plain') {
          const m = 8, iw = w - 2 * m - 12, ih = h - 2 * m - 12;
          if (style === 'chevron') {
            const zig = (x0, y0, len, horiz) => { const n = Math.max(6, Math.round(len / 5)), s = len / n, pts = []; for (let i = 0; i <= n; i++) pts.push(horiz ? [x0 + i * s, y0 + (i % 2 ? -1.6 : 1.6)] : [x0 + (i % 2 ? -1.6 : 1.6), y0 + i * s]); g.poly(pts, o, false); };
            zig(x + m + 6, y + m, iw, true); zig(x + m + 6, y + h - m, iw, true); zig(x + m, y + m + 6, ih, false); zig(x + w - m, y + m + 6, ih, false);
          } else { band(x + m + 6, y + m, iw, true); band(x + m + 6, y + h - m, iw, true); band(x + m, y + m + 6, ih, false); band(x + w - m, y + m + 6, ih, false); }
          [[x + m, y + m], [x + w - m, y + m], [x + m, y + h - m], [x + w - m, y + h - m]].forEach(([cx, cy]) => { const pts = []; for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, r = k % 2 ? 2.2 : 4.6; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } g.poly(pts, o, true, '#ffffff'); g.circle(cx, cy, 1.2, o, col); });
          g.rect(x + m + 4, y + m + 4, w - 2 * m - 8, h - 2 * m - 8, { c: col, w: 0.3 });
        }
      }
      defTemplate(372, 'award-certificate', 'Award certificate', ORG_CAT,
        'A certificate for each student on a class list, or blank: 16 ready certificates or your own words, nine borders in any colour, a seal, and lines for the date and signatures.',
        [Object.assign(pSel('start', 'Start with (fills in the settings below)', 'simple', CERT10.START), { fills: CERT10.fills })].concat(NAME_PARAMS.filter(p => p.k !== 'blankRows'), [pText('certTitle', 'Title', 'Certificate of Achievement'), pText('presented', 'Line above the name', 'This certificate is proudly presented to'), pText('reason', 'For', 'for outstanding effort and a positive attitude'),
          pSel('border', 'Border', 'stars', [['stars', 'Stars'], ['circles', 'Rings'], ['chevron', 'Zigzag'], ['plain', 'Plain double line']].concat(CERT10.BORDER_OPTS)), pCol('certCol', 'Border colour', '#b08a2e'), pText('sig1', 'Signature line 1', 'Teacher'), pText('sig2', 'Signature line 2', 'Date')], CERT10.PARAMS),
        (g, P, A, local, { pageIdx }) => {
          const names = namesFor(P, { noBlanks: true }).filter(Boolean), nm = names.length ? names[pageIdx] || '' : '';
          const own = CERT10.BORDERS[P.border], many = names.length ? `${names.length} certificates.` : 'One certificate (choose a class list to make one for each student).';
          if (P.start !== 'simple') { if (!own) certBorder(g, P, A.x, A.y, A.w, A.h, P.border, P.certCol); return CERT10.draw(g, P, A, nm, own ? null : { inside: 24 }) ? TX('{1} The words were made smaller to fit.', TX(many)) : many; }
          if (own) CERT10.border(g, P, A); else certBorder(g, P, A.x, A.y, A.w, A.h, P.border, P.certCol);
          const cx = A.x + A.w / 2, iw = A.w - 50; let y = A.y + A.h * 0.24;
          fitText(g, P.certTitle || '', cx, y, iw, { size: 13, bold: true, align: 'center', c: P.textCol }); y += A.h * 0.13;
          fitText(g, P.presented || '', cx, y, iw, { size: 5, italic: true, align: 'center', c: P.textCol }); y += A.h * 0.14;
          if (nm) fitText(g, nm, cx, y, iw * 0.8, { size: 14, bold: true, italic: true, align: 'center', c: P.textCol });
          g.line(cx - iw * 0.38, y + 3, cx + iw * 0.38, y + 3, { c: P.certCol, w: 0.5 }); y += A.h * 0.12;
          const L = wrap(g, P.reason || '', iw * 0.85, 5); L.forEach((l, k) => g.text(l, cx, y + k * 7, { size: 5, align: 'center', c: P.textCol }));
          const sy = A.y + A.h * 0.84;
          [[P.sig1, cx - iw * 0.27], [P.sig2, cx + iw * 0.27]].forEach(([t, sx]) => { if (!t) return; g.line(sx - iw * 0.18, sy, sx + iw * 0.18, sy, { c: P.textCol, w: 0.3 }); g.text(t, sx, sy + 5, { size: 3.6, align: 'center', c: P.textCol }); });
          return many;
        }, { page: { orient: 'landscape' }, pages: P => Math.max(1, namesFor(P, { noBlanks: true }).filter(Boolean).length) });

      /* ---------- 373 task cards ---------- */
      const tcQs = P => linesOf(P.tcText);
      const tcPer = P => +P.tcPer;
      defTemplate(373, 'task-cards', 'Task cards with a recording sheet', ORG_CAT,
        'Your questions on numbered cards, four or eight to a page, for stations and scoot games, then a recording sheet with a numbered answer box for each card.',
        [Object.assign(pText('tcText', 'Questions (one per line)', 'What is 7 × 8?\nName a word that rhymes with “light”.\nWhat is the capital of Canada?\nHow many sides does a hexagon have?\nWrite a sentence using the word “because”.\nWhat do plants need to grow?\nWhat is 45 + 38?\nWhat is the opposite of “ancient”?'), { multi: true }),
          pSel('tcPer', 'Cards per page', '4', [['4', '4'], ['8', '8']]), pText('tcTitle', 'Title on each card', 'Task card'), pBool('record', 'Recording sheet at the end', true)],
        (g, P, A, local, { pageIdx }) => {
          const qs = tcQs(P), per = tcPer(P), cardPages = Math.max(1, Math.ceil(qs.length / per));
          if (P.record && pageIdx >= cardPages) {
            const T = top(g, Object.assign({}, P, { sheetTitle: 'Recording sheet', nameLine: true }), A), cols = qs.length > 12 ? 3 : 2, rows = Math.ceil(Math.max(1, qs.length) / cols), bw = T.w / cols, bh = Math.min(40, T.h / rows);
            for (let i = 0; i < Math.max(1, qs.length); i++) { const x = T.x + (i % cols) * bw, y = T.y + Math.floor(i / cols) * bh; box(g, Object.assign({}, P, { showLines: true, lineGap: 7 }), { x: x + 1, y: y + 1, w: bw - 2, h: bh - 2, num: i + 1 }); }
            return `Recording sheet for ${qs.length} cards.`;
          }
          const cols = 2, rows = per / cols, cw = A.w / cols, ch = A.h / rows, mine = qs.slice(pageIdx * per, pageIdx * per + per), segs = [];
          for (let k = 0; k < per; k++) { const x = A.x + (k % cols) * cw, y = A.y + Math.floor(k / cols) * ch; segs.push([x, y, x + cw, y], [x, y + ch, x + cw, y + ch], [x, y, x, y + ch], [x + cw, y, x + cw, y + ch]); }
          g.lines(segs, { c: '#888888', w: 0.3, dash: [2, 1.5] });
          mine.forEach((q, k) => {
            const x = A.x + (k % cols) * cw + 5, y = A.y + Math.floor(k / cols) * ch + 5, w = cw - 10, h = ch - 10, n = pageIdx * per + k + 1;
            g.poly(roundPts(x, y, w, h, 3), { c: ink(P), w: 0.5 }, true);
            g.circle(x + 7, y + 7, 4.4, { c: ink(P), w: 0.4 }, '#eef2f6'); g.text(String(n), x + 7, y + 7, { size: 4.4, bold: true, align: 'center', base: 'middle', c: P.textCol });
            if (P.tcTitle) g.text(P.tcTitle, x + w - 4, y + 8, { size: 3, italic: true, align: 'right', c: '#777777' });
            const s = per === 4 ? 5.2 : 4.2, L = wrap(g, q, w - 12, s);
            L.forEach((l, i) => g.text(l, x + w / 2, y + h / 2 + (i - (L.length - 1) / 2) * s * 1.4, { size: s, align: 'center', base: 'middle', c: P.textCol }));
          });
          return `Cards page ${pageIdx + 1} of ${cardPages}: ${qs.length} cards.`;
        }, { pages: P => Math.max(1, Math.ceil(tcQs(P).length / tcPer(P))) + (P.record ? 1 : 0) });

      function bandRow(g, P, x, y, w, style) {
        const o = { c: ink(P), w: 0.4 }; g.line(x, y, x + w, y, o); g.line(x, y + 8, x + w, y + 8, o);
        const n = Math.max(3, Math.round(w / 7)), s = w / n;
        if (style === 'chevron') { const pts = []; for (let i = 0; i <= n * 2; i++) pts.push([x + i * s / 2, y + (i % 2 ? 1.8 : 6.2)]); g.poly(pts, o, false); return; }
        for (let i = 0; i < n; i++) { const cx = x + (i + 0.5) * s; if (style === 'circles') { g.circle(cx, y + 4, 2, o); g.circle(cx, y + 4, 0.6, o, ink(P)); } else star(g, P, cx, y + 4, 2.4, '#fdf3cf'); }
      }
      /* ---------- 374 bookmarks ---------- */
      defTemplate(374, 'bookmarks', 'Bookmarks', ORG_CAT,
        'Four tall bookmarks to a page with a title, a decorative band at each end and, if you like, lines for the books read or a reading prompt.',
        [pText('bmTitle', 'Title', 'Happy reading!'), pText('bmSub', 'Second line', ''), pSel('bmBand', 'Bands', 'stars', [['stars', 'Stars'], ['circles', 'Rings'], ['chevron', 'Zigzag'], ['plain', 'Plain']]),
          pSel('bmBody', 'Middle', 'lines', [['lines', 'Lines: books I have read'], ['prompts', 'Reading prompts'], ['blank', 'Blank to decorate']]), pText('bmPrompts', 'Prompts', 'Who is the main character?, Where is the story set?, What is the problem?, What do you predict?, What was your favourite part?'), pInt('bmN', 'Bookmarks per page', 4, 2, 5)],
        (g, P, A) => {
          const n = P.bmN, bw = A.w / n, segs = [];
          for (let i = 0; i < n; i++) {
            const x = A.x + i * bw + 3, w = bw - 6, y = A.y + 2, h = A.h - 4; if (i) segs.push([A.x + i * bw, A.y - 4, A.x + i * bw, A.y + A.h + 4]);
            g.rect(x, y, w, h, { c: ink(P), w: 0.5 });
            g.circle(x + w / 2, y + 6, 1.8, { c: '#999999', w: 0.25 });
            if (P.bmBand !== 'plain') bandRow(g, P, x + 3, y + 12, w - 6, P.bmBand);
            fitText(g, P.bmTitle || '', x + w / 2, y + 34, w - 4, { size: 5, bold: true, align: 'center', c: P.textCol });
            if (P.bmSub) fitText(g, P.bmSub, x + w / 2, y + 40, w - 4, { size: 3.4, italic: true, align: 'center', c: P.textCol });
            let yy = y + 47;
            if (P.bmBody === 'lines') { g.text('Books I have read:', x + 3, yy, { size: 3, bold: true, c: P.textCol }); for (let l = yy + 8; l < y + h - 18; l += 8) g.line(x + 3, l, x + w - 3, l, { c: P.ink, w: 0.15 }); }
            else if (P.bmBody === 'prompts') listOf(P.bmPrompts).forEach(q => { if (yy > y + h - 24) return; yy += para(g, P, '• ' + q, x + 3, yy, w - 6, 3.2) + 4; });
            if (P.bmBand !== 'plain') bandRow(g, P, x + 3, y + h - 14, w - 6, P.bmBand);
          }
          g.lines(segs, { c: '#888888', w: 0.25, dash: [2, 1.5] });
          return `${n} bookmarks.`;
        });

      /* ---------- 376 poetry frames ---------- */
      const SYL = { haiku: [5, 7, 5], tanka: [5, 7, 5, 7, 7], cinquain: [2, 4, 6, 8, 2] };
      defTemplate(376, 'poetry-frames', 'Poetry frames (acrostic, haiku, cinquain, diamante)', ORG_CAT,
        'Writing frames for short poems: an acrostic down a word, haiku and tanka lines with a dot for each syllable, a cinquain and a diamond-shaped diamante.',
        HEAD('').concat([pSel('form', 'Poem', 'acrostic', [['acrostic', 'Acrostic'], ['haiku', 'Haiku (5-7-5)'], ['tanka', 'Tanka (5-7-5-7-7)'], ['cinquain', 'Cinquain (2-4-6-8-2 syllables)'], ['diamante', 'Diamante']]),
          Object.assign(pText('acWord', 'Acrostic word', 'SPRING'), { on: P => P.form === 'acrostic' }), pBool('drawBox', 'Picture box', true), pInt('poemsPer', 'Poems per page', 1, 1, 2)]),
        (g, P, A0) => {
          const T = Object.assign({}, P, { sheetTitle: P.sheetTitle || { acrostic: 'Acrostic poem', haiku: 'Haiku', tanka: 'Tanka', cinquain: 'Cinquain', diamante: 'Diamante' }[P.form] });
          const A = top(g, T, A0), n = P.poemsPer, ph = A.h / n;
          for (let c = 0; c < n; c++) {
            let y = A.y + c * ph; const H = ph - (n > 1 ? 6 : 0);
            if (c) g.line(A.x, y - 3, A.x + A.w, y - 3, { c: '#999999', w: 0.25, dash: [2, 1.5] });
            g.text('Title:', A.x, y + 4, { size: 3.4, bold: true, c: P.textCol }); g.line(A.x + 11, y + 4.6, A.x + A.w * 0.7, y + 4.6, { c: P.ink, w: 0.2 }); y += 8;
            let bodyH = H - 8;
            if (P.drawBox) { const dh = bodyH * (P.form === 'diamante' ? 0.28 : 0.36); g.rect(A.x + A.w * 0.15, y, A.w * 0.7, dh - 3, { c: P.ink, w: 0.25, dash: [1.5, 1] }); y += dh; bodyH -= dh; }
            if (P.form === 'acrostic') {
              const L = [...String(P.acWord || 'POEM').toUpperCase().replace(/\s+/g, '')].slice(0, 16), lh = Math.min(16, bodyH / Math.max(1, L.length)), u = lh * 0.55 / 2;
              L.forEach((ch, i) => { const base = y + (i + 0.8) * lh; hwDrawWord(g, P, ch, 'print', hwStyleOf(P, 'print'), A.x + 1, base, u, 'solid', { col: ink(P), w: Math.max(0.35, u * 0.16) }); g.line(A.x + lh * 0.9, base, A.x + A.w, base, { c: P.ink, w: 0.2 }); });
            } else if (P.form === 'diamante') {
              const pr = ['1 noun', '2 adjectives', '3 -ing verbs', '4 nouns (2 about the first, 2 about the last)', '3 -ing verbs', '2 adjectives', '1 noun (the opposite)'], wd = [0.25, 0.45, 0.65, 0.95, 0.65, 0.45, 0.25], lh = Math.min(14, bodyH / 7.3);
              pr.forEach((p, i) => { const base = y + (i + 0.85) * lh, w = A.w * wd[i]; g.line(A.x + (A.w - w) / 2, base, A.x + (A.w + w) / 2, base, { c: P.ink, w: 0.25 }); g.text(p, A.x + A.w / 2, base + 3, { size: 2.5, italic: true, align: 'center', c: '#888888' }); });
            } else {
              const sy = SYL[P.form], lh = Math.min(30, bodyH / sy.length), prompts = P.form === 'cinquain' ? ['a title or subject', 'describing it', 'action words', 'a feeling or thought', 'another word for the subject'] : [];
              sy.forEach((k, i) => { const base = y + (i + 0.8) * lh; g.line(A.x + 14, base, A.x + A.w, base, { c: P.ink, w: 0.25 }); g.text(String(k), A.x + 3, base - 0.5, { size: 4, bold: true, c: ink(P) }); for (let d = 0; d < k; d++) g.circle(A.x + 18 + d * 7, base + 3, 0.9, { c: P.ink, w: 0.25 }); if (prompts[i]) g.text(prompts[i], A.x + A.w, base + 3.4, { size: 2.6, italic: true, align: 'right', c: '#888888' }); });
            }
          }
          return `${P.form}, ${n} a page.`;
        });
    })();
