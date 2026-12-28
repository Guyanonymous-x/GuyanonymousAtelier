    /**
     * V5.0: stored class lists (names) and word lists.
     * They are kept only in this browser (localStorage) and in files the user saves. They never go into share links or QR codes.
     */
    const LISTS_KEY = 'atelier-lists-v1';
    const SAMPLE_NAMES = ['Ava Brown', 'Ben Carter', 'Chloé Dubois', 'Daniel Evans', 'Emma Fischer', 'Farah Ghani', 'George Hill', 'Hana Ito', 'Isaac Jones', 'Jade King', 'Kofi Mensah', 'Lily Nguyen',
      'Mateo Ortiz', 'Nora Patel', 'Oscar Quinn', 'Priya Rao', 'Ravi Singh', 'Sofia Torres', 'Theo Underwood', 'Uma Varga', 'Will Walker', 'Xena Young', 'Yusuf Zaman', 'Zoe Abbott'];
    function loadStoredLists() {
      try { const o = JSON.parse(localStorage.getItem(LISTS_KEY) || 'null'); if (o && Array.isArray(o.names) && Array.isArray(o.words)) return o; } catch (e) { /* none stored */ }
      return { names: [], words: [] };
    }
    let STORED_LISTS = loadStoredLists();
    function saveStoredLists() {
      let ok = true;
      try { localStorage.setItem(LISTS_KEY, JSON.stringify(STORED_LISTS)); } catch (e) { ok = false; }
      refreshListOptions();
      return ok;
    }
    const newListId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    function storedList(kind, ref) { const id = String(ref || '').replace(/^my:/, ''); return (STORED_LISTS[kind] || []).find(l => l.id === id) || null; }
    // names: one per line (a comma inside a line means "Last, First"); words: commas, semicolons or new lines
    function splitListText(kind, text) {
      return String(text || '').split(kind === 'names' ? /[\n;]+/ : /[,\n;]+/).map(s => s.replace(/^["'\s]+|["'\s]+$/g, '').replace(/\s+/g, ' ')).filter(Boolean);
    }
    function storedWords(ref) { const l = storedList('words', ref); return l ? l.items.slice() : []; }

    /* ---------- names for the class-record templates ---------- */
    const NAME_PARAMS = [
      Object.assign(pSel('names', 'Class list', 'sample', [['sample', 'Sample names (to try it out)'], ['typed', 'Names typed below'], ['blank', 'Blank rows (write the names in)']]), { dyn: 'names', rebuild: true }),
      Object.assign(pText('nameText', 'Names (one per line, or “Last, First”)', ''), { multi: true, on: P => P.names === 'typed' }),
      pSel('sortBy', 'Order', 'last', [['last', 'By last name'], ['first', 'By first name'], ['entered', 'As entered']]),
      pSel('nameShow', 'Show names as', 'first-last', [['first-last', 'First Last'], ['last-first', 'Last, First'], ['first', 'First name only'], ['first-initial', 'First name and initial']]),
      pInt('blankRows', 'Extra blank rows (for new students)', 2, 0, 40),
    ];
    function parseName(s) {
      s = String(s).trim();
      if (s.includes(',')) { const [last, ...rest] = s.split(','); return { first: rest.join(',').trim(), last: last.trim() }; }
      const t = s.split(/\s+/); return t.length > 1 ? { first: t.slice(0, -1).join(' '), last: t[t.length - 1] } : { first: s, last: '' };
    }
    function showName(n, how) {
      if (how === 'first' || !n.last) return n.first || n.last;
      if (how === 'last-first') return n.first ? `${n.last}, ${n.first}` : n.last;
      if (how === 'first-initial') return `${n.first} ${n.last.charAt(0)}.`;
      return `${n.first} ${n.last}`.trim();
    }
    // The names to print, sorted and formatted, then the blank rows. list.note explains anything missing.
    function namesFor(P, opts) {
      opts = opts || {};
      let raw = [], note = '';
      if (P.names === 'sample') raw = SAMPLE_NAMES.slice();
      else if (P.names === 'typed') raw = splitListText('names', P.nameText);
      else if (/^my:/.test(P.names || '')) {
        const l = storedList('names', P.names);
        if (l) raw = l.items.slice(); else note = 'That class list is not stored in this browser, so the rows are left blank. Load the list from its file (My lists).';
      }
      const keepOrder = opts.seats && /^my:/.test(P.names || '') && (storedList('names', P.names) || {}).ordered;
      const parsed = raw.map(parseName), coll = (a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' });
      if (keepOrder) { /* a saved desk order keeps its order */ }
      else if (P.sortBy === 'last') parsed.sort((a, b) => coll(a.last || a.first, b.last || b.first) || coll(a.first, b.first));
      else if (P.sortBy === 'first') parsed.sort((a, b) => coll(a.first, b.first) || coll(a.last, b.last));
      const out = I18N.mark(parsed.map(n => showName(n, P.nameShow))); // names are never translated or respelled
      const blanks = (P.names === 'blank' || note) ? Math.max(opts.minBlank || 25, P.blankRows || 0) : (opts.noBlanks ? 0 : (P.blankRows || 0));
      for (let i = 0; i < blanks; i++) out.push('');
      out.note = note; out.real = parsed.length;
      return out;
    }

    /* ---------- the stored lists in every list chooser ---------- */
    function refreshListOptions() {
      const extra = kind => (STORED_LISTS[kind] || []).map(l => ['my:' + l.id, `★ ${l.name} (${l.items.length})`]);
      TEMPLATES.forEach(t => t.params.forEach(p => {
        if (p.type !== 'sel') return;
        if (!p.dyn && p.options.some(o => o[0] === 'dolch-pp')) p.dyn = 'words';
        if (!p.dyn) return;
        if (!p.baseOptions) p.baseOptions = p.options.slice();
        p.options = p.baseOptions.concat(extra(p.dyn));
      }));
      if (state.mode === 'paper' && typeof buildPaperControls === 'function') buildPaperControls();
    }

    /* ---------- the My lists dialog ---------- */
    function downloadText(name, text, type) {
      triggerBlobDownload(new Blob([text], { type: type || 'application/json' }), name);
    }
    function openListsDialog(kind, useParam) {
      kind = kind === 'words' ? 'words' : 'names';
      atelierDialog('My class lists and word lists', (body, close) => {
        body.parentElement.style.maxWidth = 'min(38rem,94vw)';
        body.innerHTML = `
          <div class="flex gap-1" role="tablist"><button type="button" role="tab" class="brass-btn px-3 py-1 rounded text-xs" data-tab="names">Class lists</button><button type="button" role="tab" class="brass-btn px-3 py-1 rounded text-xs" data-tab="words">Word lists</button></div>
          <div class="flex gap-2 items-center flex-wrap"><select data-pick class="flex-1 min-w-0 rounded px-2 py-1 text-xs text-amber-950" style="background:#f6ecd2" aria-label="Stored list"></select>
            <button type="button" class="brass-btn px-2 py-1 rounded text-xs" data-new>New list</button><button type="button" class="brass-btn px-2 py-1 rounded text-xs" data-del>Delete</button></div>
          <label class="block text-xs">List name<input data-name type="text" class="w-full rounded px-2 py-1 mt-0.5 text-sm text-amber-950" style="background:#f6ecd2"></label>
          <label class="block text-xs"><span data-help></span><textarea data-items rows="11" class="w-full rounded px-2 py-1 mt-0.5 text-sm text-amber-950 font-mono-tech" style="background:#f6ecd2" spellcheck="false"></textarea></label>
          <div class="flex gap-2 items-center flex-wrap"><button type="button" class="brass-btn px-3 py-1 rounded text-xs border-amber-300/60" data-save>Save list</button><button type="button" class="brass-btn px-3 py-1 rounded text-xs" data-use>Save and use it here</button><span class="text-xs text-amber-100/70" data-count></span></div>
          <div class="flex gap-2 flex-wrap border-t border-amber-500/20 pt-2"><button type="button" class="brass-btn px-2 py-1 rounded text-xs" data-export>Save all lists to a file</button><button type="button" class="brass-btn px-2 py-1 rounded text-xs" data-import>Load lists from a file</button>
            <input type="file" hidden accept=".json,.txt,.csv,.pdf,.svg,application/json,text/plain,text/csv,application/pdf,image/svg+xml" data-file></div>
          <p class="text-[11px] text-amber-100/65">These lists stay on this computer. The app forgets them when you close it, unless you choose otherwise under “Stored here”. They are never put in share links or QR codes. To move them to another computer, or to keep a copy, save them to a file. A .txt or .csv file with one entry per line can be loaded as a new list. So can a PDF or SVG page saved from this app: the lists it printed come back (and a seating chart’s desk order).</p>`;
        const $ = s => body.querySelector(s), pick = $('[data-pick]'), nameIn = $('[data-name]'), items = $('[data-items]'), count = $('[data-count]');
        let cur = null; // id being edited, or null for a new list
        const lists = () => STORED_LISTS[kind];
        const fill = () => {
          body.querySelectorAll('[data-tab]').forEach(b => { const on = b.dataset.tab === kind; b.classList.toggle('active', on); b.setAttribute('aria-selected', on); });
          $('[data-help]').textContent = kind === 'names' ? 'Names, one per line. Write “Last, First” if a last name has a space in it.' : 'Words, separated by commas or new lines.';
          pick.innerHTML = lists().map(l => `<option value="${escapeXML(l.id)}">${escapeXML(l.name)} (${l.items.length})</option>`).join('') + '<option value="">+ a new list</option>';
          if (cur && !storedList(kind, cur)) cur = null;
          if (!cur && lists().length && pick.dataset.fresh !== '1') cur = lists()[0].id;
          pick.value = cur || '';
          const l = cur ? storedList(kind, cur) : null;
          nameIn.value = l ? l.name : ''; items.value = l ? l.items.join(kind === 'names' ? '\n' : ', ') : '';
          upd(); pick.dataset.fresh = '';
        };
        const upd = () => { const n = splitListText(kind, items.value).length; count.textContent = `${n} ${kind === 'names' ? (n === 1 ? 'name' : 'names') : (n === 1 ? 'word' : 'words')}`; };
        items.addEventListener('input', upd);
        body.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => { kind = b.dataset.tab; cur = null; fill(); }));
        pick.addEventListener('change', () => { cur = pick.value || null; if (!cur) pick.dataset.fresh = '1'; fill(); });
        $('[data-new]').addEventListener('click', () => { cur = null; pick.dataset.fresh = '1'; fill(); nameIn.focus(); });
        $('[data-del]').addEventListener('click', () => {
          const l = cur && storedList(kind, cur); if (!l) return;
          if (!confirm(`Delete the list “${l.name}” from this browser? This cannot be undone unless you saved it to a file.`)) return;
          STORED_LISTS[kind] = lists().filter(x => x.id !== l.id); cur = null; saveStoredLists(); fill(); showToast('List deleted.');
        });
        const save = () => {
          const its = splitListText(kind, items.value);
          if (!its.length) { showToast(kind === 'names' ? 'Type at least one name first.' : 'Type at least one word first.'); return null; }
          const nm = nameIn.value.trim() || (kind === 'names' ? 'My class' : 'My words');
          let l = cur && storedList(kind, cur);
          if (l) { l.name = nm; l.items = its; } else { l = { id: newListId(), name: nm, items: its }; lists().push(l); cur = l.id; }
          if (!saveStoredLists()) showToast('This browser would not keep the list. Save it to a file instead.'); else showToast(`Saved “${nm}”.`);
          fill(); return l;
        };
        $('[data-save]').addEventListener('click', save);
        const useBtn = $('[data-use]');
        if (!useParam) useBtn.style.display = 'none';
        useBtn.addEventListener('click', () => {
          const l = save(); if (!l || !useParam) return;
          if (useParam.kind !== kind) { showToast(`This template takes a ${useParam.kind === 'names' ? 'class list' : 'word list'}.`); return; }
          const tpl = currentTemplate(); setPaperParam(tpl, useParam.k, 'my:' + l.id); close(); buildPaperControls(); updateHUD();
        });
        $('[data-export]').addEventListener('click', () => {
          downloadText('atelier-lists.json', JSON.stringify({ app: "Guy's Atelier lists", format: 1, saved: new Date().toISOString(), names: STORED_LISTS.names, words: STORED_LISTS.words }, null, 1));
        });
        const file = $('[data-file]');
        $('[data-import]').addEventListener('click', () => file.click());
        file.addEventListener('change', async () => {
          const f = file.files && file.files[0]; file.value = ''; if (!f) return;
          if (/\.(pdf|svg|ai)$/i.test(f.name)) { const r = await setupFromFile(f, false); if (r) { cur = null; fill(); } return; }
          if (f.size > 2e6) { showToast('That file is too big for a list.'); return; }
          const text = await f.text();
          if (/\.json$/i.test(f.name) || /^\s*\{/.test(text)) {
            let o; try { o = JSON.parse(text); } catch (e) { showToast('That file could not be read as lists.'); return; }
            let n = 0;
            ['names', 'words'].forEach(k => (Array.isArray(o[k]) ? o[k] : []).forEach(l => {
              if (!l || !Array.isArray(l.items)) return;
              const clean = { id: String(l.id || newListId()).slice(0, 40), name: String(l.name || 'List').slice(0, 80), items: l.items.map(x => String(x).slice(0, 80)).filter(Boolean).slice(0, 2000) }; withMeanings(clean, l);
              const at = STORED_LISTS[k].findIndex(x => x.id === clean.id);
              if (at >= 0) STORED_LISTS[k][at] = clean; else STORED_LISTS[k].push(clean); n++;
            }));
            saveStoredLists(); cur = null; fill(); showToast(n ? `Loaded ${n} list${n > 1 ? 's' : ''}.` : 'No lists were found in that file.');
          } else {
            const its = splitListText(kind, kind === 'names' ? text : text.replace(/\t/g, ',')).slice(0, 2000);
            if (!its.length) { showToast('That file has no entries.'); return; }
            const l = { id: newListId(), name: f.name.replace(/\.[^.]+$/, '').slice(0, 80), items: its };
            lists().push(l); cur = l.id; saveStoredLists(); fill(); showToast(`Loaded “${l.name}” (${its.length}). Check it, then save.`);
          }
        });
        fill();
      });
    }

    /* ---------- V5.0: setups saved inside PDF and SVG files ----------
     * Every page saved as PDF or SVG carries its template, its settings and the stored lists it printed (names already on the page),
     * so opening that file again brings the lists back, and can reopen the same page. A seating chart also carries its desk order. */
    const SETUP_MARK = 'ATELIER-SETUP';
    const SEATS = {}; // the desk order last drawn, by template id ("Last, First" names)
    function b64utf8(s) { const u = new TextEncoder().encode(s); let b = ''; for (let i = 0; i < u.length; i += 0x8000) b += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(b); }
    function unb64utf8(b) { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new TextDecoder().decode(u); }
    function listsUsed(tpl, P) {
      const out = { names: [], words: [] };
      tpl.params.forEach(p => {
        if (!p.dyn || !/^my:/.test(P[p.k] || '')) return;
        if (p.dyn === 'names' && P.fill === 'blank' && tpl.id === 'seating-chart') return; // the names are not printed
        const l = storedList(p.dyn, P[p.k]); if (l && !out[p.dyn].some(x => x.id === l.id)) out[p.dyn].push(l);
      });
      return out;
    }
    function setupPayload(tpl, P) {
      try {
        const o = { app: "Guy's Atelier setup", format: 1, v: 10, tpl: tpl.id, name: tpl.name, vals: state.paper.vals[tpl.id] || {}, lists: listsUsed(tpl, P) };
        if (SEATS[tpl.id] && SEATS[tpl.id].some(Boolean) && P.fill !== 'blank') o.seats = SEATS[tpl.id];
        return b64utf8(JSON.stringify(o));
      } catch (e) { return ''; }
    }
    function readSetup(text) {
      const m = /ATELIER-SETUP ([A-Za-z0-9+/=]+)/.exec(text || ''); if (!m) return null;
      try { const o = JSON.parse(unb64utf8(m[1])); return o && typeof o.tpl === 'string' ? o : null; } catch (e) { return null; }
    }
    // a word collection of the person's own (sheet 1670) also keeps what its words mean
    function withMeanings(to, from) {
      if (from && from.own) to.own = true;
      if (from && from.defs && typeof from.defs === 'object') to.defs = Object.fromEntries(to.items.filter(word => typeof from.defs[word] === 'string').map(word => [word, from.defs[word].slice(0, 400)]));
      return to;
    }
    function cleanList(l) {
      const c = { id: String((l && l.id) || newListId()).slice(0, 40), name: String((l && l.name) || 'List').slice(0, 80), items: (l && Array.isArray(l.items) ? l.items : []).map(x => String(x).slice(0, 80)).filter(Boolean).slice(0, 2000) };
      if (l && l.ordered) c.ordered = true;
      withMeanings(c, l);
      return c;
    }
    // Adds a list unless the very same one is already stored; returns its id in this browser (null if empty).
    function mergeList(kind, l) {
      l = cleanList(l); if (!l.items.length) return null;
      const key = l.items.join('\n'), same = STORED_LISTS[kind].find(x => x.items.join('\n') === key && !!x.ordered === !!l.ordered);
      if (same) return same.id;
      if (STORED_LISTS[kind].some(x => x.id === l.id)) { l.id = newListId(); l.name = (l.name + ' (from file)').slice(0, 80); }
      STORED_LISTS[kind].push(l); return l.id;
    }
    // Brings in a setup's lists; with reopen, also opens its template with its settings.
    function importSetup(o, reopen) {
      const up = upgradeSheet(o.tpl, o.vals), tpl = TEMPLATES.find(t => t.id === up.id), vals = Object.assign({}, o.v ? up.vals : tpl ? keepOldLook(tpl.id, up.vals) : up.vals);
      let added = 0;
      ['names', 'words'].forEach(kind => ((o.lists || {})[kind] || []).forEach(l => {
        const before = STORED_LISTS[kind].length, id = mergeList(kind, l); if (!id) return;
        if (STORED_LISTS[kind].length > before) added++;
        if (tpl) tpl.params.forEach(p => { if (p.dyn === kind && vals[p.k] === 'my:' + (l && l.id)) vals[p.k] = 'my:' + id; });
      }));
      let seatsId = null;
      if (Array.isArray(o.seats) && o.seats.some(Boolean)) {
        const before = STORED_LISTS.names.length;
        seatsId = mergeList('names', { name: `Desk order: ${String(vals.className || 'class').slice(0, 40)}`, items: o.seats.filter(Boolean), ordered: true });
        if (STORED_LISTS.names.length > before) added++;
      }
      saveStoredLists();
      if (reopen && tpl) {
        state.paper.vals[tpl.id] = vals;
        openLibItem(LIB.byTpl.get(tpl.id).key);
        buildPaperControls(); libReveal();
      }
      return { tpl, added, seatsId };
    }
    async function setupFromFile(f, reopen) {
      if (f.size > 60e6) { showToast('That file is too big.'); return null; }
      const o = readSetup(await f.text());
      if (!o) { showToast('No saved setup was found in that file. Only PDF and SVG pages saved from Guy’s Atelier 5.0 or later carry one.'); return null; }
      const r = importSetup(o, reopen);
      showToast(`${reopen && r.tpl ? `Reopened “${r.tpl.name}” with its settings. ` : ''}${r.added ? `${r.added} list${r.added > 1 ? 's' : ''} added to My lists.` : 'Its lists were already stored.'}`);
      return r;
    }
    // Lists named in any saved template settings, so a settings file can carry them too
    function listsInVals(allVals) {
      const out = { names: [], words: [] };
      TEMPLATES.forEach(t => { const v = allVals[t.id]; if (!v) return; const u = listsUsed(t, Object.assign({}, v)); ['names', 'words'].forEach(k => u[k].forEach(l => { if (!out[k].some(x => x.id === l.id)) out[k].push(l); })); });
      return out;
    }
    function remapListsInVals(allVals, lists) {
      ['names', 'words'].forEach(kind => ((lists || {})[kind] || []).forEach(l => {
        const id = mergeList(kind, l); if (!id || id === l.id) return;
        TEMPLATES.forEach(t => { const v = allVals && allVals[t.id]; if (v) t.params.forEach(p => { if (p.dyn === kind && v[p.k] === 'my:' + l.id) v[p.k] = 'my:' + id; }); });
      }));
      saveStoredLists();
    }
    // The seating chart's "save this desk order" button
    function saveSeatOrder(tpl) {
      const P = getPaperParams(tpl), s = (SEATS[tpl.id] || []).filter(Boolean);
      if (!s.length || P.fill === 'blank') { showToast('There are no names at the desks to save. Choose a class list and fill the desks first.'); return; }
      const id = mergeList('names', { name: `Desk order: ${(P.className || 'class').slice(0, 40)}, ${new Date().toLocaleDateString('en-CA')}`, items: s, ordered: true });
      saveStoredLists();
      setPaperParam(tpl, 'names', 'my:' + id); setPaperParam(tpl, 'fill', 'order');
      buildPaperControls(); updateHUD();
      showToast('Saved the desk order as a class list (★ Desk order…). Any seating chart that uses it fills the desks in this order; other templates can use it too.');
    }
