    /**
     * ============================================================================
     * PAPER MODE SCREEN, TYPED VALUES, SETTINGS FILES, UNDO/REDO, KEYBOARD
     *  - Paper & Templates mode: catalog, auto-built controls, zoom and pan
     *  - A number box beside every slider in the app, synced both ways (Guy's request)
     *  - Save / open settings as .atelier.json and autosave in the browser (R1)
     *  - Undo / redo for template settings and practice strokes, step checker (R2)
     *  - Keyboard shortcuts, labels, high contrast and larger text (R8)
     * ============================================================================
     */

    /* ---------------- choosing a template (the list itself is in library-ui.js) ---------------- */
    function selectTemplate(id) {
      state.paper.id = id;
      state.paper.pageIdx = 0;
      state.paper.zoom = 1; state.paper.panX = 0; state.paper.panY = 0;
      renderCatalogList();
      buildPaperControls();
      updateHUD();
      document.getElementById('catalog-sidebar')?.classList.add('-translate-x-full');
    }
    function stepTemplate(delta) {
      const list = libSteps();
      if (!list.length) return;
      const i = list.findIndex(t => t.id === state.paper.id);
      const next = list[(Math.max(0, i) + delta + list.length) % list.length];
      selectTemplate(next.id);
    }

    /* ---------------- template controls ---------------- */
    const COMMON_GROUPS = [
      ['Page & margins', ['page', 'orient', 'cw', 'ch', 'units', 'mt', 'mb', 'ml', 'mr']],
      ['Colours & line weight', ['ink', 'ink2', 'textCol', 'wScale', 'paper', 'fillPaper']],
      ['Header, footer & printing', ['header', 'title', 'pgLead', 'pgAbout', 'pgExample', 'footer', 'least', 'pgEnlarge', 'ruler', 'pgForms', 'copies', 'tile', 'overlap']]
    ];
    function lenToShown(mm, P) { return P.units === 'in' ? mm / IN_MM : mm; }
    function shownToLen(v, P) { return P.units === 'in' ? v * IN_MM : v; }
    function roundTo(v, step) { const d = Math.max(0, Math.min(6, Math.ceil(-Math.log10(step) + 1e-9))); return +(+v).toFixed(d); }

    let paperUndo = [], paperRedo = [], paperBurst = null;
    function snapshotVals(id) { return JSON.stringify(state.paper.vals[id] || {}); }
    function paperChange(tpl, k, v, rebuild, also) {
      if (k === 'least') { setLeast(v); updateHUD(); return; }
      // one undo entry per burst of changes to the same control
      const key = tpl.id + '|' + k;
      if (!paperBurst || paperBurst.key !== key || Date.now() - paperBurst.t > 900) {
        paperUndo.push({ id: tpl.id, vals: snapshotVals(tpl.id) });
        if (paperUndo.length > 200) paperUndo.shift();
        paperRedo = [];
      }
      paperBurst = { key, t: Date.now() };
      setPaperParam(tpl, k, v);
      if (also) Object.entries(also).forEach(([q, w]) => setPaperParam(tpl, q, w)); // a ready page (V10) fills in other settings, undone in one step
      if (also || k === 'pgExample' || k === 'copies' || k === 'page' || k === 'orient') state.paper.pageIdx = Math.min(state.paper.pageIdx, pageCount(tpl, getPaperParams(tpl)) - 1);
      if (rebuild) buildPaperControls();
      updateHUD();
    }
    function paperUndoRedo(fromStack, toStack) {
      const e = fromStack.pop();
      if (!e) { showToast('Nothing to ' + (fromStack === paperUndo ? 'undo.' : 'redo.')); return; }
      toStack.push({ id: e.id, vals: snapshotVals(e.id) });
      state.paper.vals[e.id] = JSON.parse(e.vals);
      if (state.paper.id !== e.id) { state.paper.id = e.id; renderCatalogList(); }
      paperBurst = null;
      buildPaperControls();
      updateHUD();
    }

    function makeControl(tpl, p, P) {
      const wrap = document.createElement('div');
      const v = P[p.k];
      // a setting that belongs to another choice (a province list when the US is chosen) is left out of the panel
      if (p.show && !p.show(P)) { wrap.style.display = 'none'; return wrap; }
      if (p.named) p = Object.assign({}, p, p.named(P)); // choices named to suit the grade
      if (p.type === 'len' || p.type === 'num') {
        const isLen = p.type === 'len';
        const unit = isLen ? (P.units === 'in' ? 'in' : 'mm') : (p.unit || '');
        const step = isLen ? (P.units === 'in' ? 0.01 : p.step) : p.step;
        const min = isLen ? roundTo(lenToShown(p.min, P), step) : p.min, max = isLen ? roundTo(lenToShown(p.max, P), step) : p.max;
        const shown = isLen ? roundTo(lenToShown(v, P), 0.0001) : v;
        wrap.innerHTML = `<div class="pp-label"><span>${escapeXML(p.label)}</span><span class="pp-unit">${escapeXML(unit)}</span></div>`;
        const row = document.createElement('div'); row.className = 'range-pair';
        const r = document.createElement('input'); r.type = 'range'; r.min = min; r.max = max; r.step = step; r.value = shown; r.dataset.nb = '1';
        r.setAttribute('aria-label', p.label);
        const n = document.createElement('input'); n.type = 'number'; n.className = 'num-box'; n.min = min; n.max = max; n.step = 'any'; n.value = shown;
        n.setAttribute('aria-label', `${p.label} (type a value${unit ? ' in ' + unit : ''})`);
        const commit = (val, fromBox) => {
          let x = parseFloat(val);
          if (!Number.isFinite(x)) return;
          x = Math.max(min, Math.min(max, x));
          if (p.step === 1 && !isLen) x = Math.round(x);
          if (fromBox) { r.value = x; } else n.value = roundTo(x, step);
          paperChange(tpl, p.k, isLen ? shownToLen(x, P) : x, false);
        };
        r.addEventListener('input', () => commit(r.value, false));
        n.addEventListener('change', () => { commit(n.value, true); n.value = Math.max(min, Math.min(max, parseFloat(n.value) || 0)); });
        n.addEventListener('keydown', e => { if (e.key === 'Enter') { commit(n.value, true); n.blur(); } });
        row.append(r, n);
        wrap.appendChild(row);
      } else if (p.type === 'sel') {
        wrap.innerHTML = `<div class="pp-label"><span>${escapeXML(p.label)}</span></div>`;
        const s = document.createElement('select'); s.className = 'pp-select'; s.setAttribute('aria-label', p.label);
        const words = p.dyn === 'words' && p.options.length > 40; let into = s;
        p.options.forEach(([val, label]) => {
          if (words && val !== 'custom') { const name = wordListGroup(val); if (into.label !== name) { into = [...s.children].find(x => x.label === name) || s.appendChild(Object.assign(document.createElement('optgroup'), { label: name })); } }
          const o = document.createElement('option'); o.value = val; o.textContent = label; (val === 'custom' ? s : into).appendChild(o);
        });
        s.value = v;
        // a new word list redraws the panel, so the word picker shows that list's words
        s.addEventListener('change', () => paperChange(tpl, p.k, s.value, ['units', 'page'].includes(p.k) || p.rebuild || !!p.fills || (p.k === 'list' && (tpl.params || []).some(q => q.type === 'wordpick')), p.fills ? p.fills(s.value, getPaperParams(tpl)) : null));
        wrap.appendChild(s);
      } else if (p.type === 'bool') {
        wrap.innerHTML = `<label class="pp-check"><input type="checkbox" class="accent-amber-500"${v ? ' checked' : ''}> <span>${escapeXML(p.label)}</span></label>`;
        wrap.querySelector('input').addEventListener('change', e => paperChange(tpl, p.k, e.target.checked, false));
      } else if (p.type === 'col') {
        wrap.innerHTML = `<label class="pp-colour"><input type="color" value="${escapeXML(v)}"> <span>${escapeXML(p.label)}</span></label>`;
        wrap.querySelector('input').addEventListener('input', e => paperChange(tpl, p.k, e.target.value, false));
      } else if (p.type === 'text') {
        wrap.innerHTML = `<div class="pp-label"><span>${escapeXML(p.label)}</span></div>`;
        const t = document.createElement(p.multi ? 'textarea' : 'input'); if (p.multi) { t.rows = 5; t.style.width = '100%'; t.style.resize = 'vertical'; } else t.type = 'text'; t.className = 'pp-text'; t.value = v == null ? '' : (v === p.def && !tpl.lang ? I18N.asTyped(v) : v); t.setAttribute('aria-label', p.label); // an untouched default is shown in the app's language
        t.addEventListener('input', () => paperChange(tpl, p.k, t.value, false));
        wrap.appendChild(t);
      } else if (p.type === 'photo') { // V10: a picture from this computer, kept only until the Atelier is closed
        wrap.innerHTML = `<div class="pp-label"><span>${escapeXML(p.label)}</span></div>`;
        const f = document.createElement('input'), out = document.createElement('button'), row = document.createElement('div'); f.type = 'file'; f.accept = 'image/*'; f.setAttribute('aria-label', p.label); f.style.cssText = 'font-size:11px;min-width:0;flex:1';
        out.type = 'button'; out.className = 'pp-btn'; out.textContent = TX('Remove the picture'); out.style.cssText = 'font-size:11px;padding:1px 8px;border:1px solid rgba(128,128,128,.5);border-radius:4px'; out.hidden = !PHOTO10.get(v); row.style.cssText = 'display:flex;gap:6px;align-items:center'; row.append(f, out);
        f.addEventListener('change', () => { if (f.files[0]) PHOTO10.read(f.files[0], id => (id ? paperChange(tpl, p.k, id, true) : showToast('This file could not be opened as a picture.'))); }); out.addEventListener('click', () => paperChange(tpl, p.k, '', true));
        const note = document.createElement('div'); note.style.cssText = 'font-size:11px;opacity:.75;margin-top:2px'; note.textContent = TX('The picture stays on this computer. It is not saved with your settings.'); wrap.append(row, note);
      } else if (p.type === 'wordpick') {
        // V6.1: a tick box for each word of the chosen list; the unticked words are saved (as text) in this setting
        const all = [...new Set((p.words(P) || []).map(String))], key = w => w.trim().toLocaleLowerCase();
        const off = new Set(String(v || '').split(/[,\n;]+/).map(key).filter(Boolean));
        wrap.innerHTML = `<div class="pp-label"><span>${escapeXML(p.label)}</span><span class="pp-unit"></span></div>`;
        const count = wrap.firstChild.lastChild, row = document.createElement('div'); row.style.cssText = 'display:flex;gap:6px;margin:2px 0 4px';
        const box = document.createElement('div'); box.style.cssText = 'max-height:13rem;overflow:auto;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1px 8px;font-size:12px;border:1px solid rgba(128,128,128,.35);border-radius:4px;padding:4px';
        const ticks = all.map(w => { const l = document.createElement('label'); l.style.cssText = 'display:flex;gap:4px;align-items:center;min-width:0'; const c = document.createElement('input'); c.type = 'checkbox'; c.checked = !off.has(key(w)); const s = document.createElement('span'); s.textContent = w; s.style.cssText = 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap'; l.append(c, s); box.appendChild(l); return [w, c]; });
        const save = () => { const out = ticks.filter(([, c]) => !c.checked).map(([w]) => w); count.textContent = `${all.length - out.length} / ${all.length}`; paperChange(tpl, p.k, out.join(', '), false); };
        count.textContent = `${all.length - ticks.filter(([, c]) => !c.checked).length} / ${all.length}`;
        ticks.forEach(([, c]) => c.addEventListener('change', save));
        [['All', true], ['None', false]].forEach(([lb, on]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'pp-btn'; b.textContent = TX(lb); b.style.cssText = 'font-size:11px;padding:1px 8px;border:1px solid rgba(128,128,128,.5);border-radius:4px'; b.addEventListener('click', () => { ticks.forEach(([, c]) => { c.checked = on; }); save(); }); row.appendChild(b); });
        wrap.append(row, box);
      }
      // a setting that does not apply to the current choices is greyed out and locked
      if (p.on && !p.on(P)) { wrap.classList.add('pp-off'); wrap.style.opacity = '0.38'; wrap.title = 'Not used with the current choices'; wrap.querySelectorAll('input, select').forEach(e => { e.disabled = true; }); }
      return wrap;
    }
    // V10: the sheets that do nearly the same job (twins.js), with the reason to choose each; the class or word list goes along
    function twinPanel(tpl) {
      const own = tpl.lang ? TEMPLATES.find(t => t.id === tpl.id.replace(new RegExp(`-${tpl.lang}$`), '')) || tpl : tpl, list = [];
      TWINS.forEach(([a, b, forB, forA]) => { if (a === own.n) list.push([b, forB]); else if (b === own.n) list.push([a, forA]); });
      if (!list.length) return null;
      const box = document.createElement('div'); box.className = 'twins'; const head = document.createElement('div'); head.className = 'twins-head'; head.textContent = 'See also'; box.appendChild(head);
      list.forEach(([n, why]) => {
        const base = TEMPLATES.find(t => t.n === n); if (!base) return; const to = (tpl.lang && TEMPLATES.find(t => t.id === `${base.id}-${tpl.lang}`)) || base;
        const b = document.createElement('button'); b.type = 'button'; b.className = 'twins-btn';
        const name = document.createElement('b'), text = document.createElement('span'); name.textContent = to.name; text.textContent = I18N.mark(TX('Choose it for {1}.', TX(why))); b.append(name, text);
        b.addEventListener('click', () => {
          const P = getPaperParams(tpl), take = {};
          to.params.forEach(p => { const q = p.dyn && tpl.params.find(x => x.dyn === p.dyn); if (q && p.options && (/^my:/.test(P[q.k] || '') || p.options.some(o => o[0] === P[q.k]))) { take[p.k] = P[q.k]; if (P[q.k] === 'custom' && 'words' in P && to.params.some(x => x.k === 'words')) take.words = P.words; } });
          if (Object.keys(take).length) state.paper.vals[to.id] = Object.assign({}, state.paper.vals[to.id], take);
          selectTemplate(to.id);
        });
        box.appendChild(b);
      });
      return box;
    }
    // V11.3: the links of a reference sheet (links in REF11.make), to click; those of the country chosen, or all of them
    function linkPanel(tpl) {
      const sheet = REF11.made.find(m => m.id === tpl.id); if (!sheet || !sheet.links) return null;
      const box = document.createElement('div'), where = getPaperParams(tpl).country, HEADS = { teachers: 'For teachers', heads: 'For principals and heads', families: 'For families', students: 'For students' }; box.className = 'twins';
      Object.keys(HEADS).forEach(who => {
        const list = sheet.links.filter(link => link[0] === who && (where === 'all' || link[1] === where)); if (!list.length) return;
        const head = document.createElement('div'); head.className = 'twins-head'; head.textContent = HEADS[who]; box.appendChild(head);
        list.forEach(([, , group, title, address]) => {
          const a = document.createElement('a'), name = document.createElement('b'), text = document.createElement('span'); a.className = 'twins-btn'; a.href = address;
          // i18n-skip-start
          a.target = '_blank'; a.rel = 'noopener noreferrer';
          // i18n-skip-end
          I18N.keep([title, group]); name.textContent = title; text.textContent = group; a.append(name, text); box.appendChild(a);
        });
      });
      return box;
    }
    function buildPaperControls() {
      const host = document.getElementById('paper-params');
      if (!host) return;
      const tpl = currentTemplate(), P = getPaperParams(tpl);
      const open = {};
      host.querySelectorAll('details').forEach(d => { open[d.dataset.g] = d.open; });
      host.innerHTML = '';
      // title is the English key that remembers whether the group is open; label (optional) is what is shown
      const group = (title, params, isOpen, label) => {
        const d = document.createElement('details'); d.className = 'pp-group'; d.dataset.g = title;
        d.open = open[title] != null ? open[title] : isOpen;
        const s = document.createElement('summary'); s.textContent = label || title; d.appendChild(s);
        const inner = document.createElement('div'); inner.className = 'space-y-1.5 mt-1.5';
        params.forEach(p => { const common = COMMON_PARAMS.includes(p); if (common && (p.k === 'cw' || p.k === 'ch') && P.page !== 'Custom') return; if (common && ((p.k === 'overlap' && P.tile === 'same') || (p.k === 'pgLead' && !tpl.how) || (p.k === 'pgAbout' && !tpl.about) || (p.k === 'pgExample' && !tpl.examples))) return; inner.appendChild(makeControl(tpl, p, P)); });
        d.appendChild(inner); host.appendChild(d);
      };
      // V6.1: a template with play(P) (the logic puzzles) can also be played on screen, in an overlay of its own
      if (typeof tpl.play === 'function') {
        const b = document.createElement('button');
        b.type = 'button'; b.id = 'paper-play'; b.className = 'brass-btn w-full px-3 py-1.5 mb-2 rounded font-mono-tech text-xs';
        b.textContent = 'Play on screen';
        b.addEventListener('click', () => { try { tpl.play(getPaperParams(tpl)); } catch (e) { console.error(e); } });
        host.appendChild(b);
      }
      // V11.1: what the sheet shows as a real thing for a 3D printer (P3D_SHEETS)
      if (P3D_SHEETS[p3dSheetId(tpl)]) {
        const b = document.createElement('button');
        b.type = 'button'; b.id = 'paper-print3d'; b.className = 'brass-btn w-full px-3 py-1.5 mb-2 rounded font-mono-tech text-xs';
        b.textContent = '3D print'; b.title = 'What this sheet shows as a solid body for a 3D printer, with the settings chosen here';
        b.addEventListener('click', openMakeDialog);
        host.appendChild(b);
      }
      host.appendChild(favPanelRow(tpl));
      group(`No. ${tpl.n}: ${tpl.name}`, tpl.params, true, I18N.mark(TX('No. {1}: {2}', tpl.n, TX(tpl.name))));
      COMMON_GROUPS.forEach(([title, keys]) => group(title, keys.map(k => COMMON_PARAMS.find(p => p.k === k)).filter(Boolean), false));
      let links = linkPanel(tpl); if (links) { host.appendChild(links); host.querySelectorAll('select').forEach(s => s.addEventListener('change', () => { const now = linkPanel(tpl); if (links.isConnected) links.replaceWith(now); links = now; })); }
      const twins = twinPanel(tpl); if (twins) host.appendChild(twins);
      // custom size and tile overlap appear only when they apply: rebuild on those choices
      host.querySelectorAll('select').forEach(s => s.addEventListener('change', () => { if (/^(Custom|same|A4|Letter)$/.test(s.value) || s.value === 'portrait' || s.value === 'landscape') buildPaperControls(); }));
    }

    /* ---------------- info panel, HUD, zoom and pan ---------------- */
    let lastPaperInfoHTML = '';
    function paperHUD() {
      // V8.1: a note being typed is kept when the page or template changes; the Notes button counts this template's notes
      if (noteEditor && (noteEditor.k.id !== state.paper.id || noteEditor.k.page !== state.paper.pageIdx)) commitNoteText();
      syncNotesBars();
      const tpl = currentTemplate(), P = getPaperParams(tpl), [W, H] = pageDims(P), n = pageCount(tpl, P);
      const size = P.units === 'in' ? `${+(W / IN_MM).toFixed(2)} × ${+(H / IN_MM).toFixed(2)} in` : `${+W.toFixed(1)} × ${+H.toFixed(1)} mm`;
      setText('hud-l1', 'Page:'); setText('hud-radius', `${P.page === 'Custom' ? 'Custom' : P.page} ${size}`);
      setText('hud-l2', 'Sheet:'); setText('hud-angle', `No. ${tpl.n}`);
      setText('hud-l3', 'Section:'); setText('hud-ratio', (LIB.byTpl.get(tpl.id) || { section: { name: '' } }).section.name);
      setText('hud-l4', 'Pages:'); setText('hud-symmetry', String(n));
      setText('step-badge', `TEMPLATE ${tpl.n} • PAGE ${state.paper.pageIdx + 1} OF ${n}`);
      setText('step-title', tpl.name);
      setText('paper-no-badge', `No. ${tpl.n}`);
      setText('paper-page-val', `${state.paper.pageIdx + 1} / ${n}`);
      setText('paper-zoom-val', `${Math.round(state.paper.zoom * 100)}%`);
      document.getElementById('practice-feedback')?.classList.add('hidden');
    }
    function paperAfterDraw() {
      const tpl = currentTemplate();
      // the description and the page's info are translated each on its own, then shown together as they are
      setText('step-desc', I18N.mark(`${TX(tpl.desc)} ${PAPER_INFO ? TX(PAPER_INFO) : ''}`.trim()));
      const html = `<b>${escapeXML(tpl.name)}</b><br>${escapeXML(tpl.desc)}${PAPER_INFO ? `<div class="eq mt-1">${escapeXML(PAPER_INFO)}</div>` : ''}`;
      if (html !== lastPaperInfoHTML) { const el = document.getElementById('paper-info'); if (el) el.innerHTML = html; lastPaperInfoHTML = html; }
    }
    function paperZoomAt(factor, mx, my) {
      const v1 = paperView();
      if (mx == null) { mx = state.viewW / 2; my = state.viewH / 2; }
      const px = (mx - v1.ox) / v1.k, py = (my - v1.oy) / v1.k;
      state.paper.zoom = Math.max(0.2, Math.min(40, state.paper.zoom * factor));
      state.paper.panX = 0; state.paper.panY = 0;
      const v0 = paperView();
      state.paper.panX = mx - px * v0.k - v0.ox;
      state.paper.panY = my - py * v0.k - v0.oy;
      paperHUD();
    }
    function paperFit() { state.paper.zoom = 1; state.paper.panX = 0; state.paper.panY = 0; paperHUD(); }
    function paperPage(delta) {
      const tpl = currentTemplate(), n = pageCount(tpl, getPaperParams(tpl));
      state.paper.pageIdx = Math.max(0, Math.min(n - 1, state.paper.pageIdx + delta));
      updateHUD();
    }
    let paperDrag = null;
    canvas?.addEventListener('wheel', e => {
      if (state.mode !== 'paper') return;
      e.preventDefault();
      const rect = wrapper.getBoundingClientRect();
      paperZoomAt(Math.exp(-e.deltaY * 0.0015), e.clientX - rect.left, e.clientY - rect.top);
    }, { passive: false });
    canvas?.addEventListener('pointerdown', e => {
      if (state.mode !== 'paper') return;
      paperDrag = { x: e.clientX, y: e.clientY, px: state.paper.panX, py: state.paper.panY };
      canvas.setPointerCapture?.(e.pointerId);
      canvas.style.cursor = 'grabbing';
    });
    canvas?.addEventListener('pointermove', e => {
      if (state.mode !== 'paper' || !paperDrag) return;
      state.paper.panX = paperDrag.px + e.clientX - paperDrag.x;
      state.paper.panY = paperDrag.py + e.clientY - paperDrag.y;
    });
    const endPaperDrag = () => { if (paperDrag) { paperDrag = null; canvas.style.cursor = state.mode === 'paper' ? 'grab' : ''; } };
    canvas?.addEventListener('pointerup', endPaperDrag);
    canvas?.addEventListener('pointercancel', endPaperDrag);

    document.getElementById('paper-zoom-in')?.addEventListener('click', () => paperZoomAt(1.25));
    document.getElementById('paper-zoom-out')?.addEventListener('click', () => paperZoomAt(0.8));
    document.getElementById('paper-zoom-fit')?.addEventListener('click', paperFit);
    document.getElementById('paper-page-prev')?.addEventListener('click', () => paperPage(-1));
    document.getElementById('paper-page-next')?.addEventListener('click', () => paperPage(1));
    document.getElementById('paper-undo')?.addEventListener('click', () => paperUndoRedo(paperUndo, paperRedo));
    document.getElementById('paper-redo')?.addEventListener('click', () => paperUndoRedo(paperRedo, paperUndo));
    document.getElementById('paper-reset')?.addEventListener('click', () => {
      const tpl = currentTemplate();
      paperUndo.push({ id: tpl.id, vals: snapshotVals(tpl.id) }); paperRedo = []; paperBurst = null;
      delete state.paper.vals[tpl.id];
      buildPaperControls(); updateHUD();
      showToast('Template settings reset. Undo (Ctrl+Z) brings them back.');
    });

    // Called by setStudioMode
    function applyPaperModeUI(on) {
      const ids = ['paper-controls-panel', 'btn-braille'];
      ids.forEach(id => document.getElementById(id)?.classList.toggle('hidden', !on));
      ['drafting-panel', 'ink-panel', 'tessellation-panel'].forEach(id => document.getElementById(id)?.classList.toggle('hidden', on));
      ['btn-play-pause', 'btn-complete-all', 'btn-make'].forEach(id => document.getElementById(id)?.classList.toggle('hidden', on));
      if (canvas) canvas.style.cursor = on ? 'grab' : '';
      syncNotesBars();   // V8.1: the notes toolbar shows in Paper & Templates only
      if (!on) { setText('hud-l1', 'Scale:'); setText('hud-l2', 'Angle/δ:'); setText('hud-l3', 'Metric/Ratio:'); setText('hud-l4', 'Mode Info:'); return; }
      buildPaperControls();
    }

    /* ---------------- typed values beside every slider (Guy's request) ---------------- */
    const NUMBER_PAIRS = [];
    function attachNumberBoxes(root) {
      (root || document).querySelectorAll('input[type="range"]').forEach(r => {
        if (r.dataset.nb) return;
        r.dataset.nb = '1';
        const n = document.createElement('input');
        n.type = 'number'; n.className = 'num-box'; n.min = r.min; n.max = r.max; n.step = 'any'; n.value = r.value;
        const label = r.getAttribute('aria-label') || r.title || (r.id || 'value').replace(/[-_]/g, ' ').replace(/ slider$/, '');
        n.setAttribute('aria-label', `${label}: type an exact value`);
        if (!r.getAttribute('aria-label')) r.setAttribute('aria-label', label);
        const pair = document.createElement('div'); pair.className = 'range-pair';
        r.parentNode.insertBefore(pair, r);
        pair.append(r, n);
        const push = () => {
          let x = parseFloat(n.value);
          if (!Number.isFinite(x)) { n.value = r.value; return; }
          const lo = parseFloat(r.min), hi = parseFloat(r.max);
          if (Number.isFinite(lo)) x = Math.max(lo, x);
          if (Number.isFinite(hi)) x = Math.min(hi, x);
          n.value = x;
          r.value = String(x);
          // the app's handlers read e.target.value: give them the exact typed number, not the slider's rounded one
          Object.defineProperty(r, 'value', { configurable: true, get: () => String(x), set: () => {} });
          try { r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); }
          finally { delete r.value; }
          n.dataset.typed = String(x);
        };
        n.addEventListener('change', push);
        n.addEventListener('keydown', e => { if (e.key === 'Enter') { push(); n.blur(); } });
        r.addEventListener('input', () => { delete n.dataset.typed; n.value = r.value; });
        NUMBER_PAIRS.push([r, n]);
      });
    }
    function syncNumberBoxes() {
      for (const [r, n] of NUMBER_PAIRS) {
        if (document.activeElement === n) continue;
        if (n.dataset.typed && Math.abs(parseFloat(n.dataset.typed) - parseFloat(r.value)) <= (parseFloat(r.step) || 1) / 2 + 1e-9) continue;
        if (n.value !== r.value) { n.value = r.value; delete n.dataset.typed; }
        if (n.disabled !== r.disabled) n.disabled = r.disabled;
      }
    }

    /* ---------------- settings files and autosave (R1) ---------------- */
    const TRANSIENT_KEYS = new Set(['lastFrameTime', 'isPlaying', 'pointerPos', 'pointerPx', 'snappedVertex', 'dragStart', 'draggingHandle', 'viewW', 'viewH', 'pxPerMM', 'plateZoom', 'platePanX', 'platePanY', 'lib']);
    function settingsSnapshot() {
      const st = JSON.parse(JSON.stringify(state, (k, v) => (TRANSIENT_KEYS.has(k) ? undefined : v)));
      const controls = {};
      document.querySelectorAll('aside input[id], aside select[id], #catalog-sidebar input[id], #practice-toolbar input[id]').forEach(el => {
        if (el.type === 'file' || el.closest('#paper-params, #lib-filter')) return;
        controls[el.id] = el.type === 'checkbox' ? el.checked : el.value;
      });
      return { app: "Guy's Atelier", format: 1, version: APP_VERSION, saved: new Date().toISOString(), lang: I18N.menu, state: st, controls };
    }
    function deepAssign(target, src) {
      Object.keys(src || {}).forEach(k => {
        if (TRANSIENT_KEYS.has(k) || !(k in target)) return;
        const v = src[k];
        if (v && typeof v === 'object' && !Array.isArray(v) && target[k] && typeof target[k] === 'object' && !Array.isArray(target[k])) deepAssign(target[k], v);
        else target[k] = v;
      });
    }
    function applySettings(data) {
      if (!data || !data.state) throw new Error('This file has no Atelier settings in it.');
      upgradeSettings(data);
      if (data.lang && data.lang !== I18N.menu) setAppLang(data.lang);
      // 1. controls first, through their own handlers, so dependent state is rebuilt the same way as by hand
      Object.entries(data.controls || {}).forEach(([id, val]) => {
        const el = document.getElementById(id);
        if (!el) return;
        if (el.type === 'checkbox') { if (el.checked !== !!val) { el.checked = !!val; el.dispatchEvent(new Event('change', { bubbles: true })); } }
        else if (el.value !== String(val)) { el.value = String(val); el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })); }
      });
      // 2. then the saved state itself (covers buttons, steps, lists and paper templates)
      const mode = data.state.mode || 'guided';
      deepAssign(state, data.state);
      if (!PATTERNS[state.patternIndex]) state.patternIndex = 0;
      if (!TEMPLATES.some(t => t.id === state.paper.id)) state.paper.id = TEMPLATES[0].id;
      selectPattern(state.patternIndex);   // resets the plate's own fields and lists
      deepAssign(state, data.state);       // then puts the saved plate fields back
      // V8: each template's own settings, including templates not yet opened in this visit (deepAssign keeps only known keys)
      const sv = data.state.paper && data.state.paper.vals;
      if (sv && typeof sv === 'object') Object.keys(sv).forEach(id => { if (sv[id] && typeof sv[id] === 'object') state.paper.vals[id] = JSON.parse(JSON.stringify(sv[id])); });
      if (!PATTERNS[state.patternIndex]) state.patternIndex = 0;
      rebuildGeometry();
      renderVariationButtons();
      document.querySelectorAll('.ink-btn').forEach(b => b.classList.toggle('active', b.dataset.ink === state.inkColor));
      document.querySelectorAll('.illum-btn').forEach(b => b.classList.toggle('active', b.dataset.illum === state.illumination));
      document.querySelectorAll('.tile-btn').forEach(b => b.classList.toggle('active', parseInt(b.dataset.tile, 10) === state.tileCount));
      setStudioMode(mode === 'practice' ? 'practice' : mode);
      syncNumberBoxes();
      ctlSyncFixed();
    }
    function saveSettingsFile() {
      const data = settingsSnapshot();
      data.lists = listsInVals(state.paper.vals || {});
      const name = state.mode === 'paper' ? `paper-${currentTemplate().id}` : state.mode;
      triggerBlobDownload(new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' }), `atelier-${name}-${data.saved.slice(0, 10)}.atelier.json`);
      showToast('Saved every setting to a .atelier.json file. Open it later to carry on exactly here.');
    }
    document.getElementById('btn-save-settings')?.addEventListener('click', saveSettingsFile);
    document.getElementById('btn-open-settings')?.addEventListener('click', () => document.getElementById('open-settings-file')?.click());
    document.getElementById('open-settings-file')?.addEventListener('change', e => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      if (/\.(pdf|svg|ai)$/i.test(f.name)) { setupFromFile(f, true).finally(() => { e.target.value = ''; }); return; }
      const rd = new FileReader();
      rd.onload = () => {
        try { const data = JSON.parse(rd.result); if (data && data.lists && data.state && data.state.paper) remapListsInVals(data.state.paper.vals, data.lists); applySettings(data); libReveal(); showToast(`Opened ${f.name}.`); }
        catch (err) { console.error(err); showToast('Could not open that file: ' + err.message); }
        e.target.value = '';
      };
      rd.readAsText(f);
    });
    const AUTOSAVE_KEY = 'atelier-v3-autosave';
    let autosaveTimer = 0;
    function scheduleAutosave() {
      clearTimeout(autosaveTimer);
      autosaveTimer = setTimeout(() => { try { localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(settingsSnapshot())); } catch (e) { /* storage full or blocked */ } }, 1200);
    }
    function restoreAutosave() {
      let raw = null;
      try { raw = localStorage.getItem(AUTOSAVE_KEY); } catch (e) { return; }
      if (!raw || /[?&]fresh\b/.test(location.search || '')) return;
      try { applySettings(JSON.parse(raw)); LIB_UI.opened = true; showToast('Welcome back: your last session was restored. (Add ?fresh to the address to start clean.)'); }
      catch (err) { console.error('Autosave could not be restored', err); try { localStorage.removeItem(AUTOSAVE_KEY); } catch (e) { /* ignore */ } }
    }

    /* ---------------- practice: redo and the step checker (R2) ---------------- */
    let strokeRedo = [];
    function practiceUndo() { praUndo(); }   // V11: v11-ui-steps-practice.js
    function practiceRedo() { praRedo(); }
    document.getElementById('tool-redo')?.addEventListener('click', practiceRedo);
    // Compares the user's strokes with the lines and circles of the current step (tolerance in mm)
    function checkPracticeStep(tol) {
      tol = tol || 1.5;
      if (!currentGeom) return null;
      const items = [...(currentGeom.guides || []), ...(currentGeom.primary || [])].filter(it => it.step === state.currentStep && (it.type === 'line' || it.type === 'circle') && !it.faint);
      if (!items.length) return null;
      const strokes = state.userStrokes;
      const hit = it => strokes.some(s => {
        if (it.type === 'circle') return s.type === 'circle' && Math.hypot(s.cx - (it.cx || 0), s.cy - (it.cy || 0)) < tol && Math.abs(s.r - it.r) < tol;
        if (s.type !== 'line') return false;
        const dx = s.x2 - s.x1, dy = s.y2 - s.y1, L = Math.hypot(dx, dy);
        if (L < 1e-6) return false;
        const off = (x, y) => Math.abs((x - s.x1) * dy - (y - s.y1) * dx) / L;
        if (off(it.x1, it.y1) > tol || off(it.x2, it.y2) > tol) return false;
        const t = (x, y) => ((x - s.x1) * dx + (y - s.y1) * dy) / (L * L);
        const a = Math.min(t(it.x1, it.y1), t(it.x2, it.y2)), b = Math.max(t(it.x1, it.y1), t(it.x2, it.y2));
        const ov = Math.min(1, b) - Math.max(0, a), need = (b - a) * 0.6;
        return ov >= need - tol / L;
      });
      const done = items.filter(hit).length;
      return { done, total: items.length };
    }
    function practiceFeedbackText() {
      const r = checkPracticeStep();
      if (!r || state.sandboxMode) return '';
      return r.done >= r.total ? ` ✓ Step ${state.currentStep + 1} matched: all ${r.total} construction ${r.total === 1 ? 'line' : 'lines'} drawn. Go on to the next step (→).`
        : ` Step check: ${r.done} of ${r.total} lines and circles of this step drawn so far (within 1.5 mm).`;
    }

    /* ---------------- keyboard, labels, contrast (R8) ---------------- */
    const SHORTCUTS = [
      ['← / →', 'Previous / next step of a drawing, or previous / next sheet'],
      ['Space', 'Animate or pause the steps'],
      ['Page Up / Page Down', 'Previous / next page of a sheet'],
      ['+ / − / 0', 'Zoom in, zoom out, fit (plates and sheets); the mouse wheel zooms too'],
      ['1 – 4', 'The shelves of the library: School, Art & craft, Patterns, Paper & everyday'],
      ['5', 'Figure Studio: heads, bodies, hands and feet'],
      ['/', 'Search the library'],
      ['Ctrl+Z / Ctrl+Y', 'Undo / redo (template settings or practice strokes)'],
      ['Ctrl+S / Ctrl+O', 'Save settings / open settings'],
      ['?', 'This help']
    ];
    function setA11y(key, on) {
      document.body.classList.toggle(key, on);
      try { localStorage.setItem('atelier-a11y-' + key, on ? '1' : '0'); } catch (e) { /* ignore */ }
    }
    function showAccessPanel() {
      if (document.getElementById('access-modal')) return;
      const back = document.createElement('div');
      back.className = 'modal-back'; back.id = 'access-modal';
      back.innerHTML = `<div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="access-title">
        <h2 id="access-title">Keyboard shortcuts and display</h2>
        <table>${SHORTCUTS.map(([k, d]) => `<tr><td><kbd>${k}</kbd></td><td>${d}</td></tr>`).join('')}</table>
        <label class="pp-check"><input type="checkbox" id="a11y-hc"${document.body.classList.contains('hc') ? ' checked' : ''}> High contrast</label>
        <label class="pp-check mt-1"><input type="checkbox" id="a11y-big"${document.body.classList.contains('big') ? ' checked' : ''}> Larger text</label>
        <p class="mt-2 text-xs">Every slider has a box beside it: type an exact number and press Enter.</p>
        <div class="mt-3 text-right"><button id="access-close" class="brass-btn px-3 py-1 rounded font-mono-tech text-xs">Close</button></div>
      </div>`;
      document.body.appendChild(back);
      const close = () => back.remove();
      back.addEventListener('click', e => { if (e.target === back) close(); });
      back.querySelector('#access-close').addEventListener('click', close);
      back.querySelector('#a11y-hc').addEventListener('change', e => setA11y('hc', e.target.checked));
      back.querySelector('#a11y-big').addEventListener('change', e => setA11y('big', e.target.checked));
      back.querySelector('#access-close').focus();
    }
    document.getElementById('btn-access')?.addEventListener('click', showAccessPanel);
    function labelControls() {
      document.querySelectorAll('button').forEach(b => {
        if (b.getAttribute('aria-label')) return;
        const txt = (b.textContent || '').trim();
        if (b.title && (!txt || txt.length <= 2 || /^[^A-Za-z]+$/.test(txt))) b.setAttribute('aria-label', b.title);
      });
      document.querySelectorAll('select:not([aria-label]), input:not([aria-label])').forEach(el => {
        const lab = el.closest('div')?.querySelector('label, span');
        const t = (lab && lab.textContent.trim()) || el.title || el.placeholder || (el.id || '').replace(/[-_]/g, ' ');
        if (t) el.setAttribute('aria-label', t.replace(/:$/, ''));
      });
    }
    document.addEventListener('keydown', e => {
      const tag = (e.target && e.target.tagName) || '';
      const typing = /INPUT|SELECT|TEXTAREA/.test(tag) && e.target.type !== 'checkbox' && e.target.type !== 'range';
      const mod = e.ctrlKey || e.metaKey;
      if (mod && !e.altKey) {
        const k = e.key.toLowerCase();
        if (k === 's') { e.preventDefault(); saveSettingsFile(); return; }
        if (k === 'o') { e.preventDefault(); document.getElementById('open-settings-file')?.click(); return; }
        if (typing) return;
        if (k === 'z' || k === 'y') {
          const redo = k === 'y' || e.shiftKey;
          e.preventDefault();
          if (state.mode === 'paper') paperUndoRedo(redo ? paperRedo : paperUndo, redo ? paperUndo : paperRedo);
          else if (state.mode === 'practice') (redo ? practiceRedo : practiceUndo)();
          return;
        }
        return;
      }
      if (typing || e.altKey) return;
      if (document.getElementById('access-modal')) { if (e.key === 'Escape') document.getElementById('access-modal').remove(); return; }
      const click = id => document.getElementById(id)?.click();
      switch (e.key) {
        case 'ArrowLeft': if (e.target.type === 'range') return; e.preventDefault(); state.mode === 'paper' ? stepTemplate(-1) : click('btn-prev-step'); break;
        case 'ArrowRight': if (e.target.type === 'range') return; e.preventDefault(); state.mode === 'paper' ? stepTemplate(1) : click('btn-next-step'); break;
        case ' ': if (tag === 'BUTTON') return; e.preventDefault(); if (state.mode !== 'paper') click('btn-play-pause'); break;
        case 'PageUp': if (state.mode === 'paper') { e.preventDefault(); paperPage(-1); } break;
        case 'PageDown': if (state.mode === 'paper') { e.preventDefault(); paperPage(1); } break;
        case '+': case '=': if (state.mode === 'paper') paperZoomAt(1.25); else if (state.mode === 'guided' || state.mode === 'practice') plateZoomAt(1.25); break;
        case '-': case '_': if (state.mode === 'paper') paperZoomAt(0.8); else if (state.mode === 'guided' || state.mode === 'practice') plateZoomAt(0.8); break;
        case '0': if (state.mode === 'paper') paperFit(); else if (state.mode === 'guided' || state.mode === 'practice') fitPlate(false); break;
        case '1': case '2': case '3': case '4': openShelf(LIB.shelves[+e.key - 1].id); break;
        case '5': openFigureStudio(); break;
        case '/': e.preventDefault(); document.getElementById('catalog-sidebar')?.classList.remove('-translate-x-full'); document.getElementById('lib-search')?.focus(); break;
        case '?': showAccessPanel(); break;
        default: break;
      }
    });

    /* ---------------- language (v5.0): English, Quebec French, Latin American Spanish ---------------- */
    function setAppLang(l) {
      I18N.setLang(l);
      const sel = document.getElementById('lang-select'); if (sel && sel.value !== I18N.menu) sel.value = I18N.menu;
    }
    // everything built from code in the old language is built again
    I18N.onChange(() => {
      // the plate's step text is rebuilt too: it holds words made in the language (ordinals, number words)
      try { renderCatalogList(); if (state.mode === 'paper') buildPaperControls(); else if (typeof rebuildGeometry === 'function') rebuildGeometry(); updateHUD(); } catch (e) { console.error(e); }
      scheduleAutosave();
    });
    document.getElementById('lang-select')?.addEventListener('change', e => setAppLang(e.target.value));
    I18N.start();
    { const sel = document.getElementById('lang-select'); if (sel) sel.value = I18N.menu; }

    // Runs once, from initAtelier
    function initV3Features() {
      try { if (localStorage.getItem('atelier-a11y-hc') === '1') document.body.classList.add('hc'); if (localStorage.getItem('atelier-a11y-big') === '1') document.body.classList.add('big'); } catch (e) { /* ignore */ }
      attachNumberBoxes(document);
      labelControls();
      ctlFixedPanels();
      restoreAutosave();
    }
