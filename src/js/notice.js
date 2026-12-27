    /* V10 (Dave, 22 December 2026): each time the atelier opens, the person using it accepts a notice first: there may be mistakes,
     * check every page, above all health and the French and Spanish words. The window is in body.part.html, on screen from the start.
     * It cannot be closed in any other way, and nothing behind it can be reached until then. It is not remembered.
     * V11.5 (Dave: "like the waver they have to check on opening, this should be another waver/instruction about that feature and why"):
     * a second one says that the app forgets everything when it closes, and what it means to turn that off. */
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
      const by = id => document.getElementById(id), second = by('notice-store');
      ok.addEventListener('click', () => {
        if (!second) return leave();
        ok.closest('.notice-card').remove(); second.classList.remove('hidden'); second.prepend(langs);
        box.setAttribute('aria-labelledby', 'notice-store-title'); box.setAttribute('aria-describedby', 'notice-store-text'); box.scrollTop = 0;
        const forget = by('notice-forget'), easy = by('notice-easy'), both = () => { easy.disabled = !STORE_OLD && !forget.checked; if (easy.disabled) easy.checked = true; }; easy.checked = STORE_EASY; forget.addEventListener('change', both);
        forget.checked = STORE_FORGET; both(); by('notice-forget-row').classList.toggle('hidden', STORE_OLD); by('notice-store-ok').classList.toggle('hidden', STORE_OLD); by('notice-old').classList.toggle('hidden', !STORE_OLD);
        const choose = on => { const keep = easy.checked; storeSetForget(on); storeSetEasy(keep); leave(); };
        by('notice-store-ok').addEventListener('click', () => choose(by('notice-forget').checked));
        by('notice-old-forget').addEventListener('click', () => choose(true)); by('notice-old-keep').addEventListener('click', () => choose(false));
        if (FOLDER) FOLDER.showNotice(by('notice-folder'));
        by('notice-store-title').tabIndex = -1; by('notice-store-title').focus({ preventScroll: true });
      });
      const leave = () => {
        keys.forEach(k => window.removeEventListener(k, hush, true));
        behind.forEach(x => { x.inert = false; });
        box.remove();
        (document.querySelector('#door-home:not(.hidden) .door-card') || document.getElementById('lib-search') || document.getElementById('door-btn'))?.focus?.({ preventScroll: true });
      };
      ok.focus({ preventScroll: true });
    })();
