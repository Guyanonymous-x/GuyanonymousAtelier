    /**
     * V10: the library on screen (its table and rules are in library.js). One list at the left serves every kind of item:
     * a search box, the section menu, the tags, the language chips and the cards. The library page shows the same thing
     * wide, over the drawing table: the shelves and sections to pick from, or the chosen place with a line about each item.
     */
    const LIB_UI = { open: false, tags: false, spread: new Set(), opened: false, sig: '', key: null };   // spread: the groups and sections that are unfolded; all start folded
    const SHELF_ICONS = { teach: '🍎', room: '🏫', words: '💬', draw: '✏️', make: '✂️', patterns: '✴️', games: '🎲', paper: '📐', home: '🏠', look: '🔎' };
    const FIGURE_GROUP = 'People: heads, bodies and hands';

    const libEl = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (tag === 'button') e.type = 'button'; return e; };
    // a name and how many items it has: "Maths & science" 46
    function libNameCount(btn, name, n) { btn.append(libEl('span', 'lib-nm', name), libEl('span', 'lib-n', String(n))); return btn; }

    /* ---------- opening items ---------- */
    function openLibItem(key) {
      const it = LIB.byKey.get(key);
      if (!it) return;
      LIB_UI.opened = true;
      hideLibPage();
      if (it.type === 'sheet') {
        state.paper.id = it.src.id;
        if (state.mode !== 'paper') setStudioMode('paper');
        selectTemplate(it.src.id);
      } else if (it.type === 'plate') {
        const same = key === libCurrentKey();
        if (state.mode !== 'guided' && state.mode !== 'practice') setStudioMode('guided');
        if (!same) selectPattern(it.i);
      } else if (it.type === 'lesson') {
        state.perspective.lessonIndex = it.i; state.perspective.stepIndex = 4;
        setStudioMode('perspective');
      } else if (it.type === 'lissajous') setStudioMode('lissajous');
      else {
        state.generators.activeId = it.src.id; state.generators.stepIndex = 4;
        setStudioMode('generators');
      }
      document.getElementById('catalog-sidebar')?.classList.add('-translate-x-full');
      syncShelfButtons();
    }
    // V10.1: every list starts folded; a click on a heading unfolds it, and the group of an item that is opened unfolds by itself
    function libSpread(it) { if (it && !LIB_UI.spread.has(it.group.name)) { LIB_UI.spread.add(it.group.name); LIB_UI.sig = ''; } }
    function libFoldAt(name, from) {
      if (LIB_UI.spread.has(name)) LIB_UI.spread.delete(name); else LIB_UI.spread.add(name);
      const hosts = [patternListEl, document.getElementById('lib-page')].filter(Boolean), tops = hosts.map(h => h.scrollTop), host = hosts.find(h => h.contains(from));
      LIB_UI.sig = ''; renderCatalogList();
      hosts.forEach((h, i) => { h.scrollTop = tops[i]; });
      if (host) [...host.querySelectorAll('[data-fold]')].find(b => b.dataset.fold === name)?.focus({ preventScroll: true });
    }
    // the item on screen was opened from outside the list (a favourite, a link, a file): bring the list to it
    function libReveal() {
      const it = libCurrent(); if (!it) return;
      LIB_UI.opened = true;
      if (!inDoor(it)) { DOOR = 'all'; syncDoor(); }   // for this visit only
      const list = libList();
      if (!list || !list.includes(it)) Object.assign(state.lib, { shelf: it.shelf.id, section: it.section.id, group: '', q: '', tags: [] });
      libSpread(it);
      hideLibPage();
      renderCatalogList();
    }
    // the sheets the arrow keys step through: those of the list, or of the section of the sheet on screen
    function libSteps() {
      const cur = libCurrent(), list = libList();
      const from = list && list.includes(cur) ? list : cur ? cur.section.items.filter(it => inDoor(it) && libLangOk(it)) : [];
      return from.filter(it => it.type === 'sheet').map(it => it.src);
    }

    /* ---------- choosing a place ---------- */
    function libGo(place) {
      Object.assign(state.lib, { shelf: '', section: '', group: '', inside: '', q: '' }, place || {});
      const L = state.lib;
      if (L.group && !L.section) L.section = LIB.groups.find(g => g.name === L.group).section.id;
      if (L.section) L.shelf = LIB.sections.find(s => s.id === L.section).shelf.id;
      renderCatalogList();
      const host = document.getElementById('pattern-list'); if (host) host.scrollTop = 0;
      const page = document.getElementById('lib-page'); if (page) page.scrollTop = 0;
    }
    function libClear() { Object.assign(state.lib, { q: '', tags: [] }); keepGrades(); renderCatalogList(); }
    // the I teach door remembers its grades from one visit to the next (as in v8); every other tag starts off
    const GRADE_KEY = 'atelier-grades';
    function keepGrades() { if (!door().grades) return; try { localStorage.setItem(GRADE_KEY, JSON.stringify(state.lib.tags.filter(x => /^grade:/.test(x)).map(x => x.slice(6)))); } catch (e) { /* ignore */ } }
    function doorTags() {
      if (!door().grades) return [];
      try { const g = JSON.parse(localStorage.getItem(GRADE_KEY) || '[]'); return TAG_GROUPS[1][2].map(x => x[0]).filter(b => Array.isArray(g) && g.includes(b)).map(b => 'grade:' + b); } catch (e) { return []; }
    }
    function showLibPage() { LIB_UI.open = true; document.getElementById('lib-page')?.classList.remove('hidden'); renderCatalogList(); }
    function hideLibPage() { if (!LIB_UI.open) return; LIB_UI.open = false; document.getElementById('lib-page')?.classList.add('hidden'); syncShelfButtons(); }

    // opens an item from the list; one found by a word list opens with that list chosen
    function openFound(it) {
      const found = libFoundList(it);
      if (found) state.paper.vals[it.src.id] = Object.assign({}, state.paper.vals[it.src.id], { list: found[0] });
      openLibItem(it.key);
      if (found) showToast(TX('Word list: {1}', found[1]));
    }

    /* ---------- the cards ---------- */
    function libCard(it, wide, where) {
      const row = libEl('div', 'tpl-row'), b = libEl('button', 'tpl-item' + (wide ? ' wide' : ''));
      b.dataset.key = it.key;
      const top = libEl('div', 'tpl-top');
      top.append(libEl('span', '', libNumber(it)), libEl('span', 'tpl-kind', it.bundle ? '' : kindName(it.kind)));
      const name = libEl('div', 'tpl-name', cardName(it));
      if (it.src.lang) name.dataset.notr = '';   // (a sheet made for one language keeps its name in that language)
      const words = libEl('div', 'tpl-words'); words.append(top, name); b.append(thumbBox(it), words);
      if (wide && libDesc(it)) words.appendChild(libEl('div', 'tpl-desc', libDesc(it)));
      words.appendChild(holdsLine(it));
      if (where) { const w = libEl('div', 'tpl-where'); w.append(libEl('span', '', it.section.name), document.createTextNode(' › '), libEl('span', '', it.group.name)); words.appendChild(w); }
      const found = where && libFoundList(it);
      if (found) { const w = libEl('div', 'tpl-where', TX('Word list: {1}', found[1])); w.dataset.notr = ''; words.appendChild(w); }
      b.title = libDesc(it);
      b.addEventListener('click', () => (!found && (it.bundle || insideOf(it)) ? openInside(it) : openFound(it)));
      row.appendChild(b);
      if (it.type === 'sheet') row.appendChild(favStar(it.src));   // V8: the favourite star beside each card
      return row;
    }
    // the shelves and their sections to pick from; on the library page, and on one shelf, with the groups of each section
    function libPlaces(host, wide) {
      const L = state.lib, shelves = doorShelves().filter(s => !L.shelf || s.id === L.shelf);
      shelves.forEach(s => {
        const box = libEl('section', 'lib-shelf');
        const h = libEl('h3', 'lib-shelf-name'); const ic = libEl('span', '', SHELF_ICONS[s.id]); ic.setAttribute('aria-hidden', 'true'); h.append(ic, libEl('span', '', s.name));
        box.appendChild(h);
        ARRANGE.list(s).forEach(sec => {
          const n = libCount(ARRANGE.itemsOf(sec)); if (!n) return;
          const part = libEl('div', 'lib-sec');
          const b = libNameCount(libEl('button', 'lib-sec-btn'), sec.name, n);
          b.addEventListener('click', () => libGo({ section: sec.id }));
          if (!(wide || L.shelf)) part.appendChild(b);
          else {
            const id = sec.id, out = LIB_UI.spread.has(id), row = libEl('div', 'lib-sec-row'), f = libEl('button', 'lib-fold', out ? '▾' : '▸');
            f.dataset.fold = id; f.setAttribute('aria-expanded', out ? 'true' : 'false'); f.setAttribute('aria-label', sec.name);
            f.addEventListener('click', () => libFoldAt(id, f));
            row.append(f, b); part.appendChild(row);
            if (!out) { box.appendChild(part); return; }
            const ul = libEl('div', 'lib-groups');
            ARRANGE.list(sec).forEach(g => {
              const k = libCount(g.items); if (!k) return;
              const gb = libNameCount(libEl('button', 'lib-group-btn'), g.name, k);
              gb.addEventListener('click', () => libGo({ group: g.name }));
              ul.appendChild(gb);
            });
            part.appendChild(ul);
          }
          box.appendChild(part);
        });
        host.appendChild(box);
      });
    }
    function libCrumb(host) {
      const L = state.lib;
      if (libQuery().q || !L.shelf) return;
      const deep = host.id === 'lib-page' && insideNow();
      const bar = libEl('nav', 'lib-crumb'); bar.setAttribute('aria-label', 'Where you are in the library');
      const step = (label, place) => { const b = libEl('button', 'lib-crumb-btn', label); b.addEventListener('click', () => libGo(place)); bar.append(b, libEl('span', 'lib-crumb-sep', '›')); };
      step('Library', {});
      const sh = LIB.shelves.find(s => s.id === L.shelf), sec = LIB.sections.find(s => s.id === L.section);
      if (sec) step(sh.name, { shelf: sh.id });
      if (sec && L.group) step(sec.name, { section: sec.id });
      if (deep) step(L.group, { group: L.group });
      bar.appendChild(libEl('span', 'lib-crumb-here', deep ? cardName(deep) : L.group || (sec || sh).name));
      host.appendChild(bar);
    }
    function libAlso(host, g) {
      const also = g.also.filter(x => ARRANGE.placeOn(x) && libCount(x.items)); if (!also.length) return;
      const p = libEl('div', 'lib-also'); p.appendChild(libEl('span', 'lib-also-label', 'See also'));
      also.forEach(x => { const b = libEl('button', 'lib-also-btn', x.name); b.addEventListener('click', () => libGo({ group: x.name })); p.appendChild(b); });
      host.appendChild(p);
    }
    // cards under their group headings; a click on a heading folds or unfolds its group (one group on its own is always unfolded)
    function libGroupsOf(host, list, wide) {
      const L = state.lib, by = new Map();
      list.forEach(it => { const g = libPlace(it) || it.group; if (!by.has(g)) by.set(g, []); by.get(g).push(it); });
      let sec = null;
      by.forEach((its, g) => {
        if (!L.section && g.section !== sec) { sec = g.section; host.appendChild(libEl('h3', 'lib-sec-head', sec.name)); }
        const shut = !L.group && !LIB_UI.spread.has(g.name);
        const h = libNameCount(libEl('button', 'lib-group-head' + (shut ? ' shut' : '')), g.name, its.length);
        h.setAttribute('aria-expanded', shut ? 'false' : 'true');
        h.dataset.fold = g.name;
        h.addEventListener('click', () => { if (!L.group) libFoldAt(g.name, h); });
        host.appendChild(h);
        if (shut) return;
        const box = libEl('div', wide ? 'lib-grid' : 'lib-stack'); its.forEach(it => box.appendChild(libCard(it, wide))); host.appendChild(box);
        if (L.section) libAlso(host, g);
      });
    }
    function libNothing(host) {
      host.appendChild(libEl('p', 'lib-none', 'Nothing here matches. Try fewer words or fewer tags.'));
      const b = libEl('button', 'brass-btn lib-clear-btn', 'Clear the search and tags'); b.addEventListener('click', libClear); host.appendChild(b);
    }
    // the search, the tags or the place, as cards
    function libCards(host, wide) {
      const list = libList(), q = libQuery().q;
      if (!list.length) libNothing(host);
      else if (q) {
        const mine = list.filter(it => inDoor(it)), rest = list.filter(it => !inDoor(it));
        const put = its => { const box = libEl('div', wide ? 'lib-grid' : 'lib-stack'); its.forEach(it => box.appendChild(libCard(it, wide, true))); host.appendChild(box); };
        if (mine.length) put(mine);
        if (rest.length) { host.appendChild(libEl('h3', 'lib-sec-head', 'Behind the other doors')); put(rest); }
      } else libGroupsOf(host, list, wide);
      if (q) ARRANGE.searchNote(host, state.lib.q);
      // V8: a search also tells how many sheets it found in the languages that are switched off
      if (q || state.lib.tags.length) {
        const more = libList(true).length - list.length;
        if (more > 0) host.appendChild(libEl('p', 'lib-none', TX('{1} more in other languages: switch them on with the language chips above.', more)));
      }
    }

    /* ---------- the page over the drawing table ---------- */
    function renderLibPage() {
      const page = document.getElementById('lib-page'); if (!page || !LIB_UI.open) return;
      page.innerHTML = '';
      const head = libEl('div', 'lib-page-head'), titles = libEl('div', '');
      titles.append(libEl('h2', '', 'The library'), libEl('p', '', 'Choose what you want to do, or search by word or number. A picture shows each page, and a card says how much is inside.'));
      const seek = libEl('button', 'brass-btn lib-back lib-seek', 'Search'); seek.addEventListener('click', () => { document.getElementById('catalog-sidebar')?.classList.remove('-translate-x-full'); document.getElementById('lib-search')?.focus(); });
      titles.append(seek); ARRANGE.headButton(titles); head.appendChild(titles);
      if (LIB_UI.opened) {
        const it = libCurrent(), b = libEl('button', 'brass-btn lib-back'); b.title = 'Close the library and go back to the page on screen';
        b.append(libEl('span', '', 'Back to the page'), document.createTextNode(' '), libEl('span', 'lib-back-name', it ? libNumber(it) : ''));
        b.addEventListener('click', hideLibPage); head.appendChild(b);
      }
      page.appendChild(head);
      if (!libList() && !state.lib.shelf) page.appendChild(FIND_ME.box());
      libCrumb(page);
      const box = libEl('div', libList() ? 'lib-results' : 'lib-shelves' + (state.lib.shelf ? ' one' : ''));
      const deep = insideNow(); if (deep) { box.className = ''; box.append(insideBox(deep)); } else if (libList()) libCards(box, true); else libPlaces(box, true);
      page.appendChild(box); ARRANGE.foot(page);
    }

    /* ---------- the list at the left ---------- */
    function renderCatalogList() {
      if (!patternListEl) return;
      // built again only when what it shows changed; another item opened moves the mark and unfolds its group
      const now = libCurrentKey();
      if (LIB_UI.key !== null && now !== LIB_UI.key && LIB_UI.opened) libSpread(libCurrent());
      LIB_UI.key = now;
      const sig = JSON.stringify([state.lib, door().id, teachLangs(), I18N.menu, ARRANGE.rev, ARRANGE.peek, LIB_UI.open, LIB_UI.opened && LIB_UI.open && libCurrentKey(), FAVS.map(f => f.ref)]);
      if (sig !== LIB_UI.sig) {
        LIB_UI.sig = sig;
        const list = libList();
        patternListEl.innerHTML = '';
        libCrumb(patternListEl);
        if (list) libCards(patternListEl, false); else libPlaces(patternListEl, false);
        syncLibFilter(list);
        renderLibPage();
      }
      const key = libCurrentKey();
      document.querySelectorAll('.tpl-item[data-key]').forEach(b => { const on = b.dataset.key === key; b.classList.toggle('active', on); if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      patternListEl.querySelector('.tpl-item.active')?.scrollIntoView?.({ block: 'nearest' });
      syncShelfButtons();
    }

    // the search box, section menu, tags and count above the list
    function syncLibFilter(list) {
      const L = state.lib, find = id => document.getElementById(id);
      const s = find('lib-search'); if (s && s.value !== L.q && document.activeElement !== s) s.value = L.q;
      const sel = find('lib-place');
      if (sel) {
        sel.innerHTML = '';
        const opt = (host, v, label) => { const o = document.createElement('option'); o.value = v; o.textContent = label; host.appendChild(o); };
        opt(sel, '', 'All sections');
        doorShelves().forEach(sh => {
          const og = document.createElement('optgroup'); og.label = sh.name;
          ARRANGE.list(sh).forEach(x => { const n = libCount(ARRANGE.itemsOf(x)); if (n) opt(og, x.id, `${x.name} (${n})`); });
          sel.appendChild(og);
        });
        sel.value = L.q ? '' : L.section;   // a search looks through every section
      }
      const total = list ? list.length : L.shelf ? libCount(LIB.items.filter(libPlace)) : libCount(LIB.items);
      setText('catalog-count-badge', total === 1 ? TX('1 item') : TX('{1} items', total));
      find('lib-clear')?.classList.toggle('hidden', !L.q && !L.tags.length);
      const tb = find('lib-tags-btn');
      if (tb) { tb.setAttribute('aria-expanded', LIB_UI.tags ? 'true' : 'false'); tb.classList.toggle('active', L.tags.length > 0); setText('lib-tags-n', L.tags.length ? `(${L.tags.length})` : ''); }
      // the tags: each with the number of items it would show now; the I teach door keeps the grades in sight
      const panel = find('lib-tags'), grades = find('grade-chips'), counts = libTagCounts();
      const chips = (host, [g, label, tags]) => {
        const row = libEl('div', 'grade-chips'); row.setAttribute('role', 'group'); row.setAttribute('aria-label', label); row.appendChild(libEl('span', 'grade-label', label));
        tags.forEach(([id, name]) => {
          const tag = g + ':' + id, on = L.tags.includes(tag), n = counts[tag];
          const b = libEl('button', 'grade-chip' + (on ? ' active' : '')); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.disabled = !n && !on;
          b.append(libEl('span', '', name), libEl('span', 'lib-n', String(n)));
          b.dataset.tag = tag;
          b.addEventListener('click', () => { L.tags = on ? L.tags.filter(x => x !== tag) : L.tags.concat(tag); keepGrades(); renderCatalogList(); document.querySelector(`#lib-filter [data-tag="${tag}"]`)?.focus(); });
          row.appendChild(b);
        });
        host.appendChild(row);
      };
      if (panel) { panel.innerHTML = ''; panel.classList.toggle('hidden', !LIB_UI.tags); if (LIB_UI.tags) TAG_GROUPS.forEach(tg => { if (!(tg[0] === 'grade' && door().grades)) chips(panel, tg); }); }
      if (grades) { grades.innerHTML = ''; grades.classList.toggle('hidden', !door().grades); if (door().grades) chips(grades, TAG_GROUPS[1]); }
      // the language chips show where there are language sheets to choose between
      const seen = libList(true) || (L.shelf ? LIB.items.filter(libPlace) : LIB.items);
      find('lang-chips')?.classList.toggle('hidden', !seen.some(it => it.src.lang));
    }

    /* ---------- the buttons at the top ---------- */
    function syncShelfButtons() {
      const L = state.lib, cur = libCurrent(), here = LIB_UI.open ? L.shelf : (cur ? ((L.shelf && libPlace(cur)) || cur.group).section.shelf.id : ''), figure = LIB_UI.open ? L.group === FIGURE_GROUP : !!cur && cur.group.name === FIGURE_GROUP;
      const shown = doorShelves().map(s => s.id);
      document.querySelectorAll('[data-shelf]').forEach(b => {
        const on = b.dataset.shelf === here;
        b.classList.toggle('active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.classList.toggle('door-off', !shown.includes(b.dataset.shelf));
      });
      if (figure && !LIB_UI.open) LIB_UI.figure = cur.key;
    }
    function openShelf(id) { if (!doorShelves().some(s => s.id === id)) return; LIB_UI.open = true; document.getElementById('lib-page')?.classList.remove('hidden'); libGo({ shelf: id }); }
    function openLibrary() { state.lib.tags = doorTags(); LIB_UI.open = true; document.getElementById('lib-page')?.classList.remove('hidden'); libGo({}); }
    function wireLibrary() {
      const on = (id, ev, fn) => document.getElementById(id)?.addEventListener(ev, fn);
      let wait = 0;
      on('lib-search', 'input', e => { const v = e.target.value || ''; clearTimeout(wait); wait = setTimeout(() => { state.lib.q = v; renderCatalogList(); }, 120); });
      on('lib-search', 'keydown', e => {
        if (e.key === 'Escape' && e.target.value) { e.stopPropagation(); e.target.value = ''; state.lib.q = ''; renderCatalogList(); }
        if (e.key === 'Enter') { state.lib.q = e.target.value || ''; const first = state.lib.q.trim() && libList()[0]; if (first) { e.target.blur(); renderCatalogList(); openFound(first); } }
      });
      on('lib-place', 'change', e => libGo({ section: e.target.value }));
      on('lib-tags-btn', 'click', () => { LIB_UI.tags = !LIB_UI.tags; LIB_UI.sig = ''; renderCatalogList(); });
      on('lib-clear', 'click', libClear);
      on('lib-home-btn', 'click', openLibrary);
      document.querySelectorAll('[data-shelf]').forEach(b => b.addEventListener('click', () => openShelf(b.dataset.shelf)));
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && LIB_UI.open && LIB_UI.opened && !document.querySelector('.modal-back, .door-home:not(.hidden)')) hideLibPage(); });
    }
