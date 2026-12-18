    /**
     * V8.1: what the atelier keeps in this browser (Dave: "Is there a button in the app ... to clear your settings etc?
     * or a switch to never store in the browser after you close the window?"). This file comes first in the build, so
     * that with "Forget everything when I close the window" switched on, every later file that keeps something in
     * localStorage keeps it in sessionStorage instead: it lasts while the window is open (and through a reload) and
     * the browser forgets it when the window closes. Only the switch itself stays in localStorage.
     */
    const STORE_FORGET_KEY = 'atelier-forget-on-close';
    const REAL_STORE = (() => { try { return window.localStorage; } catch (e) { return null; } })();
    const STORE_FORGET = (() => { try { return !!REAL_STORE && REAL_STORE.getItem(STORE_FORGET_KEY) === '1'; } catch (e) { return false; } })();
    // the atelier's own keys in a store (the switch left out)
    function storeKeys(st) {
      const out = [];
      try { for (let i = 0; i < st.length; i++) { const k = st.key(i); if (k && k.indexOf('atelier-') === 0 && k !== STORE_FORGET_KEY) out.push(k); } } catch (e) { /* blocked */ }
      return out;
    }
    let STORE_SHIMMED = false;
    if (STORE_FORGET) {
      try {
        const ss = window.sessionStorage;
        Object.defineProperty(window, 'localStorage', { configurable: true, get: () => ss });
        STORE_SHIMMED = window.localStorage === ss;
      } catch (e) { /* the browser would not let the store be swapped */ }
      // where it could not be swapped, what was kept is wiped when the window closes
      if (!STORE_SHIMMED && REAL_STORE) window.addEventListener('pagehide', ev => { if (!ev.persisted) storeKeys(REAL_STORE).forEach(k => { try { REAL_STORE.removeItem(k); } catch (e) { /* ignore */ } }); });
    }

    /* ---------------- the "Stored in this browser" window ---------------- */
    const STORE_KINDS = [
      { id: 'settings', name: 'Settings', desc: 'The settings of every template, plate, lesson and generator, the page you were on, and the paper size', keys: k => k === 'atelier-v3-autosave' || k === 'atelier-paper-size' },
      { id: 'lists', name: 'Class and word lists', desc: 'The lists you typed: they can hold students’ names', keys: k => k === 'atelier-lists-v1' },
      { id: 'favs', name: 'Favourites', desc: 'Your favourite templates, plates, lessons and generators, and their folders', keys: k => k === 'atelier-favourites' },
      { id: 'notes', name: 'Notes', desc: 'The notes written and drawn on templates, and the notes saved under a name', keys: k => k === 'atelier-notes' || k === 'atelier-notes-saved' },
      { id: 'choices', name: 'Choices', desc: 'Your door, the grade and language chips, the menu language, large text, high contrast and where the notes toolbar sits', keys: k => /^atelier-(door|grades|teach-langs|lang|a11y-|notes-ui)/.test(k) }
    ];
    function storeStores() { const out = []; try { if (window.localStorage) out.push(window.localStorage); } catch (e) { /* ignore */ } if (REAL_STORE && !out.includes(REAL_STORE)) out.push(REAL_STORE); return out; }
    function storeSize(kind) {
      let n = 0;
      storeStores().forEach(st => storeKeys(st).filter(kind.keys).forEach(k => { try { n += (k.length + (st.getItem(k) || '').length) * 2; } catch (e) { /* ignore */ } }));
      return n;
    }
    function storeSizeText(n) { return n ? (n < 1024 ? `${n} B` : (n < 1048576 ? `${I18N.num(Math.round(n / 102.4) / 10)} KB` : `${I18N.num(Math.round(n / 104857.6) / 10)} MB`)) : TX('nothing'); }
    function storeClear(test) { storeStores().forEach(st => storeKeys(st).filter(test).forEach(k => { try { st.removeItem(k); } catch (e) { /* ignore */ } })); }
    // starts the atelier afresh after a clear, so nothing still in memory is written back
    function storeRestart() { try { window.onbeforeunload = null; } catch (e) { /* ignore */ } location.reload(); }
    function storeSetForget(on) {
      const ss = (() => { try { return window.sessionStorage; } catch (e) { return null; } })();
      if (!REAL_STORE) { showToast('This browser keeps nothing for the atelier.'); return; }
      try {
        if (on) {
          // what is kept now moves to this window's memory: this visit goes on as it was, and it is gone when the window closes
          if (ss) storeKeys(REAL_STORE).forEach(k => ss.setItem(k, REAL_STORE.getItem(k)));
          storeKeys(REAL_STORE).forEach(k => REAL_STORE.removeItem(k));
          REAL_STORE.setItem(STORE_FORGET_KEY, '1');
        } else {
          if (ss) storeKeys(ss).forEach(k => REAL_STORE.setItem(k, ss.getItem(k)));
          REAL_STORE.removeItem(STORE_FORGET_KEY);
        }
      } catch (e) { showToast('The browser would not let the atelier change what it keeps.'); return; }
      storeRestart();
    }
    function renderStoreWindow() {
      const list = document.getElementById('store-list'); if (!list) return;
      list.innerHTML = '';
      STORE_KINDS.forEach(kind => {
        const row = document.createElement('div'); row.className = 'store-row';
        const txt = document.createElement('div'); txt.className = 'store-txt';
        const h = document.createElement('b'); h.textContent = TX(kind.name);
        const sz = document.createElement('span'); sz.className = 'store-size'; sz.dataset.notr = ''; sz.textContent = storeSizeText(storeSize(kind));
        const p = document.createElement('p'); p.textContent = TX(kind.desc);
        txt.append(h, sz, p);
        const b = document.createElement('button'); b.type = 'button'; b.className = 'brass-btn store-clear'; b.textContent = TX('Clear');
        b.disabled = !storeSize(kind);
        b.addEventListener('click', () => {
          if (!window.confirm(TX('Clear “{1}” from this browser? This cannot be undone. Files you saved are not touched. The atelier then starts afresh.', TX(kind.name)))) return;
          storeClear(kind.keys); storeRestart();
        });
        row.append(txt, b); list.appendChild(row);
      });
      const sw = document.getElementById('store-forget'); if (sw) sw.checked = STORE_FORGET;
      const st = document.getElementById('store-forget-state');
      if (st) st.textContent = STORE_FORGET ? TX('On: this window keeps everything only until it is closed.') : TX('Off: the atelier remembers everything in this browser until you clear it.');
    }
    function openStoreWindow() {
      const box = document.getElementById('store-home'); if (!box) return;
      renderStoreWindow(); box.classList.remove('hidden');
      document.getElementById('store-close')?.focus();
    }
    function closeStoreWindow() { document.getElementById('store-home')?.classList.add('hidden'); document.getElementById('store-btn')?.focus(); }
    function startStoreWindow() {
      document.getElementById('store-btn')?.addEventListener('click', openStoreWindow);
      document.getElementById('store-close')?.addEventListener('click', closeStoreWindow);
      document.getElementById('store-home')?.addEventListener('click', e => { if (e.target.id === 'store-home') closeStoreWindow(); });
      document.getElementById('store-home')?.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); closeStoreWindow(); } });
      document.getElementById('store-forget')?.addEventListener('change', e => {
        const on = e.target.checked;
        const msg = on ? 'Forget everything when this window closes? What the atelier keeps now stays for this visit only. The atelier then starts again, as it is now.'
          : 'Remember again in this browser? What you have done in this visit is kept from now on. The atelier then starts again, as it is now.';
        if (!window.confirm(TX(msg))) { e.target.checked = !on; return; }
        storeSetForget(on);
      });
      document.getElementById('store-clear-all')?.addEventListener('click', () => {
        if (!window.confirm(TX('Clear everything the atelier keeps in this browser: settings, lists, favourites, notes and choices? This cannot be undone. Files you saved are not touched. The atelier then starts afresh.'))) return;
        storeClear(() => true); storeRestart();
      });
      const b = document.getElementById('store-btn');
      if (b && STORE_FORGET) { b.classList.add('active'); b.title = TX('This window forgets everything when it closes. Click to see what is kept.'); }
    }
