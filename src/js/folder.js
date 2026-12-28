    /**
     * V11.5: saving by itself to a folder the person chooses (Dave: "each page/option would also have a checkbox so that they can let one
     * type of page/template entries be saved locally and automatically - in a folder they choose", "template or section by section or both").
     * Every box starts empty. The folder gets a folder "Guy's Atelier" with one readable file for each page, one for each kind of thing
     * (lists, notes, favourites...) and choices.json with the boxes that are ticked. With "Remember which folder" ticked the browser keeps
     * which folder it is, nothing else; with "Put the files I save here too" PDFs, pictures and other files go there as well. It is not
     * opened by itself at the next visit: somebody else may be sitting there. Only Chrome and Edge let a page save to a folder.
     */
    FOLDER = (() => {
      // i18n-skip-start
      const IN = 'Guy’s Atelier', GONE = 'NotFoundError', BOX = 'pp-group folder-box', APP = "Guy's Atelier", can = typeof window.showDirectoryPicker === 'function';
      // i18n-skip-end
      const KINDS = { lists: 1, favs: 1, notes: 1, palettes: 1, constructions: 1, settings: 1 };
      const picks = { pages: new Set(), sections: new Set(), kinds: new Set() }, last = new Map();
      let handle = null, dir = null, timer = 0, busy = false, again = false, waiting = false, leaving = false, failed = false, remembered = false, files = false;
      const make = (tag, words, cls) => { const el = document.createElement(tag); if (words) el.textContent = TX(words); if (cls) el.className = cls; return el; };
      const button = (words, act) => { const el = make('button', words, 'brass-btn fav-panel-btn'); el.type = 'button'; el.addEventListener('click', act); return el; };
      const homeOf = id => (LIB.byTpl.get(id) || {}).section || null, tplOf = id => TEMPLATES.find(tpl => tpl.id === id);
      const isPicked = id => picks.pages.has(id) || !!homeOf(id) && picks.sections.has(homeOf(id).id);

      /* ----- which folder it is, kept by the browser ----- */
      const base = (mode, act) => new Promise((done, stop) => {
        const ask = indexedDB.open('atelier-folder', 1);
        ask.onupgradeneeded = () => ask.result.createObjectStore('folder'); ask.onerror = () => stop(ask.error);
        ask.onsuccess = () => { const db = ask.result, task = db.transaction('folder', mode), got = act(task.objectStore('folder')); task.oncomplete = () => { db.close(); done(got.result); }; task.onerror = task.onabort = () => { db.close(); stop(task.error); }; };
      });
      const known = can ? base('readonly', store => store.get('handle')).then(found => { if (found && !handle) { handle = found; remembered = true; show(); } }).catch(() => {}) : Promise.resolve();
      const allowed = async () => await handle.queryPermission({ mode: 'readwrite' }) === 'granted' || await handle.requestPermission({ mode: 'readwrite' }) === 'granted';

      /* ----- files ----- */
      const read = async name => { try { return JSON.parse(await (await (await dir.getFileHandle(name)).getFile()).text()); } catch (fault) { if (fault && fault.name === GONE) return null; throw fault; } };
      const write = async (name, text) => { const out = await (await dir.getFileHandle(name, { create: true })).createWritable(); await out.write(text); await out.close(); };
      const pageFile = id => 'page-' + id + '.json', kindFile = id => id + '.json';
      const keysOf = id => STORE_KINDS.find(kind => kind.id === id).keys;
      // what a page has that is the person's own: settings that differ from the standard ones, and words in its blanks
      function pageData(id) {
        const tpl = tplOf(id), vals = state.paper.vals[id] || {}, usual = templateDefaults(tpl), typed = REF11.typed[id] || {}, own = Object.keys(vals).some(key => key in usual && JSON.stringify(vals[key]) !== JSON.stringify(usual[key]));
        const drawn = hasNotes(id) && SHEET_PAGES.has(tpl) ? NOTES[id] : {}; // V11.8: what was drawn on a form goes with what was typed
        return own || Object.keys(typed).length || Object.keys(drawn).length ? { app: APP, page: id, vals, typed, drawn, lists: listsInVals({ [id]: vals }) } : null;
      }
      function kindData(id) { const data = {}; storeKeys(localStorage).filter(keysOf(id)).forEach(key => { data[key] = localStorage.getItem(key); }); return Object.keys(data).length ? { app: APP, kind: id, data } : null; }
      const wanted = () => new Set([...picks.pages, ...(picks.sections.size ? [...new Set([...Object.keys(state.paper.vals), ...Object.keys(REF11.typed)])].filter(id => tplOf(id) && isPicked(id)) : [])]);
      async function save() {
        if (!dir) return; if (busy) { again = true; return; } busy = true;
        try {
          do {
            again = false; const jobs = [['choices.json', { app: APP, pages: [...picks.pages], sections: [...picks.sections], kinds: [...picks.kinds], files }]];
            wanted().forEach(id => jobs.push([pageFile(id), pageData(id) || (last.has(pageFile(id)) ? { app: APP, page: id, vals: {}, typed: {} } : null)]));
            picks.kinds.forEach(id => jobs.push([kindFile(id), kindData(id) || (last.has(kindFile(id)) ? { app: APP, kind: id, data: {} } : null)]));
            for (const [name, data] of jobs) { if (!data) continue; const text = JSON.stringify(data, null, 1); if (last.get(name) === text) continue; await write(name, text); last.set(name, text); }
          } while (again);
          waiting = false; failed = false;
        } catch (fault) { console.error(fault); if (!failed) showToast('Could not save to your folder. Is it still there? Save your work to a file.'); failed = true; }
        busy = false; show();
      }
      function touch(now) { if (!dir || !(now || picks.pages.size || picks.sections.size || picks.kinds.size)) return; waiting = true; clearTimeout(timer); timer = setTimeout(save, 900); }

      /* ----- reading back ----- */
      function takePage(data) {
        const id = data && data.page; if (!tplOf(id) || !data.vals) return false;
        const whole = { state: { paper: { id, vals: { [id]: data.vals } } } }; upgradeSettings(whole); const vals = whole.state.paper.vals;
        if (data.lists) remapListsInVals(vals, data.lists);
        state.paper.vals[id] = vals[id] || {}; REF11.typed[id] = {}; Object.entries(data.typed || {}).forEach(([key, value]) => { if (value === true || typeof value === 'string') REF11.type(id, key, value); }); if (data.drawn && JSON.stringify(cleanNotePages(data.drawn)) !== JSON.stringify(NOTES[id] || {})) putNotes(id, data.drawn); last.set(pageFile(id), ''); return true;
      }
      function takeKind(data) {
        const id = data && data.kind; if (!KINDS[id] || !data.data) return false;
        const fits = keysOf(id); Object.entries(data.data).forEach(([key, value]) => { if (fits(key) && typeof value === 'string') localStorage.setItem(key, value); });
        if (id === 'lists') { STORED_LISTS = loadStoredLists(); refreshListOptions(); }
        else if (id === 'favs') { loadFavs(); document.dispatchEvent(new Event('atelier-favs')); }
        else if (id === 'notes') loadNotes();
        else if (id === 'palettes') clkLoadPals();
        else if (id === 'settings') { const raw = data.data['atelier-v3-autosave']; if (raw) applySettings(JSON.parse(raw)); }
        last.set(kindFile(id), ''); return true;
      }
      // the saved files for these boxes that are not open yet
      async function saved(choice) {
        const out = [];
        for (const id of choice.kinds || []) if (KINDS[id] && !last.has(kindFile(id))) { const data = await read(kindFile(id)); if (data) out.push(data); }
        if ((choice.pages || []).length || (choice.sections || []).length) for await (const name of dir.keys()) {
          const id = (/^page-(.+)\.json$/.exec(name) || [])[1]; if (!id || !tplOf(id) || last.has(name)) continue;
          if (choice.pages.includes(id) || homeOf(id) && choice.sections.includes(homeOf(id).id)) { const data = await read(name); if (data) out.push(data); }
        }
        return out;
      }
      // the settings of everything first, then the pages on top of them
      function take(list) { [...list].sort((one, two) => (two.kind === 'settings') - (one.kind === 'settings')).forEach(data => { try { if (data.page) takePage(data); else takeKind(data); } catch (fault) { console.error(fault); } }); STORE_CHANGED = false; fresh(); }
      function fresh() { sheetWebKey = ''; if (state.mode === 'paper') buildPaperControls(); renderCatalogList(); requestRedraw(); renderStoreWindow(); }
      // i18n-skip-start
      const SECTION_NOW = {"reading":["letters","spelling","reading","writing","languages"],"wordparts":["spelling"],"music":["writing","music"],"maths":["math","science","everyday"],"reference":["science","maps","feelings","everyday","marking","support","house","safety","facts","rights"],"braille":["languages"],"classroom":["feelings","plan","setup","everyday","marking","families"],"saywell":["sayit","phrases"],"wordplay":["dictionary"],"drawing":["learndraw","sketch","lettering"],"colouring":["colouring","illusions"],"crafts":["crafts","papercraft","yarn","beads","mosaic"],"games":["play","puzzles"],"trips":["play","events"],"older":["puzzles","older"],"graph":["graph","lined"],"home":["planning","food","house"],"cooking":["food"],"parties":["events"],"living":["newstart"],"arriving":["newstart"],"words":["wordlists","weird","dictionary"],"allwords":["wordlists","weird","dictionary"],"collected":["wordlists","weird"],"wordposters":["sayit","phrases"],"partsofwords":["spelling"]};   // the sections of v11.9 and the ones that hold their pages now
      // i18n-skip-end
      const clean = choice => ({ pages: [].concat((choice && choice.pages) || []).filter(tplOf), sections: [...new Set([].concat((choice && choice.sections) || []).flatMap(id => (LIB.sections.some(one => one.id === id) ? [id] : SECTION_NOW[id] || [])))].filter(id => LIB.sections.some(one => one.id === id)), kinds: [].concat((choice && choice.kinds) || []).filter(id => KINDS[id]), files: !!(choice && choice.files) });

      /* ----- opening, choosing and leaving a folder ----- */
      // Opens the folder. What it holds for its ticked boxes is opened too, after a question when something is on screen already
      async function open(found, ask) {
        const before = [handle, dir]; handle = found;
        try {
          if (!await allowed()) { handle = before[0]; show(); return false; }
          dir = await handle.getDirectoryHandle(IN, { create: true }); last.clear();
          const choice = clean(await read('choices.json')), list = await saved(choice);
          if (list.length && ask && !window.confirm(TX('This folder already holds saved work. Open it now? It replaces what you typed on the same pages in this visit.'))) { [handle, dir] = before; show(); return false; }
          Object.keys(picks).forEach(kind => choice[kind].forEach(id => picks[kind].add(id))); files = files || choice.files; take(list); if (remembered) await remember(true); touch(); show(); return true;
        } catch (fault) { console.error(fault); [handle, dir] = before; showToast('Could not open that folder. Choose another one.'); show(); return false; }
      }
      async function remember(on) { remembered = on; await base('readwrite', store => (on ? store.put(handle, 'handle') : store.delete('handle'))).catch(() => { remembered = false; showToast('This browser cannot remember the folder. Choose it again next time.'); }); show(); }
      /* ----- files the person saves: PDFs, pictures, settings... They go into the chosen folder itself, never over another file ----- */
      const takesFiles = () => files && !!dir;
      async function saveFile(blob, name) {
        try {
          const plain = String(name).replace(/[<>:"/\\|?*\u0000-\u001f]/g, '-'), at = plain.search(/(\.atelier)?\.[^.]+$/), stem = at > 0 ? plain.slice(0, at) : plain, tail = at > 0 ? plain.slice(at) : ''; let now = plain;
          for (let turn = 2; ; turn++) { try { await handle.getFileHandle(now); } catch (fault) { if (fault.name === GONE) break; throw fault; } now = `${stem} (${turn})${tail}`; }
          const out = await (await handle.getFileHandle(now, { create: true })).createWritable(); await out.write(blob); await out.close(); showToast(TX('Saved in your folder “{1}”: {2}', handle.name, now)); return true;
        } catch (fault) { console.error(fault); return false; }
      }
      async function choose() { let found; try { found = await window.showDirectoryPicker({ id: 'atelier', mode: 'readwrite' }); } catch (fault) { return false; } return open(found, true); }
      async function forget() {
        if (!window.confirm(TX('Forget this folder? Nothing more is saved in it. The files in it stay until you delete them.'))) return;
        clearTimeout(timer); await save(); handle = dir = null; waiting = remembered = files = false; last.clear(); Object.values(picks).forEach(set => set.clear()); await base('readwrite', store => store.delete('handle')).catch(() => {}); fresh();
      }
      async function pick(kind, id, on) {
        if (!on) { picks[kind].delete(id); if (dir) { waiting = true; await save(); } fresh(); showToast('Nothing more is saved from here. The file stays in your folder until you delete it.'); return; }
        await known;
        if (!dir && !await (handle ? open(handle, true) : choose())) { fresh(); return; }
        const list = await saved({ pages: [], sections: [], kinds: [], [kind]: [id] }).catch(() => []);
        if (list.length) { if (!window.confirm(TX('Your folder already holds saved work for this. Open it now? It replaces what is on screen. Cancel leaves the box empty.'))) { fresh(); return; } take(list); }
        picks[kind].add(id); touch(); fresh();
      }

      /* ----- what is shown ----- */
      const states = new Set();   // the lines that say how things stand
      const word = () => (!handle ? TX('No folder chosen yet. You choose one when you tick a box.') : !dir ? TX('Your folder “{1}” is not open.', handle.name) : failed ? TX('Could not save to “{1}”.', handle.name) : waiting ? TX('Saving to “{1}”...', handle.name) : TX('Your folder: “{1}”. Anyone who can open it can read what is saved in it.', handle.name));
      function show() { states.forEach(el => { if (!el.isConnected) { states.delete(el); return; } fill(el); }); }
      function fill(el) {
        el.innerHTML = ''; const line = make('p', '', 'folder-line'); line.dataset.notr = ''; line.textContent = word(); el.append(line);
        if (handle && !dir) el.append(button('Open the folder', () => open(handle, false)));
        if (dir) el.append(tick(TX('Remember which folder this is for my next visit'), remembered, remember), tick(TX('Put the files I save here too (PDFs, pictures, settings)'), files, on => { files = on; touch(true); show(); }));
        if (!handle && el.dataset.whole) el.append(button('Choose a folder', choose));
        if (handle && el.dataset.whole) el.append(button('Choose another folder', choose), button('Forget this folder', forget));
      }
      const stateLine = whole => { const el = make('div', '', 'folder-state'); if (whole) el.dataset.whole = '1'; states.add(el); fill(el); return el; };
      function tick(words, on, act) { const row = document.createElement('label'), box = document.createElement('input'), text = document.createElement('span'); row.className = 'folder-tick'; box.type = 'checkbox'; box.checked = on; text.dataset.notr = ''; text.textContent = words; box.addEventListener('change', () => act(box.checked)); row.append(box, text); return row; }
      // the two boxes in the settings of a page
      function pageRow(tpl) {
        const box = document.createElement('details'), head = make('summary', 'Save what I type here'), home = homeOf(tpl.id); box.className = BOX; box.dataset.g = 'folder'; box.open = !can ? false : isPicked(tpl.id); box.append(head);
        if (!can) { box.append(make('p', 'This browser cannot save to a folder automatically. Chrome and Edge on a computer can. Here, use “Save settings” to save to a file.', 'folder-line')); return box; }
        box.append(tick(TX('Save this page automatically'), picks.pages.has(tpl.id), on => pick('pages', tpl.id, on)));
        if (home) box.append(tick(TX('Save every page in “{1}” automatically', TX(home.name)), picks.sections.has(home.id), on => pick('sections', home.id, on)));
        box.append(stateLine()); return box;
      }
      function kindTick(id) { return can && KINDS[id] ? tick(TX('Save to my folder automatically'), picks.kinds.has(id), on => pick('kinds', id, on)) : null; }
      function showWindow() {
        const host = document.getElementById('store-folder'); if (!host) return; host.innerHTML = '';
        host.append(make('b', 'Saving to a folder'));
        if (!can) { host.append(make('p', 'This browser cannot save to a folder automatically. Chrome and Edge on a computer can. Here, use “Save settings” to save to a file.', 'folder-line')); return; }
        host.append(make('p', 'Tick what should be saved: a kind of thing above, or a page or its whole section in the settings of that page.', 'folder-line'), stateLine(true));
        picks.sections.forEach(id => { const home = LIB.sections.find(one => one.id === id); host.append(tick(TX('Every page in “{1}”', TX(home.name)), true, on => pick('sections', id, on))); });
        picks.pages.forEach(id => { const tpl = tplOf(id); host.append(tick(TX('No. {1}: {2}', tpl.n, TX(tpl.name)), true, on => pick('pages', id, on))); });
      }
      function showNotice(host) { if (!can || !host) return; known.then(() => { if (!handle) return; host.append(make('p', 'This browser knows a folder from an earlier visit. Open it only if it is yours.'), stateLine()); }); }

      /* ----- closing with work that is kept nowhere: the browser asks first ----- */
      const words = id => { const tpl = tplOf(id), vals = state.paper.vals[id] || {}; return Object.values(REF11.typed[id] || {}).some(Boolean) || STORE_FORGET && tpl.params.some(one => one.type === 'text' && vals[one.k] && String(vals[one.k]).trim() && vals[one.k] !== templateDefaults(tpl)[one.k]); };
      function loose() {
        if (waiting && dir) return true;
        if (STORE_FORGET && STORE_CHANGED && storeKeys(localStorage).some(key => STORE_MADE.test(key) && !/^(\{\}|\[\]|\{[^[]*(\[\][^[]*)+\})$/.test(localStorage.getItem(key)) && !(dir && [...picks.kinds].some(id => keysOf(id)(key))))) return true;
        return [...new Set([...Object.keys(state.paper.vals), ...Object.keys(REF11.typed)])].some(id => tplOf(id) && words(id) && !(dir && (isPicked(id) || picks.kinds.has('settings') && !Object.values(REF11.typed[id] || {}).some(Boolean))));
      }
      window.addEventListener('beforeunload', ev => { if (!leaving && loose()) { ev.preventDefault(); ev.returnValue = ''; } });
      return { touch, takesFiles, saveFile, pageRow, kindTick, showWindow, showNotice, loose, leave() { leaving = true; }, picks, open, pageData, takePage };
    })();
