    /**
     * ============================================================================
     * V11 PAPER MODEL (idea 44): a tab of the dialog Make real things
     * The net of a solid in its true size, over as many sheets as it needs, with fold lines and glue tabs. On its faces: the pattern
     * of the generator "Solids that Open" when that is on the screen, else the drawing on the screen, cut to each face.
     *
     * pmdPlan(P, paper, scene)  the faces shared out over sheets, every part turned so that it fits; all in mm, (0, 0) top left of a page
     * pmdPaint(target, plan, page, art, P)  draws one page on a canvas or a recorder
     * Names that start with pmd are for this file only. The geometry is SLD (v11-gen-solids.js).
     * ============================================================================
     */
    const PMD_MOST = 90000;   // so many lines and shapes at most, over all the faces together
    function pmdPlan(P, paper, scene) {
      let tree = scene.tree;
      const poly = scene.poly, f = P.edge / sldLongest(poly), flat = SLD.flat(poly, tree).map(pts => pts.map(p => [p[0] * f, p[1] * f])), high = P.tabs ? P.tab : 0, foot = 9;
      const W = paper.w - 2 * P.margin, H = paper.h - 2 * P.margin - foot, n = poly.F.length;
      // the turn at which points take the least room and still fit the page, or null
      const fit = pts => {
        let best = null;
        for (let deg = 0; deg < 180; deg += 5) {
          const co = Math.cos(deg * DEG), si = Math.sin(deg * DEG), b = SLD.boxOf(pts.map(p => [p[0] * co - p[1] * si, p[0] * si + p[1] * co])), w = b[2] - b[0] + 2 * high, h = b[3] - b[1] + 2 * high;
          if (w <= W + 1e-6 && h <= H + 1e-6 && (!best || w * h < best.w * best.h - 1e-6)) best = { deg, w, h };
        }
        return best;
      };
      const sheet = Array(n).fill(-1), parts = [];
      if (flat.some(pts => !fit(pts))) return { tooBig: true };
      const one = fit(flat.flat());
      if (one) { sheet.fill(0); parts.push({ root: tree.root, faces: tree.order.slice(), deg: one.deg }); }
      else {
        // it does not fit in one piece: parts are grown face by face, each as large as the page allows
        const L = tree.L, up = Array(n).fill(null), order = [], pos = flat.map(pts => pts.slice());
        // face j laid against side k of face i
        const against = (i, k, j) => {
          const m = L[i][k].side, own = flat[j], a = pos[i][(k + 1) % pos[i].length], b = pos[i][k], p = own[m], q = own[(m + 1) % own.length], turn = Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.atan2(q[1] - p[1], q[0] - p[0]), co = Math.cos(turn), si = Math.sin(turn);
          return own.map(w => [a[0] + (w[0] - p[0]) * co - (w[1] - p[1]) * si, a[1] + (w[0] - p[0]) * si + (w[1] - p[1]) * co]);
        };
        const open = i => L[i].filter(o => sheet[o.face] < 0).length;
        while (order.length < n) {
          const id = parts.length; let root = tree.root;
          if (id) {                                                      // the next part begins where most faces are still free; it is laid against its neighbour only on paper
            root = sheet.map((s, i) => i).filter(i => sheet[i] < 0 && L[i].some(o => sheet[o.face] >= 0)).sort((a, b) => open(b) - open(a) || a - b)[0];
            const k = L[root].findIndex(o => sheet[o.face] >= 0), o = L[root][k]; up[root] = { face: o.face, side: o.side }; pos[root] = against(o.face, o.side, root);
          }
          const mine = [root]; sheet[root] = id; order.push(root); let pts = pos[root].slice(), turn = fit(pts);
          for (let more = true; more;) {
            more = false;
            for (const i of mine.slice()) {
              for (let k = 0; k < L[i].length; k++) {
                const j = L[i][k].face; if (sheet[j] >= 0) continue;
                const put = against(i, k, j), t = fit(pts.concat(put)); if (!t || mine.some(f => SLD.overlap(pos[f], put, 1e-3))) continue;
                pos[j] = put; sheet[j] = id; up[j] = { face: i, side: k }; order.push(j); mine.push(j); pts = pts.concat(put); turn = t; more = true; break;
              }
            }
          }
          parts.push({ root, faces: mine, deg: turn.deg });
        }
        tree = Object.assign({}, tree, { up, order });
      }
      const net = SLD.net(poly, tree, P.tabs ? { size: high / f } : null, sheet), mm = p => [p[0] * f, p[1] * f];
      // place each part, tabs included, in rows on the pages: large ones first
      parts.forEach((part, id) => {
        const co = Math.cos(part.deg * DEG), si = Math.sin(part.deg * DEG), go = p => { const q = mm(p); return [q[0] * co - q[1] * si, -(q[0] * si + q[1] * co)]; };
        const b = SLD.boxOf(net.outline(part.root).map(go)); Object.assign(part, { id, go, b, w: b[2] - b[0], h: b[3] - b[1] });
      });
      const pages = [], gap = 4;
      parts.slice().sort((a, b) => b.h - a.h || a.id - b.id).forEach(part => {
        let put = null;
        pages.forEach((page, at) => {
          if (put) return;
          const row = page.rows.find(r => part.h <= r.h + 1e-6 && r.x + part.w <= W + 1e-6), low = page.rows.reduce((s, r) => Math.max(s, r.y + r.h + gap), 0);
          if (row) { put = { page: at, x: row.x, y: row.y }; row.x += part.w + gap; } else if (low + part.h <= H + 1e-6 && part.w <= W + 1e-6) { page.rows.push({ x: part.w + gap, y: low, h: part.h }); put = { page: at, x: 0, y: low }; }
        });
        if (!put) { pages.push({ rows: [{ x: part.w + gap, y: 0, h: part.h }] }); put = { page: pages.length - 1, x: 0, y: 0 }; }
        part.page = put.page;
        // a single part stands in the middle of its page
        part.at = [P.margin + put.x - part.b[0], P.margin + put.y - part.b[1]];
      });
      pages.forEach((page, at) => { const on = parts.filter(p => p.page === at), wide = Math.max(...on.map(p => p.at[0] + p.b[2])) - P.margin, tall = Math.max(...on.map(p => p.at[1] + p.b[3])) - P.margin; on.forEach(p => { p.at[0] += (W - wide) / 2; p.at[1] += (H - tall) / 2; }); });
      const place = i => { const part = parts[sheet[i]]; return p => { const q = part.go(p); return [q[0] + part.at[0], q[1] + part.at[1]]; }; };
      return { poly, tree, net, sheet, parts, pages: pages.map((p, at) => at), place, f, w: paper.w, h: paper.h, left: net.left, tabs: net.flaps.length };
    }

    // art: { kind: 'own', P } the pattern of the generator, { kind: 'draw', cap } the drawing on screen, or null
    function pmdPaint(c, plan, page, art, P) {
      const { poly, tree, net, sheet, parts } = plan, on = i => parts[sheet[i]].page === page;
      const trace = (pts, closed) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); if (closed) c.closePath(); };
      c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; c.setLineDash([]); c.globalAlpha = 1;
      if (art && art.kind === 'own') {
        const Q = art.P, kinds = [...new Set(poly.F.map(f => f.length))].sort((a, b) => a - b), pal = PALETTES[state.illumination], tint = i => (pal ? [pal.primary, pal.secondary, pal.accent][i % 3] : ['#d9c79a', '#a9c4cf', '#e6b8a2', '#bcd3b0'][i % 4]);
        const moves = SLD.place(poly, tree, 1), M = Q.pat === 'none' ? null : SLD.motifs(poly, Q), some = P.fill && Q.colour !== 'none';
        poly.F.forEach((f, i) => {
          if (!on(i)) return;
          const go = plan.place(i), A = SLD.times(tree.level, moves[i]), put = p => go(SLD.at(A, p)), kind = kinds.indexOf(f.length);
          if (some && Q.colour !== 'pattern') { c.fillStyle = mkHex(sldTint(tint(kind), 0.5)); trace(net.faces[i].map(go), true); c.fill(); }
          if (!M) return;
          if (some && Q.colour !== 'faces') M[i].fills.forEach(m => { c.fillStyle = mkHex(sldTint(tint(kind + 1 + m.c), 0.85)); trace(m.pts.map(put), true); c.fill(); });
          c.strokeStyle = state.inkColor; c.lineWidth = 0.35; M[i].lines.forEach(l => { trace(l.pts.map(put), l.closed); c.stroke(); });
        });
      } else if (art) {
        const cap = art.cap, rad = Math.max(Math.abs(cap.box.x0), Math.abs(cap.box.x1), Math.abs(cap.box.y0), Math.abs(cap.box.y1), 1);
        poly.F.forEach((f, i) => {
          if (!on(i)) return;
          const pts = net.faces[i].map(plan.place(i)), mx = pts.reduce((s, p) => s + p[0], 0) / pts.length, my = pts.reduce((s, p) => s + p[1], 0) / pts.length, far = Math.max(...pts.map(p => Math.hypot(p[0] - mx, p[1] - my)));
          c.save(); trace(pts, true); c.clip(); c.translate(mx, my); c.rotate(Math.atan2(pts[1][1] - pts[0][1], pts[1][0] - pts[0][0]) + P.spin * DEG);
          makeReplay(cap.ops, c, far / rad * P.size / 100, 0, 0, { only: P.fill ? null : op => op.t !== 'fill' });
          c.restore();
        });
      }
      c.strokeStyle = '#6b6257'; c.lineWidth = 0.25; c.setLineDash([2, 1.4]);
      net.folds.forEach(o => { const part = parts[o.on]; if (part.page !== page) return; trace([o.a, o.b].map(p => { const q = part.go(p); return [q[0] + part.at[0], q[1] + part.at[1]]; })); c.stroke(); });
      c.setLineDash([]); c.strokeStyle = '#1a1612'; c.lineWidth = 0.4;
      parts.forEach(part => { if (part.page === page) { trace(net.outline(part.root).map(p => { const q = part.go(p); return [q[0] + part.at[0], q[1] + part.at[1]]; }), true); c.stroke(); } });
      c.fillStyle = '#1a1612'; c.textAlign = 'center'; c.textBaseline = 'middle';
      if (P.nums) net.pairs.forEach((o, i) => [o.a, o.b].forEach(([f, side], which) => {
        if (!on(f)) return;
        const F = net.faces[f], a = F[side], b = F[(side + 1) % F.length], e = Math.hypot(b[0] - a[0], b[1] - a[1]), tall = Math.min(3, P.edge * 0.14), away = (o.tab === which ? Math.min(P.tab * 0.45, 3) : -0.75 * tall) / plan.f, q = plan.place(f)([(a[0] + b[0]) / 2 + (b[1] - a[1]) / e * away, (a[1] + b[1]) / 2 - (b[0] - a[0]) / e * away]);
        c.font = `${tall}px Arial, Helvetica, sans-serif`; c.fillText(String(i + 1), q[0], q[1]);
      }));
      // a line to check the size of the print, and what this sheet is
      const y = plan.h - P.margin - 2; c.lineWidth = 0.3; c.beginPath(); c.moveTo(P.margin, y); c.lineTo(P.margin + 50, y); c.moveTo(P.margin, y - 1.5); c.lineTo(P.margin, y + 1.5); c.moveTo(P.margin + 50, y - 1.5); c.lineTo(P.margin + 50, y + 1.5); c.stroke();
      c.font = '2.8px Georgia, serif'; c.textAlign = 'left'; c.fillText(I18N.T('This line is 50 mm long'), P.margin + 53, y);
      c.textAlign = 'right'; c.fillText(I18N.T('Sheet {1} of {2}', page + 1, plan.pages.length), plan.w - P.margin, y);
      c.restore();
    }
    // The page as a recording, k units to the mm
    function pmdRecord(plan, page, art, P, k) { const rec = new VectorRecorder(); rec.scale(k, k); pmdPaint(rec, plan, page, art, P); return rec; }
    function pmdSVG(plan, page, art, P, title) {
      const k = 10, W = plan.w * k, H = plan.h * k;
      return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${plan.w}mm" height="${plan.h}mm" viewBox="0 0 ${W} ${H}">\n<title>${escapeXML(title)}</title>\n${opsToSVGBody(pmdRecord(plan, page, art, P, k).ops, 'net')}\n</svg>`;
    }

    const pmdFromLab = () => state.mode === 'generators' && state.generators.activeId === 'solids';
    const PMD_SETTINGS = lab => [
      { k: 'solid', label: 'Solid', t: 'sel', def: lab ? 'lab' : 'cube', opts: (lab ? [['lab', 'As on the screen']] : []).concat(Object.keys(SLD.NAMES).map(k => [k, SLD.NAMES[k]])), tip: 'The solid that you get when the net is folded and glued.' },
      { k: 'edge', label: 'Length of an edge (mm)', t: 'range', def: lab ? gxParams('solids').edge : 45, min: 5, max: 150, step: 1, tip: 'The longest edge of the finished model. A large net is shared out over several sheets.' },
      { k: 'art', label: 'On the faces', t: 'sel', def: 'art', opts: [['art', lab ? 'The pattern on the screen' : 'The drawing on the screen'], ['none', 'Nothing, to draw on yourself']], tip: 'A drawing is placed with its centre in the middle of every face and cut off at the edges.' },
      { k: 'tabs', label: 'Glue tabs', t: 'bool', def: true, tip: 'Adds a flap to one of the two edges that meet. Without them the edges are joined with tape.' },
      { k: 'nums', label: 'Number the edges that meet', t: 'bool', def: true, tip: 'Two edges with the same number are glued together. Helpful for solids with many faces.' },
      { k: 'fill', label: 'Print the colours', t: 'bool', def: true, on: P => P.art === 'art', tip: 'Without it only the lines are printed, for colouring in.' },
      { k: 'size', label: 'Size of the drawing on a face (%)', t: 'range', def: 100, min: 30, max: 300, step: 5, adv: true, on: P => P.art === 'art' && !lab, tip: 'At 100 the drawing just reaches the corners of the face. Larger shows only its middle.' },
      { k: 'spin', label: 'Turn the drawing on every face (°)', t: 'range', def: 0, min: -180, max: 180, step: 1, adv: true, on: P => P.art === 'art' && !lab, tip: 'Turns the drawing round the middle of each face.' },
      { k: 'tab', label: 'Height of the tabs (mm)', t: 'range', def: 7, min: 3, max: 20, step: 0.5, adv: true, on: P => P.tabs, tip: 'Wide tabs hold better. Where there is little room, a tab becomes lower by itself.' },
      { k: 'how', label: 'How it opens', t: 'sel', def: 'round', opts: [['round', 'Round one face'], ['halves', 'In two halves'], ['strip', 'In a long strip']], adv: true, on: P => P.solid !== 'lab', tip: 'Which faces stay joined. Another plan can save a sheet of paper.' },
      { k: 'mirror', label: 'Mirror image of a snub solid', t: 'bool', def: false, adv: true, on: P => String(P.solid).startsWith('snub'), tip: 'The snub cube and the snub dodecahedron exist in a left and a right form.' },
      { k: 'margin', label: 'Edge of the paper that stays empty (mm)', t: 'range', def: 8, min: 3, max: 25, step: 1, adv: true, tip: 'Most printers cannot print right up to the edge of the paper.' }
    ];
    makeTab({
      id: 'papermodel', name: 'Paper model', order: 44, needs: ['paper'],
      build(host, ctx) {
        const lab = pmdFromLab(), note = document.createElement('p'); note.className = 'text-xs text-amber-100/85';
        note.textContent = lab ? 'The net of this solid in its true size, to print on card, cut out, fold and glue.' : 'A solid with your drawing on every face, to print on card, cut out, fold and glue.';
        host.appendChild(note);
        let plan = null, art = null, busy = false;
        const own = lab ? gxParams('solids') : null, scene = P => (P.solid === 'lab' ? sldScene(own) : sldScene({ solid: P.solid, cut: 0, mirror: P.mirror, how: P.how, base: 'large' }));
        const files = () => {
          const off = !plan || !!plan.tooBig || busy, name = ctx.fileName('model'), title = I18N.T(ctx.title);
          ctx.saves([
            { label: 'Save PDF', title: 'All sheets in one file, in their true size: print it at 100 %', off, async run() {
              const gs = new Map(), layers = new Map(), pages = plan.pages.map(at => ({ wPt: plan.w * MM_TO_PT, hPt: plan.h * MM_TO_PT, content: opsToPDFContent(pmdRecord(plan, at, art, vals, 10).ops, MM_TO_PT / 10, plan.h * MM_TO_PT, gs, layers) }));
              triggerBlobDownload(await buildPDF(pages, gs, { title }, layers), name + '.pdf'); showToast('Saved the paper model as PDF. Print it at 100 %.');
            } },
            { label: 'Save SVG', title: 'One vector file for each sheet, for a cutting machine or a drawing program', off, run() { plan.pages.forEach(at => triggerBlobDownload(new Blob([pmdSVG(plan, at, art, vals, title)], { type: 'image/svg+xml' }), name + (plan.pages.length > 1 ? '-' + (at + 1) : '') + '.svg')); showToast('Saved the paper model as SVG.'); } }
          ]);
        };
        const make = () => ctx.work(() => {
          const P = vals, S = scene(P), paper = ctx.paper(), say = [];
          plan = pmdPlan(P, paper, S); art = null; busy = false;
          if (plan.tooBig) { ctx.show(paper.w, paper.h, () => {}, { back: 'white' }); ctx.setResult({ text: 'One face alone is larger than the paper. Choose a shorter edge.', kind: 'warn' }); files(); return; }
          if (P.art === 'art') {
            if (P.solid === 'lab' || lab) art = own ? { kind: 'own', P: own } : null;
            else { const cap = ctx.capture(); if (cap.ops.length * S.poly.F.length > PMD_MOST) say.push({ text: 'This drawing has too many lines to be repeated on every face, so the faces are left empty. Fewer repeats in its settings help, or a solid with fewer faces.', kind: 'warn' }); else art = { kind: 'draw', cap }; }
          }
          const n = plan.pages.length, cols = Math.min(n, Math.ceil(Math.sqrt(n * 1.6))), rows = Math.ceil(n / cols), gap = 8;
          ctx.show(cols * plan.w + (cols - 1) * gap, rows * plan.h + (rows - 1) * gap, c => plan.pages.forEach((at, i) => {
            c.save(); c.translate((i % cols) * (plan.w + gap), Math.floor(i / cols) * (plan.h + gap)); c.fillStyle = '#ffffff'; c.fillRect(0, 0, plan.w, plan.h); pmdPaint(c, plan, at, art, P); c.restore();
          }), { back: 'none' });
          const wide = 2 * Math.max(...S.poly.V.map(SLD.len)) * plan.f;
          say.push(I18N.T('Sheets of {2}: {1}. Faces: {3}. Glue tabs: {4}.', n, I18N.T(paper.name), S.poly.F.length, plan.tabs), I18N.T('The finished solid just fits in a ball {1} mm wide.', wide.toFixed(0)));
          if (plan.left) say.push(I18N.T('{1} edges have no room for a tab: join them with tape on the inside.', plan.left));
          say.push('Cut along the full lines, fold the dashed lines away from you, and close the last face at the end. Score the folds lightly first.');
          ctx.setResult(say); files();
        });
        const vals = ctx.panel(PMD_SETTINGS(lab), () => ctx.later(make), host);
        ctx.onPaper(make);
        make();
      }
    });
