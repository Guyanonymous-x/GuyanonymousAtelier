    /**
     * V8: the doors on screen (see doors.js). The home page with its four doors, the door button at the top that brings
     * it back, the grade chips of the I teach door, and the tools each door shows.
     */
    const DOOR_MODE_BTN = { 'mode-guided-btn': 'guided', 'mode-perspective-btn': 'perspective', 'mode-generators-btn': 'generators', 'mode-paper-btn': 'paper' };

    function showDoorHome() {
      const box = document.getElementById('door-home'), list = document.getElementById('door-list');
      if (!box || !list) return;
      list.innerHTML = '';
      DOORS.forEach(d => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'door-card' + (DOOR === d.id ? ' active' : '');
        b.innerHTML = `<span class="door-icon" aria-hidden="true">${d.icon}</span><span class="door-name">${escapeXML(d.name)}</span>` +
          `<span class="door-desc">${escapeXML(d.desc)}</span><span class="door-count">${doorCount(d)} templates</span>`;
        b.addEventListener('click', () => chooseDoor(d.id));
        list.appendChild(b);
      });
      document.getElementById('door-home-close')?.classList.toggle('hidden', !DOOR);
      box.classList.remove('hidden');
      list.querySelector('.door-card.active, .door-card')?.focus?.();
    }
    function hideDoorHome() { document.getElementById('door-home')?.classList.add('hidden'); }

    function chooseDoor(id) {
      DOOR = id;
      try { localStorage.setItem(DOOR_KEY, id); } catch (e) { /* ignore */ }
      hideDoorHome();
      applyDoor(true);
    }

    // show the door's tools and templates; moved: the door was just changed (go to its first tool and template)
    function applyDoor(moved) {
      const d = door();
      Object.keys(DOOR_MODE_BTN).forEach(id => document.getElementById(id)?.classList.toggle('door-off', !doorAllows(DOOR_MODE_BTN[id], d)));
      document.getElementById('mode-figure-btn')?.classList.toggle('door-off', !(d.figure || !d.groups));
      const lbl = document.getElementById('door-btn-label'); if (lbl) lbl.textContent = d.name;
      const ic = document.getElementById('door-btn-icon'); if (ic) ic.textContent = d.icon;
      document.getElementById('grade-chips')?.classList.toggle('hidden', !d.grades);
      syncGradeChips();
      if (moved) { state.paper.cat = 'all'; state.paper.search = ''; const ps = document.getElementById('paper-search'); if (ps) ps.value = ''; }
      fillPaperCategories();
      if (moved && d.start) setStudioMode(d.start);
      else if (!doorAllows(state.mode, d)) setStudioMode(d.start || d.modes[0]);
      const cur = TEMPLATES.find(t => t.id === state.paper.id);
      if (!cur || !inDoor(cur, d) || !gradeOk(cur)) { const first = paperFilteredList()[0]; if (first) state.paper.id = first.id; }
      if (state.mode === 'paper') { setText('catalog-count-badge', `${doorCount(d)} TEMPLATES`); renderPaperCatalog(); buildPaperControls(); }
      if (typeof syncFigureButton === 'function') syncFigureButton();
      renderCatalogList();
      updateHUD();
    }

    function syncGradeChips() {
      document.querySelectorAll('#grade-chips [data-band]').forEach(b => {
        const on = GRADES_ON.includes(b.dataset.band);
        b.classList.toggle('active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    function buildGradeChips() {
      const box = document.getElementById('grade-chips');
      if (!box || box.childElementCount) return;
      const lab = document.createElement('span'); lab.className = 'grade-label'; lab.textContent = 'Grades'; box.appendChild(lab);
      GRADE_BANDS.forEach(([band, label]) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'grade-chip'; b.dataset.band = band; b.textContent = label;
        b.title = 'Show the templates for these grades (choose one or more; none chosen shows every grade)';
        b.addEventListener('click', () => {
          GRADES_ON = GRADES_ON.includes(band) ? GRADES_ON.filter(x => x !== band) : GRADES_ON.concat(band);
          try { localStorage.setItem(GRADE_KEY, JSON.stringify(GRADES_ON)); } catch (e) { /* ignore */ }
          syncGradeChips();
          renderPaperCatalog();
        });
        box.appendChild(b);
      });
    }

    /* ---------- the Favourites menu (favs.js keeps the favourites) ---------- */
    function renderFavMenu() {
      const cnt = document.getElementById('fav-count'); if (cnt) cnt.textContent = FAVS.length ? `(${FAVS.length})` : '';
      const list = document.getElementById('fav-list'), menu = document.getElementById('fav-menu');
      if (!list || !menu || menu.classList.contains('hidden')) return;
      list.innerHTML = '';
      if (!FAVS.length) { list.innerHTML = '<p class="fav-empty">No favourites yet. Click the ☆ beside a template, or Add this page, to keep it here with its settings.</p>'; return; }
      const folders = [''].concat([...new Set(FAVS.map(f => f.folder || '').filter(Boolean))].sort((a, b) => a.localeCompare(b)));
      folders.forEach(fd => {
        const items = FAVS.filter(f => (f.folder || '') === fd);
        if (!items.length) return;
        if (fd) { const h = document.createElement('div'); h.className = 'fav-folder'; h.dataset.notr = ''; h.textContent = fd; list.appendChild(h); }
        items.forEach(f => {
          const row = document.createElement('div'); row.className = 'fav-item';
          const o = document.createElement('button'); o.type = 'button'; o.className = 'fav-open';
          const nm = document.createElement('span'); nm.className = 'fav-name'; nm.textContent = favTitle(f); if (favUserNamed(f)) nm.dataset.notr = '';
          const kd = document.createElement('span'); kd.className = 'fav-kind'; kd.textContent = favKindLabel(f);
          o.append(nm, kd); o.title = 'Open it, with the settings it was kept with';
          o.addEventListener('click', () => { closeFavMenu(); openFav(f.id); });
          const act = (label, title, fn) => { const x = document.createElement('button'); x.type = 'button'; x.className = 'fav-act'; x.textContent = label; x.title = title; x.setAttribute('aria-label', title); x.addEventListener('click', fn); return x; };
          row.append(o,
            act('✎', 'Rename', () => { const v = window.prompt(TX('New name (leave it empty for the usual name):'), f.name || ''); if (v == null) return; f.name = v.trim(); saveFavs(); }),
            act('📁', 'Put it in a folder', () => {
              const have = folders.filter(Boolean);
              const v = window.prompt(TX('Folder name (leave it empty for no folder):') + (have.length ? `\n${have.join(', ')}` : ''), f.folder || '');
              if (v == null) return; f.folder = v.trim(); saveFavs();
            }),
            act('↻', 'Save the settings on screen into it', () => refreshFav(f.id)),
            act('✕', 'Remove it from favourites', () => { removeFav(f.id); showToast('Removed from Favourites.'); }));
          list.appendChild(row);
        });
      });
    }
    function closeFavMenu() { document.getElementById('fav-menu')?.classList.add('hidden'); document.getElementById('fav-btn')?.setAttribute('aria-expanded', 'false'); }
    function wireFavourites() {
      const btn = document.getElementById('fav-btn'), menu = document.getElementById('fav-menu');
      btn?.addEventListener('click', e => {
        e.stopPropagation();
        const open = menu.classList.toggle('hidden') === false;
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        renderFavMenu();
      });
      document.addEventListener('click', e => { if (menu && !menu.classList.contains('hidden') && !e.target.closest('.fav-wrap')) closeFavMenu(); });
      menu?.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); closeFavMenu(); btn?.focus(); } });
      document.getElementById('fav-add')?.addEventListener('click', () => addFav());
      document.getElementById('fav-export')?.addEventListener('click', exportFavs);
      document.getElementById('fav-import')?.addEventListener('click', () => document.getElementById('fav-import-file')?.click());
      document.getElementById('fav-import-file')?.addEventListener('change', e => {
        const f = e.target.files && e.target.files[0]; if (!f) return;
        const rd = new FileReader();
        rd.onload = () => { try { const n = importFavs(rd.result); showToast(n ? `Imported ${n} favourite${n > 1 ? 's' : ''}.` : 'Those favourites were all here already.'); } catch (err) { showToast('Could not import that file: ' + err.message); } e.target.value = ''; };
        rd.readAsText(f);
      });
      // a star or a menu change redraws the stars and the menu
      document.addEventListener('atelier-favs', () => {
        renderFavMenu();
        if (state.mode === 'paper') { const y = patternListEl ? patternListEl.scrollTop : 0; renderPaperCatalog(); if (patternListEl) patternListEl.scrollTop = y; buildPaperControls(); }
      });
      renderFavMenu();
    }

    // the language chips: which languages' handwriting, spelling and word sheets are listed (in every door)
    function syncLangChips() {
      const on = teachLangs();
      document.querySelectorAll('#lang-chips [data-tl]').forEach(b => {
        const y = on.includes(b.dataset.tl);
        b.classList.toggle('active', y); b.setAttribute('aria-pressed', y ? 'true' : 'false');
      });
    }
    function buildLangChips() {
      const box = document.getElementById('lang-chips');
      if (!box || box.childElementCount) return;
      const lab = document.createElement('span'); lab.className = 'grade-label'; lab.textContent = 'Languages'; box.appendChild(lab);
      TEACH_LANGS.forEach(([l, name]) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'grade-chip'; b.dataset.tl = l; b.dataset.notr = ''; b.textContent = name;
        b.title = TX('Show the handwriting, spelling and word sheets in these languages (choose one or more)');
        b.addEventListener('click', () => {
          const cur = teachLangs();
          let next = cur.includes(l) ? cur.filter(x => x !== l) : cur.concat(l);
          if (!next.length) next = [l];   // one language at least
          TLANGS_SET = next;
          try { localStorage.setItem(TLANG_KEY, JSON.stringify(next)); } catch (e) { /* ignore */ }
          syncLangChips();
          renderPaperCatalog();
        });
        box.appendChild(b);
      });
      syncLangChips();
      // until chips are chosen, they follow the app's language
      I18N.onChange(() => { syncLangChips(); const t = document.querySelector('#lang-chips [data-tl]'); if (t) document.querySelectorAll('#lang-chips [data-tl]').forEach(x => { x.title = TX('Show the handwriting, spelling and word sheets in these languages (choose one or more)'); }); });
    }

    function startDoors() {
      buildGradeChips();
      buildLangChips();
      startNotes();
      startStoreWindow();
      wireFavourites();
      document.getElementById('screen-btn')?.addEventListener('click', openSecondScreen);
      // the lesson card stacks when the middle column is too narrow for its text and buttons side by side
      const card = document.getElementById('step-guide-card');
      if (card && typeof ResizeObserver !== 'undefined') new ResizeObserver(() => card.classList.toggle('card-narrow', card.offsetWidth < 560)).observe(card);
      document.getElementById('door-btn')?.addEventListener('click', showDoorHome);
      document.getElementById('door-home-close')?.addEventListener('click', hideDoorHome);
      document.getElementById('door-home')?.addEventListener('keydown', e => { if (e.key === 'Escape' && DOOR) { e.stopPropagation(); hideDoorHome(); } });
      // the number keys open only the tools behind the door
      document.addEventListener('keydown', e => {
        if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName || '') || e.ctrlKey || e.metaKey || e.altKey) return;
        const m = { 1: 'guided', 2: 'perspective', 3: 'generators', 4: 'paper' }[e.key];
        if ((m && !doorAllows(m)) || (e.key === '5' && !(door().figure || !door().groups))) e.stopImmediatePropagation();
      }, true);
      // a share link or saved settings that open something outside the door: show Everything for this visit
      const cur = TEMPLATES.find(t => t.id === state.paper.id);
      if (DOOR && (!doorAllows(state.mode) || (state.mode === 'paper' && cur && !inDoor(cur)))) DOOR = 'all';
      applyDoor(false);
      if (!DOOR) showDoorHome();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startDoors);
    else startDoors();
