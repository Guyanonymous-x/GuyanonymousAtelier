    /**
     * V11.8: one form for a whole class (idea 5 of 27 December 2026). Any form that is filled in on screen can be made once for each name on a list:
     * the name, and the date if there is one, are written in their blanks, and what is typed on the form already is on every copy. All copies go into
     * one PDF. The names stay in memory only, until the app is closed.
     */
    const CLASS_FORMS = (() => {
      // i18n-skip-start
      const BOX = 'of-box cf-box';
      // i18n-skip-end
      let names = '', date = '', host = null; const MOST = 60;
      const make = (tag, words, name) => { const el = document.createElement(tag); if (words) el.textContent = TX(words); if (name) el.className = name; return el; };
      const isName = text => /^(name|nom|nombre)\b/i.test(text) || /^(student|child|pupil|learner)(’s|'s)?( name)?$/i.test(text) || /^(nom (de l[’']|du |de la )|nombre del? |élève|enfant|estudiante|alumn)/i.test(text), isDate = text => /^(date|fecha)$/i.test(text.replace(/[:\s]+$/, ''));
      // the blanks for the name and the date: the first of each on every page
      function spots(tpl, P) {
        const many = pageCount(tpl, P) - SHEET_PAGES.more(tpl, P), out = { name: [], date: [] };
        for (let at = 0; at < many; at++) { const blanks = SHEET_PAGES.blanksOf(tpl, P, at).blanks.filter(one => one.kind !== 'tick'), byPlace = blanks.slice().sort((one, two) => one.y - two.y || one.x - two.x), found = [byPlace.find(one => isName(one.name || '')), byPlace.find(one => isDate(one.name || ''))]; if (found[0]) out.name.push(found[0].key); if (found[1]) out.date.push(found[1].key); }
        return out;
      }
      // the pages of one student: written in, recorded, and put back as it was, all in one go
      function pagesFor(tpl, P, where, name, day) {
        const was = REF11.typed[tpl.id]; REF11.typed[tpl.id] = Object.assign({}, was); where.name.forEach(key => { REF11.typed[tpl.id][key] = name; }); if (day) where.date.forEach(key => { if (!(was && was[key])) REF11.typed[tpl.id][key] = day; });
        try {
          const pages = paperPageList(tpl, P, true, true); if (!where.name.length) pages.forEach(page => { const g = makePen(page.rec, 1, P, false); g.layer('Typed words', () => g.text(name, page.W - 10, 7, { size: 3.4, align: 'right', bold: true, c: '#1a3373', free: true })); }); return pages; // no blank for a name: in the corner
        } finally { if (was) REF11.typed[tpl.id] = was; else delete REF11.typed[tpl.id]; }
      }
      const listOf = text => splitListText('names', text).slice(0, MOST).map(one => showName(parseName(one), 'first-last'));
      async function save(told) {
        const tpl = currentTemplate(), P = getPaperParams(tpl), all = listOf(names); if (!all.length) { told.textContent = TX('Type at least one name first.'); return 0; }
        const where = spots(tpl, P), pages = []; for (const [at, name] of all.entries()) { told.textContent = TX('Making {1} of {2}…', at + 1, all.length); await new Promise(done => setTimeout(done, 0)); pages.push(...pagesFor(tpl, P, where, name, date.trim())); }
        const meta = paperExportMeta(tpl, P), { blob, count } = await pagesToPDFBlob(pages, meta); triggerBlobDownload(blob, meta.slug + '-class.pdf'); told.textContent = TX('Saved one PDF with {1} forms, {2} pages in all.', all.length, count); return count;
      }
      function close() { if (host) host.remove(); host = null; }
      function open(page) {
        if (host) { close(); return; } host = make('div', '', BOX); const list = STORED_LISTS.names, area = make('textarea', '', 'cf-names'), told = make('p', '', 'of-tip'), day = make('input'), row = make('div', '', 'of-add'), go = make('button', 'Save one PDF for everyone', 'sw-tool'), away = make('button', 'Close', 'sw-tool');
        told.setAttribute('role', 'status'); area.rows = 6; area.value = names; area.autocomplete = 'off'; area.spellcheck = false; day.type = 'text'; day.value = date; day.autocomplete = 'off'; go.type = away.type = 'button';
        const count = () => { const many = splitListText('names', area.value).length; told.textContent = many > MOST ? TX('Only the first {1} names are used at one time.', MOST) : many ? TX('{1} names', many) : ''; };
        area.addEventListener('input', () => { names = area.value; count(); }); day.addEventListener('input', () => { date = day.value; });
        const labelled = (words, el) => { const label = make('label', '', 'cf-label'); label.append(make('span', words), el); return label; };
        host.append(make('b', 'One for each student'), make('p', 'Type the names, one on each line. Everyone gets this form with their own name on it, and with everything that you have typed on it already.', 'of-tip'));
        if (list.length) { const pick = make('select'); pick.append(make('option', 'Choose a class list')); list.forEach(one => { const option = make('option'); option.value = one.id; option.textContent = one.name; pick.append(option); }); pick.addEventListener('change', () => { const one = list.find(two => two.id === pick.value); if (one) { names = area.value = one.items.join('\n'); count(); } }); host.append(labelled('My class lists', pick)); }
        host.append(labelled('Names', area), labelled('Date, if you want one', day), row, told); row.append(go, away); count();
        go.addEventListener('click', async () => { go.disabled = true; try { await save(told); } catch (fault) { console.error(fault); told.textContent = TX('Could not make the PDF.'); } go.disabled = false; }); away.addEventListener('click', close);
        page.insertBefore(host, page.querySelector('article')); page.scrollTop = 0; area.focus();
      }
      const button = make2 => make2('One for each student', () => open(document.getElementById('sheet-web')));
      return { button, close, open, spots, pagesFor, save, set(list, day) { names = list; date = day || ''; } };
    })();
