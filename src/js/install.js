    /**
     * V11.8: keep the app itself on a phone, tablet or computer, so that it opens like any other app and works without internet.
     * Only from the website (a file on a computer works without internet by itself). Nothing happens until the person presses the button:
     * then sw.js, at the top of the website, keeps one copy of the app's file. What is typed is never part of it.
     * V12.2 (Dave, 28 December 2026: "yes add it"): "Update now" at the top, when the website has a newer version than the one on screen. The front page
     * of the website (index.html) says which version is online and where its file is. The page that is open comes back; typed words are never put in an address.
     */
    const INSTALL = (() => {
      // i18n-skip-start
      const spot = /^(https:|http:)$/.test(location.protocol) && location.pathname.indexOf('/Releases/V12/') >= 0, home = spot ? new URL('../../', location.href).href.split(/[?#]/)[0] : '', file = spot ? location.origin + location.pathname : '', STORE = 'guys-atelier-app';
      const can = spot && 'serviceWorker' in navigator && 'caches' in window && window.isSecureContext;
      // i18n-skip-end
      let offer = null, busy = false, news = false, said = '', fresh = null, asked = 0, here = false;
      const make = (tag, words, name) => { const el = document.createElement(tag); if (words) el.textContent = TX(words); if (name) el.className = name; return el; };
      // i18n-skip-start
      const ALONE = '(display-mode: standalone)', CARD = 'manifest.webmanifest', FRONT = 'index.html', NEVER = { cache: 'no-store' }, PLAIN = ['sel', 'bool', 'num', 'len', 'col'];
      // i18n-skip-end
      const inApp = () => !!(window.matchMedia && window.matchMedia(ALONE).matches);
      const kept = async () => { try { return await (await caches.open(STORE)).match(file); } catch (fault) { return null; } };
      const mark = got => (got && (got.headers.get('etag') || got.headers.get('last-modified')) || '').replace(/^W\//, '');
      if (can && document.head && document.head.append) {
        // i18n-skip-start
        const link = (rel, name) => { const el = document.createElement('link'); el.rel = rel; el.href = home + name; document.head.append(el); }; link('manifest', CARD); link('apple-touch-icon', 'icon-192.png');
        // i18n-skip-end
        window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); offer = event; show(); });
        window.addEventListener('appinstalled', () => { offer = null; said = 'The app is on your device. Open it from its own icon.'; show(); });
      }
      async function get() {
        if (busy) return false; busy = true; const from = fresh ? fresh.file : file; let fine = false; said = 'Fetching the app. Leave this open until it is done.'; show();
        try {
          const got = await fetch(from, { cache: 'reload' }); if (!got.ok) throw new Error('HTTP ' + got.status); const store = await caches.open(STORE); await store.put(from, got);
          for (const old of await store.keys()) if (old.url !== from && old.url.indexOf('/Releases/') >= 0) await store.delete(old);
          for (const name of [CARD, 'icon-192.png', 'icon-512.png']) { const one = await fetch(home + name, { cache: 'reload' }); if (one.ok) await store.put(home + name, one); }
          await navigator.serviceWorker.register(home + 'sw.js', { scope: home }); await navigator.serviceWorker.ready;
          said = news ? 'The newest version is here now. Close the app and open it again.' : 'Done. The app now opens without internet on this device.'; news = false; fine = true;
        } catch (fault) { console.error(fault); said = 'That did not work. Check your internet and the free space on your device, then try again.'; }
        busy = false; show(); return fine;
      }
      /* ----- V12.2: a newer version is online ----- */
      // i18n-skip-start
      const newer = (one, two) => { const left = String(one).split('.').map(Number), right = String(two).split('.').map(Number); for (let at = 0; at < Math.max(left.length, right.length); at++) { const gap = (left[at] || 0) - (right[at] || 0); if (gap) return gap > 0; } return false; };
      // what the front page of the website says: its version, and the file of that version
      const readFront = page => { const name = /<title>Guy's Atelier v([0-9.]+)<[/]title>/.exec(page), where = /content="0; url=(Releases[/]V[0-9]+[/][A-Za-z0-9_.-]+[.]html)"/.exec(page); return name && where ? { version: name[1], file: where[1] } : null; };
      // i18n-skip-end
      function offerUpdate() {
        const button = document.getElementById('update-btn'); if (!button) return; button.classList.toggle('hidden', !fresh); if (!fresh) return;
        button.disabled = busy; button.lastElementChild.textContent = busy ? TX('Updating…') : TX('Update now'); button.title = TX('The app {1} is online. You have {2}. The page you have open comes back.', 'v' + fresh.version, 'v' + APP_VERSION);
      }
      // the page on screen with its settings, for the address: without a word that was typed. Not needed when the browser keeps the settings itself
      function back() {
        const page = document.querySelector('.lib-page'); if (!STORE_FORGET || page && !page.classList.contains('hidden')) return '';
        const data = linkPayload(); if (DOOR) data.door = DOOR;   // or the welcome window would lie over the page
        if (data.Pa) { const tpl = currentTemplate(), mine = Object.assign({}, state.paper.vals[tpl.id]); tpl.params.forEach(one => { if (!PLAIN.includes(one.type)) delete mine[one.k]; }); data.Pa = { id: tpl.id, pageIdx: state.paper.pageIdx, vals: { [tpl.id]: mine } }; }
        return '#a=' + b64urlEncode(JSON.stringify(data));
      }
      const unsaved = () => !!(FOLDER && FOLDER.loose()) || state.userStrokes.length > 0;
      async function goNew(sure) {
        if (busy || !fresh) return; const mine = here ? null : await kept();
        if (mine) { const wait = get(); offerUpdate(); const fine = await wait; offerUpdate(); if (!fine) { showToast(said); return; } here = true; if (!sure && unsaved()) { update(); return; } }   // something was typed while it was on its way
        const to = new URL(fresh.file), hash = back(); if (!STORE_FORGET) { try { localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(settingsSnapshot())); } catch (fault) { /* full or blocked */ } } if (FOLDER) FOLDER.leave();
        if (to.pathname === location.pathname) { history.replaceState(null, '', location.pathname + location.search + hash); location.reload(); } else location.replace(to.pathname + location.search + hash);
      }
      function update() {
        if (busy || !fresh) return; closeStoreWindow(); if (!unsaved()) { goNew(); return; }
        atelierDialog(TX('Update now'), (body, close) => {
          body.append(make('p', 'To update, the app starts again. What you typed, drew or collected in this visit and did not save will be gone.'), make('p', '“Save settings” keeps your pages and what you typed on them in a file. Favourites, lists and notes have their own buttons for saving.', 'folder-line'));
          const row = make('div', '', 'install-row'), go = (words, act) => { const button = make('button', words, 'brass-btn store-clear'); button.type = 'button'; button.addEventListener('click', act); row.append(button); };
          go('Save settings', () => document.getElementById('btn-save-settings')?.click()); go('Update without saving', () => { close(); goNew(true); }); go('Not now', close); body.append(row);
        });
      }
      async function check() {
        if (!spot || Date.now() - asked < 36e5) return; asked = Date.now();
        try { const got = await fetch(home + FRONT, NEVER), front = got.ok ? readFront(await got.text()) : null; if (!front || !newer(front.version, APP_VERSION)) return; fresh = { version: front.version, file: new URL(front.file, home).href }; offerUpdate(); show(); } catch (fault) { /* no internet: nothing to tell */ }
      }
      async function drop() {
        if (busy) return; busy = true;
        try { await caches.delete(STORE); for (const one of await navigator.serviceWorker.getRegistrations()) if (one.scope === home) await one.unregister(); said = 'The copy is gone from this device. If you see an icon for the app, take it away as you do with any other app.'; } catch (fault) { console.error(fault); }
        busy = false; news = false; show();
      }
      // a copy that is kept stays as it is until the person asks for the newer one
      async function look() { if (!can) return; try { const mine = await kept(); if (!mine) return; const now = await fetch(file, { method: 'HEAD', cache: 'no-store' }); news = now.ok && !!mark(now) && mark(now) !== mark(mine); if (news && !fresh) { show(); showToast('A newer version of the app is online. Open “Stored here” to get it.'); } } catch (fault) { /* no internet: nothing to tell */ } }
      async function show() {
        const host = document.getElementById('store-install'); if (!host) return; const mine = can ? await kept() : null; host.innerHTML = ''; host.append(make('b', 'The app on your device'));
        if (!can) { host.append(make('p', spot ? 'This browser cannot keep the app for use without internet.' : 'You are using the app from a file, so it already works without internet.', 'folder-line')); return; }
        const row = make('div', '', 'install-row'), go = (words, act) => { const button = make('button', words, 'brass-btn store-clear'); button.type = 'button'; button.disabled = busy; button.addEventListener('click', act); row.append(button); };
        host.append(make('p', mine ? 'The app is kept on this device and works without internet. What you type is not part of it.' : 'Keep the app on this device and use it without internet. It takes about 50 MB of space, and about 18 MB is fetched once. What you type is not part of it.', 'folder-line'));
        if (!mine) go('Keep the app here', get); else if (news || fresh) go('Get the newer version', fresh ? update : get);
        if (mine && offer) go('Put it with my apps', async () => { const ask = offer; offer = null; await ask.prompt(); show(); });
        if (mine && !offer && !inApp()) host.append(make('p', 'To open it from an icon: in your browser’s own menu, choose “Add to Home screen” or “Install”.', 'folder-line'));
        if (mine) go('Take it off this device', drop); host.append(row);
        if (said) { const line = make('p', said, 'folder-line'); line.setAttribute('role', 'status'); host.append(line); }
      }
      function start() {
        const button = document.getElementById('btn-install'); if (!button) return; button.classList.toggle('hidden', !can || inApp());
        button.addEventListener('click', () => { document.getElementById('store-btn')?.click(); setTimeout(() => document.getElementById('store-install')?.scrollIntoView({ block: 'center' }), 120); }); setTimeout(() => check().then(look), 4000);
        document.getElementById('update-btn')?.addEventListener('click', update); document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });   // a page left open for days asks again, once an hour at most
      }
      return { start, show, get, drop, can, check, update, newer, readFront };
    })();
    if (typeof document !== 'undefined' && document.addEventListener) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', INSTALL.start); else INSTALL.start(); }
