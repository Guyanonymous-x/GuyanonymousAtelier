    /**
     * V5.0: class lists and records for teachers. Every sheet takes a stored class list (or typed names, or blank rows)
     * and prints as many pages as the list needs. Nothing a teacher writes on the sheet is kept by the app.
     */
    const CLASS_CAT = 'Class lists & records';
    (() => {
      const CLASS_INFO = [pText('teacher', 'Teacher', ''), pText('className', 'Class', ''), pText('term', 'Term or dates', '')];
      const ROWS = [pLen('rowH', 'Row height', 7, 4, 20, 0.5), pBool('shade', 'Shade every other row', true), pBool('numbered', 'Number the rows', true)];
      const INFO_H = 8;
      // the drawable height, worked out from the settings alone so the page count and the drawing agree
      function areaH(P) {
        const H = pageDims(P)[1]; let h = H - P.mt - P.mb; if (h < 10) h = H - 4;
        if (P.header && P.header !== 'none') h -= (P.header === 'full' ? 17 : (P.header === 'title' || P.header === 'nameDate') ? 8.5 : 0) + 2;
        if (P.ruler) h -= 10;
        return h;
      }
      const listOf = s => String(s || '').split(/[,;\n]+/).map(t => t.trim()).filter(Boolean);
      function fitText(g, str, x, y, maxW, o) {
        let size = o.size || 3; const min = o.min || 1.8;
        while (size > min && g.textWidth(str, size) > maxW) size -= 0.1;
        let s = String(str);
        if (g.textWidth(s, size) > maxW) { while (s.length > 1 && g.textWidth(s + '…', size) > maxW) s = s.slice(0, -1); s += '…'; }
        g.text(s, x, y, Object.assign({}, o, { size }));
      }
      // Teacher / Class / Term strip; extra = [[label, value], ...]
      function infoStrip(g, P, A, extra) {
        const f = [['Teacher', P.teacher], ['Class', P.className], ['Term', P.term]].concat(extra || []).filter(x => x[0]);
        const w = A.w / f.length, y = A.y + 5;
        f.forEach(([lab, val], i) => {
          const x = A.x + i * w, lw = g.textWidth(lab + ':', 2.6) + 1.5;
          g.text(lab + ':', x, y, { size: 2.6, bold: true, c: P.textCol });
          if (val) fitText(g, val, x + lw, y, w - lw - 3, { size: 3, c: P.textCol });
          else g.line(x + lw, y + 0.6, x + w - 4, y + 0.6, { c: P.ink, w: 0.2 });
        });
        return { x: A.x, y: A.y + INFO_H, w: A.w, h: A.h - INFO_H };
      }
      function keyStrip(g, P, A, text) {
        if (!text) return A;
        g.text(text, A.x, A.y + A.h - 1.2, { size: 2.4, c: P.textCol, italic: true });
        return { x: A.x, y: A.y, w: A.w, h: A.h - 5 };
      }
      const rowsPerPage = (P, fixedH, footN) => Math.max(1, Math.floor((areaH(P) - fixedH) / P.rowH) - (footN || 0));
      // a list a little longer than a page goes on one page with shorter rows (down to about three quarters of the row height)
      const fitPer = (n, per) => (n > per && n <= Math.floor(per * 1.45)) ? n : per;
      const pagesFor = (n, per) => Math.max(1, Math.ceil(n / fitPer(n, per)));

      /**
       * The roster grid. o: { names (this page), first (index of the first row), nameW, nameHead, cols: [{t, wt, grp, heavy, sub: [..]}], headH, rot (0|90),
       *   subRows: [labels], foot: [labels], rowH, cell(g, x, y, w, h, col, row) }
       */
      function rosterGrid(g, P, A, o) {
        const thin = { c: P.ink, w: 0.15 }, bold = { c: P.ink2, w: 0.35 }, mid = { c: P.ink2, w: 0.25 };
        const numW = P.numbered ? 7 : 0, nameW = Math.min(o.nameW, A.w * 0.5), x0 = A.x, x1 = A.x + A.w, gx = x0 + numW + nameW, gw = x1 - gx;
        const tw = o.cols.reduce((s, c) => s + (c.wt || 1), 0), xs = [gx];
        o.cols.forEach(c => xs.push(xs[xs.length - 1] + gw * (c.wt || 1) / tw));
        const grpH = o.cols.some(c => c.grp) ? 6 : 0, headH = o.headH || 9, subRows = o.subRows || [], subH = 6, foot = o.foot || [];
        const n = o.names.length, avail = A.h - grpH - headH - subRows.length * subH;
        const rowH = Math.min(o.rowH || P.rowH, avail / Math.max(1, n + foot.length));
        const yHead = A.y + grpH, yBody = yHead + headH + subRows.length * subH, yEnd = yBody + (n + foot.length) * rowH;
        const nameSize = Math.min(3.4, rowH * 0.5);
        g.layer('Shading', () => {
          if (P.shade) for (let r = 1; r < n; r += 2) g.fillRect(x0, yBody + r * rowH, A.w, rowH, '#f0f0f0', 1);
          g.fillRect(x0, A.y, A.w, yBody - A.y, '#f6f6f6', 1);
          if (foot.length) g.fillRect(x0, yBody + n * rowH, A.w, foot.length * rowH, '#f6f6f6', 1);
        });
        g.layer('Headings', () => {
          for (let i = 0; i < o.cols.length;) {
            const gname = o.cols[i].grp; let j = i; while (j + 1 < o.cols.length && o.cols[j + 1].grp === gname) j++;
            if (gname) fitText(g, gname, (xs[i] + xs[j + 1]) / 2, A.y + 4.3, xs[j + 1] - xs[i] - 1, { size: 2.8, bold: true, align: 'center', c: P.textCol });
            i = j + 1;
          }
          if (numW) g.text('#', x0 + numW / 2, yHead + headH - 2, { size: 2.6, bold: true, align: 'center', c: P.textCol });
          g.text(o.nameHead || 'Name', x0 + numW + 1.5, yHead + headH - 2, { size: 2.8, bold: true, c: P.textCol });
          o.cols.forEach((c, i) => {
            if (!c.t) return; const w = xs[i + 1] - xs[i];
            if (o.rot === 90) fitText(g, c.t, xs[i] + w / 2 + 0.9, yHead + headH - 1.2, headH - 2.4, { size: Math.min(2.8, w * 0.7), rot: -90, c: P.textCol });
            else fitText(g, c.t, xs[i] + w / 2, yHead + headH - 2, w - 1, { size: Math.min(2.8, headH * 0.4), align: 'center', c: P.textCol, bold: !!c.b });
          });
          subRows.forEach((lab, k) => {
            const y = yHead + headH + k * subH;
            g.text(lab, gx - 1.5, y + subH - 1.8, { size: 2.4, align: 'right', italic: true, c: P.textCol });
            o.cols.forEach((c, i) => { if (c.sub && c.sub[k] != null) fitText(g, String(c.sub[k]), (xs[i] + xs[i + 1]) / 2, y + subH - 1.8, xs[i + 1] - xs[i] - 0.8, { size: 2.3, align: 'center', c: P.textCol }); });
          });
        });
        g.layer('Names', () => {
          o.names.forEach((nm, r) => {
            const y = yBody + r * rowH;
            if (numW) g.text(String(o.first + r + 1), x0 + numW / 2, y + rowH / 2, { size: Math.min(2.6, rowH * 0.42), align: 'center', base: 'middle', c: P.ink });
            if (nm) fitText(g, nm, x0 + numW + 1.5, y + rowH / 2, nameW - 3, { size: nameSize, base: 'middle', c: P.textCol });
          });
          foot.forEach((lab, k) => g.text(lab, gx - 1.5, yBody + (n + k) * rowH + rowH / 2, { size: Math.min(2.6, rowH * 0.42), align: 'right', base: 'middle', bold: true, c: P.textCol }));
        });
        if (o.cell) g.layer('Cells', () => { for (let r = 0; r < n; r++) o.cols.forEach((c, i) => o.cell(g, xs[i], yBody + r * rowH, xs[i + 1] - xs[i], rowH, i, r)); });
        g.layer('Grid', () => {
          const segs = [];
          for (let r = 0; r <= n + foot.length; r++) segs.push([x0, yBody + r * rowH, x1, yBody + r * rowH]);
          subRows.forEach((_, k) => segs.push([gx, yHead + headH + k * subH, x1, yHead + headH + k * subH]));
          if (grpH) segs.push([gx, yHead, x1, yHead]);
          xs.forEach((x, i) => { if (i > 0 && i < xs.length - 1 && !o.cols[i].heavy && !(o.cols[i].grp && o.cols[i].grp !== o.cols[i - 1].grp)) segs.push([x, yHead, x, yEnd]); });
          if (numW) segs.push([x0 + numW, A.y, x0 + numW, yEnd]);
          g.lines(segs, thin);
          const heavy = [];
          xs.forEach((x, i) => { if (i > 0 && i < xs.length - 1 && (o.cols[i].heavy || (o.cols[i].grp && o.cols[i].grp !== o.cols[i - 1].grp))) heavy.push([x, o.cols[i].grp ? A.y : yHead, x, yEnd]); });
          heavy.push([x0, yBody, x1, yBody]); if (foot.length) heavy.push([x0, yBody + n * rowH, x1, yBody + n * rowH]);
          g.lines(heavy, mid);
          g.rect(x0, A.y, A.w, yEnd - A.y, bold); g.line(gx, A.y, gx, yEnd, bold);
        });
        return { xs, yBody, rowH, yEnd };
      }
      const checkbox = (g, P, x, y, w, h) => { const s = Math.min(w, h) * 0.5; g.rect(x + (w - s) / 2, y + (h - s) / 2, s, s, { c: P.ink, w: 0.2 }); };
      // one page of names: the slice for this page and the index of its first row
      const pageSlice = (names, per0, pageIdx) => { const per = fitPer(names.length, per0), p = Math.min(pageIdx, pagesFor(names.length, per) - 1); return { list: names.slice(p * per, p * per + per), first: p * per, p }; };
      const noteInfo = (names, s) => (names.note ? names.note + ' ' : '') + s;

      /* ---------- 300 daily attendance, one month ---------- */
      const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      const now = new Date();
      function schoolDays(P) {
        const y = P.year, m = +P.month - 1, n = new Date(y, m + 1, 0).getDate(), out = [], closed = new Set(listOf(P.closed).map(Number));
        for (let d = 1; d <= n; d++) { const wd = new Date(y, m, d).getDay(); if (P.weekends || (wd !== 0 && wd !== 6)) out.push({ d, wd, closed: closed.has(d) }); }
        return out;
      }
      const ATT_FIX = P => INFO_H + 6 + 10 + 5, ATT_FOOT = P => (P.dayTotals ? 2 : 0);
      defTemplate(300, 'attendance-month', 'Daily attendance register (one month)', CLASS_CAT,
        'One month of school days across the top, the class down the side, totals for each student and each day, and a key for the marks.',
        NAME_PARAMS.concat(CLASS_INFO, [pSel('month', 'Month', String(now.getMonth() + 1), MONTHS.map((m, i) => [String(i + 1), m])), pInt('year', 'Year', now.getFullYear(), 2000, 2100),
          pBool('weekends', 'Include weekends', false), pText('closed', 'Days with no school (shaded), e.g. 11, 24', ''), pBool('totals', 'Totals for each student (P, A, T)', true),
          pBool('dayTotals', 'Daily totals along the foot', true), pText('key', 'Key', '/ present    A absent    T late    E excused    – no school')], ROWS),
        (g, P, A0, local, { pageIdx }) => {
          const names = namesFor(P), days = schoolDays(P), per = rowsPerPage(P, ATT_FIX(P), ATT_FOOT(P)), s = pageSlice(names, per, pageIdx);
          let A = infoStrip(g, P, A0, [['Month', `${MONTHS[+P.month - 1]} ${P.year}`]]); A = keyStrip(g, P, A, P.key);
          const cols = days.map(d => ({ t: String(d.d), sub: ['SMTWTFS'[d.wd]], heavy: d.wd === 1 && days[0] !== d, closed: d.closed }));
          if (P.totals) ['P', 'A', 'T'].forEach((t, i) => cols.push({ t, b: true, wt: 1.2, heavy: i === 0 }));
          rosterGrid(g, P, A, {
            names: s.list, first: s.first, nameW: 46, cols, headH: 6, subRows: ['Day'], foot: P.dayTotals ? ['Present', 'Absent'] : [],
            cell: (g2, x, y, w, h, i) => { if (cols[i].closed) g2.fillRect(x, y, w, h, '#d9d9d9', 1); }
          });
          return noteInfo(names, `${days.length} days in ${MONTHS[+P.month - 1]} ${P.year}; ${names.real} students${pagesFor(names.length, per) > 1 ? `, page ${s.p + 1} of ${pagesFor(names.length, per)}` : ''}.`);
        }, { page: { orient: 'landscape' }, pages: P => pagesFor(namesFor(P).length, rowsPerPage(P, ATT_FIX(P), ATT_FOOT(P))) });

      /* ---------- 301 weekly attendance and lunch count ---------- */
      const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
      const WK_FOOT = P => 1 + (P.lunch ? listOf(P.lunchChoices).length : 0);
      defTemplate(301, 'attendance-week', 'Weekly attendance and lunch count', CLASS_CAT,
        'One week: a “here” column and a lunch column for each day, with daily totals and a count for each lunch choice.',
        NAME_PARAMS.concat(CLASS_INFO, [pText('weekOf', 'Week of', ''), pInt('days', 'School days', 5, 1, 7), pBool('lunch', 'Lunch column for each day', true),
          pText('lunchChoices', 'Lunch choices (counted at the foot)', 'Hot, Cold, Home'), pText('key', 'Key', '/ here    A absent    T late')], ROWS),
        (g, P, A0, local, { pageIdx }) => {
          const names = namesFor(P), choices = listOf(P.lunchChoices), per = rowsPerPage(P, INFO_H + 6 + 9 + 5, WK_FOOT(P)), s = pageSlice(names, per, pageIdx);
          let A = infoStrip(g, P, A0, [['Week of', P.weekOf]]);
          A = keyStrip(g, P, A, I18N.mark([P.key, P.lunch && choices.length ? TX('Lunch choices:') + ' ' + choices.join(', ') : ''].filter(Boolean).join('      ')));
          const cols = [];
          WEEKDAYS.slice(0, P.days).forEach(d => { cols.push({ t: 'Here', grp: d }); if (P.lunch) cols.push({ t: 'Lunch', grp: d }); });
          rosterGrid(g, P, A, { names: s.list, first: s.first, nameW: 50, cols, headH: 7, foot: ['Total here'].concat(P.lunch ? choices : []) });
          return noteInfo(names, `${names.real} students, ${P.days} days.`);
        }, { page: { orient: 'landscape' }, pages: P => pagesFor(namesFor(P).length, rowsPerPage(P, INFO_H + 6 + 9 + 5, WK_FOOT(P))) });

      /* ---------- 302 sign-in / sign-out ---------- */
      defTemplate(302, 'sign-in-out', 'Sign-in and sign-out sheet', CLASS_CAT,
        'For late arrivals, early leavers and visitors: choose the columns. Names can be printed in from a class list or left to be written.',
        NAME_PARAMS.concat(CLASS_INFO, [pText('cols', 'Columns', 'Date, Time in, Time out, Reason, Signed by, Initials'), pBool('prefill', 'Print the class names in', false), pInt('rows', 'Rows (when names are not printed)', 22, 5, 60)], ROWS),
        (g, P, A0, local, { pageIdx }) => {
          const all = P.prefill ? namesFor(P) : Array(P.rows).fill(''), per = rowsPerPage(P, INFO_H + 9, 0), s = pageSlice(all, per, pageIdx);
          const A = infoStrip(g, P, A0);
          const cols = listOf(P.cols).map(t => ({ t, wt: /reason|note|sign|visitor|purpose/i.test(t) ? 2.4 : /initial/i.test(t) ? 0.8 : 1.2 }));
          rosterGrid(g, P, A, { names: s.list, first: s.first, nameW: 44, cols, headH: 9 });
          return noteInfo(all, `${all.length} rows.`);
        }, { pages: P => pagesFor(P.prefill ? namesFor(P).length : P.rows, rowsPerPage(P, INFO_H + 9, 0)) });

      /* ---------- 303 forms and paperwork returned ---------- */
      defTemplate(303, 'form-checklist', 'Forms and paperwork checklist', CLASS_CAT,
        'Tick off who has brought back each permission slip, form or payment. One column per item, with a count of returns along the foot.',
        NAME_PARAMS.concat(CLASS_INFO, [pText('items', 'Items (one column each)', 'Field trip slip, Photo release, Book order, Emergency form, Fee paid'),
          pSel('rot', 'Column headings', '90', [['90', 'Turned upright'], ['0', 'Level']]), pBool('boxes', 'Tick box in each cell', true), pBool('dueRow', 'Due date row', true), pBool('returned', 'Count of returns', true)], ROWS),
        (g, P, A0, local, { pageIdx }) => {
          const names = namesFor(P), items = listOf(P.items), hh = P.rot === '90' ? 30 : 9, fix = INFO_H + hh + (P.dueRow ? 6 : 0), per = rowsPerPage(P, fix, P.returned ? 1 : 0), s = pageSlice(names, per, pageIdx);
          const A = infoStrip(g, P, A0);
          const cols = (items.length ? items : ['']).map(t => ({ t }));
          rosterGrid(g, P, A, { names: s.list, first: s.first, nameW: 52, cols, headH: hh, rot: +P.rot, subRows: P.dueRow ? ['Due'] : [], foot: P.returned ? ['Returned'] : [], cell: P.boxes ? (g2, x, y, w, h) => checkbox(g2, P, x, y, w, h) : null });
          return noteInfo(names, `${items.length} items, ${names.real} students.`);
        }, { pages: P => pagesFor(namesFor(P).length, rowsPerPage(P, INFO_H + (P.rot === '90' ? 30 : 9) + (P.dueRow ? 6 : 0), P.returned ? 1 : 0)) });

      /* ---------- 304 gradebook and assignment tracker ---------- */
      defTemplate(304, 'gradebook', 'Gradebook and assignment tracker', CLASS_CAT,
        'Columns for assignments or tests, each with a title, date and “out of” cell, a heavier line every few columns, and a total or average column. Or a hand-in tracker with a key.',
        NAME_PARAMS.concat(CLASS_INFO, [pSel('mode', 'Use', 'grades', [['grades', 'Marks and scores'], ['track', 'Handed in: / on time, L late, M missing']]), pInt('ncols', 'Columns', 15, 3, 40),
          pText('titles', 'Column titles (optional, commas)', ''), pBool('dateRow', 'Date row', true), pBool('maxRow', '“Out of” row', true), pInt('groupEvery', 'Heavier line every', 5, 0, 20),
          pSel('totalCol', 'Last column', 'total', [['total', 'Total'], ['avg', 'Average'], ['both', 'Total and average'], ['none', 'None']])], ROWS),
        (g, P, A0, local, { pageIdx }) => {
          const names = namesFor(P), titles = listOf(P.titles), sub = [].concat(P.dateRow ? ['Date'] : [], P.maxRow && P.mode === 'grades' ? ['Out of'] : []);
          const fix = INFO_H + 28 + sub.length * 6 + (P.mode === 'track' ? 5 : 0), per = rowsPerPage(P, fix, 0), s = pageSlice(names, per, pageIdx);
          let A = infoStrip(g, P, A0); if (P.mode === 'track') A = keyStrip(g, P, A, '/ handed in on time    L late    M missing    X excused');
          const cols = Array.from({ length: P.ncols }, (_, i) => ({ t: titles[i] || '', heavy: P.groupEvery && i && i % P.groupEvery === 0 }));
          const tot = P.mode === 'grades' ? { total: ['Total'], avg: ['Average'], both: ['Total', 'Average'], none: [] }[P.totalCol] : (P.totalCol === 'none' ? [] : ['Missing']);
          tot.forEach((t, i) => cols.push({ t, b: true, wt: 1.3, heavy: i === 0 }));
          rosterGrid(g, P, A, { names: s.list, first: s.first, nameW: 46, cols, headH: 28, rot: 90, subRows: sub });
          return noteInfo(names, `${P.ncols} columns, ${names.real} students.`);
        }, { page: { orient: 'landscape' }, pages: P => pagesFor(namesFor(P).length, rowsPerPage(P, INFO_H + 28 + ((P.dateRow ? 1 : 0) + (P.maxRow && P.mode === 'grades' ? 1 : 0)) * 6 + (P.mode === 'track' ? 5 : 0), 0)) });

      /* ---------- 305 skills checklist ---------- */
      defTemplate(305, 'skills-checklist', 'Skills and standards checklist', CLASS_CAT,
        'One column per skill or “I can” target. Each cell can hold three tick boxes (three tries or three dates) or be split on the diagonal.',
        NAME_PARAMS.concat(CLASS_INFO, [pText('skills', 'Skills (one column each)', 'Letter names, Letter sounds, Counts to 20, Writes name, Rhymes, Sight words'),
          pSel('cellStyle', 'Cells', 'three', [['blank', 'Blank'], ['three', 'Three tick boxes'], ['diag', 'Split on the diagonal']]), pText('key', 'Key', '– not yet    / getting there    ★ got it')], ROWS),
        (g, P, A0, local, { pageIdx }) => {
          const names = namesFor(P), skills = listOf(P.skills), per = rowsPerPage(P, INFO_H + 32 + 5, 0), s = pageSlice(names, per, pageIdx);
          let A = infoStrip(g, P, A0); A = keyStrip(g, P, A, P.key);
          rosterGrid(g, P, A, {
            names: s.list, first: s.first, nameW: 46, cols: (skills.length ? skills : ['']).map(t => ({ t })), headH: 32, rot: 90,
            cell: (g2, x, y, w, h) => {
              if (P.cellStyle === 'diag') g2.line(x, y + h, x + w, y, { c: P.ink, w: 0.15 });
              else if (P.cellStyle === 'three') { const b = Math.min(w / 4, h * 0.45); for (let k = 0; k < 3; k++) g2.rect(x + w * (k + 0.5) / 3 - b / 2, y + (h - b) / 2, b, b, { c: P.ink, w: 0.15 }); }
            }
          });
          return noteInfo(names, `${skills.length} skills, ${names.real} students.`);
        }, { page: { orient: 'landscape' }, pages: P => pagesFor(namesFor(P).length, rowsPerPage(P, INFO_H + 32 + 5, 0)) });

      /* ---------- 306 seating chart ---------- */
      function shuffled(arr, seed) { const a = arr.slice(), r = makeRng(seed || 1); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
      defTemplate(306, 'seating-chart', 'Seating chart', CLASS_CAT,
        'Desks in rows, pairs, groups or a U, or shared desks and tables of 24 kinds (two-student desks, round, square, library, trapezoid, rainbow and kidney tables), with the board and teacher’s desk at the front. Names go in as listed, shuffled, or the seats are left blank to write in.',
        NAME_PARAMS.concat(CLASS_INFO, [Object.assign(pSel('layout', 'Layout', 'rows', [['rows', 'Rows'], ['pairs', 'Pairs'], ['pods', 'Groups'], ['u', 'U-shape'], ['tables', 'Shared desks and tables']]), { rebuild: true })], SEATS10.PARAMS, [Object.assign(pInt('dRows', 'Rows of desks', 5, 1, 12), { show: P => P.layout !== 'tables' }), Object.assign(pInt('dCols', 'Desks across', 6, 1, 14), { show: P => P.layout !== 'tables' }),
          Object.assign(pSel('pod', 'Group size', '4', [['4', '4'], ['6', '6']]), { show: P => P.layout === 'pods' }), pSel('fill', 'Names', 'order', [['order', 'In list order'], ['shuffle', 'Shuffled'], ['blank', 'Blank desks']]), pInt('seed', 'Shuffle number', 1, 1, 9999),
          pText('front', 'Front of the room', 'Board'), pSel('door', 'Door', 'right', [['left', 'Front left'], ['right', 'Front right'], ['none', 'Not shown']]), pBool('teacherDesk', 'Teacher’s desk', true)]),
        (g, P, A0) => {
          const arrange = list => P.fill === 'blank' ? [] : P.fill === 'shuffle' ? shuffled(list, P.seed) : list;
          const all = namesFor(P, { noBlanks: true, seats: true }).filter(Boolean), names = arrange(all);
          SEATS['seating-chart'] = arrange(namesFor(Object.assign({}, P, { nameShow: 'last-first' }), { noBlanks: true, seats: true }).filter(Boolean));
          const A = infoStrip(g, P, A0), o = { c: P.ink2, w: 0.35 };
          // front of the room
          const fy = A.y + 2, fh = 7;
          g.fillRect(A.x + A.w * 0.25, fy, A.w * 0.5, fh, '#e8e8e8', 1); g.rect(A.x + A.w * 0.25, fy, A.w * 0.5, fh, o);
          g.text(P.front || 'Front', A.x + A.w / 2, fy + fh / 2, { size: 3.2, bold: true, align: 'center', base: 'middle', c: P.textCol });
          if (P.door !== 'none') { const dx = P.door === 'left' ? A.x : A.x + A.w - 14; g.rect(dx, fy, 14, fh, { c: P.ink, w: 0.25, dash: [1, 0.8] }); g.text('Door', dx + 7, fy + fh / 2, { size: 2.6, align: 'center', base: 'middle', c: P.ink }); }
          let top = fy + fh + 4;
          if (P.teacherDesk) { const tw = Math.min(40, A.w * 0.22), tx = P.door === 'left' ? A.x + A.w - tw : A.x; g.rect(tx, top, tw, 9, o); g.text('Teacher', tx + tw / 2, top + 4.5, { size: 2.8, align: 'center', base: 'middle', c: P.textCol }); top += 13; }
          const R = { x: A.x, y: top, w: A.w, h: A.y + A.h - top }, desks = [];
          if (P.layout === 'tables') return noteInfo(namesFor(P), SEATS10.draw(g, P, R, all.length, names));
          if (P.layout === 'u') {
            const n = Math.max(3, P.dCols), m = Math.max(2, P.dRows), dw = R.w / (n + 2), dh = Math.min(R.h / (m + 1.5), dw * 0.62);
            for (let i = 0; i < m; i++) desks.push([R.x, R.y + i * dh * 1.08, dw, dh]);
            for (let i = 0; i < n; i++) desks.push([R.x + (i + 1) * dw, R.y + m * dh * 1.08 - dh, dw, dh]);
            for (let i = m - 1; i >= 0; i--) desks.push([R.x + R.w - dw, R.y + i * dh * 1.08, dw, dh]);
          } else if (P.layout === 'pods') {
            const ps = +P.pod, pc = ps === 4 ? 2 : 3, gx = P.dCols, gy = P.dRows, cw = R.w / gx, ch = R.h / gy, dw = Math.min(cw * 0.86 / 2, 44), dh = Math.min(ch * 0.8 / pc, dw * 0.6);
            for (let a = 0; a < gy; a++) for (let b = 0; b < gx; b++) { const ox = R.x + b * cw + (cw - 2 * dw) / 2, oy = R.y + a * ch + (ch - pc * dh) / 2; for (let k = 0; k < ps; k++) desks.push([ox + (k % 2) * dw, oy + Math.floor(k / 2) * dh, dw, dh]); }
          } else {
            const pairs = P.layout === 'pairs', gap = pairs ? 6 : 3, nx = P.dCols, units = pairs ? Math.ceil(nx / 2) : nx;
            const dw = Math.min(46, (R.w - (units - 1) * gap) / nx), dh = Math.min(R.h / P.dRows - 3, dw * 0.6), tw = nx * dw + (units - 1) * gap, ox = R.x + (R.w - tw) / 2;
            for (let a = 0; a < P.dRows; a++) for (let b = 0; b < nx; b++) desks.push([ox + b * dw + (pairs ? Math.floor(b / 2) : b) * gap, R.y + a * (R.h / P.dRows), dw, dh]);
          }
          g.layer('Desks', () => desks.forEach(([x, y, w, h], i) => {
            g.rect(x + 0.4, y + 0.4, w - 0.8, h - 0.8, o);
            const nm = names[i]; if (nm) { const fs = Math.min(Math.max(3.4, Math.min(8, h * 0.17)), h * 0.32), parts = nm.split(' '), two = parts.length > 1 && g.textWidth(nm, fs) > w - 2;
              if (two) { fitText(g, parts.slice(0, -1).join(' '), x + w / 2, y + h / 2 - fs * 0.5, w - 2, { size: fs * 0.94, align: 'center', base: 'middle', c: P.textCol }); fitText(g, parts[parts.length - 1], x + w / 2, y + h / 2 + fs * 0.6, w - 2, { size: fs * 0.88, align: 'center', base: 'middle', c: P.textCol }); }
              else fitText(g, nm, x + w / 2, y + h / 2, w - 2, { size: fs, align: 'center', base: 'middle', c: P.textCol }); }
          }));
          const extra = names.length - desks.length;
          return noteInfo(namesFor(P), `${desks.length} desks for ${all.length} students${extra > 0 ? `: ${extra} names did not fit, so add desks` : ''}.`);
        }, { page: { orient: 'landscape' } });

      /* ---------- 307 observation notes ---------- */
      const NOTE_PER = P => P.across * P.down;
      defTemplate(307, 'notes-grid', 'Observation and conference notes', CLASS_CAT,
        'One box per student with the name in a band across the top and ruled lines for notes. As many pages as the class needs.',
        NAME_PARAMS.concat(CLASS_INFO, [pInt('across', 'Boxes across', 3, 1, 6), pInt('down', 'Boxes down', 5, 1, 10), pInt('lines', 'Lines in each box', 4, 0, 20), pText('focus', 'Focus or date', '')]),
        (g, P, A0, local, { pageIdx }) => {
          const names = namesFor(P), per = NOTE_PER(P), s = pageSlice(names, per, pageIdx), A = infoStrip(g, P, A0, [['Focus', P.focus]]);
          const cw = A.w / P.across, ch = A.h / P.down;
          for (let i = 0; i < per; i++) {
            const x = A.x + (i % P.across) * cw + 1, y = A.y + Math.floor(i / P.across) * ch + 1, w = cw - 2, h = ch - 2, band = Math.min(7, h * 0.22);
            g.fillRect(x, y, w, band, '#ececec', 1); g.rect(x, y, w, h, { c: P.ink2, w: 0.3 });
            if (s.list[i]) fitText(g, s.list[i], x + 1.5, y + band / 2, w - 3, { size: Math.min(3.2, band * 0.55), bold: true, base: 'middle', c: P.textCol });
            const lh = (h - band) / (P.lines + 1); for (let k = 1; k <= P.lines; k++) g.line(x + 2, y + band + k * lh, x + w - 2, y + band + k * lh, { c: P.ink, w: 0.15 });
          }
          return noteInfo(names, `${per} boxes a page, ${names.real} students.`);
        }, { pages: P => pagesFor(namesFor(P).length, NOTE_PER(P)) });

      /* ---------- 308 name plates and tent cards ---------- */
      defTemplate(308, 'name-plates', 'Desk name plates and tent cards', CLASS_CAT,
        'Each student’s name in large letters on writing lines, with an optional alphabet and number line below. Tent cards fold in half and stand on the desk.',
        NAME_PARAMS.concat([pSel('style', 'Style', 'strip', [['strip', 'Desk strip'], ['tent', 'Tent card (fold in half)']]), pInt('perPage', 'Plates per page', 3, 1, 6),
          pBool('alpha', 'Alphabet strip', true), Object.assign(pBool('pics', 'Picture for each letter', false), { on: P => P.alpha }), Object.assign(pBool('picBw', 'Pictures in black and white', false), { on: P => P.alpha && P.pics }), pSel('numLine', 'Number line', '20', [['0', 'None'], ['10', '0 to 10'], ['20', '0 to 20'], ['30', '0 to 30']]), pBool('lower', 'Lower-case alphabet too', true)]),
        (g, P, A, local, { pageIdx }) => {
          const names = namesFor(P, { noBlanks: true }).filter(Boolean), list = names.length ? names : [''], per = P.perPage, s = pageSlice(list, per, pageIdx), h = A.h / per;
          s.list.forEach((nm, i) => {
            const x = A.x, y = A.y + i * h, w = A.w, hh = h - 3;
            g.rect(x, y, w, hh, { c: P.ink2, w: 0.35 }); if (i) g.line(x - 5, y - 1.5, x + w + 5, y - 1.5, { c: P.ink, w: 0.2, dash: [2, 1.5] });
            const draw = (y0, hgt, flip) => {
              const extras = (P.alpha ? 1 : 0) + (+P.numLine ? 1 : 0), pics = P.alpha && P.pics, nameH = hgt * (pics ? 0.42 : extras ? 0.62 : 0.9), top = y0 + hgt * 0.05, base = top + nameH * 0.82, midl = top + nameH * 0.45, cap = top + nameH * 0.12;
              const rot = flip ? 180 : 0, X = v => flip ? 2 * x + w - v : v, Y = v => flip ? 2 * y0 + hgt - v : v;
              g.lines([[x + 4, Y(cap), x + w - 4, Y(cap)], [x + 4, Y(base), x + w - 4, Y(base)]], { c: '#7f9fbf', w: 0.3 });
              g.line(x + 4, Y(midl), x + w - 4, Y(midl), { c: '#7f9fbf', w: 0.25, dash: [1.5, 1.2] });
              if (nm) { let size = (base - cap) * 1.38; while (size > 4 && g.textWidth(nm, size) > w - 12) size -= 0.5; g.text(nm, X(x + w / 2), Y(base), { size, align: 'center', c: P.textCol, rot }); }
              let yy = top + nameH + 1;
              if (P.alpha) {
                const up = Array.from(abcUpper()), lo = Array.from(abcLower()), n = up.length, rowH = (hgt - nameH - 2) * (pics && extras > 1 ? 0.68 : 1 / extras), cw = (w - 8) / n, ls = Math.min(rowH * (pics ? 0.34 : 0.55), cw * (P.lower ? 0.55 : 0.8)), ps = pics ? Math.min(cw * 0.92, rowH * 0.56) : 0;
                for (let k = 0; k < n; k++) { const cx = x + 4 + (k + 0.5) * cw; g.text(up[k] + (P.lower ? lo[k] : ''), X(cx), Y(yy + (pics ? ls * 0.95 : rowH * 0.6)), { size: ls, align: 'center', c: P.textCol, rot, free: true }); if (pics) ABCPIC.draw(g, ABCPIC.of()[k], X(cx), Y(yy + ls * 1.25 + ps / 2), ps, { bw: P.picBw, flip }); }
                yy += rowH;
              }
              if (+P.numLine) { const rowH = (hgt - nameH - 2) * (pics ? 0.32 : 1 / extras), N = +P.numLine, sx = (w - 12) / N, ns = Math.min(rowH * 0.4, sx * 0.75, 3.2), ly = Math.min(yy + rowH * 0.25, y0 + hgt - 2.4 - ns * 1.25); g.line(X(x + 6), Y(ly), X(x + w - 6), Y(ly), { c: P.ink2, w: 0.3 }); for (let k = 0; k <= N; k++) { const tx = x + 6 + k * sx; g.line(X(tx), Y(ly - 1), X(tx), Y(ly + 1), { c: P.ink2, w: 0.3 }); g.text(String(k), X(tx), Y(ly + 1.6 + ns * 0.75), { size: ns, align: 'center', base: 'middle', c: P.textCol, rot }); } }
            };
            if (P.style === 'tent') { g.line(x, y + hh / 2, x + w, y + hh / 2, { c: P.ink, w: 0.25, dash: [3, 1.5] }); draw(y + hh / 2, hh / 2, false); draw(y, hh / 2, true); }
            else draw(y, hh, false);
          });
          return `${names.length} name plates, ${per} a page.${P.style === 'tent' ? ' Fold on the dashed line; the name reads the right way up on both sides.' : ''}`;
        }, { page: { orient: 'landscape' }, pages: P => pagesFor(Math.max(1, namesFor(P, { noBlanks: true }).filter(Boolean).length), P.perPage) });

      /* ---------- 309 class roster (substitute and emergency copy) ---------- */
      defTemplate(309, 'class-roster', 'Class roster with notes columns', CLASS_CAT,
        'The class list with empty columns of your choice, for the substitute folder, the emergency bag or a trip: buses and pickups, allergies, pull-out times.',
        NAME_PARAMS.concat(CLASS_INFO, [pText('cols', 'Columns', 'Bus or pickup, Allergies and medical, Pull-out times, Notes')], ROWS),
        (g, P, A0, local, { pageIdx }) => {
          const names = namesFor(P), per = rowsPerPage(P, INFO_H + 9, 0), s = pageSlice(names, per, pageIdx), A = infoStrip(g, P, A0);
          rosterGrid(g, P, A, { names: s.list, first: s.first, nameW: 52, cols: listOf(P.cols).map(t => ({ t, wt: /note|allerg|medical/i.test(t) ? 1.6 : 1 })), headH: 9 });
          return noteInfo(names, `${names.real} students.`);
        }, { pages: P => pagesFor(namesFor(P).length, rowsPerPage(P, INFO_H + 9, 0)) });

      /* ---------- 310 random groups ---------- */
      defTemplate(310, 'random-groups', 'Random groups and partners', CLASS_CAT,
        'The class shuffled into groups of the size you choose, printed as cards to cut apart or as one table. Change the shuffle number for new groups.',
        NAME_PARAMS.concat([pInt('gsize', 'Students in each group', 4, 2, 10), pInt('seed', 'Shuffle number', 1, 1, 9999), pSel('out', 'Print as', 'cards', [['cards', 'Cards to cut apart'], ['table', 'One table']]), pText('gname', 'Group label', 'Group')]),
        (g, P, A) => {
          const all = shuffled(namesFor(P, { noBlanks: true }).filter(Boolean), P.seed), ng = Math.max(1, Math.round(all.length / P.gsize)), groups = Array.from({ length: ng }, () => []);
          all.forEach((n, i) => groups[i % ng].push(n));
          const cols = P.out === 'cards' ? (ng > 8 ? 3 : 2) : 1, rows = Math.ceil(ng / cols), cw = A.w / cols, ch = A.h / rows;
          groups.forEach((grp, i) => {
            const x = A.x + (i % cols) * cw, y = A.y + Math.floor(i / cols) * ch, pad = P.out === 'cards' ? 2 : 0.5;
            g.rect(x + pad, y + pad, cw - 2 * pad, ch - 2 * pad, P.out === 'cards' ? { c: P.ink, w: 0.25, dash: [2, 1.2] } : { c: P.ink2, w: 0.3 });
            const lh = Math.min(6, (ch - 2 * pad - 9) / Math.max(1, grp.length));
            g.text(`${P.gname} ${i + 1}`, x + pad + 3, y + pad + 6, { size: 3.6, bold: true, c: P.textCol });
            grp.forEach((n, k) => fitText(g, n, x + pad + 5, y + pad + 9 + (k + 0.75) * lh, cw - 2 * pad - 8, { size: Math.min(3.4, lh * 0.7), c: P.textCol }));
          });
          return `${all.length} students in ${ng} groups of about ${P.gsize}.`;
        });

      /* ---------- 311 conference schedule ---------- */
      const toMin = s => { const m = /^(\d{1,2})[:.h]?(\d{2})?\s*(am|pm)?$/i.exec(String(s).trim()); if (!m) return null; let h = +m[1] % 24; const mi = +(m[2] || 0); if (m[3]) { h = h % 12 + (/pm/i.test(m[3]) ? 12 : 0); } return h * 60 + mi; };
      const fmtT = (m, h12) => { const h = Math.floor(m / 60) % 24, mi = String(m % 60).padStart(2, '0'); return h12 ? `${(h + 11) % 12 + 1}:${mi} ${h < 12 ? 'am' : 'pm'}` : `${String(h).padStart(2, '0')}:${mi}`; };
      function slotsFor(P) {
        const a = toMin(P.start), b = toMin(P.end), br = new Set(listOf(P.breaks).map(toMin).filter(v => v != null)), out = [];
        if (a == null || b == null || P.slot < 5) return out;
        for (let t = a; t + P.slot <= b && out.length < 200; t += P.slot) out.push({ t, brk: br.has(t) });
        return out;
      }
      defTemplate(311, 'conference-schedule', 'Parent conference schedule', CLASS_CAT,
        'Time slots from start to end, with breaks shaded, and columns for the student, the family and notes. Students can be printed in, in order.',
        NAME_PARAMS.concat(CLASS_INFO, [pText('date', 'Date', ''), pText('start', 'Start time', '15:30'), pText('end', 'End time', '19:00'), pInt('slot', 'Minutes per slot', 15, 5, 60), pText('breaks', 'Breaks (start times)', '17:00'),
          pBool('h12', '12-hour times', false), pBool('assign', 'Print the students in, in order', false), pText('cols', 'Columns', 'Family, Phone or email, Notes')], ROWS),
        (g, P, A0, local, { pageIdx }) => {
          const slots = slotsFor(P), names = namesFor(P, { noBlanks: true }).filter(Boolean); let k = 0;
          const rows = slots.map(s => s.brk ? 'Break' : (P.assign ? (names[k++] || '') : ''));
          const per = rowsPerPage(P, INFO_H + 9, 0), s = pageSlice(rows, per, pageIdx), A = infoStrip(g, P, A0, [['Date', P.date]]);
          const sl = slots.slice(s.first, s.first + per), cols = [{ t: 'Time', wt: 0.7 }].concat(listOf(P.cols).map(t => ({ t, wt: /note/i.test(t) ? 2 : 1.2 })));
          rosterGrid(g, P, A, { names: s.list, first: s.first, nameW: 46, nameHead: 'Student', cols, headH: 9,
            cell: (g2, x, y, w, h, i, r) => { if (sl[r] && sl[r].brk) g2.fillRect(x, y, w, h, '#e3e3e3', 1); if (i === 0 && sl[r]) g2.text(fmtT(sl[r].t, P.h12), x + w / 2, y + h / 2, { size: Math.min(2.8, h * 0.42), align: 'center', base: 'middle', c: P.textCol }); } });
          return slots.length ? `${slots.length} slots of ${P.slot} minutes.` : 'Check the start and end times (for example 15:30 or 3:30 pm).';
        }, { pages: P => pagesFor(slotsFor(P).length, rowsPerPage(P, INFO_H + 9, 0)) });

      /* ---------- 312 family contact log ---------- */
      defTemplate(312, 'contact-log', 'Family contact log', CLASS_CAT,
        'A running record of calls, emails, notes and meetings with families: date, student, how, why and the follow-up. Students can be printed in.',
        NAME_PARAMS.concat(CLASS_INFO, [pText('cols', 'Columns', 'Date, Phone / email / note / meeting, Reason, Follow-up'), pBool('prefill', 'Print the class names in', false), pInt('rows', 'Rows (when names are not printed)', 20, 5, 60)], ROWS),
        (g, P, A0, local, { pageIdx }) => {
          const all = P.prefill ? namesFor(P) : Array(P.rows).fill(''), per = rowsPerPage(P, INFO_H + 9, 0), s = pageSlice(all, per, pageIdx), A = infoStrip(g, P, A0);
          rosterGrid(g, P, A, { names: s.list, first: s.first, nameW: 40, nameHead: 'Student', cols: listOf(P.cols).map(t => ({ t, wt: /reason|follow|note/i.test(t) && !/phone/i.test(t) ? 2.2 : /phone|email/i.test(t) ? 1.6 : 0.9 })), headH: 9 });
          return noteInfo(all, `${all.length} rows.`);
        }, { pages: P => pagesFor(P.prefill ? namesFor(P).length : P.rows, rowsPerPage(P, INFO_H + 9, 0)) });
          /* ---------- 329 small-group planner ---------- */
      function chunk(arr, n) { const out = Array.from({ length: n }, () => []); arr.forEach((x, i) => out[Math.floor(i * n / Math.max(1, arr.length))].push(x)); return out; }
      defTemplate(329, 'group-planner', 'Small-group and guided-reading planner', CLASS_CAT,
        'A box for each group with its members, then lines for the focus, the text or task, the days and notes. Members come from the class list in order, or the boxes are left to fill in.',
        NAME_PARAMS.concat(CLASS_INFO, [pInt('groups', 'Groups', 4, 1, 8), pSel('fillGroups', 'Members', 'list', [['list', 'From the class list, in order'], ['blank', 'Blank, to write in']]),
          pText('fields', 'Lines in each box', 'Focus, Text or task, Days and times, Notes')]),
        (g, P, A0) => {
          const A = infoStrip(g, P, A0), names = namesFor(P, { noBlanks: true }).filter(Boolean), grp = chunk(P.fillGroups === 'list' ? names : [], P.groups), fields = listOf(P.fields);
          const cols = P.groups > 4 ? 2 : 1, rows = Math.ceil(P.groups / cols), cw = A.w / cols, ch = A.h / rows;
          for (let i = 0; i < P.groups; i++) {
            const x = A.x + Math.floor(i / rows) * cw + 1, y = A.y + (i % rows) * ch + 1, w = cw - 2, h = ch - 3, mw = w * 0.36;
            g.rect(x, y, w, h, { c: P.ink2, w: 0.35 }); g.fillRect(x, y, w, 7, '#ececec', 1);
            g.text(`Group ${i + 1}`, x + 2, y + 5, { size: 3.6, bold: true, c: P.textCol }); g.line(x + mw, y + 7, x + mw, y + h, { c: P.ink, w: 0.2 });
            const lh = Math.min(5, (h - 9) / Math.max(1, grp[i].length || 6));
            if (grp[i].length) grp[i].forEach((n, k) => fitText(g, n, x + 2, y + 9 + (k + 0.75) * lh, mw - 4, { size: Math.min(3.2, lh * 0.75), c: P.textCol }));
            else for (let k = 1; k <= 6; k++) g.line(x + 2, y + 7 + k * (h - 7) / 7, x + mw - 2, y + 7 + k * (h - 7) / 7, { c: P.ink, w: 0.15 });
            const fh = (h - 7) / Math.max(1, fields.length);
            fields.forEach((f, k) => {
              const fy = y + 7 + k * fh; g.text(f + ':', x + mw + 2, fy + 4.5, { size: 2.8, bold: true, c: P.textCol });
              for (let l = 1; 4 + l * 5 < fh - 0.5 && l < 8; l++) g.line(x + mw + 2, fy + 4 + l * 5, x + w - 2, fy + 4 + l * 5, { c: P.ink, w: 0.12 });
              if (k) g.line(x + mw, fy, x + w, fy, { c: P.ink, w: 0.2 });
            });
          }
          return `${P.groups} groups${names.length && P.fillGroups === 'list' ? ` from ${names.length} students` : ''}.`;
        }, { page: { orient: 'landscape' } });

      /* ---------- 330 station rotation ---------- */
      defTemplate(330, 'station-rotation', 'Centre and station rotation chart', CLASS_CAT,
        'Groups down the side, rotations across the top, and each group moved on one station every rotation, so every group visits every station once. Group members can be listed under each group.',
        NAME_PARAMS.concat(CLASS_INFO, [pText('stations', 'Stations', 'Reading, Writing, Word work, Maths, Computers'), pText('rounds', 'Rotations (blank = one per station)', 'Monday, Tuesday, Wednesday, Thursday, Friday'), pBool('members', 'List group members from the class list', true)]),
        (g, P, A0) => {
          const A = infoStrip(g, P, A0), st = listOf(P.stations), S = Math.max(1, st.length), rounds = listOf(P.rounds).length ? listOf(P.rounds) : st.map((_, i) => `Round ${i + 1}`);
          const names = P.members ? namesFor(P, { noBlanks: true }).filter(Boolean) : [], grp = chunk(names, S), nameW = Math.min(70, A.w * 0.3), rh = (A.h - 9) / S;
          rosterGrid(g, P, A, { names: Array(S).fill(''), first: 0, nameW, nameHead: 'Group', cols: rounds.map(t => ({ t })), headH: 9, rowH: rh,
            cell: (g2, x, y, w, h, i, r) => fitText(g2, st[(r + i) % S] || '', x + w / 2, y + h / 2, w - 2, { size: Math.min(4, h * 0.3), align: 'center', base: 'middle', c: P.textCol }) });
          for (let r = 0; r < S; r++) {
            const y = A.y + 9 + r * rh, numW = P.numbered ? 7 : 0, ws = grp[r] || [];
            g.text(`Group ${r + 1}`, A.x + numW + 1.5, y + Math.min(5.5, rh / 2), { size: 3.4, bold: true, c: P.textCol });
            const lh = Math.min(4, (rh - 7) / Math.max(1, ws.length));
            ws.forEach((n, k) => fitText(g, n, A.x + numW + 1.5, y + 7 + (k + 0.8) * lh, nameW - 4, { size: Math.min(3, lh * 0.85), c: P.textCol }));
          }
          return `${S} stations, ${rounds.length} rotations.${rounds.length < S ? ' Add rotations so every group reaches every station.' : ''}`;
        }, { page: { orient: 'landscape' } });

      /* ---------- 331 classroom job chart ---------- */
      defTemplate(331, 'job-chart', 'Classroom job chart', CLASS_CAT,
        'Jobs down the side and weeks across. Leave the cells to write in, or fill them from the class list, moving every student on one job each week.',
        NAME_PARAMS.concat(CLASS_INFO, [pText('jobs', 'Jobs', 'Line leader, Door holder, Lights, Plants, Board, Lunch helper, Messenger, Librarian, Tidy-up captain, Calendar'), pInt('weeks', 'Weeks', 5, 1, 12),
          pSel('assign', 'Cells', 'blank', [['blank', 'Blank, to write in'], ['rotate', 'Filled from the class list, rotating weekly']])], ROWS),
        (g, P, A0) => {
          const A = infoStrip(g, P, A0), jobs = listOf(P.jobs), names = namesFor(P, { noBlanks: true }).filter(Boolean);
          rosterGrid(g, P, A, { names: jobs, first: 0, nameW: 50, nameHead: 'Job', cols: Array.from({ length: P.weeks }, (_, i) => ({ t: `Week ${i + 1}`, sub: [''] })), headH: 8, subRows: ['Week of'],
            cell: P.assign === 'rotate' && names.length ? (g2, x, y, w, h, i, r) => fitText(g2, names[(r + i * jobs.length) % names.length], x + w / 2, y + h / 2, w - 2, { size: Math.min(3.2, h * 0.45), align: 'center', base: 'middle', c: P.textCol }) : null });
          return `${jobs.length} jobs over ${P.weeks} weeks.`;
        }, { page: { orient: 'landscape' } });

      /* ---------- 332 sticker and behaviour chart ---------- */
      const STICK_PER = P => +P.stickPer;
      function stickNames(P) { const n = namesFor(P, { noBlanks: true }).filter(Boolean); return n.length ? n : Array(STICK_PER(P)).fill(''); }
      defTemplate(332, 'sticker-chart', 'Sticker and behaviour chart', CLASS_CAT,
        'One chart for each student: the goal, a grid of circles, boxes or stars for stickers or stamps across the days and sessions, and the reward. One or two to a page.',
        NAME_PARAMS.filter(p => p.k !== 'blankRows').concat([pText('goal', 'Goal', ''), pText('days', 'Columns', 'Mon, Tue, Wed, Thu, Fri'), pText('sessions', 'Rows', 'Morning, Before lunch, After lunch, End of day'),
          pSel('mark', 'Spaces', 'circle', [['circle', 'Circles'], ['box', 'Boxes'], ['star', 'Stars']]), pText('reward', 'Reward', ''), pSel('stickPer', 'Charts per page', '2', [['1', '1'], ['2', '2']])]),
        (g, P, A, local, { pageIdx }) => {
          const names = stickNames(P), per = STICK_PER(P), mine = names.slice(pageIdx * per, pageIdx * per + per), days = listOf(P.days), ses = listOf(P.sessions), ch = A.h / per;
          mine.forEach((nm, s) => {
            const y0 = A.y + s * ch + (s ? 4 : 0), h = ch - 4, x = A.x, w = A.w;
            g.rect(x, y0, w, h, { c: P.ink2, w: 0.5 });
            g.text(nm ? `${nm.split(' ')[0]}’s chart` : 'My chart', x + w / 2, y0 + 9, { size: 7, bold: true, align: 'center', c: P.textCol });
            g.text('My goal:', x + 5, y0 + 17, { size: 3.6, bold: true, c: P.textCol });
            if (P.goal) fitText(g, P.goal, x + 22, y0 + 17, w - 28, { size: 4, c: P.textCol }); else g.line(x + 22, y0 + 17.6, x + w - 5, y0 + 17.6, { c: P.ink, w: 0.2 });
            const gy = y0 + 22, gh = h - 34, lw = 34, cw = (w - 10 - lw) / Math.max(1, days.length), rh = (gh - 7) / Math.max(1, ses.length);
            days.forEach((d, i) => fitText(g, d, x + 5 + lw + (i + 0.5) * cw, gy + 5, cw - 1, { size: 3.4, bold: true, align: 'center', c: P.textCol }));
            ses.forEach((t, r) => {
              const ry = gy + 7 + r * rh; fitText(g, t, x + 6, ry + rh / 2, lw - 3, { size: 3.2, base: 'middle', c: P.textCol }); g.line(x + 5, ry, x + w - 5, ry, { c: '#cccccc', w: 0.15 });
              days.forEach((_, i) => {
                const cx = x + 5 + lw + (i + 0.5) * cw, cy = ry + rh / 2, rr = Math.min(cw, rh) * 0.36;
                if (P.mark === 'box') g.rect(cx - rr, cy - rr, 2 * rr, 2 * rr, { c: P.ink2, w: 0.3 });
                else if (P.mark === 'star') g.poly(Array.from({ length: 10 }, (_, k) => { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? rr * 0.45 : rr; return [cx + q * Math.cos(a), cy + q * Math.sin(a)]; }), { c: P.ink2, w: 0.3 }, true);
                else g.circle(cx, cy, rr, { c: P.ink2, w: 0.3 });
              });
            });
            g.text('When I fill my chart I get:', x + 5, y0 + h - 5, { size: 3.6, bold: true, c: P.textCol });
            if (P.reward) fitText(g, P.reward, x + 52, y0 + h - 5, w - 58, { size: 4, c: P.textCol }); else g.line(x + 52, y0 + h - 4.4, x + w - 5, y0 + h - 4.4, { c: P.ink, w: 0.2 });
          });
          return `${names.length} charts, ${per} a page.`;
        }, { pages: P => Math.max(1, Math.ceil(stickNames(P).length / STICK_PER(P))) });

      /* ---------- 333 name labels ---------- */
      const LAB_GRID = { '3x10': [3, 10], '2x7': [2, 7], '2x5': [2, 5], '3x6': [3, 6], '4x8': [4, 8] };
      function labelList(P) { const n = namesFor(P, { noBlanks: true }).filter(Boolean), base = n.length ? n : ['']; const out = []; base.forEach(x => { for (let k = 0; k < P.labCopies; k++) out.push(x); }); return out; }
      const labPer = P => LAB_GRID[P.labGrid][0] * LAB_GRID[P.labGrid][1];
      function roundRectPts(x, y, w, h, r) { const pts = [], arc = (cx, cy, a0) => { for (let k = 0; k <= 6; k++) { const a = (a0 + k * 15) * Math.PI / 180; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } }; arc(x + w - r, y + r, -90); arc(x + w - r, y + h - r, 0); arc(x + r, y + h - r, 90); arc(x + r, y + r, 180); return pts; }
      defTemplate(333, 'name-labels', 'Name labels for cubbies, bins and folders', CLASS_CAT,
        'A sheet of labels with each name from the class list (as many copies of each as you like), for cubbies, bins, mailboxes, folders and coat hooks. Print on plain paper or label sheets.',
        NAME_PARAMS.filter(p => p.k !== 'blankRows').concat([pSel('labGrid', 'Labels per sheet', '3x10', [['3x10', '30 (3 × 10, address-label size)'], ['2x7', '14 (2 × 7)'], ['3x6', '18 (3 × 6)'], ['2x5', '10 (2 × 5, large)'], ['4x8', '32 (4 × 8, small)']]),
          pInt('labCopies', 'Copies of each name', 1, 1, 10), pText('line2', 'Second line (e.g. a class or room)', ''), pSel('labBorder', 'Border', 'round', [['round', 'Rounded'], ['square', 'Square'], ['none', 'None (for label sheets)']]), pBool('labHand', 'Names in classroom printing', true), P_STYLE]),
        (g, P, A, local, { pageIdx }) => {
          const list = labelList(P), [cols, rows] = LAB_GRID[P.labGrid], per = cols * rows, mine = list.slice(pageIdx * per, pageIdx * per + per), cw = A.w / cols, ch = A.h / rows, style = hwStyleOf(P, 'print');
          const nh0 = P.line2 ? (ch - 2) * 0.62 : ch - 2, uAll = Math.min(nh0 * 0.5 / 2.4, ...mine.filter(Boolean).map(nm => (cw - 8) / Math.max(1, hwWord(nm, 'print', style).w)));
          mine.forEach((nm, i) => {
            const x = A.x + (i % cols) * cw + 1, y = A.y + Math.floor(i / cols) * ch + 1, w = cw - 2, h = ch - 2;
            if (P.labBorder === 'round') g.poly(roundRectPts(x, y, w, h, Math.min(4, h * 0.2)), { c: P.ink2, w: 0.35 }, true); else if (P.labBorder === 'square') g.rect(x, y, w, h, { c: P.ink2, w: 0.35 });
            const nh = P.line2 ? h * 0.62 : h;
            if (nm && P.labHand) { const ww = hwWord(nm, 'print', style).w, u = uAll; hwDrawWord(g, P, nm, 'print', style, x + (w - ww * u) / 2, y + nh / 2 + u * 0.9, u, 'solid', { col: P.textCol, w: Math.max(0.3, u * 0.13) }); }
            else if (nm) fitText(g, nm, x + w / 2, y + nh / 2 + 1, w - 4, { size: Math.min(nh * 0.42, 9), align: 'center', base: 'middle', bold: true, c: P.textCol });
            if (P.line2) fitText(g, P.line2, x + w / 2, y + h * 0.8, w - 4, { size: Math.min(h * 0.16, 4), align: 'center', base: 'middle', c: P.ink2 });
          });
          return `${list.length} labels, ${per} a sheet.`;
        }, { pages: P => Math.max(1, Math.ceil(labelList(P).length / labPer(P))) });

      /* ---------- 334 reading-log tracker ---------- */
      defTemplate(334, 'reading-log-tracker', 'Reading-log class tracker', CLASS_CAT,
        'Weeks across the top and the class down the side: tick each student’s weekly reading log as it comes in, or write the minutes or pages read. A total column at the end.',
        NAME_PARAMS.concat(CLASS_INFO, [pInt('rlWeeks', 'Weeks', 10, 2, 20), pText('rlStart', 'First week label (optional, e.g. Sept 4)', ''), pSel('rlCell', 'Each cell', 'tick', [['tick', 'A tick box'], ['blank', 'Blank, for minutes or pages']]), pBool('rlTotal', 'Total column', true)], ROWS),
        (g, P, A0, local, { pageIdx }) => {
          const names = namesFor(P), per = rowsPerPage(P, INFO_H + 9 + 6, 0), s = pageSlice(names, per, pageIdx), A = infoStrip(g, P, A0);
          const cols = Array.from({ length: P.rlWeeks }, (_, i) => ({ t: `Wk ${i + 1}`, sub: [i === 0 ? P.rlStart : ''] }));
          if (P.rlTotal) cols.push({ t: 'Total', b: true, wt: 1.3, heavy: true, sub: [''] });
          rosterGrid(g, P, A, { names: s.list, first: s.first, nameW: 46, cols, headH: 9, subRows: ['Week of'], cell: P.rlCell === 'tick' ? (g2, x, y, w, h, i) => { if (i < P.rlWeeks) checkbox(g2, P, x, y, w, h); } : null });
          return noteInfo(names, `${P.rlWeeks} weeks, ${names.real} students.`);
        }, { page: { orient: 'landscape' }, pages: P => pagesFor(namesFor(P).length, rowsPerPage(P, INFO_H + 9 + 6, 0)) });
    })();
