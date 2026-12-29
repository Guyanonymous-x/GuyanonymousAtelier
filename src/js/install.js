    /**
     * V11.8: keep the app itself on a phone, tablet or computer, so that it opens like any other app and works without internet.
     * Only from the website (a file on a computer works without internet by itself). Nothing happens until the person presses the button:
     * then sw.js, at the top of the website, keeps one copy of the app's file. What is typed is never part of it.
     */
    const INSTALL = (() => {
      // i18n-skip-start
      const spot = /^(https:|http:)$/.test(location.protocol) && location.pathname.indexOf('/Releases/V12/') >= 0, home = spot ? new URL('../../', location.href).href.split(/[?#]/)[0] : '', file = spot ? location.origin + location.pathname : '', STORE = 'guys-atelier-app';
      const can = spot && 'serviceWorker' in navigator && 'caches' in window && window.isSecureContext;
      // i18n-skip-end
      let offer = null, busy = false, news = false, said = '';
      const make = (tag, words, name) => { const el = document.createElement(tag); if (words) el.textContent = TX(words); if (name) el.className = name; return el; };
      // i18n-skip-start
      const ALONE = '(display-mode: standalone)', CARD = 'manifest.webmanifest';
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
        if (busy) return; busy = true; said = 'Fetching the app. Leave this open until it is done.'; show();
        try {
          const got = await fetch(file, { cache: 'reload' }); if (!got.ok) throw new Error('HTTP ' + got.status); const store = await caches.open(STORE); await store.put(file, got);
          for (const old of await store.keys()) if (old.url !== file && old.url.indexOf('/Releases/') >= 0) await store.delete(old);
          for (const name of [CARD, 'icon-192.png', 'icon-512.png']) { const one = await fetch(home + name, { cache: 'reload' }); if (one.ok) await store.put(home + name, one); }
          await navigator.serviceWorker.register(home + 'sw.js', { scope: home }); await navigator.serviceWorker.ready;
          said = news ? 'The newest version is here now. Close the app and open it again.' : 'Done. The app now opens without internet on this device.'; news = false;
        } catch (fault) { console.error(fault); said = 'That did not work. Check your internet and the free space on your device, then try again.'; }
        busy = false; show();
      }
      async function drop() {
        if (busy) return; busy = true;
        try { await caches.delete(STORE); for (const one of await navigator.serviceWorker.getRegistrations()) if (one.scope === home) await one.unregister(); said = 'The copy is gone from this device. If you see an icon for the app, take it away as you do with any other app.'; } catch (fault) { console.error(fault); }
        busy = false; news = false; show();
      }
      // a copy that is kept stays as it is until the person asks for the newer one
      async function look() { if (!can) return; try { const mine = await kept(); if (!mine) return; const now = await fetch(file, { method: 'HEAD', cache: 'no-store' }); news = now.ok && !!mark(now) && mark(now) !== mark(mine); if (news) { show(); showToast('A newer version of the app is online. Open “Stored here” to get it.'); } } catch (fault) { /* no internet: nothing to tell */ } }
      async function show() {
        const host = document.getElementById('store-install'); if (!host) return; const mine = can ? await kept() : null; host.innerHTML = ''; host.append(make('b', 'The app on your device'));
        if (!can) { host.append(make('p', spot ? 'This browser cannot keep the app for use without internet.' : 'You are using the app from a file, so it already works without internet.', 'folder-line')); return; }
        const row = make('div', '', 'install-row'), go = (words, act) => { const button = make('button', words, 'brass-btn store-clear'); button.type = 'button'; button.disabled = busy; button.addEventListener('click', act); row.append(button); };
        host.append(make('p', mine ? 'The app is kept on this device and works without internet. What you type is not part of it.' : 'Keep the app on this device and use it without internet. It takes about 50 MB of space, and about 18 MB is fetched once. What you type is not part of it.', 'folder-line'));
        if (!mine) go('Keep the app here', get); else if (news) go('Get the newer version', get);
        if (mine && offer) go('Put it with my apps', async () => { const ask = offer; offer = null; await ask.prompt(); show(); });
        if (mine && !offer && !inApp()) host.append(make('p', 'To open it from an icon: in your browser’s own menu, choose “Add to Home screen” or “Install”.', 'folder-line'));
        if (mine) go('Take it off this device', drop); host.append(row);
        if (said) { const line = make('p', said, 'folder-line'); line.setAttribute('role', 'status'); host.append(line); }
      }
      function start() {
        const button = document.getElementById('btn-install'); if (!button) return; button.classList.toggle('hidden', !can || inApp());
        button.addEventListener('click', () => { document.getElementById('store-btn')?.click(); setTimeout(() => document.getElementById('store-install')?.scrollIntoView({ block: 'center' }), 120); }); setTimeout(look, 4000);
      }
      return { start, show, get, drop, can };
    })();
    if (typeof document !== 'undefined' && document.addEventListener) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', INSTALL.start); else INSTALL.start(); }
