    // V11.4: a sheet shown as a normal web page (Dave, 2026-12-26: "Unless you're printing it, it should just be a normal webpage in that panel").
    // The words come from the same blocks as the printed sheet (REF11), so the two cannot differ. On paper and in the PDF the sheet is drawn as before.
    let sheetWebKey = '';
    const BEFORE_TYPING = '**Before you type here:** what you type is gone when you close the app, unless you choose to save this page to a folder or a file. A PDF or a printout keeps it too. Your browser or computer may keep traces that the app cannot control. On a shared computer, leave out names and private details. What you type is your own choice and responsibility.';
    function sheetWebOf(tpl) { return state.mode === 'paper' ? REF11.made.find(sheet => sheet.id === tpl.id && sheet.web) : null; }
    function sheetWebBuild(sheet, P) {
      const scope = '|' + sheet.id, { blankOf } = REF11, mine = REF11.typed[sheet.id] || {}; let blanks = 0;
      const tell = text => { const own = I18N.cur !== 'en' && I18N.has(text + scope) ? TX(text + scope) : ''; return I18N.mark((own && !own.endsWith(scope) ? own : TX(text)).replace(/\u2060/g, '')); }; // a name that is kept as it is comes back with its scope: then the plain text counts
      const make = (tag, kids, name) => { const el = document.createElement(tag); if (name) el.className = name; [].concat(kids || []).forEach(kid => el.append(kid)); return el; };
      // **words** in bold, as on the printed sheet
      // i18n-skip-start
      const NOTE = 'sw-note', WARN = 'sw-note sw-warn', CARDS = 'sw-cards', CARD = 'sw-card', TICKS = 'sw-ticks', BLANKS = 'sw-blanks', JUMP = 'sw-jump', GAP = 'sw-gap';
      // a web address in a sentence, and the number of another sheet
      const SPOT = /((?:[A-Za-z0-9-]+\.)+(?:ca|com|org|net|uk|mx|gov|co|scot|wales)(?:\/[\w./?=&-]*[\w/])?(?![\w-]|\.\w)|(?:sheet|feuille|hoja) \d{1,4}(?!\d))/i;
      const link = (kids, address) => { const a = make('a', kids); a.href = address; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a; };
      // i18n-skip-end
      const jump = text => { const to = TEMPLATES.find(one => one.n === +/\d+$/.exec(text)[0]); if (!to || to.id === sheet.id) return document.createTextNode(text); const go = make('button', text, JUMP); go.type = 'button'; go.addEventListener('click', () => selectTemplate(to.id)); return go; };
      const plain = text => text.split(SPOT).map((part, at) => (!part ? '' : (I18N.mark(part), at % 2 ? (/ \d+$/.test(part) ? jump(part) : link(part, 'https://' + part.toLowerCase())) : document.createTextNode(part)))).filter(Boolean);
      // the browser is asked to keep nothing: no list of earlier answers, no copy to open the page again with, and no spelling check, which can send the words to a company
      const quiet = el => { el.autocomplete = 'off'; el.spellcheck = false; el.setAttribute('autocorrect', 'off'); el.setAttribute('writingsuggestions', 'false'); };
      // a blank to type in: one row, or as many as the words need. What is typed is drawn on the printed sheet and in the PDF
      const blank = (key, rows, name, shape) => {
        blanks++; const el = make(rows ? 'textarea' : 'input', [], shape); if (rows) el.rows = rows; else el.type = 'text'; quiet(el); el.value = mine[key] || ''; if (name) el.setAttribute('aria-label', name);
        const grow = () => { if (rows && el.scrollHeight > el.clientHeight + 2) el.style.height = el.scrollHeight + 'px'; };
        el.addEventListener('input', () => { REF11.type(sheet.id, key, el.value.trim() ? el.value : ''); grow(); FOLDER.touch(); }); requestAnimationFrame(grow); return el;
      };
      const tick = text => { blanks++; const el = make('input'); el.type = 'checkbox'; quiet(el); el.checked = !!mine[blankOf('tick', text)]; el.addEventListener('change', () => { REF11.type(sheet.id, blankOf('tick', text), el.checked); FOLDER.touch(); }); return make('label', [el, make('div', lines(text))]); };
      const gaps = (part, text, count) => part.split(/(\{\d+\})/).flatMap(bit => (/^\{\d+\}$/.test(bit) ? [(el => { el.style.width = Math.max(3, Math.min(20, +bit.slice(1, -1) * 0.42)) + 'em'; return el; })(blank(blankOf('gap', text, count.at++), 0, tell(text).replace(/\{\d+\}|\*\*/g, '').trim(), GAP))] : bit ? plain(bit) : []));
      const words = (text, inLink, count = { at: 0 }) => tell(text).split('**').flatMap((part, at) => { const kids = !part ? [] : inLink ? [document.createTextNode(I18N.mark(part))] : gaps(part, text, count); return at % 2 && part ? [make('b', kids)] : kids; });
      // a sign of the punctuation sheets: from the font, drawn, or a line with what the voice does above each word (mod-punct-marks.js)
      const drawn = ({ svg, text, tall, voice }) => {
        const el = make('div', [], voice ? 'sw-voice' : 'sw-mark');
        if (voice) voice.forEach(([word, marks]) => { const over = make('span', [], 'sw-over'), both = make('span', [over, make('span', [document.createTextNode(word)])], 'sw-word'); over.innerHTML = marks.join(''); el.append(both, ' '); });
        else { el.style.fontSize = tall / 4.2 + 'em'; if (svg) el.innerHTML = svg; else el.textContent = text; } return el;
      };
      // a drawing of the printed sheet, made with the same code: its frame in mm, then as wide as there is room. Its words are in the page's language already and can be copied
      // i18n-skip-start
      const picture = (paint, wide, tall, name) => {
        const el = make('div', [], name || 'sw-pic'); el.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="18 18 ${+(wide + 4).toFixed(1)} ${+(tall + 4).toFixed(1)}" style="max-width:${(wide * 0.36).toFixed(1)}em">${paint(20, 20, wide, tall).replace(/ data-link="[^"]*"/g, '')}</svg>`;
        el.querySelectorAll('text').forEach(one => I18N.mark(one.textContent)); return el;
      };
      // i18n-skip-end
      const lines = (cell, address, wide) => [].concat(cell).filter(text => text && (text.web || text.pic || typeof text === 'string')).map(text => (text.pic ? picture(text.pic, wide || 40, text.tall) : text.web ? drawn(text.web) : make('div', address ? link(words(text, true), address) : words(text))));
      // the dictionary: a box to find a word in, and the letters (mod-wordbook.js)
      const find = look => {
        const box = make('input'), out = make('div'), tellOut = make('p', [], 'sw-small'); box.type = 'search'; quiet(box); let timer = 0; tellOut.setAttribute('aria-live', 'polite');
        const go = () => { const text = box.value.trim(); if (text.length < 2) { tellOut.textContent = ''; out.replaceChildren(); return; } const [many, [, ...rest]] = look(text); tellOut.textContent = tell(many ? many > 60 ? 'The first 60 words found:' : 'Found:' : 'No word found. Try fewer letters, or choose “All grades”.'); out.replaceChildren(...(many ? [kinds.table(...rest)] : [])); };
        box.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(go, 200); }); return make('div', [make('label', [make('span', words('**Find a word:**')), box]), tellOut, out], 'sw-find');
      };
      const letters = (list, now) => make('div', list.map(letter => { const go = make('button', letter, letter === now ? 'sw-letter sw-on' : 'sw-letter'); go.type = 'button'; if (letter === now) go.setAttribute('aria-current', 'true'); go.addEventListener('click', () => { const tpl = currentTemplate(); setPaperParam(tpl, 'letter', letter); buildPaperControls(); updateHUD(); }); return go; }), 'sw-letters');
      // a setting of the sheet to choose on the page itself (mod-wordbook.js: the word part)
      const pick = (key, now) => { const tpl = currentTemplate(), one = tpl.params.find(param => param.k === key), box = make('select', one.options.map(([value, label]) => { const option = make('option', tell(label)); option.value = value; option.selected = value === now; return option; })); box.addEventListener('change', () => { setPaperParam(tpl, key, box.value); buildPaperControls(); updateHUD(); }); return make('div', make('label', [make('span', [make('b', tell(one.label))]), box]), 'sw-find'); };
      // a poster of better words: coloured cards (mod-saywell.js)
      const poster = groups => make('div', groups.map(([name, ink, tint, list]) => { const card = make('div', [make('h3', words(name)), make('dl', list.flatMap(([word, grade, means]) => [make('dt', [...words(word), ...(grade ? [make('span', words(grade), 'sw-grade')] : [])]), ...(means ? [make('dd', words(means))] : [])]))], 'sw-say'); card.style.setProperty('--ink', ink); card.style.setProperty('--tint', tint); return card; }), 'sw-says');
      // English idioms: a card for each, with its picture, and its story to open (mod-idioms.js)
      const sayings = list => make('div', list.map(one => {
        const picture = make('div', [], 'sw-scene'), story = make('details', [make('summary', words('How it came to be')), ...lines(one.story)]); picture.innerHTML = one.svg;
        const card = make('div', [make('h3', [...words(one.name), ...(one.grade ? [make('span', words(one.grade), 'sw-grade')] : [])]), picture, make('p', words(one.means), 'sw-means'), make('p', words(one.example)), story], 'sw-say sw-idiom'); card.style.setProperty('--ink', one.ink); return card;
      }), 'sw-says');
      const kinds = {
        find, letters, pick, poster, sayings,
        p: text => make('p', words(text)), small: text => make('p', words(text), 'sw-small'), h: text => make('h3', words(text)), rule: () => make('hr'),
        note: text => make('div', lines(text), NOTE), warn: text => make('div', lines(text), WARN),
        dots: list => make('ul', list.map(one => make('li', lines(one)))), ticks: list => make('ul', list.map(one => make('li', tick(one))), TICKS), steps: list => make('ol', list.map(one => make('li', lines(one)))),
        table: (heads, shares, rows, more) => {
          const total = shares.reduce((sum, one) => sum + one, 0), o = more || {}, table = make('table', make('colgroup', shares.map(one => { const col = make('col'); col.style.width = one / total * 100 + '%'; return col; })));
          if (heads) table.append(make('thead', make('tr', heads.map(head => make('th', words(head))))));
          table.append(make('tbody', rows.map((row, at) => make('tr', row.map((cell, spot) => make('td', REF11.toWrite(rows, spot) ? blank(blankOf('cell', row[0], spot), 2, [tell(String(row[0])), heads && tell(heads[spot])].filter(Boolean).join(' ').replace(/\*\*/g, '')) : lines(cell, o.links && o.linkAt.includes(spot) ? o.links[at] : '', 181 * shares[spot] / total - 3.8), o.bold !== false && !spot ? 'sw-first' : ''))))));
          // on a phone each row becomes a small card, and each cell says which column it is from (atelier.css)
          if (heads) { const names = [...table.querySelectorAll('th')].map(one => one.textContent); [...table.tBodies[0].rows].forEach(row => [...row.children].forEach((cell, spot) => { if (names[spot] && !cell.classList.contains('sw-first')) cell.dataset.head = names[spot]; })); }
          return table;
        },
        // cards that are all the same (to cut out) are shown once
        cards: (columns, list) => make('div', list.filter((card, at) => list.findIndex(other => String(other) === String(card)) === at).map(([title, body, pic]) => make('div', [...(pic ? [picture(pic.pic, (181 - 4 * (columns - 1)) / columns - 6, pic.tall)] : []), make('h3', words(title)), ...lines(body)], CARD)), CARDS),
        // pictures with a name, and one drawing as wide as the page
        pics: (columns, high, list) => make('div', list.map(([pic, name, more]) => make('div', [picture(pic, (181 - 4 * (columns - 1)) / columns, high), make('h3', words(name)), ...lines(more || [])], CARD)), CARDS),
        draw: (tall, paint, fit) => picture(paint, 181, tall, fit ? 'sw-pic' : 'sw-pic sw-wide'),
        fields: (columns, list) => make('div', list.map(label => make('label', [make('span', words(label)), blank(blankOf('field', label), 1)])), BLANKS),
        lines: (many, label) => make('div', make('label', [label ? make('span', words(label)) : '', blank(blankOf('lines', label || many), many, label ? '' : tell('Lines to write on'))]), BLANKS)
      };
      const name = TEMPLATES.find(one => one.id === sheet.id).name, parts = sheet.web(P), named = parts.length && parts[0][0] === name;
      return (named ? [] : [make('h1', words(name))]).concat(parts.flatMap(([title, ...blocks], at) => {
        // marks to trace or to draw need paper and a pencil
        const pencil = sheet.group === 'punct' && blocks.some(([kind, text]) => kind === 'p' && /^(Go over the|Draw the|Add the missing|Write these small signs)/.test(text)) ? [make('p', words('**Print this page:** the drawing and tracing on it is done with a pencil, on paper.'), 'sw-small')] : [];
        const before = blanks, shown = blocks.filter(block => kinds[block[0]]).map(([kind, ...rest]) => kinds[kind](...rest));
        // what happens to typed words, said before the first blank
        return [make(at || !named ? 'h2' : 'h1', words(title)), ...pencil, ...(!before && blanks ? [make('div', make('div', words(BEFORE_TYPING)), WARN + ' sw-typing')] : []), ...shown];
      }));
    }
    function sheetWebSync() {
      if (!wrapper) return;
      const tpl = state.mode === 'paper' ? currentTemplate() : null, own = tpl && sheetWebOf(tpl), any = own || (SHEET_PAGES.has(tpl) ? { id: tpl.id, pages: true } : null), sheet = any && !SHEET_BAR.drawn.has(tpl.id) ? any : null; let page = document.getElementById('sheet-web');
      document.body.classList.toggle('web-sheet', !!sheet);   // the box with the title and the notes for the drawn page are put away
      SHEET_BAR.back(any && tpl);
      if (!sheet) { if (page) page.hidden = true; sheetWebKey = ''; SONG_PLAYER.stop(); BINGO.stop(); return; }
      if (!page) {
        page = document.createElement('div'); page.id = 'sheet-web'; page.tabIndex = 0; page.dataset.notr = ''; // its text is translated here: the reader of the whole screen would take 911 for the Spanish of "Operator"
         page.append(document.createElement('article')); wrapper.appendChild(page);
        page.addEventListener('copy', e => { if (!page.classList.contains('sw-paged') || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return; const text = SHEET_PAGES.marked(); if (text) { e.clipboardData.setData('text/plain', text); e.preventDefault(); } });
        // keys that scroll, copy or select belong to this page, not to the drawing under it
        page.addEventListener('keydown', e => { if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName) && !((e.ctrlKey || e.metaKey) && /^[ps]$/i.test(e.key)) || /^(Arrow|Page|Home|End| |Enter)/.test(e.key) || ((e.ctrlKey || e.metaKey) && /^[ac]$/i.test(e.key))) e.stopPropagation(); });
      }
      const P = getPaperParams(tpl), key = [sheet.id, I18N.menu, I18N.cur, JSON.stringify(P)].join('|');
      page.hidden = false; page.style.setProperty('--zoom', Math.max(0.3, Math.min(6, state.paper.zoom))); page.style.fontSize = 16 * Math.max(0.6, Math.min(3, state.paper.zoom)) + 'px';
      if (key === sheetWebKey) { SHEET_DRAW.paint(); return; }
      if (sheetWebKey.split('|')[0] !== sheet.id) page.scrollTop = 0; sheetWebKey = key;
      const article = page.querySelector('article'); page.classList.toggle('sw-paged', !!sheet.pages);
      if (sheet.pages) article.replaceChildren(...SHEET_PAGES.build(tpl, P, () => { const note = document.createElement('div'), [, head, rest] = TX(BEFORE_TYPING).split('**'), bold = document.createElement('b'); note.className = 'sw-note sw-warn sw-typing'; bold.textContent = head; note.append(bold, rest); return note; }));
      else article.replaceChildren(...I18N.withNumbers(MODEL10.numbers, () => sheetWebBuild(sheet, P))); // numbers as on the printed sheet (section 303.1)
      // on a phone the note about typing begins with its first lines, and a button opens the rest
      if (onPhone()) article.querySelectorAll('.sw-typing').forEach(note => { const text = document.createElement('div'), more = document.createElement('button'); text.className = 'sw-brief'; text.append(...note.childNodes); more.type = 'button'; more.className = 'sw-jump'; more.textContent = TX('Read all of it'); more.addEventListener('click', () => { text.classList.remove('sw-brief'); more.remove(); }); note.append(text, more); });
      page.querySelector('.sw-bar')?.remove(); page.prepend(SHEET_BAR.build(tpl, article, !!sheet.pages, !!article.querySelector('.sw-spot, .sw-typing')));
      if (sheet.pages) SHEET_DRAW.start(page, tpl, article); else SHEET_DRAW.stop(page);
      OWN_FORM.mount(page, tpl); MY_WORDS.mount(page, tpl); SONG_PLAYER.mount(page, tpl); BINGO.mount(page, tpl); GIFTS.mount(page, tpl); SCHEDULE.mount(page, tpl); PRACTISE.mount(page, tpl); if (page.dataset.sheet !== tpl.id) { page.dataset.sheet = tpl.id; CLASS_FORMS.close(); }
    }
