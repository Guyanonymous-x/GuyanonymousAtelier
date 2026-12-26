    // V11.4: a sheet shown as a normal web page (Dave, 2026-12-26: "Unless you're printing it, it should just be a normal webpage in that panel").
    // The words come from the same blocks as the printed sheet (REF11), so the two cannot differ. On paper and in the PDF the sheet is drawn as before.
    let sheetWebKey = '';
    function sheetWebOf(tpl) { return state.mode === 'paper' ? REF11.made.find(sheet => sheet.id === tpl.id && sheet.web) : null; }
    function sheetWebBuild(sheet, P) {
      const scope = '|' + sheet.id, tell = text => { const own = I18N.cur !== 'en' && I18N.has(text + scope) ? text + scope : text; return I18N.mark(TX(own)); };
      const make = (tag, kids, name) => { const el = document.createElement(tag); if (name) el.className = name; [].concat(kids || []).forEach(kid => el.append(kid)); return el; };
      // **words** in bold, as on the printed sheet
      const words = text => tell(text).split('**').map((part, at) => (part ? (at % 2 ? make('b', I18N.mark(part)) : document.createTextNode(I18N.mark(part))) : '')).filter(Boolean);
      // i18n-skip-start
      const NOTE = 'sw-note', WARN = 'sw-note sw-warn';
      const link = (kids, address) => { const a = make('a', kids); a.href = address; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a; };
      // i18n-skip-end
      const lines = (cell, address) => [].concat(cell).filter(text => typeof text === 'string' && text).map(text => make('div', address ? link(words(text), address) : words(text)));
      const kinds = {
        p: text => make('p', words(text)), small: text => make('p', words(text), 'sw-small'), h: text => make('h3', words(text)), rule: () => make('hr'),
        note: text => make('div', lines(text), NOTE), warn: text => make('div', lines(text), WARN),
        dots: list => make('ul', list.map(one => make('li', lines(one)))), ticks: list => make('ul', list.map(one => make('li', lines(one)))), steps: list => make('ol', list.map(one => make('li', lines(one)))),
        table: (heads, shares, rows, more) => {
          const total = shares.reduce((sum, one) => sum + one, 0), o = more || {}, table = make('table', make('colgroup', shares.map(one => { const col = make('col'); col.style.width = one / total * 100 + '%'; return col; })));
          if (heads) table.append(make('thead', make('tr', heads.map(head => make('th', words(head))))));
          table.append(make('tbody', rows.map((row, at) => make('tr', row.map((cell, spot) => make('td', lines(cell, o.links && o.linkAt.includes(spot) ? o.links[at] : ''), o.bold !== false && !spot ? 'sw-first' : ''))))));
          return table;
        }
      };
      const name = TEMPLATES.find(one => one.id === sheet.id).name, parts = sheet.web(P), named = parts.length && parts[0][0] === name;
      return (named ? [] : [make('h1', words(name))]).concat(parts.flatMap(([title, ...blocks], at) => {
        // blank lines are for a pen: they and their heading are on the printed sheet only
        const shown = blocks.filter((block, spot) => kinds[block[0]] && !(block[0] === 'h' && blocks[spot + 1] && blocks[spot + 1][0] === 'lines'));
        return [make(at || !named ? 'h2' : 'h1', words(title)), ...shown.map(([kind, ...rest]) => kinds[kind](...rest))];
      }));
    }
    function sheetWebSync() {
      if (!wrapper) return;
      const tpl = state.mode === 'paper' ? currentTemplate() : null, sheet = tpl && sheetWebOf(tpl); let page = document.getElementById('sheet-web');
      document.body.classList.toggle('web-sheet', !!sheet);   // the box with the title and the notes for the drawn page are put away
      if (!sheet) { if (page) page.hidden = true; sheetWebKey = ''; return; }
      if (!page) {
        page = document.createElement('div'); page.id = 'sheet-web'; page.tabIndex = 0; page.append(document.createElement('article')); wrapper.appendChild(page);
        // keys that scroll, copy or select belong to this page, not to the drawing under it
        page.addEventListener('keydown', e => { if (/^(Arrow|Page|Home|End| |Enter)/.test(e.key) || ((e.ctrlKey || e.metaKey) && /^[ac]$/i.test(e.key))) e.stopPropagation(); });
      }
      const P = getPaperParams(tpl), key = [sheet.id, I18N.menu, I18N.cur, JSON.stringify(P)].join('|');
      page.hidden = false; page.style.fontSize = 16 * Math.max(0.6, Math.min(3, state.paper.zoom)) + 'px';
      if (key === sheetWebKey) return;
      if (sheetWebKey.split('|')[0] !== sheet.id) page.scrollTop = 0; sheetWebKey = key;
      page.firstChild.replaceChildren(...sheetWebBuild(sheet, P));
    }
