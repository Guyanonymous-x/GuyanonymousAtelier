    /**
     * ============================================================================
     * V11 BASE: the places where the new tools plug in, so that each lives in its own file.
     *
     * 1. EFFECTS: fxStage({ id, name, order, params, tip, run(ops, P, info) })
     *    A finished drawing (plate, generator or Lissajous figure) is recorded in mm from its centre (y down), goes through the effects
     *    that are switched on, in order, and is then put on the screen, the PDF, the SVG, a tile, a craft version...: they all see it.
     *    - run gets the recorded ops (as makeCapture has them, see make.js) and gives back new ops. It never changes the ops it got.
     *    - P: the settings, declared with gR, gS, gB, gT, gD as for a generator, each with a tip. They are saved, shared and restored.
     *    - info: { mode, last (the finished drawing, not a step on the way), exporting, clip, isGuide(op), R, scale (px per mm at which it was recorded) }
     *    - info.screen: true for the page itself. An effect that sets info.wait = true is not ready: it draws again later
     *    - FX.shown.push(fn): fn(info) runs each time the page shows a drawing with effects, also when it was remembered
     *    - state.fx[id] = { on, ...settings }; fxSet(id, { key: value }) changes them and draws again
     *    - order: 10 what is drawn (layers, mixing), 30 its form (bend, change across the page, fit a shape), 50 colour, 70 bands and textures
     *    Practice mode, perspective and paper have no effects.
     *
     * 2. THE POINTER: def.pointer of a generator, or canvasTool({...}) for anything else
     *    def.pointer = { down(p, P, ev), move(p, P, ev), up(p, P, ev), hover(p, P, ev), overlay(h, P, view), cursor }
     *    canvasTool({ id, active(), down(p, ev, view), move, up, hover, overlay(c, view), cursor })
     *    - p = [x, y] in mm from the centre of the drawing, its size and turn taken off
     *    - down returns true when it takes the pointer: nothing else then sees it, and move and up follow
     *    - overlay draws handles on the screen only, never in a file. h is the drawing helper of gen-ext.js; c the canvas, moved to the centre
     *    - a generator changes its settings with gxSet(id, { key: value })
     *
     * 3. A BUTTON beside "Make...": toolButton({ id, label, title, modes: ['guided', ...], run })
     *
     * 4. SETTINGS THAT ARE NOT A NUMBER OR A CHOICE (drawn strokes, placed tiles): gD(key, standard) in the params of a generator or an
     *    effect. The value is a string or an array, and is always replaced as a whole, never changed in place: the standard is shared.
     *    It travels in share links, so keep it short (round to 0.1 mm).
     *
     * 5. THE LIBRARY: a generator says where it stands with lib: 'the name of a group in library.js'.
     * ============================================================================
     */
    const FX = { stages: [], busy: 0, cache: [], tools: [], buttons: [], drag: null, sync: [], shown: [], modes: ['guided', 'generators', 'lissajous'] };
    state.fx = {};

    /* ---------------- effects ---------------- */
    function fxStage(def) {
      FX.stages.push(def);
      FX.stages.sort((a, b) => (a.order || 50) - (b.order || 50));
      state.fx[def.id] = Object.assign({ on: false }, ctlDefaults(def.params || []));
      return def;
    }
    const fxParams = id => { const def = FX.stages.find(s => s.id === id); return Object.assign({ on: false }, ctlFilled(def.params || [], state.fx[id])); };
    // From an old file, or a link that names only what was changed: the rest at the standard values, and switched off
    function fxFill(fx) { const from = fx && typeof fx === 'object' ? fx : {}, out = {}; FX.stages.forEach(s => { out[s.id] = Object.assign({ on: false }, ctlFilled(s.params || [], from[s.id])); }); return out; }
    // Only the effects that are on, and what differs from the standard (for share links), or null
    function fxChanged() { const out = {}; FX.stages.forEach(s => { if (state.fx[s.id] && state.fx[s.id].on) out[s.id] = Object.assign({ on: true }, ctlChanged(s.params || [], state.fx[s.id]) || {}); }); return Object.keys(out).length ? out : null; }
    function fxSet(id, vals) { state.fx[id] = Object.assign({}, state.fx[id], vals); fxSync(); updateHUD(); requestRedraw(); }
    function fxSync() { FX.sync.forEach(fn => fn()); }
    // Asked at the start of each drawing function: are there effects to go through?
    const fxWanted = () => !FX.busy && FX.modes.includes(state.mode) && FX.stages.some(s => state.fx[s.id] && state.fx[s.id].on);
    // Draws without effects while fn runs (small pictures, a part of a layer)
    function fxWithout(fn) { FX.busy++; try { return fn(); } finally { FX.busy--; } }
    // draw(rec, scale) puts the drawing with its centre at 0,0 on a recorder; the result goes to c
    function fxRender(c, cx, cy, scale, exporting, draw) {
      const key = gxAnimating() || (state.mode === 'lissajous' && state.lissajous.drift) ? '' : JSON.stringify(state, (k, v) => (TRANSIENT_KEYS.has(k) || k === 'paper' ? undefined : v)) + scale + !!exporting;
      let hit = key && FX.cache.find(e => e.key === key && e.geom === currentGeom);
      if (!hit) {
        const rec = new VectorRecorder(), guides = mkGuideColours();
        fxWithout(() => draw(rec, scale));
        const isGuide = op => !!op.s && (op.t === 'stroke' || op.t === 'fill') && guides.some(g => Math.abs(g.r - op.s.r) < 0.5 && Math.abs(g.g - op.s.g) < 0.5 && Math.abs(g.b - op.s.b) < 0.5);
        const plate = state.mode === 'guided', step = plate ? state.currentStep : state.mode === 'generators' ? state.generators.stepIndex : state.lissajous.stepIndex;
        const info = { mode: state.mode, last: step >= (plate ? (currentPattern().steps || []).length - 1 : 4), exporting: !!exporting, clip: plate && currentGeom ? currentGeom.clip : null, isGuide, R: state.baseRadiusMM || 45, scale, screen: c === ctx };
        let ops = rec.ops.map(op => mkMoveOp(op, 1 / scale, 0, 0));
        FX.stages.forEach(s => {
          if (!state.fx[s.id] || !state.fx[s.id].on) return;
          try { ops = fxWithout(() => s.run(ops, fxParams(s.id), info)) || ops; } catch (e) { console.error('effect', s.id, e); }
        });
        hit = { key, geom: currentGeom, ops, info };
        if (key && !info.wait) { FX.cache.unshift(hit); FX.cache.length = Math.min(FX.cache.length, 3); }
      }
      makeReplay(hit.ops, c, scale, cx, cy);
      if (c === ctx) FX.shown.forEach(fn => fn(hit.info));
    }
    function fxPanel() {
      const by = document.getElementById('ink-panel');
      if (!FX.stages.length || !by || !by.parentNode || document.getElementById('fx-panel')) return;
      const box = document.createElement('section'); box.id = 'fx-panel'; box.className = 'space-y-2 border-b border-amber-500/20 pb-3';
      const head = document.createElement('h2'); head.className = 'font-display text-xs tracking-wider uppercase text-amber-300'; head.textContent = 'Effects'; head.title = 'Changes to the finished drawing. They stay on for the next drawing, until you switch them off.';
      box.appendChild(head);
      FX.stages.forEach(s => {
        if (s.hidden) return;
        const part = document.createElement('details'); part.className = 'ctl-adv';
        const sum = document.createElement('summary'); sum.textContent = s.name; if (s.tip) sum.title = s.tip;
        const body = document.createElement('div'); body.className = 'ctl-adv-body space-y-2';
        part.append(sum, body); box.appendChild(part);
        const params = [gB('on', 'Use this effect', false, { tip: s.tip || 'Switches this effect on or off.' })].concat(s.params || []);
        const panel = ctlPanel(body, params, { get: () => fxParams(s.id), set: o => { state.fx[s.id] = Object.assign({}, state.fx[s.id], o); updateHUD(); requestRedraw(); } });
        body.querySelectorAll('input[type="range"]').forEach(r => { r.dataset.nb = '1'; });   // they have a number box: attachNumberBoxes must not add a second one
        if (s.panel) s.panel(body);          // more than settings: a list, buttons. It may use FX.sync to follow changes from elsewhere
        const show = () => { panel.sync(); part.classList.toggle('fx-on', !!state.fx[s.id].on); };
        FX.sync.push(show); body.addEventListener('change', show); show();
      });
      by.parentNode.insertBefore(box, by);
      CTL_FIXED.fx = { sync: fxSync };
    }

    /* ---------------- the pointer on the drawing ---------------- */
    function canvasTool(tool) { FX.tools.unshift(tool); return tool; }
    function gxSet(id, vals) { state.generators.ext[id] = Object.assign({}, state.generators.ext[id], vals); gxBuildPanel(); updateHUD(); requestRedraw(); }
    // Where the drawing stands on the screen: its centre, px per mm, and its turn in radians. null with more than one copy, or no drawing
    function drawingView() {
      const mid = { cx: state.viewW / 2, cy: Math.max(70, (state.viewH - 54) / 2), scale: state.pxPerMM, turn: 0 };
      if (state.mode === 'guided' || state.mode === 'practice') return state.compare && state.compare.on ? null : Object.assign(mid, plateView());
      if (state.mode !== 'generators' && state.mode !== 'lissajous') return null;
      if (state.tileCount !== 1) return null;
      if (state.mode === 'generators') { const id = state.generators.activeId, P = GX[id] ? gxParams(id) : classicAdv(id); mid.scale *= (P._s || 100) / 100; mid.turn = (P._t || 0) * DEG; }
      return mid;
    }
    function drawingPoint(ev, view) {
      const px = pointerPx(ev), x = (px.x - view.cx) / view.scale, y = (px.y - view.cy) / view.scale, co = Math.cos(-view.turn), si = Math.sin(-view.turn);
      return [x * co - y * si, x * si + y * co];
    }
    // The generator on screen, when it wants the pointer
    canvasTool({
      id: 'generator', active: () => state.mode === 'generators' && !!(GX[state.generators.activeId] || {}).pointer,
      own: () => GX[state.generators.activeId].pointer,
      down(p, ev) { const o = this.own(); return !!(o.down && o.down(p, gxParams(state.generators.activeId), ev)); },
      move(p, ev) { const o = this.own(); if (o.move) o.move(p, gxParams(state.generators.activeId), ev); },
      up(p, ev) { const o = this.own(); if (o.up) o.up(p, gxParams(state.generators.activeId), ev); },
      hover(p, ev) { const o = this.own(); if (o.hover) o.hover(p, gxParams(state.generators.activeId), ev); },
      overlay(c, view) { const o = this.own(); if (o.overlay) { const h = gxHelpers(c, view.scale, state.generators.stepIndex); h.R = state.baseRadiusMM || 45; o.overlay(h, gxParams(state.generators.activeId), view); } },
      get cursor() { return this.own().cursor; }
    });
    const toolsOn = () => FX.tools.filter(t => t.active());
    // Called by drawScene after the drawing, for the screen only
    function toolsOverlay(c) {
      const view = drawingView();
      if (!view) return;
      toolsOn().forEach(t => {
        if (!t.overlay) return;
        c.save(); c.translate(view.cx, view.cy); c.rotate(view.turn);
        try { t.overlay(c, view); } catch (e) { console.error('tool', t.id, e); }
        c.restore();
      });
    }
    function toolsPointer() {
      if (!canvas) return;
      const stop = ev => { ev.stopImmediatePropagation(); ev.preventDefault(); };
      canvas.addEventListener('pointerdown', ev => {
        const view = drawingView();
        if (!view || ev.button > 0) return;
        const p = drawingPoint(ev, view), tool = toolsOn().find(t => t.down && t.down(p, ev, view));
        if (!tool) return;
        FX.drag = { tool, id: ev.pointerId };
        if (canvas.setPointerCapture) canvas.setPointerCapture(ev.pointerId);
        stop(ev); requestRedraw();
      }, true);
      canvas.addEventListener('pointermove', ev => {
        const view = drawingView();
        if (!view) return;
        const p = drawingPoint(ev, view);
        if (FX.drag) { if (FX.drag.id !== ev.pointerId) return; if (FX.drag.tool.move) FX.drag.tool.move(p, ev, view); stop(ev); requestRedraw(); return; }
        const on = toolsOn();
        on.forEach(t => { if (t.hover) t.hover(p, ev, view); });
        if (on.length) { const look = on.map(t => (typeof t.cursor === 'function' ? t.cursor(p, view) : t.cursor)).find(Boolean); canvas.style.cursor = look || ''; canvas.style.touchAction = look ? 'none' : ''; }
      }, true);
      const end = ev => {
        if (!FX.drag || FX.drag.id !== ev.pointerId) return;
        const view = drawingView(), tool = FX.drag.tool; FX.drag = null;
        if (view && tool.up) tool.up(drawingPoint(ev, view), ev, view);
        stop(ev); requestRedraw();
      };
      canvas.addEventListener('pointerup', end, true);
      canvas.addEventListener('pointercancel', end, true);
      // a finger must not scroll the page away while a tool wants it
      canvas.addEventListener('touchstart', ev => { if (toolsOn().some(t => t.cursor) && ev.cancelable && drawingView()) ev.preventDefault(); }, { passive: false });
    }

    /* ---------------- buttons, and what follows a change of mode ---------------- */
    function toolButton(def) { FX.buttons.push(def); return def; }
    function v11Buttons() {
      let after = document.getElementById('draw-tools');
      if (!after || !after.parentNode) return;
      // undoing first, then changing, then knowing more
      const order = ['btn-xpl-undo', 'btn-xpl-redo', 'btn-xpl-history', 'btn-xpl-surprise', 'btn-xpl-variations', 'btn-handles', 'btn-colour', 'btn-exact', 'btn-history', 'btn-gridfind'], rank = def => (order.indexOf(def.id) + 1 || 99);
      FX.buttons.slice().sort((a, b) => rank(a) - rank(b)).forEach(def => {
        const b = document.createElement('button'); b.type = 'button'; b.id = def.id; b.className = 'brass-btn px-2.5 py-1 rounded text-xs font-mono-tech'; b.textContent = def.label; b.title = def.title;
        b.addEventListener('click', () => def.run(b));
        after.after(b); after = b;
      });
    }
    function v11Mode() {
      if (document.body && document.body.classList) document.body.classList.toggle('on-sheet', state.mode === 'paper');
      FX.buttons.forEach(def => { const b = document.getElementById(def.id); if (b) b.classList.toggle('hidden', !(def.modes || FX.modes).includes(state.mode)); });
      const box = document.getElementById('fx-panel'); if (box) box.classList.toggle('hidden', !FX.modes.includes(state.mode));
      if (canvas && canvas.style) canvas.style.touchAction = '';
    }
    // V11.8: on a phone, upright or on its side, the top is one row: Library, Settings and Menu. The menu opens over the page and shuts again when something in it is chosen.
    const onPhone = () => !!(document.body && document.body.classList && document.body.classList.contains('phone'));
    function v11Phone() {
      if (!document.body || !document.body.classList || !window.matchMedia) return;
      // i18n-skip-start
      const small = window.matchMedia('(max-width: 767.98px), (max-width: 1100px) and (max-height: 480px)');
      // i18n-skip-end
      const set = () => document.body.classList.toggle('phone', small.matches);
      set(); if (small.addEventListener) small.addEventListener('change', () => { set(); setTimeout(() => window.dispatchEvent(new Event('resize')), 60); });
    }
    function v11ToolRow() {
      const open = document.getElementById('tools-btn'), bar = document.getElementById('top-bar');
      if (!open || !bar || !document.body || !document.body.classList) return;
      const isOpen = () => document.body.classList.contains('tools-open'), show = on => { document.body.classList.toggle('tools-open', on); open.setAttribute('aria-expanded', String(on)); open.classList.toggle('active', on); };
      const favOpen = () => { const menu = document.getElementById('fav-menu'); return !!menu && !menu.classList.contains('hidden'); };
      open.addEventListener('click', () => show(!isOpen()));
      bar.addEventListener('click', event => {
        const button = event.target && event.target.closest && event.target.closest('button'); if (!button || button === open || button.id === 'btn-xpl-undo' || button.id === 'btn-xpl-redo') return;
        setTimeout(() => { if (!favOpen()) show(false); }, 0);
      });
      document.getElementById('lang-select')?.addEventListener('change', () => show(false));
      document.addEventListener('keydown', event => { if (event.key === 'Escape' && isOpen() && onPhone() && !favOpen()) { show(false); open.focus(); } });
      document.addEventListener('pointerdown', event => { if (isOpen() && onPhone() && !bar.contains(event.target)) show(false); });
    }
    function v11Start() { v11Phone(); v11Buttons(); v11ToolRow(); fxPanel(); toolsPointer(); v11Mode(); }
