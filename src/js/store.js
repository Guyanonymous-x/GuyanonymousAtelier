    /**
     * What the atelier keeps in this browser.
     * V8.1 (Dave: "Is there a button in the app ... to clear your settings etc? or a switch to never store in the browser after you
     * close the window?"). V11.5 (Dave: "it should be a switch that's on by default"): the atelier forgets everything when it is closed,
     * unless the switch is off. This file comes first in the build: every later file that uses localStorage gets the store made here.
     * Switch on: a store in the computer's memory only. (Not sessionStorage: the browser writes that to its files, and what was typed
     * could still be read there after closing.) Switch off: the browser's own store. Only the switch itself is always kept there.
     */
    const STORE_FORGET_KEY = 'atelier-forget-on-close';
    const REAL_STORE = (() => { try { return window.localStorage; } catch (e) { return null; } })();
    const STORE_CHOICE = (() => { try { return REAL_STORE ? REAL_STORE.getItem(STORE_FORGET_KEY) : null; } catch (e) { return null; } })();
    let STORE_FORGET = STORE_CHOICE !== '0';
    // Language, large text and high contrast say nothing private (Dave: "should be optional, they're not a privacy risk"). They have their own
    // box, and neither box changes the other (Dave, 27 December 2026: "independently control"): these three follow only STORE_EASY, all the rest only STORE_FORGET
    const STORE_EASY_KEY = 'atelier-keep-easy', STORE_ARRANGE_KEY = 'atelier-arrange-kept', STORE_EASY_KEYS = ['atelier-lang', 'atelier-a11y-hc', 'atelier-a11y-big'], storeIsEasy = k => STORE_EASY_KEYS.includes(k);
    let STORE_EASY = (() => { try { return !REAL_STORE || REAL_STORE.getItem(STORE_EASY_KEY) !== '0'; } catch (e) { return true; } })();
    // the atelier's own keys in a store (the two switches left out)
    function storeKeys(st) {
      const out = [];
      try { for (let i = 0; i < st.length; i++) { const k = st.key(i); if (k && k.indexOf('atelier-') === 0 && k !== STORE_FORGET_KEY && k !== STORE_EASY_KEY && k !== STORE_ARRANGE_KEY) out.push(k); } } catch (e) { /* blocked */ }
      return out;
    }
    function storeNames(st) { const out = []; try { for (let i = 0; i < st.length; i++) out.push(st.key(i)); } catch (e) { /* blocked */ } return out; }
    const MEM_STORE = (() => {
      const kept = new Map();
      return { get length() { return kept.size; }, key: i => [...kept.keys()][i] ?? null, getItem: k => (kept.has(String(k)) ? kept.get(String(k)) : null), setItem(k, v) { kept.set(String(k), String(v)); }, removeItem(k) { kept.delete(String(k)); }, clear() { kept.clear(); } };
    })();
    // removes the atelier's own keys from a store; the three easy ones have their own box and are left alone here
    function storeWipe(st) { storeKeys(st).filter(k => !storeIsEasy(k)).forEach(k => { try { st.removeItem(k); } catch (e) { /* ignore */ } }); }
    function storeMove(from, to) { storeKeys(from).filter(k => !storeIsEasy(k)).forEach(k => to.setItem(k, from.getItem(k))); storeWipe(from); }
    // Kept by an earlier version, and the person has not chosen yet: it is open in this visit, and stays in the browser until they choose (notice.js)
    let STORE_OLD = false;
    let FOLDER = null;           // the folder the person chose for saving, made in folder.js
    let STORE_CHANGED = false;   // something the person made was changed in this visit (lists, notes, favourites...)
    let STORE_SHIMMED = false;
    try {
      // the easy three are read from memory, and written to the browser as well while their box is ticked; the rest is in one place only
      const now = k => (STORE_FORGET || !REAL_STORE || storeIsEasy(String(k)) ? MEM_STORE : REAL_STORE), names = () => [...storeNames(MEM_STORE), ...(STORE_FORGET || !REAL_STORE ? [] : storeNames(REAL_STORE).filter(k => !storeIsEasy(k)))];
      const store = {
        get length() { return names().length; }, key: i => names()[i] ?? null, getItem: k => now(k).getItem(k), clear() { names().forEach(k => store.removeItem(k)); },
        setItem(k, v) { const was = now(k).getItem(k); now(k).setItem(k, v); if (STORE_EASY && REAL_STORE && storeIsEasy(String(k))) { try { REAL_STORE.setItem(k, v); } catch (e) { /* full or blocked */ } } if (was !== String(v)) storeTouched(String(k)); },
        removeItem(k) { const was = now(k).getItem(k); now(k).removeItem(k); if (REAL_STORE && storeIsEasy(String(k))) { try { REAL_STORE.removeItem(k); } catch (e) { /* blocked */ } } if (was !== null) storeTouched(String(k)); }
      };
      Object.defineProperty(window, 'localStorage', { configurable: true, get: () => store });
      STORE_SHIMMED = window.localStorage === store;
    } catch (e) { /* the browser would not let the store be swapped */ }
    if (STORE_FORGET && REAL_STORE) {
      // earlier versions put it in the session store when the switch was on
      try { if (STORE_SHIMMED && STORE_CHOICE === '1') storeMove(window.sessionStorage, MEM_STORE); } catch (e) { /* ignore */ }
      if (STORE_CHOICE === null) STORE_OLD = storeKeys(REAL_STORE).some(k => !storeIsEasy(k));
      if (STORE_SHIMMED && STORE_OLD) storeKeys(REAL_STORE).filter(k => !storeIsEasy(k)).forEach(k => MEM_STORE.setItem(k, REAL_STORE.getItem(k)));
    }
    if (STORE_SHIMMED && REAL_STORE) STORE_EASY_KEYS.forEach(k => { try { const v = REAL_STORE.getItem(k); if (v !== null && STORE_EASY) MEM_STORE.setItem(k, v); else if (v !== null) REAL_STORE.removeItem(k); } catch (e) { /* blocked */ } });
    // where the store could not be swapped, what was kept is wiped when the window closes
    if (!STORE_SHIMMED && REAL_STORE) window.addEventListener('pagehide', ev => { if (ev.persisted) return; if (STORE_FORGET && !STORE_OLD) storeWipe(REAL_STORE); if (!STORE_EASY) STORE_EASY_KEYS.forEach(k => { try { REAL_STORE.removeItem(k); } catch (e) { /* blocked */ } }); });
    // A browser writes the text of the boxes on an open page to its files, to bring the page back after a crash, and leaves it there after
    // closing (found in Chrome, Edge and Firefox, 26 December 2026). It leaves out boxes with autocomplete off, so every box gets that
    const STORE_BOXES = 'input, textarea, select';
    function storeQuiet(el) { if (el.nodeType !== 1) return; if (el.matches(STORE_BOXES)) el.setAttribute('autocomplete', 'off'); if (el.childElementCount) el.querySelectorAll(STORE_BOXES).forEach(box => box.setAttribute('autocomplete', 'off')); }
    if (typeof MutationObserver === 'function' && document.documentElement && document.documentElement.nodeType === 1) {
      storeQuiet(document.documentElement);
      new MutationObserver(list => list.forEach(one => one.addedNodes.forEach(storeQuiet))).observe(document.documentElement, { childList: true, subtree: true });
    }
    const STORE_MADE = /^atelier-(lists-v1|favourites|notes|notes-saved|palettes|constructions)$/;
    function storeTouched(k) { if (STORE_MADE.test(k)) STORE_CHANGED = true; if (FOLDER) FOLDER.touch(); }

    /* ---------------- the "Stored here" window ---------------- */
    const STORE_KINDS = [
      { id: 'settings', name: 'Settings', desc: 'The settings of every template, plate, lesson and generator, the page you were on, and the paper size', keys: k => k === 'atelier-v3-autosave' || k === 'atelier-paper-size' },
      { id: 'lists', name: 'Class and word lists', desc: 'The lists you typed: they can hold students’ names', keys: k => k === 'atelier-lists-v1' },
      { id: 'favs', name: 'Favourites', desc: 'Your favourite templates, plates, lessons and generators, and their folders', keys: k => k === 'atelier-favourites' },
      { id: 'notes', name: 'Notes', desc: 'The notes written and drawn on templates, and the notes saved under a name', keys: k => k === 'atelier-notes' || k === 'atelier-notes-saved' },
      { id: 'choices', name: 'Choices', desc: 'Your door, the grade and language chips, the menu language, large text, high contrast, where the notes toolbar sits, and what you hid or moved in the library', keys: k => /^atelier-(arrange|door|grades|teach-langs|lang|a11y-|notes-ui)/.test(k) }
    ];
    function storeStores() { return [STORE_SHIMMED ? window.localStorage : REAL_STORE].filter(Boolean); }
    function storeSize(kind) {
      let n = 0;
      storeStores().forEach(st => storeKeys(st).filter(kind.keys).forEach(k => { try { n += (k.length + (st.getItem(k) || '').length) * 2; } catch (e) { /* ignore */ } }));
      return n;
    }
    function storeSizeText(n) { return n ? (n < 1024 ? `${n} B` : (n < 1048576 ? `${I18N.num(Math.round(n / 102.4) / 10)} KB` : `${I18N.num(Math.round(n / 104857.6) / 10)} MB`)) : TX('nothing'); }
    // (how the library is arranged has a box of its own, in arrange.js: it goes with the choices)
    function storeClear(test) { try { if (REAL_STORE && test('atelier-arrange')) REAL_STORE.removeItem(STORE_ARRANGE_KEY); } catch (e) { /* blocked */ } storeStores().forEach(st => storeKeys(st).filter(test).forEach(k => { try { st.removeItem(k); } catch (e) { /* ignore */ } })); }
    // starts the atelier afresh after a clear, so nothing still in memory is written back
    function storeRestart() { STORE_CHANGED = false; if (FOLDER) FOLDER.leave(); location.reload(); }
    function storeSetEasy(on) {
      STORE_EASY = on;
      try { if (REAL_STORE) { REAL_STORE.setItem(STORE_EASY_KEY, on ? '1' : '0'); if (STORE_SHIMMED) STORE_EASY_KEYS.forEach(k => { const v = MEM_STORE.getItem(k); if (on && v !== null) REAL_STORE.setItem(k, v); else REAL_STORE.removeItem(k); }); } } catch (e) { /* full or blocked */ }
      renderStoreWindow();
    }
    // The switch, at once and without starting again: what is kept moves from the browser to the computer's memory, or back
    function storeSetForget(on) {
      try {
        if (STORE_SHIMMED && REAL_STORE && on !== STORE_FORGET) { if (on) { storeWipe(MEM_STORE); storeMove(REAL_STORE, MEM_STORE); } else { if (!STORE_OLD) storeWipe(REAL_STORE); storeKeys(MEM_STORE).filter(k => !storeIsEasy(k)).forEach(k => REAL_STORE.setItem(k, MEM_STORE.getItem(k))); } }
        if (on && STORE_OLD && STORE_SHIMMED) storeWipe(REAL_STORE);
        if (REAL_STORE) REAL_STORE.setItem(STORE_FORGET_KEY, on ? '1' : '0');
      } catch (e) { showToast('The browser would not let the atelier change what it keeps.'); if (!on) return false; }
      STORE_FORGET = on; STORE_OLD = false; if (!on) storeWipe(MEM_STORE);
      renderStoreWindow(); return true;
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
        b.disabled = !storeSize(kind); b.hidden = STORE_FORGET;   // with the switch on, clearing starts everything afresh: one button for all
        b.addEventListener('click', () => {
          if (!window.confirm(TX('Clear “{1}” from this browser? This cannot be undone. Files you saved are not touched. The atelier then starts afresh.', TX(kind.name)))) return;
          storeClear(kind.keys); storeRestart();
        });
        const tick = FOLDER && FOLDER.kindTick(kind.id); if (tick) txt.append(tick);
        row.append(txt, b); list.appendChild(row);
      });
      const sw = document.getElementById('store-forget'); if (sw) sw.checked = STORE_FORGET;
      const easy = document.getElementById('store-easy'); if (easy) easy.checked = STORE_EASY;
      const kept = document.getElementById('store-easy-state'); if (kept) kept.textContent = STORE_EASY ? TX('On: these three stay as you set them, also when everything else is forgotten. They are not private.') : TX('Off: these three are forgotten when you close or reload the app.');
      const st = document.getElementById('store-forget-state');
      if (st) st.textContent = STORE_FORGET ? TX('On: what you type and make is forgotten when you close or reload the app.') : TX('Off: this browser saves what you type automatically. Everyone who uses it on this computer can read it.');
      const b = document.getElementById('store-btn');
      if (b) { b.classList.toggle('active', !STORE_FORGET); b.title = TX(STORE_FORGET ? 'What the app keeps, saving to a folder, and clearing' : 'This browser saves what you type automatically. Click to see it, clear it or stop it.'); }
      if (FOLDER) FOLDER.showWindow();
      INSTALL.show();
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
        const msg = on ? 'Forget everything when you close the app? What this browser saved is deleted from it now. It stays open until you close the app.'
          : 'Let this browser save what you type automatically? Everyone who uses this browser on this computer can then read it.';
        if (!window.confirm(TX(msg))) { e.target.checked = !on; return; }
        storeSetForget(on); renderStoreWindow();
      });
      document.getElementById('store-easy')?.addEventListener('change', e => storeSetEasy(e.target.checked));
      document.getElementById('store-clear-all')?.addEventListener('click', () => {
        if (!window.confirm(TX('Clear everything the atelier keeps in this browser: settings, lists, favourites, notes and choices? This cannot be undone. Files you saved are not touched. The atelier then starts afresh.'))) return;
        storeClear(() => true); storeRestart();
      });
      renderStoreWindow(); I18N.onChange(renderStoreWindow);
    }
