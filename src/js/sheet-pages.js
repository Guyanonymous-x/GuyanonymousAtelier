    // V11.7: a form, a checklist or a page of information shown on screen exactly as it prints, but as a web page: its text can be
    // copied, and its blanks can be typed in (Dave, 2026-12-27: "displayed in the app as web pages so that users may copy text off
    // them easily, and print them easily after filling out", "While still maintaining the look of the pdfs we have now").
    // The page is the one that is recorded for the PDF. Its blanks are found by formFields (forms.js), as for a PDF to fill in.
    // What is typed is kept with the words of the other web pages (REF11.typed) and is drawn on the page wherever it is drawn.
    const SHEET_PAGES = (() => {
      // i18n-skip-start
      const CATS = new Set(['Organizers, planning & forms', 'Class lists & records', 'Planning & organising', 'Spelling & word work', 'Learn a craft', 'Writing & stories', 'Teaching']);
      const numbers = text => new Set(text.split(' ').flatMap(one => { const [from, to] = one.split('-').map(Number); return Array.from({ length: (to || from) - from + 1 }, (_, at) => from + at); }));
      // sheets of other groups that are forms or are there to be read and written on
      const MORE = numbers('34 35 38 40 55 120 125 126 141 163 196 205 206 210 229 252 253 380-386 397 407 408 432-436 438 460-464 468-471 480 481 483 484 490-493 510 906 916 918 1105-1108');
      // sheets of these groups that are drawn on, traced, coloured or cut out
      const LESS = numbers('69 74-76 337 357 358 374 915 917 920 927 935 937 939 940 942 948 950 951 956 964 966 970 981 984 985 989 996 998 1000-1003 1009 1016 1097 1098');
      // sheets of pictures, tables and instructions: only a line after its label, or lines to write on, are blanks there
      const QUIET = numbers('435 958 912 924 975 976 308 320 322 333 335 407 436 438 456 457 461-463 471 480 483 490 492-497 878-902 914 918 928 929 933 945 946 949 952 954 957 960 961 965 967 969 980 982 983 988 994 995 997 1004 1006 1007 1012-1014 1018 1023 1026 1030 1031 1034-1047');
      const MOST = 20000; // letters in one answer
      const INK = '#1a3373', FACE = 'sw-page', TICKED = 'M', key = (at, name, nth) => REF11.blankOf('spot', at, name, nth);
      // i18n-skip-end
      let own = null; const flows = () => own || (own = new Set(REF11.made.filter(one => one.web).map(one => one.id))); // these have a web page of their own (sheet-web.js)
      const has = tpl => !!tpl && (tpl.n < 1430 || tpl.n === 1669 || tpl.n === 1671) && !LESS.has(tpl.n) && !flows().has(tpl.id) && (CATS.has(tpl.cat) || MORE.has(tpl.n));
      const wideOf = (text, size) => KIT.tw(text, size, false);

      /* ----- the blanks of one page ----- */
      const kept = new Map(); let busy = false; // busy: the form itself is being drawn, so that its blanks can be found
      function blanksOf(tpl, P, at) {
        const name = [tpl.id, at, I18N.cur, I18N.menu, JSON.stringify(P)].join('|'); if (kept.has(name)) return kept.get(name);
        const rec = new VectorRecorder(), [W, H] = pageDims(P), was = busy; busy = true; try { drawPaperPage(rec, tpl, P, at, { bare: true }); } finally { busy = was; }
        const quiet = QUIET.has(tpl.n), found = formFields(rec.ops, W, H).filter(one => !quiet || one.kind === 'tick' || (one.kind === 'line' && !one.own)), many = new Map(), blanks = [], used = new Set();
        // lines one under the other to write on are one blank: the words run on from line to line
        const beside = one => found.some(two => two !== one && two.kind === 'line' && !two.own && Math.abs(two.y + two.h - one.y - one.h) < 0.6 && !(one.walled && two.walled)), next = one => found.find(two => two.kind === 'line' && !two.own && !two.led && !used.has(two) && !beside(two) && Math.abs(two.x - one.x) < 0.5 && Math.abs(two.w - one.w) < 0.8 && two.y + two.h - one.y - one.h > 4 && two.y + two.h - one.y - one.h < 12.5);
        found.forEach(one => {
          if (used.has(one)) return; used.add(one); let blank = one;
          if (one.kind === 'line' && !one.own && !beside(one)) {
            const rows = [one]; let step = 0; for (let two = next(one); two; two = next(two)) { const now = two.y + two.h - rows[rows.length - 1].y - rows[rows.length - 1].h; if (step && Math.abs(now - step) > 0.4) break; step = now; used.add(two); rows.push(two); }
            if (rows.length > 1) blank = { kind: 'lines', x: one.x, y: one.y + one.h - step, w: one.w, h: step * rows.length, step, rows: rows.length, name: one.name, by: one.by };
          }
          if (quiet && blank.kind === 'line' && !blank.led) return;
          const nth = many.get(blank.name) || 0; many.set(blank.name, nth + 1); blanks.push(Object.assign({}, blank, { key: key(at, blank.name, nth) }));
        });
        const page = { ops: rec.ops, links: rec.links, W, H, blanks }; kept.set(name, page); if (kept.size > 24) kept.delete(kept.keys().next().value); return page;
      }

      /* ----- typed words set in their blank: the size and the rows, or nothing when there is no room ----- */
      function wrap(text, wide, size) {
        return text.split('\n').flatMap(part => {
          const rows = ['']; part.split(/ +/).forEach(word => {
            const last = rows[rows.length - 1], both = last ? last + ' ' + word : word; if (wideOf(both, size) <= wide) { rows[rows.length - 1] = both; return; }
            if (last) rows.push(''); for (const sign of word) { if (rows[rows.length - 1] && wideOf(rows[rows.length - 1] + sign, size) > wide) rows.push(''); rows[rows.length - 1] += sign; }
          }); return rows;
        });
      }
      const LEAD = 1.25, LEAST = 2.2, first = blank => (blank.kind === 'box' ? 3.9 : Math.max(2.4, Math.min(4.2, (blank.step || blank.h) * 0.64)));
      function fit(blank, text) {
        const big = first(blank);
        for (let size = big, least = Math.min(LEAST, big * 0.85); size > least; size *= 0.95) {
          if (blank.kind === 'line') { if (wideOf(text, size) <= blank.w - 0.8) return { size, rows: [text] }; continue; }
          const rows = wrap(text, blank.w - 0.8, size); if (blank.kind === 'lines' ? rows.length <= blank.rows : rows.length * size * LEAD <= blank.h) return { size, rows };
          if (blank.kind === 'lines' && size < big * 0.72) return null;
        }
        return null;
      }
      /* ----- V11.8: an answer that is too long for its blank: the form shows how it begins, and the whole of it is on a page at the end ----- */
      const plainOf = P => (+P.pgEnlarge > 1 ? Object.assign({}, P, { pgEnlarge: '1' }) : P), NONE = { list: [], pages: [] }; let known = null;
      // the answers that are too long, numbered in the order of the form, and the rows of their pages
      function longOf(tpl, P) {
        const mine = REF11.typed[tpl.id]; if (busy || !mine || !has(tpl)) return NONE; const names = Object.keys(mine).filter(name => name.startsWith('spot|') && typeof mine[name] === 'string'); if (!names.length) return NONE;
        P = plainOf(P); const name = [tpl.id, I18N.cur, I18N.menu, JSON.stringify(P), JSON.stringify(mine)].join('|'); if (known && known.name === name) return known;
        const many = formCount(tpl, P), list = [], at = [...new Set(names.map(one => +one.split('|')[1]))].filter(one => one < many).sort((one, two) => one - two);
        at.forEach(page => blanksOf(tpl, P, page).blanks.forEach(blank => { const text = mine[blank.key]; if (blank.kind !== 'tick' && text && !fit(blank, String(text))) list.push({ nth: list.length + 1, at: page, blank, text: String(text) }); }));
        const [W, H] = pageDims(P), side = Math.max(12, Math.min(25, +P.ml || 0)), room = { x: side, y: Math.max(12, Math.min(25, +P.mt || 0)), w: W - side * 2, low: H - Math.max(14, Math.min(25, +P.mb || 0)) }, pages = []; let rows = null, y = 0;
        const turn = () => { rows = []; pages.push(rows); y = room.y + 6; }, add = (text, size, more) => { rows.push(Object.assign({ text, size, y }, more)); y += size * 1.42; };
        if (list.length) { turn(); add(null, 5.4, { title: true }); y += 3; }
        list.forEach(one => {
          const size = 3.9, answer = wrap(one.text.trim(), room.w, size), head = wrap(`(${one.nth}) ` + clean(one.blank.name || TX('Blank')) + ' · ' + TX('page {1}', one.at + 1), room.w, 3.7);
          if (y + (head.length + Math.min(2, answer.length)) * 5.6 > room.low) turn(); one.on = many + pages.length; head.forEach(row => add(row, 3.7, { bold: true })); y += 0.6;
          answer.forEach(row => { if (y > room.low) turn(); add(row, size, { typed: true }); }); y += 4;
        });
        return (known = { name, list, pages, room });
      }
      const more = (tpl, P) => longOf(tpl, P).pages.length;
      function drawMore(c, tpl, P, at, opts) {
        const { pages, room } = longOf(tpl, P), many = pages.length && formCount(tpl, P); if (!many || at < many || at >= many + pages.length) return false;
        const big = +P.pgEnlarge || 1, g = makePen(c, (opts && opts.k || 1) * big, P, !!(opts && opts.screen)), [W, H] = pageDims(plainOf(P)); c.save(); if (big !== 1) c.scale(big, big);
        if (opts && opts.screen || P.fillPaper) g.layer('Paper colour', () => g.fillRect(0, 0, W, H, P.paper, 1));
        g.layer('Typed words', () => pages[at - many].forEach(row => g.text(row.title ? TX('Long answers') + ' · ' + ((P.title && String(P.title).trim()) || TX(tpl.name)) : row.text, room.x, row.y, { size: row.title ? Math.min(row.size, room.w / Math.max(1, wideOf(TX('Long answers') + ' · ' + ((P.title && String(P.title).trim()) || TX(tpl.name)), 1)) * 0.92) : row.size, bold: row.title || row.bold, c: row.typed ? INK : P.textCol, free: true })));
        if (P.footer) g.layer('Footer', () => g.text(TX('page {1} of {2}', at + 1, many + pages.length), W / 2, H - 6, { size: 2.4, align: 'center', base: 'middle', c: P.textCol, free: true }));
        c.restore(); return true;
      }
      // how a long answer begins, in the size and the rows that its blank has room for, and where the whole of it stands
      function start(blank, one) {
        const big = first(blank), size = blank.kind === 'lines' ? big * 0.85 : Math.max(Math.min(LEAST, big * 0.85), big * 0.8), wide = blank.w - 0.8, full = TX('… more on page {1} ({2})', one.on, one.nth), mark = !one.nth ? '…' : wideOf(full, size) < wide * 0.6 ? full : `… (${one.nth})`;
        const many = blank.kind === 'line' ? 1 : blank.kind === 'lines' ? blank.rows : Math.max(1, Math.floor(blank.h / (size * LEAD))), rows = wrap(one.text, wide, size).slice(0, many), last = rows.length - 1;
        let end = rows[last].trimEnd(); while (end && wideOf(end + ' ' + mark, size) > wide) end = / /.test(end) ? end.replace(/ +[^ ]*$/, '') : end.slice(0, -1); rows[last] = (end ? end + ' ' : '') + mark; return { size, rows };
      }
      const lowOf = (blank, size) => (blank.own ? blank.y + blank.h / 2 + size * 0.35 : blank.y + blank.h - 0.9); // where the words stand
      function drawTyped(c, tpl, P, at, opts) {
        const mine = REF11.typed[tpl.id]; if (!mine || !has(tpl) || !Object.keys(mine).some(name => name.startsWith('spot|' + at + '|'))) return;
        const g = makePen(c, opts && opts.k || 1, P, false), longs = longOf(tpl, P).list;
        g.layer('Typed words', () => blanksOf(tpl, P, at).blanks.forEach(blank => {
          const now = mine[blank.key], { x, y, w, h } = blank; if (!now) return;
          if (blank.kind === 'tick') { g.lines([[x + w * 0.2, y + h * 0.52, x + w * 0.42, y + h * 0.78], [x + w * 0.42, y + h * 0.78, x + w * 0.82, y + h * 0.2]], { c: INK, w: Math.max(0.4, w * 0.11), abs: true }); return; }
          const long = longs.find(one => one.blank.key === blank.key), set = long ? start(blank, long) : fit(blank, String(now)) || start(blank, { text: String(now) });
          set.rows.forEach((row, nth) => g.text(row, x + 0.4, blank.kind === 'line' ? lowOf(blank, set.size) : blank.kind === 'lines' ? y + (nth + 1) * blank.step - 0.9 : y + (nth + 0.5) * set.size * LEAD + set.size * 0.35, { size: set.size, c: INK, free: true }));
        }));
      }

      /* ----- the words of a page as plain text, in the order they were drawn ----- */
      const clean = text => String(text).replace(/[\u2060\u200b\u202b\u202c]/g, '').replace(/[\u00a0\u202f]/g, ' ');
      function plainText(ops, page, mine) {
        let out = '', last = null, start = 0; const seen = [], bold = op => /\b(600|700|bold)\b/.test(op.font); const texts = new Set(ops), added = op => page.blanks.filter(blank => blank.by === op).map(blank => (blank.kind === 'tick' ? mine[blank.key] ? '[x]' : '' : mine[blank.key] || (/[:：]\s*$/.test(op.str) ? '____' : ''))).filter(Boolean).join(' ');
        page.ops.forEach(op => {
          if (op.t !== 'text' || !texts.has(op)) return; const text = clean(op.str); if (!text.trim() || seen.some(one => one.str === op.str && Math.hypot(one.x - op.x, one.y - op.y) < op.size * 0.4)) return; seen.push(op); // words with a light edge are drawn nine times
          const wide = wideOf(text, op.size), x = op.x - (op.align === 'center' ? wide / 2 : op.align === 'right' || op.align === 'end' ? wide : 0), y = op.y + op.size * (op.base === 'middle' ? 0.35 : op.base === 'top' ? 0.75 : 0), end = x + wide;
          if (!last) start = x;
          else if (Math.abs(y - last.y) < op.size * 0.35 && x > last.end - op.size * 0.4) { const gap = (x - last.end) / op.size; out += gap < 0.12 || /\s$/.test(out) ? '' : gap < 2.2 ? ' ' : '\t'; }
          else if (y > last.y && y - last.y < op.size * 1.56 && Math.abs(x - start) < 0.6 && Math.abs(op.size - last.size) < 0.05 && last.end - start > op.size * 12 && !/^(\d+[.)]|[•·–-])/.test(text) && !(bold(op) && !last.bold)) out += ' ';
          else { out += '\n' + (y > last.y + op.size * 2.6 || y < last.y - op.size ? '\n' : ''); start = x; }
          out += text; const more = added(op); if (more) out += ' ' + more; last = { y, end, size: op.size, bold: bold(op) };
        });
        return out.replace(/[ \t]+\n/g, '\n').trim();
      }

      /* ----- the pages on screen ----- */
      let now = null;
      const place = (el, page, x, y, w, h, size) => { Object.assign(el.style, { left: x / page.W * 100 + '%', top: y / page.H * 100 + '%', width: w / page.W * 100 + '%', height: h / page.H * 100 + '%' }); if (size) el.style.fontSize = size / page.W * 100 + 'cqw'; };
      function field(tpl, page, blank) {
        const mine = REF11.typed[tpl.id] || {}, el = document.createElement(blank.kind === 'lines' || blank.kind === 'box' ? 'textarea' : 'input'), save = value => { REF11.type(tpl.id, blank.key, value); FOLDER.touch(); };
        el.autocomplete = 'off'; el.spellcheck = false; el.setAttribute('autocorrect', 'off'); el.setAttribute('writingsuggestions', 'false'); el.setAttribute('aria-label', clean(blank.name || TX('Blank'))); el.className = 'sw-spot'; if (blank.kind !== 'tick') el.maxLength = MOST;
        if (blank.kind === 'tick') { el.type = 'checkbox'; el.checked = !!mine[blank.key]; place(el, page, blank.x, blank.y, blank.w, blank.h, blank.h); el.addEventListener('change', () => save(el.checked)); return el; }
        if (el.tagName === 'INPUT') el.type = 'text'; el.value = mine[blank.key] || '';
        const show = () => {
          const set = fit(blank, el.value), size = set ? set.size : first(blank) * 0.8; el.classList.toggle('sw-long', !set); el.title = set ? '' : TX('This answer is longer than its space. All of it is on an extra page at the end.');
          if (blank.kind === 'line') place(el, page, blank.x, lowOf(blank, size) - size * 0.35 - blank.h / 2, blank.w, blank.h, size);
          else if (blank.kind === 'lines') { place(el, page, blank.x, blank.y + blank.step / 2 - 0.9 - size * 0.35, blank.w, blank.h, size); el.style.lineHeight = blank.step / page.W * 100 + 'cqw'; }
          else { place(el, page, blank.x, blank.y, blank.w, blank.h, size); el.style.lineHeight = LEAD; }
        };
        el.addEventListener('input', () => {
          const was = el.classList.contains('sw-long'); show(); if (!was && el.classList.contains('sw-long')) showToast('This answer is longer than its space. All of it is on an extra page at the end.');
          save(el.value.trim() ? el.value : ''); if (was || el.classList.contains('sw-long') || now.last.length) endPages();
        });
        show(); return el;
      }
      function fill(box, tpl, P, at) {
        const page = blanksOf(tpl, P, at); box.page = page; box.sheetTexts = page.ops.filter(op => op.t === 'text');
        box.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${page.W} ${page.H}">${opsToSVGBody(page.ops, 'w' + at).replace(/[\u2060\u200b]/g, '')}</svg>`;
        page.links.forEach(one => { const go = document.createElement('a'); go.href = one.address; go.target = '_blank'; go.rel = 'noopener noreferrer'; go.className = 'sw-area'; go.setAttribute('aria-label', one.address); place(go, page, one.x, one.y, one.x1 - one.x, one.y1 - one.y); box.append(go); });
        page.blanks.forEach(blank => box.append(field(tpl, page, blank)));
      }
      function build(tpl, P, warn) {
        const many = formCount(tpl, P), [W, H] = pageDims(P), boxes = [], out = []; if (now) now.watch.disconnect(); let warned = false;
        const watch = new IntersectionObserver(seen => seen.forEach(one => { if (one.isIntersecting && !one.target.page) ready(one.target); }), { root: document.getElementById('sheet-web'), rootMargin: '1200px 0px' });
        const ready = box => { if (box.page) return; try { fill(box, tpl, P, box.at); } catch (fault) { console.error(fault); } if (!warned && box.page && box.page.blanks.length) { warned = true; box.before(warn()); } };
        for (let at = 0; at < many; at++) { const box = document.createElement('div'); box.className = FACE; box.at = at; box.style.aspectRatio = W + ' / ' + H; box.setAttribute('role', 'group'); box.setAttribute('aria-label', TX('page {1} of {2}', at + 1, many)); boxes.push(box); out.push(box); }
        const holder = document.createElement('div'); holder.className = 'sw-pages'; holder.append(...out); now = { tpl, P, boxes, watch, holder, last: [], timer: 0 }; endPages(true); boxes.slice(0, 2).forEach(ready); boxes.slice(2).forEach(box => watch.observe(box)); return [holder];
      }
      // the pages with the long answers, after the form; drawn again a moment after the last letter
      function endPages(at) {
        clearTimeout(now.timer); const here = now; if (at !== true) { now.timer = setTimeout(() => { if (now === here) endPages(true); }, 250); return; }
        const { tpl, P, holder } = now, many = formCount(tpl, P), all = pageCount(tpl, P), before = now.last.length; now.last.forEach(box => box.remove());
        now.last = Array.from({ length: all - many }, (_, nth) => {
          const rec = new VectorRecorder(), [W, H] = pageDims(P), box = document.createElement('div'); drawPaperPage(rec, tpl, P, many + nth, {}); box.className = FACE + ' sw-more'; box.style.aspectRatio = W + ' / ' + H; box.setAttribute('role', 'group'); box.setAttribute('aria-label', TX('page {1} of {2}', many + nth + 1, all));
          box.page = { ops: rec.ops, links: [], W, H, blanks: [] }; box.sheetTexts = rec.ops.filter(op => op.t === 'text'); box.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${opsToSVGBody(rec.ops, 'wm' + nth).replace(/[\u2060\u200b]/g, '')}</svg>`; holder.append(box); return box;
        });
        if (before !== now.last.length) updateHUD();
      }
      const typedOf = () => REF11.typed[now.tpl.id] || {};
      const allText = () => now.boxes.map((box, at) => { const page = blanksOf(now.tpl, now.P, at); return plainText(page.ops, page, typedOf()); }).join('\n\n');
      // the words that are marked on the pages, put together as they stand there
      function marked() {
        const chosen = window.getSelection(); if (!now || !chosen || chosen.isCollapsed) return '';
        return now.boxes.concat(now.last).filter(box => box.page && chosen.containsNode(box, true)).map(box => { const texts = box.sheetTexts, on = [...box.querySelectorAll('svg text')].map((el, at) => (chosen.containsNode(el, true) ? texts[at] : null)).filter(Boolean); return on.length === 1 && chosen.anchorNode === chosen.focusNode ? clean(chosen.toString()) : plainText(on, box.page, typedOf()); }).filter(Boolean).join('\n\n');
      }
      return { has, build, drawTyped, more, drawMore, allText, marked, blanksOf, fit, plainText };
    })();

    /* ----- V11.8: draw and sign on a form, with a finger, a pen or the mouse. The drawing is the page's own notes (notes.js), so it prints and goes into the PDF. ----- */
    const SHEET_DRAW = (() => {
      let host = null, tpl = null, boxes = [], turn = -1; const isOn = () => !!host && host.classList.contains('sw-draw');
      const TOOLS = [['pen', '✎', 'Pen'], ['hl', '▬', 'Highlighter'], ['line', '╱', 'Line'], ['eraser', '⌫', 'Eraser']], SIZES = [['0', 'S', 'Thin'], ['1', 'M', 'Medium'], ['2', 'L', 'Thick']];
      // one canvas for each page that has a drawing, or for every page while drawing
      function paint(all) {
        if (!host || !tpl) return; if (!all && turn === NOTES_TURN && boxes.every(box => !box.ink || box.ink.wide === box.clientWidth)) return; turn = NOTES_TURN; const [W] = pageDims(getPaperParams(tpl));
        boxes.forEach(box => {
          const items = NOTE_UI.show ? pageNotes(tpl.id, box.at) || [] : [], wide = box.clientWidth; if (!wide || !box.ink && !items.length && !isOn()) return;
          if (!box.ink) { const layer = document.createElement('canvas'); layer.className = 'sw-ink'; layer.setAttribute('aria-hidden', 'true'); box.append(layer); box.ink = { layer, wide: 0 }; attachNotes(layer, () => ({ k: box.clientWidth / W, ox: 0, oy: 0 }), document, { id: tpl.id, page: box.at }); }
          if (box.lastChild !== box.ink.layer) box.append(box.ink.layer); // the page itself was put in after its drawing
          const dots = Math.min(3, window.devicePixelRatio || 1, 3200 / wide), layer = box.ink.layer; if (box.ink.wide !== wide) { layer.width = Math.round(wide * dots); layer.height = Math.round(box.clientHeight * dots); box.ink.wide = wide; }
          const pen = layer.getContext('2d'); pen.setTransform(1, 0, 0, 1, 0, 0); pen.clearRect(0, 0, layer.width, layer.height); pen.scale(layer.width / W, layer.width / W); drawNoteItems(pen, items);
        });
      }
      function tools() {
        const bar = document.createElement('div'); bar.className = 'sw-pens'; bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', TX('Draw or sign'));
        const make = (words, name, act, on) => { const go = document.createElement('button'); go.type = 'button'; go.className = 'sw-pen'; go.textContent = words; go.title = TX(name); go.setAttribute('aria-label', TX(name)); if (on !== undefined) go.setAttribute('aria-pressed', String(on)); go.addEventListener('click', () => { act(); show(); }); return go; };
        const group = list => { const one = document.createElement('span'); one.className = 'sw-pen-group'; one.append(...list); return one; };
        bar.append(group(TOOLS.map(([id, icon, name]) => make(icon, name, () => { NOTE_UI.tool = id; }, NOTE_UI.tool === id))),
          group(NOTE_COLOURS.map(([hex, name], at) => { const go = make('', name, () => { NOTE_UI.colour = at; if (NOTE_UI.tool === 'eraser') NOTE_UI.tool = 'pen'; }, NOTE_UI.colour === at); go.style.background = hex; go.classList.add('sw-ink-dot'); return go; })),
          group(SIZES.map(([at, words, name]) => make(words, name, () => { NOTE_UI.size = +at; }, NOTE_UI.size === +at))),
          group([make('↶', 'Undo', notesUndo), make('↷', 'Redo', notesRedo), make('🗑', 'Clear all the drawing', () => { if (!hasNotes(tpl.id)) return; notesBefore(tpl.id, null); NOTES[tpl.id] = {}; notesChanged(); showToast('The drawing is gone. Undo brings it back.'); })]));
        const tip = document.createElement('span'); tip.className = 'sw-pen-tip'; tip.textContent = TX('Use two fingers to move the page.'); bar.append(tip); return bar;
      }
      function show() {
        if (!host) return; host.querySelector('.sw-pens')?.remove(); const go = host.querySelector('.sw-draw-go'); if (go) { go.setAttribute('aria-pressed', String(isOn())); go.textContent = TX(isOn() ? 'Done drawing' : 'Draw or sign'); }
        if (isOn()) host.querySelector('.sw-bar').append(tools()); syncNotesBars();
      }
      function set(on) { host.classList.toggle('sw-draw', on); NOTE_UI.open = on; if (on) { NOTE_UI.show = true; if (!TOOLS.some(([id]) => id === NOTE_UI.tool)) NOTE_UI.tool = 'pen'; } show(); paint(true); }
      const button = make => { const go = make('Draw or sign', () => set(!isOn())); go.classList.add('sw-draw-go'); go.setAttribute('aria-pressed', 'false'); return go; };
      function start(page, sheet, article) { const was = host === page && tpl === sheet && isOn(); host = page; tpl = sheet; boxes = [...article.querySelectorAll('.sw-page:not(.sw-more)')]; host.classList.toggle('sw-draw', was); if (was) show(); paint(true); }
      function stop(page) { page.classList.remove('sw-draw'); host = tpl = null; boxes = []; }
      return { start, stop, paint, button, set, isOn };
    })();

    /* ----- the bar above a web page: copy, save, open, PDF, and the page as it is drawn ----- */
    const SHEET_BAR = (() => {
      const drawn = new Set(); // sheets that the person wants to see as they are drawn, in this visit
      const make = (words, act, name) => { const go = document.createElement('button'); go.type = 'button'; go.textContent = TX(words); go.className = name || 'sw-tool'; go.addEventListener('click', act); return go; };
      async function copy(text) {
        try { await navigator.clipboard.writeText(text); } catch (fault) { // a browser that keeps the clipboard shut to a file on this computer
          const box = document.createElement('textarea'); box.value = text; box.style.cssText = 'position:fixed;top:0;left:-9999px'; document.body.append(box); box.select(); const did = document.execCommand('copy'); box.remove(); if (!did) { showToast('Your browser did not allow copying. Select the text and copy it yourself.'); return; }
        }
        showToast('All the text is copied. Paste it wherever you like.');
      }
      // the words of a sheet that is a web page of its own, with what was typed
      function webText(article) {
        const twin = article.cloneNode(true), from = [...article.querySelectorAll('input, textarea, select')]; twin.querySelectorAll('.sw-typing, .sw-find, .sw-letters').forEach(el => el.classList.add('sw-gone'));
        [...twin.querySelectorAll('input, textarea, select')].forEach((el, at) => { const real = from[at], text = real.type === 'checkbox' ? (real.checked ? '[x] ' : '[ ] ') : real.tagName === 'SELECT' ? '' : ' ' + (real.value || '____'); el.replaceWith(document.createTextNode(text)); });
        twin.querySelectorAll('.sw-gone').forEach(el => el.remove()); twin.style.cssText = 'position:absolute;top:0;left:-9999px;width:60em'; article.parentNode.append(twin); const text = twin.innerText; twin.remove(); return text.replace(/[\u2060\u200b]/g, '').replace(/(\[[ x]\])\s*\n\s*/g, '$1 ').replace(/\n{3,}/g, '\n\n').trim();
      }
      function saveForm(tpl) {
        const data = FOLDER.pageData(tpl.id) || { app: "Guy's Atelier", page: tpl.id, vals: {}, typed: {} };
        triggerBlobDownload(new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' }), `atelier-form-${tpl.id}-${new Date().toLocaleDateString('en-CA')}.atelier.json`);
        showToast('Saved this form, with what you typed, to a file. “Open a saved form” brings it back.');
      }
      function openForm(data) { if (!FOLDER.takePage(data)) return false; sheetWebKey = ''; drawn.delete(data.page); if (state.mode !== 'paper') setStudioMode('paper'); selectTemplate(data.page); requestRedraw(); return true; }
      function ask() {
        const pick = document.createElement('input'); pick.type = 'file'; pick.accept = '.json,application/json';
        pick.addEventListener('change', async () => { const file = pick.files && pick.files[0]; if (!file) return; try { const data = JSON.parse(await file.text()); if (!openForm(data)) showToast('That file is not a saved form.'); else showToast(`Opened ${file.name}.`); } catch (fault) { console.error(fault); showToast('Could not open that file: ' + fault.message); } });
        pick.click();
      }
      function build(tpl, article, pages, blanks) {
        const bar = document.createElement('div'); bar.className = 'sw-bar'; bar.setAttribute('role', 'toolbar');
        bar.append(...(PRACTISE.has(tpl) ? [PRACTISE.button(make)] : []), make('Copy all the text', () => copy(pages ? SHEET_PAGES.allText() : webText(article))), ...(blanks ? [make('Save my filled-in form', () => saveForm(tpl)), make('Open a saved form', ask)] : []), ...(pages ? [SHEET_DRAW.button(make), ...(blanks ? [CLASS_FORMS.button(make)] : [])] : []), make('Save as PDF, to keep or print', () => paperExportPDF('pdf')), make('Show the drawn page', () => { drawn.add(tpl.id); requestRedraw(); }));
        return bar;
      }
      // on the drawn page: one button that leads back to the web page
      function back(tpl) {
        let go = document.getElementById('sheet-web-back'); const on = !!tpl && drawn.has(tpl.id); if (!on) { if (go) go.remove(); return; }
        if (!go) { go = make('Show as a web page', () => { drawn.delete(currentTemplate().id); requestRedraw(); }, 'sw-tool'); go.id = 'sheet-web-back'; go.dataset.notr = ''; wrapper.append(go); } go.textContent = TX('Show as a web page');
      }
      return { build, back, drawn, openForm, webText };
    })();
