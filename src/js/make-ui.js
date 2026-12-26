    /**
     * ============================================================================
     * V11 "MAKE REAL THINGS": the dialog, and the list of its tabs
     * A file that makes something from the drawing adds its own tab and touches nothing here:
     *
     *   makeTab({ id: 'tile', name: 'Repeat tile', order: 22, build(host, ctx) { ... }, needs: ['paper'], faces: { frame: true } })
     *
     *   id, name  a short name without spaces, and the words on the tab
     *   order     the tabs stand in this order (22 to 25 are the numbers of the ideas)
     *   build     fills host with its settings and draws the preview. Runs each time the tab is chosen: host is empty then.
     *             It may return a function: that runs when the tab is left or the dialog closes.
     *   needs     optional: 'paper' shows the choice A4 or US Letter above the settings; 'faces' works out the closed pieces
     *             first (with the options in faces) and says in plain words when there are none or too many: build does not run then
     *
     * What build gets in ctx:
     *   ctx.title            the name of the drawing, in English
     *   ctx.capture(opts)    makeCapture(opts), remembered: the same options never record twice. Without opts: the one made at opening
     *   ctx.faces(opts)      makeFaces of the capture, remembered. opts as for makeFaces, and capture: {...} for another capture.
     *                        The fills are passed along. Gives { tooMany: true, count } when there are too many lines
     *   ctx.groups(opts)     makeGroups of ctx.faces(opts), remembered. opts as for ctx.faces, and group: {...} for makeGroups
     *   ctx.panel(params, change, host)  the settings through ctlPanel: basic ones first, then Advanced (closed). Gives the object
     *                        with the values; change(key list) runs after every change. The values stay while the app is open.
     *                        A list whose remembered choice is no longer offered goes back to its standard.
     *   ctx.show(w, h, paint, opts)      the preview: a picture of w x h (in mm, or any unit) made to fit. paint(c, k, place) draws
     *                        with (0, 0) in the top left corner; k = pixels per unit; place = { x, y, w, h } in pixels of the canvas.
     *                        opts.back: 'none' (chequered: nothing there), 'paper' (standard) or 'white'. Drawn again by itself
     *                        when the window changes size.
     *   ctx.paper()          { key: 'a4' | 'letter', w, h, name } in mm; ctx.onPaper(fn) runs fn when the choice changes
     *   ctx.setResult(list)  the plain words under the preview: a text, or a list of texts and { text, kind: 'good' | 'warn' }
     *   ctx.setBusy(on)      shows or hides "Working…"
     *   ctx.work(fn)         shows "Working…", lets the page draw it, runs fn (may be async) and hides it again; gives a promise.
     *                        Nothing happens when the dialog has been closed or another tab was chosen in the meantime.
     *   ctx.later(fn)        runs fn a moment after the last change (for sliders); an earlier one that still waits is dropped
     *   ctx.saves(list)      the buttons to save: [{ label, title, run, off }]. run may be async; a mistake is shown in plain words
     *   ctx.fileName(what)   'eight-point-star-tile', to which the extension is added
     *   ctx.alive()          false once the dialog is closed or another tab was chosen
     *   ctx.close()          closes the dialog
     * Text goes into the page in English and is translated there; every piece needs its French and Spanish.
     * ============================================================================
     */
    const MAKE_UI = { tabs: [], chosen: '', vals: {}, adv: {}, paper: '' };
    function makeTab(def) { MAKE_UI.tabs.push(def); MAKE_UI.tabs.sort((one, two) => one.order - two.order); return def; }

    const MAKE_CSS = `
      .mku-tabs { display: flex; flex-wrap: wrap; gap: 6px; border-bottom: 1px solid rgba(212, 172, 92, 0.4); padding-bottom: 8px; }
      .mku-tabs [aria-selected="true"] { background: #e7c97c; color: #2a1b0f; border-color: #e7c97c; }
      .mku-grid { display: grid; grid-template-columns: minmax(15rem, 20rem) minmax(0, 1fr); grid-template-areas: "side view" "side foot"; grid-template-rows: auto 1fr; gap: 12px 18px; align-items: start; }
      .mku-side { grid-area: side; min-width: 0; font-size: 12px; }
      .mku-side > * + * { margin-top: 9px; }
      .mku-view { grid-area: view; min-width: 0; position: relative; }
      .mku-foot { grid-area: foot; min-width: 0; }
      .mku-canvas { display: block; width: 100%; height: min(54vh, 30rem); border-radius: 8px; border: 1px solid rgba(212, 172, 92, 0.45); }
      .mku-busy { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); padding: 7px 14px; border-radius: 8px; background: #1c120a; color: #fbeecb; border: 1px solid #e7c97c; font-size: 13px; }
      .mku-busy[hidden] { display: none; }
      .mku-result { font-size: 13px; line-height: 1.45; }
      .mku-result p + p { margin-top: 3px; }
      .mku-result .mku-warn { color: #ffb4a2; font-weight: 600; }
      .mku-result .mku-good { color: #bfe3b4; font-weight: 600; }
      .mku-saves { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
      .mku-saves button:disabled { opacity: 0.45; cursor: not-allowed; }
      @media (max-width: 767px) {
        .mku-grid { grid-template-columns: minmax(0, 1fr); grid-template-areas: "view" "side" "foot"; grid-template-rows: auto; }
        .mku-view { position: sticky; top: -16px; z-index: 3; padding: 6px 0; background: #2a1b0f; }
        .mku-canvas { height: 34vh; }
      }`;

    // A printable sheet has only the tab 3D print, and only when its things can be printed (P3D_SHEETS)
    function openMakeDialog() {
      const thing = p3dAsked || state.mode === 'paper' ? p3dThing() : null, sheet = thing && thing.sheet, tabsOf = MAKE_UI.tabs.filter(def => !sheet || def.id === 'print3d'); let first = null;
      if (sheet) first = { title: sheet.name, ops: [sheet] };
      else if (state.mode !== 'paper') { try { first = makeCapture(); } catch (err) { console.error(err); } }
      if (!first || !first.ops.length) { showToast('Open a plate, a generator or another drawing first: this makes real things from it.'); return null; }
      if (!document.getElementById('mku-css')) { const css = document.createElement('style'); css.id = 'mku-css'; css.textContent = MAKE_CSS; document.head.appendChild(css); }
      const kept = new Map([['[0,{}]', first]]);
      const once = (kind, opts, fn) => { const key = JSON.stringify([kind, opts || {}]); if (!kept.has(key)) kept.set(key, fn()); return kept.get(key); };
      const el = (tag, cls, text) => { const node = document.createElement(tag); if (cls) node.className = cls; if (text) node.textContent = text; return node; };
      let ends = null;   // what the tab on screen wants done when it is left
      return atelierDialog(sheet ? '3D print' : 'Make real things', (body, close) => {
        const intro = el('p', 'text-xs text-amber-100/85', sheet ? I18N.mark(sheet.n ? TX('No. {1}: {2}', sheet.n, TX(sheet.name)) : TX(sheet.name)) : 'From the drawing on screen, always the finished one, whatever step it shows.');
        const tabs = el('div', 'mku-tabs'), grid = el('div', 'mku-grid'), side = el('div', 'mku-side'), view = el('div', 'mku-view'), foot = el('div', 'mku-foot');
        const cv = el('canvas', 'mku-canvas'), busy = el('div', 'mku-busy', 'Working…'), result = el('div', 'mku-result'), saves = el('div', 'mku-saves');
        tabs.setAttribute('role', 'tablist'); tabs.setAttribute('aria-label', 'What to make');
        side.id = 'mku-panel'; side.setAttribute('role', 'tabpanel');
        cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Preview');
        busy.hidden = true; result.setAttribute('role', 'status');
        view.append(cv, busy); foot.append(result, saves); grid.append(side, view, foot); body.append(...(sheet ? [intro, grid] : [intro, tabs, grid]));

        let turn = 0, shown = null, timer = 0;   // turn: grows with every tab that is chosen
        const draw = () => {
          if (!shown || !cv.isConnected) return;
          const { w, h, paint, opts } = shown, dpr = Math.min(3, window.devicePixelRatio || 1), W = Math.max(40, Math.round(cv.clientWidth * dpr)), H = Math.max(40, Math.round(cv.clientHeight * dpr)), pad = Math.round((opts.pad == null ? 10 : opts.pad) * dpr);
          if (cv.width !== W) cv.width = W; if (cv.height !== H) cv.height = H;
          const c = cv.getContext('2d'), k = Math.min((W - 2 * pad) / w, (H - 2 * pad) / h), place = { w: w * k, h: h * k }; place.x = Math.round((W - place.w) / 2); place.y = Math.round((H - place.h) / 2);
          c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.setLineDash([]);
          c.fillStyle = opts.back === 'white' ? '#ffffff' : opts.back === 'none' ? '#e9e6df' : PARCHMENT; c.fillRect(0, 0, W, H);
          if (opts.back === 'none') { const q = Math.round(9 * dpr); c.fillStyle = '#d3cfc5'; for (let row = 0; row * q < H; row++) for (let col = row % 2; col * q < W; col += 2) c.fillRect(col * q, row * q, q, q); }
          c.save(); c.translate(place.x, place.y); c.scale(k, k);
          try { paint(c, k, place); } finally { c.restore(); }
        };
        const watch = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { if (!body.isConnected) { watch.disconnect(); leave(); ctlHide(); p3dAsked = null; if (sheet && (!document.activeElement || document.activeElement === document.body)) document.getElementById('paper-print3d')?.focus(); return; } draw(); }) : null;   // the dialog was closed
        if (watch) watch.observe(cv);

        const setResult = what => {
          result.innerHTML = '';
          (Array.isArray(what) ? what : [what]).filter(Boolean).forEach(one => result.appendChild(el('p', one.kind ? 'mku-' + one.kind : '', one.text || one)));
        };
        const context = def => {
          const mine = ++turn, alive = () => mine === turn && body.isConnected; let paperFn = null;
          const ctx = {
            title: first.title, alive, close, setResult,
            capture: opts => once(0, opts, () => makeCapture(opts)),
            faces: opts => once(1, opts, () => { const cap = ctx.capture((opts || {}).capture); return makeFaces(cap.lines, Object.assign({ fills: cap.fills }, opts)); }),
            groups: opts => once(2, opts, () => { const faces = ctx.faces(Object.assign({}, opts, { group: undefined })); return faces.tooMany ? faces : makeGroups(faces, (opts || {}).group); }),
            panel(params, change, host) {
              const box = host || side, vals = MAKE_UI.vals[def.id] = ctlFilled(params, MAKE_UI.vals[def.id]), was = CTL.open;
              params.forEach(p => { if (p.t === 'sel' && !p.opts.some(o => o[0] === vals[p.k])) vals[p.k] = p.def; });
              CTL.open = !!MAKE_UI.adv[def.id];
              const made = ctlPanel(box, params, { get: () => vals, set: set => { Object.assign(vals, set); if (change) change(Object.keys(set)); } });
              CTL.open = was;
              // this dialog remembers its own Advanced area, apart from the one in the side panel
              if (made.box) made.box.querySelector('summary').addEventListener('click', () => { MAKE_UI.adv[def.id] = CTL.open; CTL.open = was; });
              return vals;
            },
            show(w, h, paint, opts) { shown = { w, h, paint, opts: opts || {} }; draw(); },
            paper: () => { const key = PAPERS[MAKE_UI.paper] ? MAKE_UI.paper : defaultPaper(); return Object.assign({ key }, PAPERS[key]); },
            onPaper(fn) { paperFn = fn; },
            setBusy(on) { busy.hidden = !on; cv.setAttribute('aria-busy', String(!!on)); },
            work(fn) {
              ctx.setBusy(true);
              return new Promise(done => setTimeout(done, 40)).then(() => (alive() ? fn() : undefined)).catch(err => { console.error(err); if (alive()) setResult({ text: 'This could not be made from this drawing.', kind: 'warn' }); }).then(val => { if (alive()) ctx.setBusy(false); return val; });
            },
            later(fn) { clearTimeout(timer); timer = setTimeout(() => { if (alive()) fn(); }, 90); },
            saves(list) {
              const at = [...saves.children].indexOf(document.activeElement);
              saves.innerHTML = '';
              list.forEach(one => {
                const b = el('button', 'brass-btn px-3 py-1.5 rounded text-xs font-mono-tech', one.label); b.type = 'button'; b.disabled = !!one.off; if (one.title) b.title = one.title;
                b.addEventListener('click', async () => { try { await one.run(); } catch (err) { console.error(err); showToast('Export failed: ' + err.message); } });
                saves.appendChild(b);
              });
              if (at >= 0 && saves.children[at]) saves.children[at].focus();
            },
            fileName: what => `${String(first.title).normalize('NFD').replace(/[^\w\s-]/g, '').trim().toLowerCase().replace(/[\s_]+/g, '-').slice(0, 48) || 'drawing'}-${what}`
          };
          ctx.paperRow = () => {
            const row = el('div'), head = el('div', 'text-xs uppercase tracking-wider text-amber-300 mb-1', 'Paper');
            row.innerHTML = radioRow('mku-paper', [['a4', 'A4'], ['letter', 'US Letter']], ctx.paper().key); row.insertBefore(head, row.firstChild);
            row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'Paper');
            row.addEventListener('change', e => { MAKE_UI.paper = e.target.value; try { localStorage.setItem('atelier-paper-size', MAKE_UI.paper); } catch (err) { /* ignore */ } if (paperFn) paperFn(ctx.paper()); });
            ctlTip(row, 'The paper in your printer. It is remembered for the next time.', head);
            side.appendChild(row);
          };
          return ctx;
        };
        const leave = () => { if (ends) { const fn = ends; ends = null; try { fn(); } catch (err) { console.error(err); } } };
        const choose = (def, focus) => {
          leave(); ctlHide(); clearTimeout(timer);
          if (!sheet) MAKE_UI.chosen = def.id; shown = null; side.innerHTML = ''; saves.innerHTML = ''; setResult(''); busy.hidden = true;
          [...tabs.children].forEach(b => { const on = b.__tab === def; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; if (on) { side.setAttribute('aria-labelledby', b.id); if (focus) b.focus(); } });
          const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
          const ctx = context(def), needs = def.needs || [], start = () => { const fn = def.build(side, ctx); ends = typeof fn === 'function' ? fn : null; };
          if (needs.includes('paper')) ctx.paperRow();
          if (!needs.includes('faces')) { try { start(); } catch (err) { console.error(err); setResult({ text: 'This could not be made from this drawing.', kind: 'warn' }); } return; }
          ctx.work(() => {
            const faces = ctx.faces(def.faces || {});
            if (faces.tooMany) { setResult({ text: 'This drawing has too many lines to be taken apart. Larger tiles or fewer repeats in its settings help.', kind: 'warn' }); return; }
            if (!faces.length) { setResult({ text: 'No closed piece was found in this drawing: its lines do not shut in any area.', kind: 'warn' }); return; }
            start();
          });
        };
        tabsOf.forEach(def => {
          const b = el('button', 'brass-btn px-3 py-1.5 rounded text-xs font-mono-tech', def.name); b.type = 'button'; b.id = 'mku-tab-' + def.id; b.__tab = def;
          b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', side.id);
          b.addEventListener('click', () => choose(def));
          tabs.appendChild(b);
        });
        tabs.addEventListener('keydown', e => {
          const list = [...tabs.children], at = list.indexOf(e.target), to = { ArrowRight: at + 1, ArrowDown: at + 1, ArrowLeft: at - 1, ArrowUp: at - 1, Home: 0, End: list.length - 1 }[e.key];
          if (at < 0 || to === undefined) return;
          e.preventDefault(); e.stopPropagation(); choose(list[(to + list.length) % list.length].__tab, true);
        });
        choose(tabsOf.find(def => def.id === MAKE_UI.chosen) || tabsOf[0]);
      }, 60);
    }
