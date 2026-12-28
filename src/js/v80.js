    /**
     * V8: the doors on screen (see doors.js). The home page with its four doors, the door button at the top that brings
     * it back, and the language chips. Since v10 a door filters the one library (library-ui.js).
     */
    function showDoorHome() {
      const box = document.getElementById('door-home'), list = document.getElementById('door-list');
      if (!box || !list) return;
      list.innerHTML = '';
      DOORS.forEach(d => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'door-card' + (DOOR === d.id ? ' active' : '');
        b.innerHTML = `<span class="door-icon" aria-hidden="true">${d.icon}</span><span class="door-name">${escapeXML(d.name)}</span>` +
          `<span class="door-desc">${escapeXML(d.desc)}</span><span class="door-count">${TX('{1} items', doorCount(d))}</span>`;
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

    // the door button's name; moved: the door was just changed (the library opens on its shelves)
    function syncDoor() {
      const d = door();
      const lbl = document.getElementById('door-btn-label'); if (lbl) lbl.textContent = d.name;
      const ic = document.getElementById('door-btn-icon'); if (ic) ic.textContent = d.icon;
    }
    function applyDoor(moved) {
      syncDoor();
      if (moved) openLibrary(); else renderCatalogList();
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
        const h = document.createElement('div'), s = document.createElement('span'), pdf = document.createElement('button'); h.className = 'fav-folder'; s.textContent = fd || 'Not in a folder'; if (fd) s.dataset.notr = '';
        pdf.type = 'button'; pdf.className = 'fav-act'; pdf.textContent = 'Save as one PDF'; pdf.title = 'Save these sheets as one PDF, in the order you choose'; pdf.addEventListener('click', () => { closeFavMenu(); openPack(fd); });
        h.append(s, pdf); list.appendChild(h);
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
      document.getElementById('fav-packs')?.addEventListener('click', () => { closeFavMenu(); openReadyPacks(); });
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
        const y = patternListEl ? patternListEl.scrollTop : 0; renderCatalogList(); if (patternListEl) patternListEl.scrollTop = y;
        if (state.mode === 'paper') buildPaperControls();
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
          renderCatalogList();
        });
        box.appendChild(b);
      });
      syncLangChips();
      // until chips are chosen, they follow the app's language
      I18N.onChange(() => { syncLangChips(); const t = document.querySelector('#lang-chips [data-tl]'); if (t) document.querySelectorAll('#lang-chips [data-tl]').forEach(x => { x.title = TX('Show the handwriting, spelling and word sheets in these languages (choose one or more)'); }); });
    }

    // V11: the card covers the lower part of the drawing. A click folds it; it starts folded on a phone or in a low window
    function foldStepCard() {
      const card = document.getElementById('step-guide-card'), button = document.getElementById('step-fold');
      if (!card || !button) return;
      const stage = document.getElementById('canvas-wrapper'), small = () => window.innerWidth < 768 || (stage && stage.clientHeight > 0 && (stage.clientHeight < 420 || stage.clientWidth < 480));
      let own = null;                                                  // the user's choice, until the page is closed
      const show = () => {
        const folded = own == null ? small() : own, was = card.classList.contains('card-folded');
        card.classList.toggle('card-folded', folded); button.textContent = folded ? '▴' : '▾'; button.setAttribute('aria-expanded', String(!folded));
        if (folded !== was && typeof fitPlate === 'function' && !plateUserZoomed) { fitPlate(true); requestRedraw(); }
      };
      button.addEventListener('click', () => { own = !card.classList.contains('card-folded'); show(); });
      window.addEventListener('resize', show);
      if (stage && typeof ResizeObserver !== 'undefined') new ResizeObserver(show).observe(stage);
      show();
    }
    function startDoors() {
      buildLangChips();
      startNotes();
      startStoreWindow();
      WHATS_NEW.start();
      ARRANGE.start();
      wireLibrary();
      wireFavourites();
      document.getElementById('screen-btn')?.addEventListener('click', openSecondScreen);
      // the lesson card stacks when the middle column is too narrow for its text and buttons side by side
      const card = document.getElementById('step-guide-card');
      if (card && typeof ResizeObserver !== 'undefined') new ResizeObserver(() => card.classList.toggle('card-narrow', card.offsetWidth < 560)).observe(card);
      foldStepCard();
      document.getElementById('door-btn')?.addEventListener('click', showDoorHome);
      document.getElementById('door-home-close')?.addEventListener('click', hideDoorHome);
      document.getElementById('door-home')?.addEventListener('keydown', e => { if (e.key === 'Escape' && DOOR) { e.stopPropagation(); hideDoorHome(); } });
      // the atelier opens on its library; a share link opens its page, in Everything for this visit if it is behind another door
      if (LIB_UI.linked) { syncDoor(); libReveal(); } else applyDoor(true);
      if (!DOOR) showDoorHome();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startDoors);
    else startDoors();
