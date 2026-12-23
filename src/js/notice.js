    /* V10 (Dave, 22 December 2026): each time the atelier opens, the person using it accepts a notice first: there may be mistakes,
     * check every page, above all health and the French and Spanish words. The window is in body.part.html, on screen from the start.
     * It cannot be closed in any other way, and nothing behind it can be reached until then. It is not remembered. */
    (() => {
      const box = document.getElementById('notice'), ok = document.getElementById('notice-ok'), langs = document.getElementById('notice-lang');
      if (!box || !ok || !document.body || !document.body.children) return;
      const behind = [...document.body.children].filter(x => x !== box && !/^(SCRIPT|STYLE)$/.test(x.tagName) && !x.inert);
      behind.forEach(x => { x.inert = true; });
      // the atelier's own keys stay asleep; Tab, Enter and Space still work the buttons of the notice
      const hush = e => e.stopImmediatePropagation(), keys = ['keydown', 'keyup', 'keypress'];
      keys.forEach(k => window.addEventListener(k, hush, true));
      const chips = () => {
        langs.innerHTML = '';
        [['en', 'English'], ['fr', 'Français'], ['es', 'Español']].forEach(([l, name]) => {
          const b = document.createElement('button'), on = I18N.lang === l; b.type = 'button'; b.className = 'grade-chip' + (on ? ' active' : ''); b.dataset.notr = ''; b.lang = l; b.textContent = name; b.setAttribute('aria-pressed', on ? 'true' : 'false');
          b.addEventListener('click', () => { if (I18N.lang !== l) { const sel = document.getElementById('lang-select'); if (sel) { sel.value = l; sel.dispatchEvent(new Event('change', { bubbles: true })); } else I18N.setLang(l); } chips(); langs.querySelector('.active')?.focus(); });
          langs.appendChild(b);
        });
      };
      chips();
      ok.addEventListener('click', () => {
        keys.forEach(k => window.removeEventListener(k, hush, true));
        behind.forEach(x => { x.inert = false; });
        box.remove();
        (document.querySelector('#door-home:not(.hidden) .door-card') || document.getElementById('lib-search') || document.getElementById('door-btn'))?.focus?.({ preventScroll: true });
      });
      ok.focus({ preventScroll: true });
    })();
