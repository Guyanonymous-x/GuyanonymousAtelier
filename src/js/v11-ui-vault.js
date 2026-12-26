    /**
     * ============================================================================
     * V11 "FOLD IT" (ideas 37 and 38): a tab of the dialog Make real things
     * The pieces of the Muqarnas Planner and the sections of the Dome generator at their true size, on as many pages as they need.
     *
     * vuItems(id, P, V)      what has to be printed: [{ w, h (mm), copies, name, paint(c, k, ox, oy) }]
     * vuPages(items, paper, V)   where it goes: [{ items: [{ it, x, y, turn, win, part }] }]. What is larger than a page is spread over several
     *                        (win: the part of it that this page shows), with a strip of overlap to glue
     * vuPaint(c, k, page...)  draws one page, on a canvas or a recorder, k pixels to the mm
     * ============================================================================
     */
    const VU_INK = '#241f1c', VU_CAP = 6, VU_FOOT = 11;
    const vuPen = (c, k) => kind => {
      c.globalAlpha = 1; c.strokeStyle = VU_INK; c.lineCap = 'round'; c.lineJoin = 'round';
      c.lineWidth = (kind === 'cut' ? 0.35 : kind === 'thin' ? 0.2 : 0.25) * k;
      c.setLineDash(kind === 'fold' ? [2.6 * k, 1.5 * k] : kind === 'dots' ? [0.25 * k, 1.1 * k] : []);
    };
    function vuText(c, k, str, x, y, size, align, turn) {
      c.save(); c.globalAlpha = 1; c.fillStyle = VU_INK; c.font = `${size * k}px Georgia`; c.textAlign = align || 'center'; c.textBaseline = 'middle';
      c.translate(x, y); if (turn) c.rotate(turn); c.fillText(str, 0, 0); c.restore();
    }
    function vuItems(id, P, V) {
      if (id === 'muqarnas') {
        const M = VLT.model(P), tint = VLT.tints(PALETTES[state.illumination]), white = [255, 255, 255];
        const list = M.groups.map(g => {
          const col = V.colour ? VLT.hexOf(VLT.mix(tint(g.tier - 1), white, g.kind === 'C' ? 0.45 : 0.72)) : '#ffffff';
          return { w: g.net.w, h: g.net.h, copies: g.count, name: TX('No. {1}: {2}, {3}', g.no, VLT.pieceName(g), VLT.tierWords(g)), short: TX('No. {1}', g.no), paint(c, k, ox, oy) {
            VLT.netPaint(c, g.net, k, ox, oy, vuPen(c, k), { tint: col, tabCol: '#f1f1ee' });
            const f = g.net.faces[0], m = VLT.cen(f), size = Math.min(5, Math.sqrt(g.net.w * g.net.h) * 0.09); vuText(c, k, String(g.no), ox + (m[0] - g.net.box[0][0]) * k, oy + (m[1] - g.net.box[1][0]) * k, size);
          } };
        });
        if (V.plan) {
          const w = M.box[0][1] - M.box[0][0], h = M.box[1][1] - M.box[1][0];
          list.push({ w, h, copies: 1, once: true, name: TX('The plan at true size'), short: TX('The plan at true size'), paint(c, k, ox, oy) {
            const at = p => [ox + (p[0] - M.box[0][0]) * k, oy + (p[1] - M.box[1][0]) * k], pen = vuPen(c, k);
            pen('thin'); M.tiles.forEach(t => { c.beginPath(); t.pts.forEach((p, i) => { const q = at(p); if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }); c.closePath(); c.stroke(); });
            M.tiles.forEach(t => { const m = at(VLT.cen(t.pts)); vuText(c, k, String(t.group.no), m[0], m[1], Math.min(6, P.side * 0.16)); });
          } });
        }
        return list;
      }
      const g = VLTDOME.gore(P), tint = V.colour ? VLTDOME.tintOf(Object.assign({}, P, { colour: 'fill' }), PALETTES[state.illumination]) : null;
      return [{ w: g.w, h: g.h, copies: P.n, name: TX('Section'), short: TX('Section'), paint(c, k, ox, oy) { VLTDOME.gorePaint(c, P, k, ox, oy, vuPen(c, k), { tabs: true, tint: tint ? role => VLT.hexOf(VLT.mix(tint(role), [255, 255, 255], 0.12)) : null }); } }];
    }
    function vuPages(items, paper, V) {
      const W = paper.w - 2 * V.margin, H = paper.h - 2 * V.margin - VU_FOOT, all = [], pages = [], lap = V.lap;
      items.forEach(it => { for (let i = 0; i < (V.what === 'all' && !it.once ? it.copies : 1); i++) all.push(it); });
      const fit = [], large = [];
      all.forEach(it => { const stands = it.w <= W && it.h + VU_CAP <= H, lies = it.h <= W && it.w + VU_CAP <= H; if (stands || lies) fit.push({ it, stands, lies }); else large.push(it); });
      // upright, or a quarter turn where more of the same piece then go on a page: whichever takes the fewer pages
      const grid = (w, h) => Math.floor((W + 3) / (w + 3)) * Math.floor((H + 3) / (h + VU_CAP + 3)), way = (o, best) => { const turn = !o.stands || (best && o.lies && grid(o.it.h, o.it.w) > grid(o.it.w, o.it.h)); return { it: o.it, turn, w: turn ? o.it.h : o.it.w, h: (turn ? o.it.w : o.it.h) + VU_CAP }; };
      const tries = [false, true].map(best => { const list = fit.map(o => way(o, best)); return { list, laid: VLT.pack(list, W, H, 3) }; }), use = tries[1].laid.pages.length < tries[0].laid.pages.length ? tries[1] : tries[0], laid = use.laid;
      laid.pages.forEach(p => pages.push({ items: p.map(({ i, x, y }) => ({ it: use.list[i].it, turn: use.list[i].turn, x, y, w: use.list[i].w, h: use.list[i].h - VU_CAP })) }));
      large.forEach(it => {
        const need = (w, h) => [Math.max(1, Math.ceil((w - lap) / (W - lap) - 1e-9)), Math.max(1, Math.ceil((h - lap) / (H - VU_CAP - lap) - 1e-9))], up = need(it.w, it.h), flat = need(it.h, it.w), turn = flat[0] * flat[1] < up[0] * up[1], [cols, rows] = turn ? flat : up, w = turn ? it.h : it.w, h = turn ? it.w : it.h;
        for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
          const win = { x: q * (W - lap), y: r * (H - VU_CAP - lap) }; win.w = Math.min(W, w - win.x); win.h = Math.min(H - VU_CAP, h - win.y);
          pages.push({ items: [{ it, turn, x: 0, y: 0, w, h, win, part: r * cols + q + 1, parts: cols * rows, col: q, row: r, cols, rows }] });
        }
      });
      return pages;
    }
    function vuPaint(c, k, page, no, count, paper, V, title) {
      const m = V.margin * k;
      page.items.forEach(o => {
        const x = m + o.x * k, y = m + o.y * k, win = o.win || { x: 0, y: 0, w: o.w, h: o.h };
        c.save();
        if (o.win) { c.beginPath(); c.rect(x, y, win.w * k, win.h * k); c.clip(); }
        c.translate(x - win.x * k, y - win.y * k);
        if (o.turn) { c.translate(o.w * k, 0); c.rotate(Math.PI / 2); }
        o.it.paint(c, k, 0, 0);
        c.restore();
        if (o.win) {   // where the neighbours come: to the edge of the strip that is glued
          const pen = vuPen(c, k); pen('dots'); c.beginPath();
          if (o.col) { c.moveTo(x + V.lap * k, y); c.lineTo(x + V.lap * k, y + win.h * k); } if (o.row) { c.moveTo(x, y + V.lap * k); c.lineTo(x + win.w * k, y + V.lap * k); }
          c.stroke(); pen('thin'); c.beginPath();
          if (o.col < o.cols - 1) { c.moveTo(x + win.w * k, y); c.lineTo(x + win.w * k, y + win.h * k); } if (o.row < o.rows - 1) { c.moveTo(x, y + win.h * k); c.lineTo(x + win.w * k, y + win.h * k); }
          c.stroke(); c.setLineDash([]);
        }
        let say = o.win ? TX('{1}, page {2} of {3} (row {4}, column {5})', o.it.name, o.part, o.parts, o.row + 1, o.col + 1) : o.w > 62 ? o.it.name : o.it.short;
        if (V.what !== 'all' && !o.it.once) say = TX('{1}. Make {2}', say, o.it.copies);
        c.font = `${3 * k}px Georgia`; const wide = c.measureText(say).width, room = Math.max(o.win ? win.w : o.w, 18) * k;
        vuText(c, k, say, x + (o.win ? win.w : o.w) * k / 2, y + (win.h + VU_CAP * 0.5) * k, wide > room ? Math.max(1.8, 3 * room / wide) : 3);
      });
      // at the foot: a length to check the print with
      const y = (paper.h - V.margin - 3) * k, x = V.margin * k; vuPen(c, k)('thin'); c.setLineDash([]); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 50 * k, y); for (let i = 0; i <= 5; i++) { c.moveTo(x + i * 10 * k, y - (i % 5 ? 1 : 2) * k); c.lineTo(x + i * 10 * k, y); } c.stroke();
      vuText(c, k, TX('50 mm: print at 100%, then measure this line'), x + 53 * k, y - 0.5 * k, 2.7, 'left');
      vuText(c, k, TX('{1}: {2} / {3}', TX(title), no, count), (paper.w - V.margin) * k, y - 0.5 * k, 2.7, 'right');
    }
    // the plates that the dome generator can use, by their own names (here, since it needs mtRect of make-tile.js and all the plates)
    {
      const p = GX['vault-dome'].params.find(q => q.k === 'plate'), list = VLTDOME.plates().filter(q => VLTDOME.plateCell({ plate: q.id, angle: 0 }));
      p.opts = list.map(q => [q.id, q.name]); p.def = list.length ? list[0].id : ''; state.generators.ext['vault-dome'].plate = p.def;
    }
    const VU_SETTINGS = dome => [
      { k: 'size', label: dome ? 'Width of the dome at its base (mm)' : 'Side of a square (mm)', t: 'range', def: dome ? 200 : 40, min: dome ? 40 : 10, max: dome ? 2000 : 150, step: dome ? 5 : 1, tip: 'The true size. It changes the drawing behind this window as well.' },
      { k: 'what', label: 'What to print', t: 'sel', def: 'all', opts: dome ? [['all', 'All the sections'], ['one', 'One section, to copy']] : [['all', 'All the pieces'], ['one', 'One of each, to copy']], tip: 'Everything you need, or one of each to trace or to cut several layers at once. The number to make stands beside it.' },
      { k: 'colour', label: 'Colours', t: 'bool', def: dome, tip: 'Prints the colours of the drawing in pale shades, or only the lines.' }
    ].concat(dome ? [] : [{ k: 'plan', label: 'Add the plan at true size', t: 'bool', def: false, tip: 'The numbered plan to build on or to lay beside your work, spread over several pages when it is large.' }], [
      { k: 'page', label: 'Page in the preview', t: 'range', def: 1, min: 1, max: 100, step: 1, tip: 'Which page you see here. All of them go in the PDF.' },
      { k: 'margin', label: 'Margin (mm)', t: 'range', def: 8, min: 4, max: 25, step: 1, adv: true, tip: 'The edge that stays empty. Most printers cannot print the last few millimetres.' },
      { k: 'lap', label: 'Overlap of joined pages (mm)', t: 'range', def: 10, min: 4, max: 25, step: 1, adv: true, tip: 'How far two pages overlap when something is larger than one page. Glue the next page up to the dotted line.' }
    ]);
    makeTab({
      id: 'fold', name: 'Fold it', order: 37, needs: ['paper'],
      build(host, ctx) {
        const id = state.mode === 'generators' ? state.generators.activeId : '', dome = id === 'vault-dome';
        const intro = document.createElement('p'); intro.className = 'text-xs text-amber-100/85'; host.appendChild(intro);
        if (!dome && id !== 'muqarnas') { intro.textContent = 'This tab prints pieces to fold for two generators: the Muqarnas Planner and Dome Patterns & Sections. Open one of them first; both are in the library under Solids: plates, nets and domes.'; ctx.show(1, 1, () => {}, {}); ctx.setResult('Nothing to fold in this drawing.'); return; }
        intro.textContent = dome ? 'The sections of the dome at their true size, with tabs. Thin card is best for a small dome, stiff card for a large one.' : 'The numbered pieces at their true size, with tabs. Card of 160 to 220 g/m² folds well. Build from the top down, or tier by tier.';
        const key = dome ? 'dia' : 'side';
        const last = MAKE_UI.vals.fold || {}; MAKE_UI.vals.fold = Object.assign({}, last, { size: gxParams(id)[key], page: 1 }, last.own === id ? {} : { own: id, colour: dome });   // (the other generator has its own usual colours)
        let pages = [], P = null;
        const picture = () => { const paper = ctx.paper(), no = Math.max(1, Math.min(pages.length, vals.page)); ctx.show(paper.w, paper.h, (c, k) => { c.save(); c.scale(1 / k, 1 / k); vuPaint(c, k, pages[no - 1], no, pages.length, paper, vals, GX[id].name); c.restore(); }, { back: 'white' }); };
        const record = (page, no) => { const paper = ctx.paper(), k = state.pxPerMM, rec = new VectorRecorder(); vuPaint(rec, k, page, no, pages.length, paper, vals, GX[id].name); return { rec, wPx: paper.w * k, hPx: paper.h * k }; };
        const make = () => ctx.work(() => {
          P = Object.assign(gxParams(id), { [key]: vals.size }); const paper = ctx.paper(), items = vuItems(id, P, vals); pages = vuPages(items, paper, vals);
          const parts = pages.filter(p => p.items[0].win).length, many = pages.length > 150, name = ctx.fileName('fold');
          const say = [dome ? TX('{1} sections on {2} pages of {3}.', P.n, pages.length, paper.name) : TX('{1} pieces of {2} kinds on {3} pages of {4}.', items.reduce((sum, i) => sum + (i.once ? 0 : i.copies), 0), items.filter(i => !i.once).length, pages.length, paper.name), TX('Page {1} is shown.', Math.min(vals.page, pages.length))];
          if (parts) say.push(TX('{1} of the pages are parts of something larger than one page. Glue each next page over the last one, up to its dotted line.', parts));
          if (dome && P.fit === 'round') say.push('Drawn for paper that gives. For stiff card choose the width with flat sides, in the advanced settings of the drawing.');
          if (dome && P.pat === 'plate' && !VLTDOME.plateCell(P)) say.push('The repeat of this plate is too wide for a dome; the stars are shown instead.');
          say.push('Solid lines are cut. Dashed lines are folded away from you, dotted lines towards you. The printed side comes on the outside.');
          if (many) say.push({ text: 'That is more than 150 pages. Make it smaller, or print one of each.', kind: 'warn' });
          ctx.setResult(say); picture();
          ctx.saves([
            { label: 'Save PDF', title: 'All the pages at true size', off: many, async run() { const got = await savePagesPDF(pages.map((p, i) => record(p, i + 1)), getActiveExportContext(), name + '-' + paper.key + '.pdf'); showToast(TX('Saved {1} pages as PDF. Print them at 100%.', got)); } },
            { label: 'Save this page as SVG', title: 'The page in the preview at true size, for a cutting machine or a drawing program', run() { const no = Math.max(1, Math.min(pages.length, vals.page)), one = record(pages[no - 1], no), n2 = v => v.toFixed(2); triggerBlobDownload(new Blob([`<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${n2(paper.w)}mm" height="${n2(paper.h)}mm" viewBox="0 0 ${n2(one.wPx)} ${n2(one.hPx)}">\n<title>${escapeXML(I18N.T(ctx.title))}</title>\n${opsToSVGBody(one.rec.ops, 'v')}</svg>\n`], { type: 'image/svg+xml' }), name + '-' + no + '.svg'); showToast('Saved the page as SVG.'); } }
          ]);
        });
        const vals = ctx.panel(VU_SETTINGS(dome), keys => {
          if (keys.includes('size')) gxSet(id, { [key]: vals.size });
          ctx.later(make);
        }, host);
        ctx.onPaper(make);
        make();
      }
    });
