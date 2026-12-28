    /**
     * V11.8, sheet 1669: make your own form (idea 4 of 27 December 2026). The form is a plain text, one part on each line, and the mark at the
     * beginning of the line says what it is, so it can be saved, shared and undone like any other setting. On screen the parts are built with
     * buttons (OWN_FORM.mount, above the form), and the form below is a page to fill in like the other forms (sheet-pages.js).
     *   # heading    words    ? question | lines    _ blank | blank    [] choice | choice    = column, column | rows    + drawing box | height in mm    --- new page
     */
    const OWN_FORM = (() => {
      const N = 1669, MARKS = { head: '#', ask: '?', blanks: '_', ticks: '[]', table: '=', draw: '+', page: '---' };
      // whole forms: each is translated as one text (mod-own-form.fr.json, .es.json)
      // i18n-skip-start
      const BOX = 'of-box of-form';
      const START = ['# About the book', '_ Title | Author', '_ Pages | Date finished', '# What happened?', '? Tell the story in your own words | 4', '? What was the best part, and why? | 3', '[] I would read it again | I would tell a friend about it | It was not for me', '+ Draw a moment from the book | 55'].join('\n');
      const READY = {
        club: ['# Join the club', 'Fill this in and give it back to the person who runs the club.', '_ Name | Grade', '_ Parent or guardian | Phone', '# Which days can you come?', '[] Monday | Tuesday | Wednesday | Thursday | Friday', '? Is there anything we should know, such as an allergy? | 2', '_ Signature | Date'].join('\n'),
        science: ['# What I looked at', '_ Place | Weather', '= Time, What I saw, How many | 6', '+ My drawing, with labels | 70', '? What do I wonder now? | 3'].join('\n'),
        survey: ['# Tell us what you think', 'Your answers help us make this better. You do not have to give your name.', '[] Very good | Good | Not so good | Poor', '? What should stay the same? | 3', '? What should change? | 3', '# Anything else?', '? | 4'].join('\n'),
        list: ['# Sign up here', '= Name, Phone or email, What I will bring | 18'].join('\n'), empty: ['# My heading', '? My first question | 3'].join('\n')
      };
      // i18n-skip-end
      const whole = (text, usual, least, most) => { const found = parseInt(text, 10); return Math.max(least, Math.min(most, found > 0 ? found : usual)); };
      // the text as parts: { kind, text, list, many }
      function read(text) {
        return String(text || '').split('\n').map(row => row.trim()).filter(Boolean).slice(0, 200).map(row => {
          if (/^-{3,}$/.test(row)) return { kind: 'page' }; const mark = /^(\[\s?\]|[#?_=+])\s*(.*)$/.exec(row); if (!mark) return { kind: 'text', text: row };
          const cut = mark[2].split('|').map(one => one.trim()), last = cut.length > 1 && /^\d+$/.test(cut[cut.length - 1]) ? cut.pop() : '', text = cut.join(' | ');
          switch (mark[1][0]) {
            case '#': return { kind: 'head', text: mark[2] }; case '?': return { kind: 'ask', text, many: whole(last, 2, 1, 40) }; case '=': return { kind: 'table', list: text.split(',').map(one => one.trim()), many: whole(last, 4, 1, 60) };
            case '+': return { kind: 'draw', text, many: whole(last, 50, 15, 230) }; default: return { kind: mark[1] === '_' ? 'blanks' : 'ticks', list: (last ? [...cut, last] : cut).filter(Boolean) };
          }
        });
      }
      const flat = text => String(text || '').replace(/\s*\n\s*/g, ' ').trim();
      function write(parts) {
        return parts.map(one => { const mark = MARKS[one.kind]; return one.kind === 'page' ? mark : one.kind === 'text' ? flat(one.text).replace(/^(?=#|\?|_|=|\+|\[\s?\]|---)/, '\u2060') || '\u2060' : one.kind === 'head' ? mark + ' ' + flat(one.text) : mark + ' ' + (one.list ? one.list.map(flat).join(one.kind === 'table' ? ', ' : ' | ') : flat(one.text)) + (one.many ? ' | ' + one.many : ''); }).join('\n');
      }
      const formOf = P => (P.form === START ? I18N.asTyped(START) : P.form), titleOf = P => (P.sheetTitle === 'My form' ? TX('My form') : String(P.sheetTitle || '').trim()), wide = (text, size, bold) => KIT.tw(text, size, bold);
      // rows of words that fit; a word that is wider than the space is cut
      const rowsOf = (text, room, size, bold) => String(text || '').split(/\s+/).filter(Boolean).reduce((rows, word) => {
        const last = rows[rows.length - 1], both = last ? last + ' ' + word : word; if (wide(both, size, bold) <= room) { rows[Math.max(0, rows.length - 1)] = both; return rows; } if (wide(word, size, bold) <= room) { rows.push(word); return rows; }
        let now = ''; for (const sign of word) { if (now && wide(now + sign, size, bold) > room) { rows.push(now); now = ''; } now += sign; } rows.push(now); return rows;
      }, []);
      // every part becomes pieces that stay whole: { tall, draw(pen, y), keep: stays with the next one }
      function pieces(P, x, w) {
        const size = +P.textSize || 3.9, gap = +P.lineGap || 8, dark = P.textCol, soft = P.ink, frame = P.ink2 || '#3f75a6', out = [], step = size * 1.4, add = (tall, draw, more) => out.push(Object.assign({ tall, draw }, more));
        const words = (rows, z, o) => (g, y) => rows.forEach((row, at) => g.text(row, x + (o && o.dx || 0), y + z + at * z * 1.4, Object.assign({ size: z, c: dark, free: true }, o)));
        read(formOf(P)).forEach(one => {
          if (one.kind === 'page') out.push({ turn: true });
          else if (one.kind === 'head') { const z = size * 1.28, rows = rowsOf(one.text, w, z, true); add(rows.length * z * 1.4 + 5, (g, y) => { words(rows, z, { bold: true })(g, y + 2.5); g.line(x, y + 3.6 + rows.length * z * 1.4, x + w, y + 3.6 + rows.length * z * 1.4, { c: frame, w: 0.45 }); }, { keep: true }); }
          else if (one.kind === 'text') rowsOf(one.text, w, size).forEach((row, at, all) => add(step + (at === all.length - 1 ? 2.2 : 0), words([row], size)));
          else if (one.kind === 'ask') {
            const rows = rowsOf(one.text, w, size, true); if (rows.length) add(rows.length * step + 0.6, words(rows, size, { bold: true }), { keep: true });
            for (let at = 0; at < one.many; at++) add(gap + (at === one.many - 1 ? 3.4 : 0), (g, y) => g.line(x, y + gap - 0.6, x + w, y + gap - 0.6, { c: soft, w: 0.2 }), { keep: !at && one.many > 1 });
          } else if (one.kind === 'blanks') {
            const list = one.list.slice(0, 12), between = 6; let row = []; const rows = []; // as many beside each other as have room to be written in
            list.forEach(label => { const next = [...row, label], room = (w - between * (next.length - 1)) / next.length; if (row.length && (next.length > 4 || next.some(text => room - wide(text, size, true) < 26))) { rows.push(row); row = [label]; } else row = next; }); if (row.length) rows.push(row);
            rows.forEach((now, at) => add(Math.max(9, size * 2.2) + (at === rows.length - 1 ? 2.4 : 0), (g, y) => { const need = now.map(text => wide(text, size, true) + 2), free = Math.max(0, w - between * (now.length - 1) - need.reduce((sum, one) => sum + one, 0)) / now.length, base = y + Math.max(9, size * 2.2) - 1.4; let left = x; now.forEach((text, spot) => { const z = Math.min(size, size * (w - 20) / Math.max(1, need[spot])); g.text(/[:?]$/.test(text) ? text : text + ':', left, base - 0.6, { size: z, bold: true, c: dark, free: true }); const from = left + Math.min(need[spot], w - 18) + 1; g.line(from, base, left + need[spot] + free, base, { c: soft, w: 0.2 }); left += need[spot] + free + between; }); }));
          } else if (one.kind === 'ticks') {
            const box = size * 1.05, inset = box + 2, longest = Math.max(20, ...one.list.map(text => wide(text, size) + inset + 6)), columns = Math.max(1, Math.min(5, one.list.length, Math.floor((w + 6) / longest))), room = w / columns;
            for (let from = 0; from < one.list.length; from += columns) { const now = one.list.slice(from, from + columns).map(text => rowsOf(text, room - inset - 3, size)), tall = Math.max(...now.map(rows => rows.length)) * step + 2; add(tall + (from + columns >= one.list.length ? 1.6 : 0), (g, y) => now.forEach((rows, at) => { g.rect(x + at * room, y + size * 0.18, box, box, { c: dark, w: 0.3 }); words(rows, size, { dx: at * room + inset })(g, y); })); }
          } else if (one.kind === 'table') {
            const list = one.list.slice(0, 10), cell = w / list.length, z = size * 0.94, heads = list.map(text => rowsOf(text, cell - 3, z, true)), top = Math.max(1, ...heads.map(rows => rows.length)) * z * 1.35 + 2.4, tall = Math.max(gap, 7), lines = (g, y, high) => { for (let at = 0; at <= list.length; at++) g.line(x + at * cell, y, x + at * cell, y + high, { c: frame, w: 0.25 }); };
            const head = (g, y) => { g.fillRect(x, y, w, top, '#eef2f6', 1); g.line(x, y, x + w, y, { c: frame, w: 0.35 }); g.line(x, y + top, x + w, y + top, { c: frame, w: 0.35 }); lines(g, y, top); heads.forEach((rows, at) => rows.forEach((row, nth) => g.text(row, x + (at + 0.5) * cell, y + (top - rows.length * z * 1.35) / 2 + z * 1.02 + nth * z * 1.35, { size: z, bold: true, align: 'center', c: dark, free: true }))); };
            add(top, head, { keep: true }); for (let at = 0; at < one.many; at++) add(tall + (at === one.many - 1 ? 4 : 0), (g, y) => { g.line(x, y + tall, x + w, y + tall, { c: frame, w: 0.25 }); lines(g, y, tall); }, { heads: { tall: top, draw: head } });
          } else { const rows = rowsOf(one.text, w, size, true); if (rows.length) add(rows.length * step + 1.4, words(rows, size, { bold: true }), { keep: true }); add(one.many + 4, (g, y) => g.rect(x, y, w, one.many, { c: frame, w: 0.3 })); }
        });
        return out;
      }
      // where every piece stands: a list of pages, each with [piece, y]
      function pagesOf(P) {
        const [W, H] = pageSize(P), x = +P.ml, w = Math.max(30, W - P.ml - P.mr), from = +P.mt, low = H - Math.max(+P.mb, 8) - (P.ruler ? 10 : 0), title = titleOf(P), rows = title ? rowsOf(title, w, 6, true) : [], pages = [[]]; let y = from;
        if (P.nameLine) { pages[0].push([{ draw: (g, at) => { const half = w * 0.62; ['Name:', 'Date:'].forEach((word, spot) => { const left = x + (spot ? w * 0.66 : 0), text = TX(word); g.text(text, left, at + 5, { size: 3.4, bold: true, c: P.textCol, free: true }); g.line(left + wide(text, 3.4, true) + 1.5, at + 5.6, spot ? x + w : x + half, at + 5.6, { c: P.ink, w: 0.2 }); }); } }, y]); y += 9; }
        if (rows.length) { pages[0].push([{ draw: (g, at) => rows.forEach((row, nth) => g.text(row, x + w / 2, at + 6 + nth * 8, { size: 6, bold: true, align: 'center', c: P.textCol, free: true })) }, y]); y += rows.length * 8 + 3; }
        const all = pieces(P, x, w); let fresh = true;
        all.forEach((one, at) => {
          if (one.turn) { if (!fresh) { pages.push([]); y = from; fresh = true; } return; }
          let need = one.tall; for (let next = at; all[next].keep && all[next + 1] && !all[next + 1].turn; next++) need += all[next + 1].tall;
          if (y + Math.min(need, low - from) > low + 0.01 && !fresh) { pages.push([]); y = from; if (one.heads) { pages[pages.length - 1].push([one.heads, y]); y += one.heads.tall; } }
          pages[pages.length - 1].push([one, y]); y += one.tall; fresh = false;
        });
        return pages.length > 1 && !pages[pages.length - 1].length ? pages.slice(0, -1) : pages;
      }
      const title = Object.assign(pText('sheetTitle', 'Title', 'My form'), {});
      defTemplate(N, 'own-form', 'Make your own form', 'Organizers, planning & forms',
        'Build a form from headings, questions with lines, short blanks, tick boxes, tables and drawing boxes. Fill it in on screen, print it, or save it as a PDF.',
        [Object.assign(pSel('ready', 'Start from', 'book', [['book', 'Book report'], ['club', 'Joining a club'], ['science', 'Looking at nature'], ['survey', 'What do you think?'], ['list', 'Sign-up list'], ['empty', 'An almost empty form']]), { fills: choice => ({ form: choice === 'book' ? START : TX(READY[choice]) }) }),
          title, pBool('nameLine', 'Name and date line', true), Object.assign(pText('form', 'The form, one part on each line', START), { multi: true }), pLen('textSize', 'Size of the words', 3.9, 3, 7, 0.1), pLen('lineGap', 'Line spacing', 8, 5, 16, 0.5)],
        (g, P, A, page) => { const pages = pagesOf(P), now = pages[Math.min(page || 0, pages.length - 1)]; now.forEach(([piece, y]) => piece.draw(g, y)); return 'Your own form.'; },
        { noHeader: true, pages: P => pagesOf(P).length });

      /* ----- the builder, above the form on screen ----- */
      const NAMES = { head: 'Heading', text: 'Words', ask: 'Question with lines', blanks: 'Short blanks', ticks: 'Tick boxes', table: 'Table to fill in', draw: 'Drawing box', page: 'New page' };
      const FRESH = { head: { text: '' }, text: { text: '' }, ask: { text: '', many: 3 }, blanks: { list: [] }, ticks: { list: [] }, table: { list: [], many: 5 }, draw: { text: '', many: 50 }, page: {} };
      const HINTS = { blanks: 'Names of the blanks, with | between them', ticks: 'Choices, with | between them', table: 'Columns, with commas between them', head: 'Your heading', text: 'Your words', ask: 'Your question', draw: 'What to draw' }, MANY = { ask: 'Lines', table: 'Rows', draw: 'Height in mm' };
      let shown = null, parts = [], box = null, timer = 0;
      const make = (tag, words, name) => { const el = document.createElement(tag); if (words) el.textContent = TX(words); if (name) el.className = name; return el; };
      function send(now) { clearTimeout(timer); const go = () => { shown = write(parts); paperChange(currentTemplate(), 'form', shown, true); }; if (now) go(); else timer = setTimeout(go, 500); }
      function rowOf(one, at) {
        const row = make('div', '', 'of-row'), act = (sign, name, go, off) => { const button = make('button', '', 'of-btn'); button.type = 'button'; button.textContent = sign; button.disabled = !!off; button.title = TX(name); button.setAttribute('aria-label', TX(name) + ': ' + TX(NAMES[one.kind])); button.addEventListener('click', go); return button; };
        const move = by => () => { parts.splice(at + by, 0, parts.splice(at, 1)[0]); list(); send(true); box.querySelectorAll('.of-row')[at + by]?.querySelector('input, button')?.focus(); };
        row.append(make('span', NAMES[one.kind], 'of-kind'));
        if (one.kind !== 'page') {
          const field = make('input', '', 'of-text'), join = one.kind === 'table' ? ', ' : ' | '; field.type = 'text'; field.autocomplete = 'off'; field.value = (one.list ? one.list.join(join) : one.text).replace(/\u2060/g, ''); field.placeholder = TX(HINTS[one.kind]); field.setAttribute('aria-label', TX(NAMES[one.kind]) + ': ' + TX(HINTS[one.kind]));
          field.addEventListener('input', () => { if (one.list) one.list = field.value.split(one.kind === 'table' ? ',' : '|').map(text => text.trim()); else one.text = field.value; send(); }); row.append(field);
        } else row.append(make('span', '', 'of-text'));
        if (MANY[one.kind]) { const label = make('label', '', 'of-many'), field = make('input'); field.type = 'number'; field.min = one.kind === 'draw' ? 15 : 1; field.max = { ask: 40, table: 60, draw: 230 }[one.kind]; field.value = one.many; field.addEventListener('input', () => { if (+field.value > 0) { one.many = Math.round(Math.min(+field.max, +field.value)); send(); } }); label.append(make('span', MANY[one.kind]), field); row.append(label); }
        const acts = make('span', '', 'of-acts'); acts.append(act('↑', 'Move up', move(-1), !at), act('↓', 'Move down', move(1), at === parts.length - 1), act('✕', 'Take it out', () => { parts.splice(at, 1); list(); send(true); })); row.append(acts); return row;
      }
      function list() {
        const host = box.querySelector('.of-list'); host.replaceChildren(...parts.map(rowOf));
      }
      function mount(page, tpl) {
        const old = page.querySelector('.of-form'); if (!tpl || tpl.id !== 'own-form') { if (old) old.remove(); box = null; shown = null; return; }
        const now = formOf(getPaperParams(tpl)), lang = I18N.menu; if (old && old === box && now === shown && box.lang === lang) return;
        const open = box ? box.open : true; if (old) old.remove(); shown = now; parts = read(now); box = make('details', '', BOX); box.lang = lang; box.open = open; box.append(make('summary', 'Build your form'), make('p', 'Add parts, fill in their words, and move them up or down. The form below changes as you go, and you can fill it in, print it or save it.', 'of-tip'), make('div', '', 'of-list'));
        const more = make('div', '', 'of-add'); more.append(make('b', 'Add:')); Object.entries(NAMES).forEach(([kind, name]) => { const button = make('button', name, 'sw-tool'); button.type = 'button'; button.addEventListener('click', () => { parts.push(Object.assign({ kind }, JSON.parse(JSON.stringify(FRESH[kind])))); list(); send(true); const rows = box.querySelectorAll('.of-row'); (rows[rows.length - 1].querySelector('input') || button).focus(); }); more.append(button); });
        const label = make('label', '', 'cf-label'), field = make('input'); field.type = 'text'; field.autocomplete = 'off'; field.value = titleOf(getPaperParams(tpl)); field.addEventListener('input', () => { clearTimeout(field.wait); field.wait = setTimeout(() => paperChange(currentTemplate(), 'sheetTitle', field.value, true), 500); }); label.append(make('span', 'Title'), field); box.insertBefore(label, box.querySelector('.of-list'));
        box.append(more); page.insertBefore(box, page.querySelector('article')); list();
      }
      return { mount, read, write, pagesOf, READY, START };
    })();
