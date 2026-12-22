    /**
     * V10: the box and grid maker (915): pages of boxes in any number, for charts, storyboards, tickets and cards.
     * "Start with" fills in the other settings (its `fills`), which can then be changed one by one.
     */
    (() => {
      const { INK, GREY, num, raw, say, line, widthOf, fitSize } = SK;
      const BASE = { orient: 'portrait', across: 2, down: 2, gap: 0, corner: 'square', wides: '', groupsAcross: 1, groupsDown: 1, groupGap: 7.5, mark: 'none', own: '', spot: 'corner', inside: 'blank', heading: '', heads: '', groupTitles: '', nameLine: true, dateLine: false, dash: false };
      const READY = {
        numbered: ['20 numbered boxes', { orient: 'landscape', across: 5, down: 4, mark: 'number' }],
        story: ['Storyboard: 6 pictures with lines', { orient: 'landscape', across: 3, down: 2, gap: 5, mark: 'number', inside: 'half', heading: 'Storyboard' }],
        words: ['Vocabulary chart', { across: 3, down: 8, wides: '1, 2, 1.5', heads: 'Word, What it means, Picture', heading: 'New words' }],
        cards: ['8 cards to cut out', { across: 2, down: 4, dash: true, nameLine: false }],
        tickets: ['4 exit tickets', { across: 2, down: 2, dash: true, nameLine: false, mark: 'own', own: 'Exit ticket', spot: 'strip', inside: 'lines' }],
        two: ['Two-column chart', { across: 2, down: 1, heads: 'Yes, No', heading: 'What do you think?' }],
        week: ['Week at a glance', { orient: 'landscape', across: 5, down: 3, heads: 'Monday, Tuesday, Wednesday, Thursday, Friday', heading: 'My week', inside: 'lines' }],
        groups: ['Four groups of ten boxes', { across: 5, down: 2, groupsAcross: 2, groupsDown: 2, gap: 1.3, groupTitles: 'Set 1, Set 2, Set 3, Set 4' }],
        four: ['Blank page: 4 boxes', {}],
      };
      const FIRST = Object.assign({}, BASE, READY.numbered[1]), fills = v => { const set = Object.assign({}, BASE, READY[v][1]); ['heading', 'heads', 'groupTitles', 'own'].forEach(k => { if (set[k]) set[k] = TX(set[k]); }); return set; };
      const listed = s => String(s || '').split(',').map(q => q.trim()).filter(Boolean), letters = n => { let s = ''; for (; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + (n - 1) % 26) + s; return s; };
      // i18n-skip-start
      const CUT = ' stroke-dasharray="2.2 1.6"';
      const grey = (d, w, extra) => `<path d="${d}" stroke="${GREY}" stroke-width="${w}" fill="none"${extra || ''}/>`, dark = (d, w, extra) => `<path d="${d}" stroke="${INK}" stroke-width="${w}" fill="none"${extra || ''}/>`;
      function writing(x, y, w, h) { const step = Math.max(6, Math.min(9, h / 3)), n = Math.floor(h / step); let d = ''; for (let r = 1; r <= n; r++) d += `M${num(x)} ${num(y + h - (n - r) * step)}h${num(w)}`; return d ? grey(d, 0.22) : ''; }
      function inBox(P, x, y, w, h, n, unit) {
        let body = '', top = y; const own = listed(P.own), word = P.mark === 'number' ? String(n) : P.mark === 'letter' ? letters(n) : P.mark === 'own' && own.length ? own[(n - 1) % own.length] : '', s = raw(word), pad = unit * 0.05;
        if (word && P.spot === 'corner') { const z = fitSize(s, unit * 0.11, w - pad * 2, 600); body += say(s, x + pad, y + pad * 0.7 + z * 0.8, z, 600); top += pad * 0.7 + z; }
        if (word && P.spot === 'strip') { const strip = Math.min(h * 0.3, unit * 0.2), z = fitSize(s, strip * 0.62, w - pad * 2, 600); body += say(s, x + w / 2, y + strip * 0.5 + z * 0.36, z, 600, 'middle') + dark(`M${num(x)} ${num(y + strip)}h${num(w)}`, 0.25); top += strip; }
        const left = x + pad, wide = w - pad * 2, low = y + h - pad * 1.2;
        if (P.inside === 'lines' && low - top > 7) body += writing(left, top, wide, low - top);
        if (P.inside === 'half') { const share = (low - top) * 0.42; body += dark(`M${num(x)} ${num(low - share)}h${num(w)}`, 0.25) + (share > 6 ? writing(left, low - share, wide, share) : ''); }
        if (P.inside === 'dots' || P.inside === 'squares') {
          const step = 5, many = Math.floor(wide / step), high = Math.floor((low - top - 1) / step), x0 = x + (w - many * step) / 2, y0 = low - high * step;
          if (high > 0 && many > 0) { let d = ''; if (P.inside === 'dots') { for (let r = 0; r <= high; r++) for (let c = 0; c <= many; c++) d += `M${num(x0 + c * step - 0.35)} ${num(y0 + r * step)}a.35 .35 0 1 0 .7 0a.35 .35 0 1 0 -.7 0Z`; body += `<path d="${d}" fill="${GREY}"/>`; } else { for (let r = 0; r <= high; r++) d += `M${num(x0)} ${num(y0 + r * step)}h${many * step}`; for (let c = 0; c <= many; c++) d += `M${num(x0 + c * step)} ${num(y0)}v${high * step}`; body += grey(d, 0.18); } }
        }
        if (word && P.spot === 'middle') { const z = fitSize(s, unit * 0.36, w - pad * 4, 600); body += say(s, x + w / 2, y + h / 2 + z * 0.36, z, 600, 'middle'); }
        return body;
      }
      // i18n-skip-end
      function page(P, W, H, index) { // null when the boxes would be too small
        const scale = Math.sqrt(W * H) / 222, type = 4.8 * scale, across = P.across, down = P.down, ga = P.groupsAcross, gd = P.groupsDown, heads = listed(P.heads), titles = listed(P.groupTitles); let body = '', top = 0;
        if (P.nameLine || P.dateLine) {
          if (P.nameLine) body += say('Name:', 0, type, type) + line(widthOf('Name:', type) + 2, type + 1, W * 0.55, type + 1); if (P.dateLine) body += say('Date:', W * 0.65, type, type) + line(W * 0.65 + widthOf('Date:', type) + 2, type + 1, W, type + 1); top += type * 1.9;
        }
        const name = String(P.heading || '').trim(); if (name) { const z = fitSize(raw(name), 9 * scale, W); body += say(raw(name), 0, top + z * 0.85, z, 700); top += z * 1.35; }
        const gHead = titles.length ? type * 1.6 : 0, cHead = heads.length ? type * 1.7 : 0, aw = (W - P.groupGap * (ga - 1)) / ga, ah = (H - top - P.groupGap * (gd - 1)) / gd, parts = listed(P.wides).map(Number).filter(v => v > 0), shares = Array.from({ length: across }, (_, c) => parts[c] || (parts.length ? parts[parts.length - 1] : 1)), total = shares.reduce((t, v) => t + v, 0);
        const room = aw - P.gap * (across - 1), bh = (ah - gHead - cHead - P.gap * (down - 1)) / down, narrow = room * Math.min(...shares) / total; if (narrow < 3 || bh < 3) return null;
        const unit = Math.min(room / across, bh), r = P.corner === 'round' ? Math.min(4, unit * 0.12) : 0, per = across * down * ga * gd, dash = P.dash ? CUT : ''; let n = P.carryOn ? index * per : 0, frames = '';
        for (let gy = 0; gy < gd; gy++) for (let gx = 0; gx < ga; gx++) {
          const x0 = gx * (aw + P.groupGap), y0 = top + gy * (ah + P.groupGap), t = titles[gy * ga + gx]; if (t) body += say(raw(t), x0, y0 + type, fitSize(raw(t), type * 1.1, aw, 600), 600);
          let x = x0; const cols = shares.map(v => { const w = room * v / total, q = [x, w]; x += w + P.gap; return q; });
          heads.slice(0, across).forEach((s, c) => { body += say(raw(s), cols[c][0] + cols[c][1] / 2, y0 + gHead + type, fitSize(raw(s), type, cols[c][1] - 2, 600), 600, 'middle'); });
          for (let row = 0; row < down; row++) cols.forEach(([left, w], c) => {
            n++; const y = y0 + gHead + cHead + row * (bh + P.gap); body += inBox(P, left, y, w, bh, n, unit);
            if (P.gap === 0 && !r) frames += (row ? '' : `M${num(left)} ${num(y)}h${num(w)}`) + (c ? '' : `M${num(left)} ${num(y)}v${num(bh)}`) + `M${num(left)} ${num(y + bh)}h${num(w)}M${num(left + w)} ${num(y)}v${num(bh)}`;
            else body += `<rect x="${num(left)}" y="${num(y)}" width="${num(w)}" height="${num(bh)}" rx="${num(r)}" fill="none" stroke="${INK}" stroke-width=".4"${dash}/>`;
          });
        }
        return { body: body + (frames ? dark(frames, 0.4, dash) : ''), per, w: room * shares[0] / total, h: bh, same: shares.every(v => v === shares[0]) };
      }
      defTemplate(915, 'box-maker', 'Box and grid maker', 'Organizers, planning & forms',
        'A page of boxes in any number and size: numbered boxes, storyboards, vocabulary charts, exit tickets, cards to cut out, a week at a glance. Start with a ready page, then change anything: columns, rows, groups, spaces, headings, labels, writing lines or dots.',
        [Object.assign(pSel('start', 'Start with (fills in the settings below)', 'numbered', Object.keys(READY).map(k => [k, READY[k][0]])), { fills }), pInt('across', 'Columns', FIRST.across, 1, 40), pInt('down', 'Rows', FIRST.down, 1, 60), pLen('gap', 'Space between boxes', FIRST.gap, 0, 50), pSel('corner', 'Corners', FIRST.corner, [['square', 'Square'], ['round', 'Rounded']]),
          pText('wides', 'Column widths compared with each other (1, 3 makes the second three times as wide)', FIRST.wides), pInt('groupsAcross', 'Groups across', FIRST.groupsAcross, 1, 12), pInt('groupsDown', 'Groups down', FIRST.groupsDown, 1, 12), Object.assign(pLen('groupGap', 'Space between groups', FIRST.groupGap, 0, 80), { on: P => P.groupsAcross * P.groupsDown > 1 }),
          pSel('mark', 'Label in each box', FIRST.mark, [['none', 'None'], ['number', 'Numbers'], ['letter', 'Letters'], ['own', 'My own words']]), Object.assign(pText('own', 'My words, separated by commas', FIRST.own), { on: P => P.mark === 'own' }), Object.assign(pSel('spot', 'Label position', FIRST.spot, [['corner', 'Small, in the corner'], ['strip', 'In a strip across the top'], ['middle', 'Large, in the middle']]), { on: P => P.mark !== 'none' }),
          pSel('inside', 'Inside each box', FIRST.inside, [['blank', 'Blank'], ['lines', 'Writing lines'], ['half', 'Picture space above, lines below'], ['dots', 'Dots'], ['squares', 'Small squares']]), pText('heading', 'Title', FIRST.heading), pText('heads', 'Column headings, separated by commas', FIRST.heads), pText('groupTitles', 'Group titles, separated by commas', FIRST.groupTitles),
          pBool('nameLine', 'Name line', FIRST.nameLine), pBool('dateLine', 'Date line', FIRST.dateLine), pBool('dash', 'Dashed lines, for cutting', FIRST.dash), pInt('pagesMany', 'Pages', 1, 1, 40), Object.assign(pBool('carryOn', 'Keep counting on the next page', true), { on: P => P.pagesMany > 1 })],
        (g, P, A, pageIdx) => {
          const r = page(P, A.w, A.h, pageIdx); if (!r) { const s = 'The boxes are too small to print. Use fewer rows or columns, less space, or larger paper.'; SK.put(g, SK.flow(s, 0, 10, A.w, 5).body, A.x, A.y, 1); return s; }
          SK.put(g, r.body, A.x, A.y, 1); return r.same ? TX('{1} boxes on the page. Each box is {2} × {3}.', r.per, fmtLen(r.w, P), fmtLen(r.h, P)) : TX('{1} boxes on the page. The first box is {2} × {3}.', r.per, fmtLen(r.w, P), fmtLen(r.h, P));
        }, { page: { mt: 12.7, mb: 12.7, ml: 12.7, mr: 12.7, orient: 'landscape' }, pages: P => P.pagesMany });
    })();
