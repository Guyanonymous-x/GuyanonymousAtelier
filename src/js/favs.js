    /**
     * V8: favourites (Dave: "users to be able to favorite their templates/pages within the system and be able to access
     * them via a favorites menu"). A favourite keeps the settings it was saved with: a template's own settings (and the
     * word or name lists they use), or for a plate, a perspective lesson or a generator the whole studio's settings.
     * Folders are optional. Kept in this browser (localStorage); Export and Import carry them to a file and back.
     * The star is on every template card and in its settings panel; the menu is the Favourites button at the top.
     */
    const FAV_KEY = 'atelier-favourites';
    let FAVS = [];
    try { const d = JSON.parse(localStorage.getItem(FAV_KEY) || 'null'); if (d && Array.isArray(d.items)) FAVS = d.items.filter(f => f && f.id && f.kind); } catch (e) { /* ignore */ }
    function saveFavs() {
      try { localStorage.setItem(FAV_KEY, JSON.stringify({ app: "Guy's Atelier", favourites: 1, items: FAVS })); }
      catch (e) { showToast('Could not store the favourites in this browser (its storage may be full or blocked). Export them to a file to keep them.'); }
      document.dispatchEvent(new Event('atelier-favs'));
    }
    const favId = () => 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    const tplFavs = id => FAVS.filter(f => f.kind === 'tpl' && f.ref === id);
    function isTplFav(id) { return tplFavs(id).length > 0; }

    // the name shown for a favourite: the user's own name if they gave one, else the template's, plate's or lesson's
    function favTitle(f) {
      if (f.name) return f.name;
      if (f.kind === 'tpl') { const t = TEMPLATES.find(x => x.id === f.ref); return t ? `No. ${t.n}: ${t.name}` : f.ref; }
      return f.label || f.kind;
    }
    function favKindLabel(f) {
      return ({ tpl: 'Template', guided: 'Plate', practice: 'Plate', perspective: 'Perspective lesson', generators: 'Pattern generator', lissajous: 'Lissajous Lab' })[f.kind] || f.kind;
    }
    function favUserNamed(f) { return !!f.name || (f.kind === 'tpl' && TEMPLATES.find(x => x.id === f.ref)?.lang); }

    // the page on screen now, as a favourite
    function currentFav() {
      const m = state.mode;
      if (m === 'paper') {
        const t = currentTemplate(), vals = JSON.parse(JSON.stringify(state.paper.vals[t.id] || {}));
        const f = { kind: 'tpl', ref: t.id, vals, lists: listsInVals({ [t.id]: vals }) };
        if (hasNotes(t.id)) f.notes = JSON.parse(JSON.stringify(NOTES[t.id]));   // V8.1: the notes on its pages
        return f;
      }
      const snap = settingsSnapshot();
      delete snap.lang; if (snap.state && snap.state.paper) snap.state.paper.vals = {};
      let label = '';
      if (m === 'guided' || m === 'practice') label = PATTERNS[state.patternIndex]?.name || 'Plate';
      else if (m === 'perspective') label = PERSPECTIVE_LESSONS[state.perspective.lessonIndex]?.title || 'Perspective lesson';
      else if (m === 'generators') label = GENERATORS_LIST.find(g => g.id === state.generators.activeId)?.name || 'Pattern generator';
      else if (m === 'lissajous') label = `Lissajous Lab ${state.lissajous.a} : ${state.lissajous.b}`;
      return { kind: m, ref: m, label, snap };
    }
    function addFav(f, quiet) {
      f = Object.assign({ id: favId(), added: new Date().toISOString(), folder: '' }, f || currentFav());
      FAVS.push(f); saveFavs();
      if (!quiet) showToast(`Added to Favourites: ${favTitle(f)}`);
      return f;
    }
    function removeFav(id) { FAVS = FAVS.filter(f => f.id !== id); saveFavs(); }
    // the star of a template: on adds it with its settings now; off removes it (every favourite of that template)
    function toggleTplFav(id) {
      if (isTplFav(id)) { FAVS = FAVS.filter(f => !(f.kind === 'tpl' && f.ref === id)); saveFavs(); showToast('Removed from Favourites.'); return false; }
      const keep = state.paper.id; state.paper.id = id; const f = currentFav(); state.paper.id = keep;
      addFav(f); return true;
    }
    // saves the settings on screen into a favourite of the same template or page
    function refreshFav(id) {
      const f = FAVS.find(x => x.id === id); if (!f) return;
      const now = currentFav();
      if (now.kind !== f.kind || (f.kind === 'tpl' && now.ref !== f.ref)) { showToast('Open this favourite first, then save the settings on screen into it.'); return; }
      Object.assign(f, now, { id: f.id, name: f.name, folder: f.folder, added: f.added }); saveFavs();
      showToast(`Saved the settings on screen into “${favTitle(f)}”.`);
    }
    function openFav(id) {
      const f = FAVS.find(x => x.id === id); if (!f) return;
      if (f.kind === 'tpl') {
        const t = TEMPLATES.find(x => x.id === f.ref);
        if (!t) { showToast('That template is not in this version of the atelier.'); return; }
        const vals = JSON.parse(JSON.stringify(f.vals || {}));
        if (f.lists) remapListsInVals({ [t.id]: vals }, f.lists);
        state.paper.vals[t.id] = vals;
        if (f.notes) putNotes(t.id, f.notes);
        if (!inSection(t, state.paper.cat)) state.paper.cat = 'all';
        state.paper.search = ''; const ps = document.getElementById('paper-search'); if (ps) ps.value = '';
        state.paper.id = t.id;
        if (state.mode !== 'paper') setStudioMode('paper');
        selectTemplate(t.id);
      } else {
        const snap = JSON.parse(JSON.stringify(f.snap || {}));
        if (snap.state && snap.state.paper) { delete snap.state.paper; }
        // a page behind another door opens in Everything for this visit
        if (snap.state && !doorAllows(snap.state.mode)) { DOOR = 'all'; applyDoor(false); }
        try { applySettings(snap); } catch (e) { console.error(e); showToast('Could not open that favourite: ' + e.message); return; }
      }
      showToast(`Opened ${favTitle(f)}.`);
    }
    function exportFavs() {
      if (!FAVS.length) { showToast('There are no favourites to export yet.'); return; }
      triggerBlobDownload(new Blob([JSON.stringify({ app: "Guy's Atelier", favourites: 1, saved: new Date().toISOString(), items: FAVS }, null, 1)], { type: 'application/json' }),
        `atelier-favourites-${new Date().toISOString().slice(0, 10)}.json`);
      showToast(`Exported ${FAVS.length} favourite${FAVS.length > 1 ? 's' : ''} to a file. Import it here or in another browser.`);
    }
    function importFavs(text) {
      const d = JSON.parse(text);
      const items = d && Array.isArray(d.items) ? d.items : null;
      if (!items) throw new Error('This file has no Atelier favourites in it.');
      let n = 0;
      items.forEach(f => {
        if (!f || !f.kind || FAVS.some(x => x.id === f.id)) return;
        FAVS.push(Object.assign({ folder: '' }, f, { id: f.id || favId() })); n++;
      });
      saveFavs();
      return n;
    }
    // the star of a template card (beside the card, not in it: a button cannot hold another)
    function favStar(t, extraClass) {
      const s = document.createElement('button');
      const on = isTplFav(t.id);
      s.type = 'button'; s.className = 'fav-star' + (on ? ' on' : '') + (extraClass ? ' ' + extraClass : '');
      s.textContent = on ? '★' : '☆';
      s.title = on ? 'In your favourites: click to remove it' : 'Add to your favourites (with the settings it has now)';
      s.setAttribute('aria-label', on ? 'Remove from favourites' : 'Add to favourites');
      s.setAttribute('aria-pressed', on ? 'true' : 'false');
      s.addEventListener('click', e => { e.stopPropagation(); toggleTplFav(t.id); });
      return s;
    }
    // the favourites row of a template's settings panel
    function favPanelRow(t) {
      const row = document.createElement('div'); row.className = 'fav-row';
      const on = isTplFav(t.id);
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'brass-btn fav-panel-btn' + (on ? ' on' : '');
      b.textContent = on ? '★ In favourites' : '☆ Add to favourites';
      b.title = on ? 'Remove this template from your favourites' : 'Keep this template, with these settings, in your favourites';
      b.addEventListener('click', () => toggleTplFav(t.id));
      row.appendChild(b);
      const mine = tplFavs(t.id);
      if (mine.length === 1) {
        const u = document.createElement('button');
        u.type = 'button'; u.className = 'brass-btn fav-panel-btn'; u.textContent = 'Save these settings to it';
        u.title = 'Put the settings on screen now into this favourite';
        u.addEventListener('click', () => refreshFav(mine[0].id));
        row.appendChild(u);
      }
      return row;
    }
