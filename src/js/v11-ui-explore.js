    /**
     * ============================================================================
     * V11 EXPLORE: undo and history (idea 19), Surprise me (18), Variation sheet (20)
     *
     * 1. PARTS      xplTake() gives all settings of the drawing table as { path: text }, such as { inkColor: '"#241f1c"',
     *               generators__ext__spirals: '{"kind":...}' }. Every new place in state is in it by itself. Steps, zoom, paper sheets
     *               and practice strokes are not. xplWith(parts, fn) runs fn with these settings and puts everything back;
     *               xplApply(parts) makes them the settings on screen, by the same way as a favourite (applySettings).
     * 2. HISTORY    a list of parts, in memory only; equal texts are shared, so a step costs only what it changed.
     *               A step is noted when a change has come to rest: at the end of a drag, after a click, before the next one.
     *               A tool with an undo of its own: xplOwnUndo(redo => true when it did something) goes before the history.
     * 3. SETTINGS   xplItems() lists what can be changed for the drawing on screen: from GX[id].params, CLASSIC_ADV, PLATE_ADV, LISS_ADV
     *               and the effects that are on. Data settings (gD), texts and animation are never in it.
     * 4. CHANCE     xplVary changes some of them; xplLook measures the result (time, lines, how much is dark, how much is empty);
     *               xplHunt tries until one is good.
     * 5. The panels: history, Surprise me, and the variation sheet with its PDF.
     * Names that start with xpl or XPL are for this file only.
     * ============================================================================
     */
    const XPL_MODES = ['guided', 'generators', 'lissajous', 'perspective'];
    const XPL_SPLIT = ['generators', 'generators__ext', 'fx', 'adv', 'lissajous', 'perspective'];   // looked at one level deeper
    // what is no setting of the drawing: where the lesson stands, practice mode, paper sheets, the library list
    const XPL_SKIP = new Set(['paper', 'lib', 'isPlaying', 'currentStep', 'stepProgress', 'practiceTool', 'showLoupe', 'sandboxMode', 'userStrokes', 'generators__stepIndex', 'lissajous__stepIndex', 'perspective__stepIndex']);
    const XPL_MOST = 80;            // steps kept
    const XPL_MOST_TEXT = 6e6;      // and at most about this many characters in them
    const XPL = { list: [], at: -1, hold: 0, down: false, wait: null, still: 0, own: [], built: null, locks: new Map(), wild: 45, other: 'same', withFx: false, far: 35, rnd: Math.random, panel: null, job: 0, sheet: null, keyBefore: null, keyAt: -1e9 };

    /* ======================== 1. The settings as parts ======================== */
    function xplTake() {
      const out = {};
      const walk = (box, at) => Object.keys(box).forEach(key => {
        const path = at + key;
        if (TRANSIENT_KEYS.has(key) || XPL_SKIP.has(path)) return;
        if (XPL_SPLIT.includes(path) && box[key] && typeof box[key] === 'object') return walk(box[key], path + '__');
        const text = JSON.stringify(box[key], (k, v) => (TRANSIENT_KEYS.has(k) ? undefined : v));
        if (text !== undefined) out[path] = text;
      });
      walk(state, '');
      if (state.mode === 'practice') out.mode = JSON.stringify('guided');
      return out;
    }
    const xplSame = (one, two) => { const keys = Object.keys(one); return keys.length === Object.keys(two).length && keys.every(key => one[key] === two[key]); };
    // Where a path lives: [the object that holds it, its last key]
    function xplSpot(path) { const way = path.split('__'); let box = state; for (let i = 0; i < way.length - 1; i++) box = box[way[i]] || (box[way[i]] = {}); return [box, way[way.length - 1]]; }
    const xplRead = (parts, path) => (parts[path] === undefined ? undefined : JSON.parse(parts[path]));
    // The drawing that parts show, as one word
    function xplWhich(parts) { const mode = xplRead(parts, 'mode'); return mode + ':' + (mode === 'guided' ? xplRead(parts, 'patternIndex') : mode === 'generators' ? xplRead(parts, 'generators__activeId') : mode === 'perspective' ? xplRead(parts, 'perspective__lessonIndex') : ''); }
    function xplName(parts) {
      const mode = xplRead(parts, 'mode');
      if (mode === 'guided') return (PATTERNS[xplRead(parts, 'patternIndex')] || PATTERNS[0]).name;
      if (mode === 'generators') { const id = xplRead(parts, 'generators__activeId'), gen = GENERATORS_LIST.find(g => g.id === id); return gen ? gen.name : 'Pattern generator'; }
      if (mode === 'perspective') return (PERSPECTIVE_LESSONS[xplRead(parts, 'perspective__lessonIndex')] || PERSPECTIVE_LESSONS[0]).title;
      return 'Lissajous Lab';
    }

    // Builds the plate of the settings in force. Within xplWith only: what the build changes in the plate itself is put back there
    function xplBuild() {
      if (state.mode !== 'guided') return;
      const pat = currentPattern();
      if (XPL.built && !XPL.built.has(pat)) XPL.built.set(pat, Object.entries(Object.getOwnPropertyDescriptors(pat)).filter(([, d]) => 'value' in d && d.writable));
      currentGeom = pat.build(state.baseRadiusMM, state.variationIndex, activeFoldFor(pat));
    }
    // Runs fn with other settings, the drawing finished, and puts everything back. fn may change the settings as it likes
    function xplWith(parts, fn) {
      const keep = Object.assign({}, state), keepGeom = currentGeom, keepBuilt = XPL.built;
      XPL.built = new Map();
      try {
        XPL_SPLIT.forEach(path => { const [box, key] = xplSpot(path); box[key] = Object.assign({}, box[key]); });
        Object.keys(parts).forEach(path => { const [box, key] = xplSpot(path); box[key] = JSON.parse(parts[path]); });
        state.currentStep = 999; state.stepProgress = 1; state.userStrokes = []; state.isPlaying = false;
        state.generators.stepIndex = 4; state.lissajous.stepIndex = 4;
        xplBuild();
        return fn();
      } finally {
        Object.keys(state).forEach(key => { if (!(key in keep)) delete state[key]; });
        Object.assign(state, keep);
        XPL.built.forEach((own, pat) => own.forEach(([key, d]) => { pat[key] = d.value; }));
        XPL.built = keepBuilt; currentGeom = keepGeom;
      }
    }
    // The finished drawing of the settings in force, without guides, as { ops, box } in mm from its centre. Like makeCapture, but without
    // taking the lines apart: that takes minutes when thousands of dots lie on one spot, which chance does find. Within xplWith only
    function xplCapture() {
      try {
        if (state.mode === 'perspective') return makeCapture();
        const rec = new MakeRecorder(), ppm = state.pxPerMM, tiles = state.tileCount, cache = Object.assign({}, GEN_CACHE), guides = mkGuideColours();
        const { guideOpacity, showInstruments, showDual, compare } = state, { showWheels, drift } = state.lissajous;
        state.guideOpacity = 0; state.showInstruments = false; state.showDual = false; state.lissajous.showWheels = false; state.lissajous.drift = false;
        state.compare = Object.assign({}, state.compare, { on: false });
        try {
          if (state.mode === 'guided') { state.tileCount = 1; if (tiles !== 1) xplBuild(); renderPlate(rec, 0, 0, ppm, { forExport: true }); }
          else if (state.mode === 'generators') renderGeneratorsLab(rec, 0, 0, ppm);
          else renderLissajousLab(rec, 0, 0, ppm);
        } finally { Object.assign(state, { guideOpacity, showInstruments, showDual, compare, tileCount: tiles }); Object.assign(state.lissajous, { showWheels, drift }); Object.keys(GEN_CACHE).forEach(key => { delete GEN_CACHE[key]; }); Object.assign(GEN_CACHE, cache); }
        const ops = rec.ops.filter(op => !((op.t === 'stroke' || op.t === 'fill') && guides.some(g => Math.abs(g.r - op.s.r) < 0.5 && Math.abs(g.g - op.s.g) < 0.5 && Math.abs(g.b - op.s.b) < 0.5 && (g.a === 1 || Math.abs(g.a - op.s.a) < 0.02)))).map(op => mkMoveOp(op, 1 / ppm, 0, 0));
        return { ops, box: xplBox(ops) };
      } catch (err) { console.error(err); return null; }
    }
    // The box round what is drawn, cut to the clips
    function xplBox(ops) {
      const whole = () => ({ x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity }), add = (box, d) => { d.forEach(o => { for (let i = 1; i + 1 < o.length; i += 2) { if (o[i] < box.x0) box.x0 = o[i]; if (o[i] > box.x1) box.x1 = o[i]; if (o[i + 1] < box.y0) box.y0 = o[i + 1]; if (o[i + 1] > box.y1) box.y1 = o[i + 1]; } }); return box; };
      const cut = (box, by) => (by ? { x0: Math.max(box.x0, by.x0), y0: Math.max(box.y0, by.y0), x1: Math.min(box.x1, by.x1), y1: Math.min(box.y1, by.y1) } : box);
      const all = whole(), stack = []; let clip = null;
      ops.forEach(op => {
        if (op.t === 'save') stack.push(clip); else if (op.t === 'restore') clip = stack.length ? stack.pop() : null;
        else if (op.t === 'clip') clip = cut(add(whole(), op.d), clip);
        else if (op.t === 'stroke' || op.t === 'fill') { const one = cut(add(whole(), op.d), clip); if (one.x0 <= one.x1 && one.y0 <= one.y1) add(all, [['M', one.x0, one.y0], ['M', one.x1, one.y1]]); }
        else if (op.t === 'img') { const m = op.m; add(all, [['M', m[4], m[5]], ['M', m[4] + m[0] + m[2], m[5] + m[1] + m[3]]]); }
      });
      return all.x0 <= all.x1 ? Object.assign(all, { w: all.x1 - all.x0, h: all.y1 - all.y0 }) : { x0: 0, y0: 0, x1: 0, y1: 0, w: 0, h: 0 };
    }

    // The page's own controls, as they stand in the settings: applySettings moves them, and they write their number beside them
    function xplControls() {
      const G = state.generators, L = state.lissajous, P = state.perspective;
      return {
        'rose-k-slider': G.rose.k, 'rose-d-slider': G.rose.dDeg, 'rose-phase-slider': G.rose.loops,
        'celtic-rows-slider': G.celtic.rows, 'celtic-cols-slider': G.celtic.cols, 'celtic-strands-slider': G.celtic.strands, 'celtic-weave-toggle': G.celtic.weave,
        'truchet-grid-slider': G.truchet.grid, 'truchet-seed-slider': G.truchet.seed, 'penrose-iter-slider': G.penrose.iterations, 'penrose-girih-toggle': G.penrose.girih,
        'liss-a-slider': L.a, 'liss-b-slider': L.b, 'liss-phase-slider': L.phaseDeg, 'liss-damp-slider': L.damping, 'liss-overtone-slider': L.overtone, 'toggle-liss-drift': L.drift, 'toggle-liss-wheels': L.showWheels,
        'persp-hl-slider': P.horizonMM, 'persp-vp-slider': P.vpSpreadMM, 'persp-tilt-slider': P.tiltDeg, 'toggle-persp-guides': P.showGuides, 'toggle-persp-drag': P.allowDrag,
        'guide-opacity-slider': Math.round(state.guideOpacity * 100), 'speed-slider': state.animSpeed,
        'toggle-strapwork': state.strapwork, 'toggle-dual': state.showDual, 'toggle-instruments': state.showInstruments
      };
    }
    // Makes parts the settings on screen. steps: where the lesson stood, for another drawing; the same drawing keeps its step and zoom
    function xplApply(parts, steps) {
      const now = xplTake(), same = xplWhich(now) === xplWhich(parts), view = [state.plateZoom, state.platePanX, state.platePanY, plateUserZoomed];
      const focus = document.activeElement, side = focus && focus.closest && focus.closest('aside'), top = side ? side.scrollTop : 0;
      const strokes = same ? state.userStrokes : [];
      XPL.hold++;
      try {
        Object.keys(parts).forEach(path => { if (parts[path] !== now[path]) { const [box, key] = xplSpot(path); box[key] = JSON.parse(parts[path]); } });
        if (!same) {
          const was = steps || {};
          state.currentStep = was.plate == null ? 999 : was.plate; state.stepProgress = 1;
          state.generators.stepIndex = was.gen == null ? 4 : was.gen; state.lissajous.stepIndex = was.liss == null ? 4 : was.liss; state.perspective.stepIndex = was.persp == null ? 4 : was.persp;
        }
        const plain = JSON.parse(JSON.stringify(state, (k, v) => (TRANSIENT_KEYS.has(k) || k === 'paper' ? undefined : v)));
        plain.userStrokes = strokes;
        applySettings({ state: plain, controls: xplControls() });
        if (state.mode === 'guided') {
          if (same && view[3]) { [state.plateZoom, state.platePanX, state.platePanY, plateUserZoomed] = view; updatePlateZoomLabel(); } else fitPlate(true);
        }
        if (!same && libCurrent()) libReveal(); else hideLibPage();       // the list goes to the drawing; the library page gives way to it
        syncComparePanel(true); fxSync(); updateHUD(); requestRedraw();
      } finally { XPL.hold--; }
      if (side) {
        side.scrollTop = top;
        // a panel that was built again: back to the setting that had the focus
        if (!focus.isConnected && focus.getAttribute) { const name = focus.getAttribute('aria-label'); const next = name && [...side.querySelectorAll(focus.tagName)].find(el => el.type === focus.type && el.getAttribute('aria-label') === name); if (next) next.focus({ preventScroll: true }); }
      }
    }

    /* ======================== 2. The history ======================== */
    function xplOwnUndo(fn) { XPL.own.push(fn); }
    const xplSteps = () => ({ plate: state.currentStep, gen: state.generators.stepIndex, liss: state.lissajous.stepIndex, persp: state.perspective.stepIndex });
    const xplCan = () => !XPL.hold && XPL_MODES.includes(state.mode);
    // Notes the settings on screen as a new step, when they differ from the last one. true: a step was added
    function xplNote() {
      if (!xplCan()) return false;
      const parts = xplTake(), cur = XPL.list[XPL.at];
      XPL.wait = null; XPL.still = 0;
      if (cur) {
        if (xplSame(parts, cur.parts)) { cur.steps = xplSteps(); return false; }
        Object.keys(parts).forEach(path => { if (parts[path] === cur.parts[path]) parts[path] = cur.parts[path]; });   // the same text is kept once
      }
      XPL.list.length = XPL.at + 1;
      XPL.list.push({ parts, steps: xplSteps(), pic: null });
      while (XPL.list.length > XPL_MOST || (XPL.list.length > 2 && xplWeight() > XPL_MOST_TEXT)) XPL.list.shift();
      XPL.at = XPL.list.length - 1;
      xplShow();
      return true;
    }
    // Characters that the steps hold, each text counted once
    function xplWeight() { let sum = 0; XPL.list.forEach((step, i) => { const was = i ? XPL.list[i - 1].parts : {}; Object.keys(step.parts).forEach(path => { if (step.parts[path] !== was[path]) sum += step.parts[path].length; }); }); return sum; }
    function xplGo(i) {
      if (!xplCan() || i < 0 || i >= XPL.list.length || i === XPL.at) return false;
      const step = XPL.list[i];
      XPL.at = i;
      xplApply(step.parts, step.steps);
      // what the page makes of them (a missing value filled in) is no step of its own
      const got = xplTake(); Object.keys(got).forEach(path => { if (got[path] === step.parts[path]) got[path] = step.parts[path]; }); step.parts = got;
      XPL.wait = null; XPL.still = 0;
      xplShow();
      return true;
    }
    function xplUndo() { xplNote(); return xplGo(XPL.at - 1); }
    function xplRedo() { xplNote(); return xplGo(XPL.at + 1); }
    // Several times a second: a change from anywhere that has come to rest becomes a step (keys on a slider, an effect, a tool, a file)
    function xplTick() {
      if (document.hidden || XPL.down || !xplCan() || !XPL.list.length) return;
      const now = xplTake();
      if (xplSame(now, XPL.list[XPL.at].parts)) { XPL.wait = null; XPL.list[XPL.at].steps = xplSteps(); return; }
      if (!XPL.wait || !xplSame(now, XPL.wait)) { XPL.wait = now; XPL.still = 0; return; }
      XPL.still++;
      if (!(xplTyping(document.activeElement) && performance.now() - XPL.keyAt < 1400)) xplNote();   // a number that is still being typed is not cut in two
    }
    const xplTyping = el => !!el && (el.isContentEditable === true || el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && !/^(checkbox|radio|range|button|submit|color|file)$/.test(el.type)));
    const xplModal = () => [...document.querySelectorAll('[aria-modal="true"]')].filter(el => el.getClientRects().length);

    function xplKeys() {
      const wanted = ev => { const key = String(ev.key).toLowerCase(); return (ev.ctrlKey || ev.metaKey) && !ev.altKey && (key === 'z' || (key === 'y' && !ev.shiftKey)) ? (key === 'y' || ev.shiftKey ? 'redo' : 'undo') : ''; };
      window.addEventListener('keydown', ev => { XPL.keyAt = performance.now(); if (!wanted(ev) || !xplCan()) { XPL.keyBefore = null; return; } xplNote(); XPL.keyBefore = xplTake(); }, true);
      window.addEventListener('keydown', ev => {
        const what = wanted(ev), before = XPL.keyBefore; XPL.keyBefore = null;
        if (!what || !before || xplTyping(ev.target)) return;
        const redo = what === 'redo', open = xplModal();
        if (open.length) { if (XPL.sheet && open.length === 1) { ev.preventDefault(); if (!redo) XPL.sheet(); } return; }
        ev.preventDefault();
        if (!xplSame(before, xplTake())) return;                          // another tool has just undone something of its own
        for (const fn of XPL.own) { try { if (fn(redo)) return; } catch (err) { console.error(err); } }
        if (redo) xplRedo(); else xplUndo();
      });
      // a drag is one step: nothing is noted while the pointer is down, and what came before is noted first
      const soon = () => setTimeout(() => { if (!XPL.down) xplNote(); }, 60);
      window.addEventListener('pointerdown', () => { xplNote(); XPL.down = true; }, true);
      ['pointerup', 'pointercancel'].forEach(kind => window.addEventListener(kind, () => { XPL.down = false; soon(); }, true));
      window.addEventListener('blur', () => { XPL.down = false; });
      window.addEventListener('focusin', () => { if (!XPL.down) xplNote(); }, true);
      window.addEventListener('change', ev => { if (ev.target && (ev.target.tagName === 'SELECT' || ev.target.type === 'checkbox')) soon(); });
      setInterval(xplTick, 400);
    }
    // A favourite, a settings file and a link all come through here: a step of their own. The last session is where the history begins
    {
      const apply = applySettings, last = restoreAutosave;
      applySettings = function (...all) { xplNote(); const out = apply(...all); xplNote(); return out; };
      restoreAutosave = function () { XPL.hold++; try { return last(); } finally { XPL.hold--; } };
    }

    /* ======================== 3. What can be changed ======================== */
    const XPL_INKS = [['#241f1c', 'Iron'], ['#5c3818', 'Sepia'], ['#16355c', 'Prussian'], ['#731d22', 'Carmine']];
    const XPL_ILLUM = { none: 'Parchment', lapis: 'Lapis & Gold', emerald: 'Malachite', vermilion: 'Vermilion', turquoise: 'Turquoise', royal: 'Alhambra' };
    // the settings of the first five generators, as they stand in body.part.html
    const XPL_CLASSIC = {
      rose: [gS('kind', 'Kind of curve', 'rose', [['rose', 'Rose'], ['hypotrochoid', 'Hypotrochoid'], ['epitrochoid', 'Epitrochoid'], ['maurer', 'Maurer + Star']]), gR('k', 'Main number k', 5, 1, 16, 0.5), gR('dDeg', 'Step or pen distance', 71, 5, 175, 1), gR('loops', 'Copies', 1, 1, 12, 1)],
      celtic: [gR('rows', 'Rows', 4, 2, 8, 1), gR('cols', 'Columns', 4, 2, 8, 1), gS('strands', 'Breaks', 2, [[1, 'None (plain plait)'], [2, 'Frame'], [3, 'Cross'], [4, 'Scattered']]), gB('weave', 'Woven bands', true)],
      truchet: [gS('mode', 'Tile design', 'arcs', [['arcs', 'Quarter-Arcs'], ['smith', 'Smith Weave'], ['diagonals', 'Diagonals'], ['multiscale', 'Multi-Scale']]), gR('grid', 'Tiles along a side', 6, 3, 14, 1), gR('seed', 'Random seed', 108, 1, 999, 1)],
      penrose: [gS('kind', 'Tile shapes', 'rhombus', [['rhombus', 'Thick/Thin Rhombi'], ['kitedart', 'Kite & Dart']]), gR('iterations', 'Depth', 3, 1, 5, 1), gB('girih', 'Girih lines', true)]
    };
    const XPL_OWN = { 'rose-trochoid': 'rose', 'maurer-star': 'rose', 'celtic-knots': 'celtic', 'truchet-tiles': 'truchet', 'penrose-girih': 'penrose' };
    const XPL_LISS = [gR('a', 'Side to side (a)', 3, 1, 24, 1, { easy: 9 }), gR('b', 'Up and down (b)', 4, 1, 24, 1, { easy: 9 }), gR('phaseDeg', 'Phase (°)', 45, 0, 360, 1), gR('damping', 'Damping', 0, 0, 0.035, 0.001, { adv: true }), gR('overtone', 'Overtone', 0, 0, 0.45, 0.01, { adv: true })];
    // settings that begin locked: marks and numbers, frames, how fine it is worked out, and the place on the page. A lock is opened with a click
    const XPL_REST = /^(_s|_t|_d|labels?|numbers?|marks?|elements|box|grid|showpins|tiles|orbits|solution|mirrors?|dots|nodes|bridges|cents|frame|guides?|edges|reduce|res|detail|mx|my|size_page)$/i;
    const XPL_NEVER = /^(play|anim\w*|speed)$/i;
    // hints for single settings, by generator and key. rest: begins locked; from, easy, step: what chance keeps to; jump: smaller than this, but not 0, only makes
    // the line thicker. Settings without a hint are treated by the general rules, so a new generator needs none
    const XPL_HINT = { 'lsystems__wild': { rest: true }, 'lsystems__bend': { rest: true }, 'lsystems__wind': { rest: true }, 'superformula__m': { step: 1, from: 1 }, 'ripple-tank__n': { from: 2 }, 'liss__damping': { jump: 0.01 }, 'plate__deltaOverride': { jump: 0.06 }, 'maurer-star__k': { step: 1, from: 2 }, 'harmonic-series__first': { rest: true } };
    // settings that go together badly: nothing but one flat colour, or a seam
    const XPL_BAD = { 'chladni-lab': P => P.m === P.n && P.mix !== 'single', 'superformula': P => P.m % 1 !== 0 && P.turns < 2 };

    function xplItems() {
      const out = [], mode = state.mode;
      const add = (where, path, params, group, vals, on) => params.forEach(p => {
        if (!/^(range|sel|bool)$/.test(p.t) || XPL_NEVER.test(p.k)) return;
        const single = path === '' || path === 'lissajous';
        out.push({ id: where + '__' + p.k, path: single ? (path ? path + '__' : '') + p.k : path, k: single ? null : p.k, p, group: group || (p.k[0] === '_' ? 'Look' : p.adv ? 'Advanced' : 'Settings'), rest: XPL_REST.test(p.k) || !!(XPL_HINT[where + '__' + p.k] || {}).rest || (p.t === 'sel' && p.opts.length < 2), on: () => { try { return (!on || on()) && (!p.on || !!p.on(vals())); } catch (err) { return false; } } });
      });
      if (mode === 'guided') {
        const pat = currentPattern(), isl = !!pat.islamic, geom = currentGeom || {}, low = pat.minFold || 3;
        const free = [];
        if (pat.variations.length > 1) free.push(gS('variationIndex', 'Version of this plate', 0, pat.variations.map((name, i) => [i, String(name)])));
        if (pat.supportsFoldMorph) free.push(gR('customFold', 'Parts of the circle', pat.defaultFold, low, 36, 1, { easy: Math.max(low + 2, 20) }));
        if (isl) free.push(gR('thetaOverride', 'Contact angle (°)', 60, 10, 85, 0.5, { from: 28, easy: 78 }), gR('deltaOverride', 'Split the lines (offset)', 0, 0, 0.3, 0.01, { adv: true }));
        if (!pat.single || isl) free.push(gB('strapwork', 'Woven bands', false));
        add('plate', '', free, null, () => state);
        out.forEach(it => { it.shown = { customFold: () => activeFoldFor(pat), thetaOverride: () => +geom.theta, deltaOverride: () => +geom.delta }[it.p.k]; });
        add('plate', 'adv__plate', PLATE_ADV, null, () => state.adv.plate);
      } else if (mode === 'lissajous') {
        add('liss', 'lissajous', XPL_LISS, null, () => state.lissajous);
        add('liss', 'adv__liss', LISS_ADV, null, () => state.adv.liss);
      } else if (mode === 'generators') {
        const id = state.generators.activeId, own = XPL_OWN[id];
        if (GX[id]) add(id, 'generators__ext__' + id, GX[id].params, null, () => gxParams(id));
        else if (own) {
          add(id, 'generators__' + own, XPL_CLASSIC[own].filter(p => id !== 'maurer-star' || p.k !== 'kind'), null, () => state.generators[own]);
          add(id, 'generators__ext__' + id, CLASSIC_ADV[id] || [], null, () => classicAdv(id));
        }
      } else return out;
      const inks = XPL_INKS.some(o => o[0] === state.inkColor) ? XPL_INKS : XPL_INKS.concat([[state.inkColor, 'Your ink']]);
      const colours = [gS('inkColor', 'Ink colour', '#241f1c', inks)];
      if (mode !== 'lissajous') colours.push(gS('illumination', 'Fill colours', 'none', Object.keys(PALETTES).map(key => [key, XPL_ILLUM[key] || (PALETTES[key] && PALETTES[key].name) || key])));
      add('all', '', colours, 'Colours', () => state);
      if (mode !== 'perspective') FX.stages.forEach(s => { if (state.fx[s.id] && state.fx[s.id].on) add('fx-' + s.id, 'fx__' + s.id, s.params || [], s.name, () => fxParams(s.id)); });
      return out;
    }
    // The value of a setting in the settings in force
    function xplGet(it) {
      const [box, key] = xplSpot(it.path), whole = box[key];
      let val = it.k == null ? whole : (whole || {})[it.k];
      if ((val === null || val === undefined) && it.shown) { val = it.shown(); if (!Number.isFinite(val)) val = it.p.def; }
      return val === undefined || val === null ? it.p.def : val;
    }
    function xplSet(it, val) { const [box, key] = xplSpot(it.path); box[key] = it.k == null ? val : Object.assign({}, box[key], { [it.k]: val }); }
    const xplLocked = it => (XPL.locks.has(it.id) ? XPL.locks.get(it.id) : it.rest);
    function xplSay(p, val) {
      if (p.t === 'bool') return TX(val ? 'Yes' : 'No');
      if (p.t === 'sel') { const o = p.opts.find(one => String(one[0]) === String(val)); return o ? TX(o[1]) : String(val); }
      return I18N.num(p.fmt ? p.fmt(+val) : +(+val).toFixed(4));
    }
    const xplSayFmt = (p, val) => { if (p.t !== 'range' || !p.fmt) return xplSay(p, val); return TX(String(p.fmt(+val))); };

    // A setting's name for a caption: without what stands in brackets or behind a colon
    const xplShort = label => { const text = TX(label), cut = text.split(/ \(|\s?: | = /)[0].trim(); return cut.length > 1 ? cut : text; };

    // A value for a caption: a long choice without what stands in brackets
    const xplBrief = (p, val) => { const text = xplSayFmt(p, val), cut = p.t === 'sel' ? text.split(' (')[0].trim() : text; return cut.length > 1 ? cut : text; };

    // What is on screen besides, for the words of the history
    const XPL_WORDS = {
      tileCount: 'Repeat view', guideOpacity: 'Guide lines', showDual: 'Second tiling', showInstruments: 'Compass and ruler', animSpeed: 'Speed of the steps', compare: 'Side by side', baseRadiusMM: 'Size',
      'lissajous__drift': 'Drift', 'lissajous__showWheels': 'Wheels', 'perspective__horizonMM': 'Horizon', 'perspective__vpSpreadMM': 'Distance of the eye', 'perspective__tiltDeg': 'Tilt', 'perspective__showGuides': 'Guide lines', 'perspective__allowDrag': 'Dragging'
    };
    // What differs between two sets of settings of one drawing: [{ label, was, now }], in words of the language in force
    function xplDiff(old, parts) {
      const changed = Object.keys(parts).filter(path => parts[path] !== old[path]);
      if (!changed.length) return [];
      const items = xplWith(parts, xplItems), out = [], done = new Set();
      const val = (from, it) => { const whole = xplRead(from, it.path), v = it.k == null ? whole : (whole || {})[it.k]; return v === undefined ? it.p.def : v; };
      items.forEach(it => {
        if (!changed.includes(it.path)) return;
        done.add(it.path);
        const was = val(old, it), now = val(parts, it);
        if (JSON.stringify(was) === JSON.stringify(now)) return;
        const say = was !== null && now !== null && xplBrief(it.p, was) === xplBrief(it.p, now) ? xplSayFmt : xplBrief;
        out.push({ label: xplShort(it.p.label), was: was === null ? '' : say(it.p, was), now: now === null ? TX('standard') : say(it.p, now) });
      });
      changed.forEach(path => {
        if (XPL_WORDS[path]) { const now = xplRead(parts, path); out.push({ label: TX(XPL_WORDS[path]), was: '', now: typeof now === 'boolean' ? TX(now ? 'Yes' : 'No') : typeof now === 'number' ? I18N.num(+now.toFixed(3)) : '' }); return; }
        const fx = /^fx__(.+)$/.exec(path), stage = fx && FX.stages.find(s => s.id === fx[1]);
        if (stage) { const on = (xplRead(parts, path) || {}).on, was = (xplRead(old, path) || {}).on; if (!!on !== !!was) out.unshift({ label: TX(stage.name), was: '', now: TX(on ? 'Yes' : 'No') }); else if (!out.length) out.push({ label: TX(stage.name), was: '', now: '' }); return; }
        if (!done.has(path) && !out.length && /^generators__ext__/.test(path)) out.push({ label: TX('Drawn or placed by hand'), was: '', now: '' });
      });
      if (!out.length) out.push({ label: TX('Other settings'), was: '', now: '' });
      return out;
    }

    /* ======================== 4. Chance ======================== */
    // A range as a scale from 0 to 1 on which the standard value lies in the middle: half of all draws fall below it, half above.
    // A setting whose standard is an end of its range (0 = off, 100 %) leans towards that end.
    function xplScale(p) {
      const lo = p.from == null ? p.min : p.from, hi = p.easy == null ? p.max : p.easy, at = (Math.max(lo, Math.min(hi, p.def)) - lo) / Math.max(1e-9, hi - lo);
      const pow = at <= 0.02 || at >= 0.98 ? 2.2 : Math.max(0.4, Math.min(4, Math.log(at) / Math.log(0.5)));
      const down = at >= 0.98, clip = x => Math.max(0, Math.min(1, x));
      return {
        val: x => (down ? hi - (hi - lo) * Math.pow(1 - clip(x), pow) : lo + (hi - lo) * Math.pow(clip(x), pow)),
        pos: v => { const x = clip((v - lo) / Math.max(1e-9, hi - lo)); return down ? 1 - Math.pow(1 - x, 1 / pow) : Math.pow(x, 1 / pow); },
        def: at <= 0.02 ? 0 : at >= 0.98 ? 1 : 0.5
      };
    }
    const xplRound = (p, v) => { const step = p.step || 1, n = Math.round((v - p.min) / step) * step + p.min; return +Math.max(p.min, Math.min(p.max, n)).toFixed(6); };
    const xplSeed = p => /seed|^shuffle$/i.test(p.k) || /seed|scatter number/i.test(p.label);

    // Changes some of the settings in force (within xplWith). wild from 0 (close by) to 1 (anything sensible)
    function xplVary(wild, rnd) {
      const free = () => xplItems().filter(it => !xplLocked(it) && it.on());
      const moved = [], pick = list => list[Math.floor(rnd() * list.length) % list.length];
      let far = wild;
      // now and then from one of the ready sets of the generator, which are known to be good
      const gen = state.mode === 'generators' && GX[state.generators.activeId];
      if (gen && wild > 0.5 && rnd() < 0.35) {
        const sets = gen.params.filter(p => p.t === 'presets').flatMap(p => p.presets.map(one => one.set)), set = sets.length ? pick(sets) : null, items = xplItems();
        if (set) { Object.keys(set).forEach(key => { const it = items.find(one => one.k === key && one.path === 'generators__ext__' + gen.id); if (it && !xplLocked(it)) { xplSet(it, set[key]); moved.push(it.id); } }); far = wild * 0.5; }
      }
      const change = (it, hard) => {
        const hint = XPL_HINT[it.id], p = hint ? Object.assign({}, it.p, hint) : it.p, now = xplGet(it);
        let next = now;
        if (p.t === 'bool') next = !now;
        else if (p.t === 'sel') { const other = p.opts.filter(o => String(o[0]) !== String(now) && !/^(custom|own)$/i.test(o[0])); if (!other.length) return false; next = pick(other)[0]; }
        else if (xplSeed(p)) next = xplRound(p, p.min + rnd() * (p.max - p.min));
        else {
          const scale = xplScale(p), here = scale.pos(+now); let goal = 0.03 + 0.94 * rnd();
          if (p.adv) goal = scale.def + (goal - scale.def) * (0.35 + 0.55 * far);
          let share = Math.min(1, far * (0.7 + 0.6 * rnd())); share = Math.max(share, scale.def !== 0.5 && here === scale.def ? 0.4 : p.adv ? 0.18 : hard ? 0.12 : 0);
          next = xplRound(p, scale.val(here + (goal - here) * share));
          if (next === now) next = xplRound(p, now + (goal > here ? 1 : -1) * (p.step || 1));
          if (next === now) next = xplRound(p, now - (goal > here ? 1 : -1) * (p.step || 1));
        }
        if (p.jump && next && next < p.jump) next = p.jump;
        if (next === now) return false;
        xplSet(it, next); moved.push(it.id);
        if (it.p.k === 'variationIndex' && it.k == null) {
          // another version of a plate has its own angle
          xplItems().forEach(one => { if (/^(thetaOverride|deltaOverride)$/.test(one.p.k) && !xplLocked(one)) xplSet(one, null); });
          xplBuild();
        }
        return true;
      };
      const chance = it => {
        const p = it.p, colour = it.group === 'Colours';
        if (colour) return far < 0.15 ? 0.06 : 0.15 + 0.4 * far;
        if (xplSeed(p)) return far < 0.2 ? 0.35 : 0.5 + 0.5 * far;
        if (p.t !== 'range') return (p.adv ? 0.4 : 1) * (far < 0.2 ? far * 0.4 : 0.06 + 0.5 * far);
        return p.adv ? 0.02 + 0.24 * far : 0.45 + 0.45 * far;
      };
      // kinds and switches first: they decide which of the others count
      free().filter(it => it.p.t !== 'range' && it.k == null && it.p.k === 'variationIndex').forEach(it => { if (rnd() < chance(it)) change(it); });
      free().filter(it => it.p.t !== 'range' && it.p.k !== 'variationIndex').forEach(it => { if (it.on() && rnd() < chance(it)) change(it); });
      free().filter(it => it.p.t === 'range').forEach(it => { if (it.on() && rnd() < chance(it)) change(it); });
      // at least two changes, from the main settings where there are any
      for (let i = 0; i < 6 && moved.length < 2; i++) {
        const left = free().filter(it => !moved.includes(it.id)), main = left.filter(it => it.p.t === 'range' && !it.p.adv), list = main.length ? main : left;
        if (!list.length) break;
        change(pick(list), true);
      }
      return moved.length;
    }

    // Puts another drawing on the table (within xplWith). where: 'group' the same group of the library, 'any' all of them
    function xplOther(where, rnd) {
      const now = libCurrent(), good = it => /^(plate|gen|lissajous)$/.test(it.type) && it !== now;
      let pool = where === 'group' && now ? now.group.items.filter(good) : [];
      if (!pool.length && where === 'group' && now) pool = now.section.items.filter(good);
      if (!pool.length) pool = LIB.items.filter(it => good(it) && ARRANGE.shown(it));
      if (!pool.length) pool = LIB.items.filter(good);
      const it = pool[Math.floor(rnd() * pool.length) % pool.length];
      if (it.type === 'plate') {
        Object.assign(state, { mode: 'guided', patternIndex: it.i, variationIndex: 0, customFold: null, thetaOverride: null, deltaOverride: null });
        state.adv.plate = Object.assign({}, state.adv.plate, { tile: 100, turn: 0 });
        xplBuild();
      } else if (it.type === 'lissajous') { state.mode = 'lissajous'; state.lissajous.drift = false; }
      else {
        const id = it.src.id, box = state.generators.ext;
        state.mode = 'generators'; state.generators.activeId = id;
        // from its standard settings; what was drawn or typed by hand stays
        if (GX[id]) { const vals = Object.assign({}, box[id]); GX[id].params.forEach(p => { if (/^(range|sel|bool)$/.test(p.t)) vals[p.k] = p.def; }); box[id] = vals; }
      }
      return it;
    }

    /* ---------------- is it good to look at? ---------------- */
    const XPL_CELLS = 56;
    // A coarse picture of a capture, 56 x 56 cells of red, green and blue from 0 to 1, without a canvas
    function xplRaster(cap, R) {
      const N = XPL_CELLS, half = R * 1.15, cell = 2 * half / N, buf = new Float32Array(N * N * 3), stack = [];
      let mask = null;                                            // the cells within the clips in force
      for (let i = 0; i < N * N; i++) { buf[i * 3] = 0.957; buf[i * 3 + 1] = 0.91; buf[i * 3 + 2] = 0.8; }
      const lay = (at, share, rgb) => { if (mask && !mask[at]) return; const s = Math.min(1, share); for (let ch = 0; ch < 3; ch++) buf[at * 3 + ch] += (rgb[ch] - buf[at * 3 + ch]) * s; };
      const put = (x, y, share, rgb) => { const ix = Math.floor((x + half) / cell), iy = Math.floor((y + half) / cell); if (ix >= 0 && iy >= 0 && ix < N && iy < N) lay(iy * N + ix, share, rgb); };
      // a path as lists of points; a curve in as many pieces as its length asks for
      const loops = d => {
        const out = []; let now = null, x = 0, y = 0;
        d.forEach(o => {
          if (o[0] === 'M') { now = [[o[1], o[2]]]; out.push(now); x = o[1]; y = o[2]; }
          else if (o[0] === 'L') { if (!now) out.push(now = []); now.push([o[1], o[2]]); x = o[1]; y = o[2]; }
          else if (o[0] === 'C') {
            if (!now) out.push(now = [[x, y]]);
            const n = Math.max(1, Math.min(16, Math.ceil((Math.hypot(o[1] - x, o[2] - y) + Math.hypot(o[3] - o[1], o[4] - o[2]) + Math.hypot(o[5] - o[3], o[6] - o[4])) / cell)));
            for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t; now.push([u * u * u * x + 3 * u * u * t * o[1] + 3 * u * t * t * o[3] + t * t * t * o[5], u * u * u * y + 3 * u * u * t * o[2] + 3 * u * t * t * o[4] + t * t * t * o[6]]); }
            x = o[5]; y = o[6];
          } else if (now) { now.shut = true; x = now[0][0]; y = now[0][1]; }
        });
        return out;
      };
      // the cells whose middle lies in a shape; small shapes are given to paint() as a share of one cell
      const shape = (list, paint, small) => {
        const large = small ? list.filter(pts => { if (pts.length < 2) return false; const box = mkBox([pts]); if (box.w * box.h >= cell * cell * 4) return true; small((box.x0 + box.x1) / 2, (box.y0 + box.y1) / 2, Math.abs(mkArea(pts)) / (cell * cell)); return false; }) : list;
        const edges = Array.from({ length: N }, () => []);
        large.forEach(pts => { for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const a = pts[j], b = pts[i], low = Math.min(a[1], b[1]), high = Math.max(a[1], b[1]); if (!(high > low)) continue;
          for (let row = Math.max(0, Math.ceil((low + half) / cell - 0.5)); row < N; row++) { const y = -half + (row + 0.5) * cell; if (y >= high) break; edges[row].push([a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]), b[1] > a[1] ? 1 : -1]); }
        } });
        edges.forEach((cuts, row) => {
          cuts.sort((one, two) => one[0] - two[0]); let wind = 0;
          for (let i = 0; i + 1 < cuts.length; i++) { wind += cuts[i][1]; if (!wind) continue; const c1 = Math.min(N - 1, Math.floor((cuts[i + 1][0] + half) / cell - 0.5)); for (let col = Math.max(0, Math.ceil((cuts[i][0] + half) / cell - 0.5)); col <= c1; col++) paint(row * N + col); }
        });
      };
      const rgbOf = s => [s.r / 255, s.g / 255, s.b / 255];
      cap.ops.forEach(op => {
        if (op.t === 'save') stack.push(mask); else if (op.t === 'restore') mask = stack.length ? stack.pop() : null;
        else if (op.t === 'clip') { const next = new Uint8Array(N * N), was = mask; shape(loops(op.d), at => { if (!was || was[at]) next[at] = 1; }); mask = next; }
        else if (op.t === 'fill') { const col = rgbOf(op.s), a = op.s.a; shape(loops(op.d), at => lay(at, a, col), (x, y, share) => put(x, y, share * a, col)); }
        else if (op.t === 'img') { const m = op.m; shape([[[m[4], m[5]], [m[4] + m[0], m[5] + m[1]], [m[4] + m[0] + m[2], m[5] + m[1] + m[3]], [m[4] + m[2], m[5] + m[3]]]], at => lay(at, 0.6, [0.55, 0.5, 0.45])); }
        else if (op.t === 'stroke') {
          const col = rgbOf(op.s), wide = op.s.lw || 0.3, side = Math.max(1, Math.min(8, Math.ceil(wide / cell))), w = wide / side, thin = op.s.a * (op.s.dash && op.s.dash.length ? 0.5 : 1);
          loops(op.d).forEach(pts => {
            const n = pts.length;
            for (let i = 0; i < (pts.shut ? n : n - 1); i++) {
              const a = pts[i], b = pts[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
              if (!(len > 0) || !Number.isFinite(len)) continue;
              const cuts = Math.min(300, Math.max(1, Math.ceil(len / (cell * 0.6)))), share = len / cuts * w / (cell * cell) * thin;
              for (let cut = 0; cut < cuts; cut++) for (let row = 0; row < side; row++) { const t = (cut + 0.5) / cuts, off = ((row + 0.5) / side - 0.5) * wide; put(a[0] + dx * t - dy / len * off, a[1] + dy * t + dx / len * off, share, col); }
            }
          });
        }
      });
      return buf;
    }
    // Measures the drawing of the settings in force (within xplWith)
    function xplLook() {
      const start = performance.now();
      xplBuild();
      const cap = xplCapture(), ms = performance.now() - start, R = state.baseRadiusMM || 45;
      if (!cap) return null;
      let points = 0; cap.ops.forEach(op => { if (op.d) points += op.d.length; else if (op.t === 'img') points += 100; });
      if (points > 400000 || !Number.isFinite(cap.box.w + cap.box.h)) return null;
      const pic = xplRaster(cap, R), cells = pic.length / 3; let dark = 0, black = 0, used = 0, mass = 0, mx = 0, my = 0;
      for (let i = 0; i < cells; i++) { const lum = 0.3 * pic[i * 3] + 0.59 * pic[i * 3 + 1] + 0.11 * pic[i * 3 + 2], off = Math.abs(pic[i * 3] - 0.957) + Math.abs(pic[i * 3 + 1] - 0.91) + Math.abs(pic[i * 3 + 2] - 0.8); dark += Math.max(0, 0.91 - lum); if (lum < 0.3) black++; if (off > 0.08) used++; mass += off; mx += off * (i % XPL_CELLS + 0.5); my += off * (Math.floor(i / XPL_CELLS) + 0.5); }
      const side = mass ? Math.hypot(mx / mass - XPL_CELLS / 2, my / mass - XPL_CELLS / 2) / XPL_CELLS * 2.3 : 0;   // how far the middle of what is drawn lies from the centre, 1 = the edge
      return { cap, pic, ms, points, dark: dark / cells, black: black / cells, used: used / cells, side, wide: Math.max(cap.box.w, cap.box.h) / (2 * R), thin: Math.min(cap.box.w, cap.box.h) / (2 * R), moving: gxAnimating() };
    }
    // How different two looks are: 0 the same, about 1 nothing in common. Counted over what is drawn, so that thin lines count as much as full colours
    function xplApart(one, two) { let sum = 0, all = 0; const a = one.pic, b = two.pic, back = [0.957, 0.91, 0.8]; for (let i = 0; i < a.length; i++) { sum += Math.abs(a[i] - b[i]); all += Math.max(Math.abs(a[i] - back[i % 3]), Math.abs(b[i] - back[i % 3])); } return sum / Math.max(1, all); }
    // '' when it is good to look at, else why not. was: the look of the drawing it started from, which sets the standard where it is heavier
    function xplFault(look, was) {
      const base = was || { dark: 0, black: 0, ms: 0, points: 0, wide: 1, thin: 1, used: 0.1, side: 0.12 };
      if (!look || !(look.points > 1) || !Number.isFinite(look.wide)) return 'none';
      if (look.ms > Math.max(700, Math.min(1500, base.ms * 1.6))) return 'slow';
      if (look.points > Math.max(300000, base.points * 1.2)) return 'lines';
      if (look.wide < Math.min(0.6, base.wide * 0.7) || look.thin < Math.min(0.2, base.thin * 0.6)) return 'small';
      if (look.wide > Math.max(2.1, base.wide * 1.2)) return 'large';
      if (look.used < Math.max(Math.min(0.055, base.used * 0.8), base.used * 0.3)) return 'empty';
      if (look.side > Math.max(0.2, base.side + 0.12)) return 'lopsided';
      if (look.dark > Math.max(0.42, base.dark + 0.08) || look.black > Math.max(0.45, base.black + 0.1)) return 'dark';
      if (look.moving && !(was && was.moving)) return 'moving';
      return '';
    }
    // Between good ones: neither thin nor heavy, filling its place
    const xplScore = look => Math.min(0.55, look.used) - 1.4 * Math.abs(look.dark - 0.17) - 0.5 * Math.abs(Math.min(1.2, look.wide) - 1) - 0.6 * look.black - 0.7 * look.side;

    /**
     * Looks for good settings near or far from base; a generator function, so that the page can do something between two tries.
     * o: { wild 0..1, other 'same' | 'group' | 'any', fx: also try an effect, want: good ones to choose from, tries, avoid: [looks], apart, rnd }
     * Gives { parts, look } or null.
     */
    function* xplHunt(base, o) {
      const rnd = o.rnd || XPL.rnd, good = [], tries = o.tries || 18, want = o.want || 1;
      const was = o.was || (o.other && o.other !== 'same' ? null : xplWith(base, xplLook));
      let spent = 0;
      for (let i = 0; i < tries && good.length < want && !(good.length && spent > 900); i++) {
        const start = performance.now();
        const got = xplWith(base, () => {
          let moved = 0;
          const jump = o.other && o.other !== 'same';
          if (jump) { xplOther(o.other, rnd); moved = 1; }
          const wild = o.wild * (1 - 0.6 * i / tries);           // nothing good yet: come closer
          moved += xplVary(jump ? wild * 0.6 : wild, rnd);
          const spare = o.fx ? FX.stages.filter(s => !s.hidden && state.fx[s.id] && !state.fx[s.id].on) : [];
          if (spare.length && rnd() < 0.7) {
            const s = spare[Math.floor(rnd() * spare.length) % spare.length]; state.fx[s.id] = Object.assign({}, fxParams(s.id), { on: true });
            xplItems().filter(it => it.path === 'fx__' + s.id && !xplLocked(it) && it.p.t === 'range' && it.on()).forEach(it => { if (rnd() < 0.5) { const scale = xplScale(it.p); xplSet(it, xplRound(it.p, scale.val(scale.def + (rnd() - scale.def) * 0.5))); } });
            moved++;
          }
          if (!moved) return { none: true };
          const bad = state.mode === 'generators' && XPL_BAD[state.generators.activeId];
          if (bad && bad(gxParams(state.generators.activeId))) return {};
          const parts = xplTake(); return { parts, look: xplLook() };
        });
        spent += performance.now() - start;
        if (got.none) return null;                                // everything is locked
        if (!got.look) { yield i; continue; }
        const fault = xplFault(got.look, was);
        if (!fault && !(o.avoid || []).concat(was || []).some(other => xplApart(other, got.look) < (o.apart || 0.2) * (1 - 0.75 * i / tries))) good.push(got);
        yield i;
      }
      good.sort((one, two) => xplScore(two.look) - xplScore(one.look));
      const best = good[0];
      if (!best) return null;
      // other fill colours in a drawing without fills change nothing: then they are not changed, nor named
      if (best.parts.illumination !== base.illumination && xplWhich(best.parts) === xplWhich(base)) {
        const plain = Object.assign({}, best.parts, { illumination: base.illumination }), look = xplWith(plain, xplLook);
        if (look && xplApart(look, best.look) < 0.002) best.parts = plain;
      }
      return best;
    }
    // Runs a hunt to its end, with a pause for the page between two tries. alive(): false stops it
    function xplRun(hunt, alive) {
      return new Promise((done, bad) => {
        const next = () => { if (!alive()) { done(undefined); return; } let step; try { step = hunt.next(); } catch (err) { bad(err); return; } if (step.done) done(step.value); else setTimeout(next, 0); };
        setTimeout(next, 0);
      });
    }

    /* ======================== 5. The panels ======================== */
    const XPL_CSS = `
      .xpl-panel { position: fixed; z-index: 45; display: flex; flex-direction: column; gap: 8px; padding: 12px; overflow-y: auto; border-radius: 10px; border: 1px solid rgba(251, 191, 36, 0.55); background: #261910; color: #f6e8c8; font-size: 12px; box-shadow: 0 10px 34px rgba(0, 0, 0, 0.6); pointer-events: auto; }
      .xpl-panel > * { flex: none; }
      .xpl-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; position: sticky; top: -12px; margin: -12px -12px 0; padding: 10px 12px 6px; background: #261910; z-index: 2; }
      .xpl-row { display: flex; flex-wrap: wrap; gap: 6px; }
      .xpl-row > button { flex: 1 1 auto; }
      .xpl-say { min-height: 2.6em; line-height: 1.4; color: #f3dfb0; }
      .xpl-say b { font-weight: 600; color: #fff3d2; }
      .xpl-lock { display: flex; align-items: center; gap: 7px; width: 100%; text-align: left; padding: 4px 6px; border-radius: 6px; border: 1px solid transparent; background: none; color: inherit; font-size: 12px; cursor: pointer; }
      .xpl-lock:hover { border-color: rgba(231, 201, 124, 0.5); }
      .xpl-lock .xpl-name { flex: 1; min-width: 0; }
      .xpl-lock .xpl-val { color: #f2c96a; text-align: right; max-width: 45%; overflow-wrap: anywhere; }
      .xpl-lock[aria-pressed="true"] { color: #cdb98f; background: rgba(0, 0, 0, 0.28); }
      .xpl-head { margin: 8px 0 2px; font-size: 11px; letter-spacing: 0.05em; color: #f2c96a; }
      .xpl-steps { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
      .xpl-step, .xpl-cell { display: flex; flex-direction: column; gap: 4px; padding: 5px; border-radius: 8px; border: 2px solid rgba(212, 172, 92, 0.35); background: rgba(0, 0, 0, 0.25); color: inherit; text-align: left; font-size: 11px; line-height: 1.3; cursor: pointer; min-width: 0; overflow-wrap: anywhere; }
      .xpl-step:hover, .xpl-cell:hover:not(:disabled) { border-color: #e7c97c; }
      .xpl-step[aria-current="true"] { border-color: #ffd76a; background: rgba(231, 201, 124, 0.16); }
      .xpl-step.xpl-later { opacity: 0.6; }
      .xpl-step canvas, .xpl-cell canvas, .xpl-now canvas { display: block; width: 100%; aspect-ratio: 1; border-radius: 5px; background: #f4e8cc; }
      .xpl-sheet { display: grid; grid-template-columns: 16.5rem minmax(0, 1fr); gap: 14px 18px; align-items: start; }
      .xpl-side { min-width: 0; font-size: 12px; display: flex; flex-direction: column; gap: 9px; }
      .xpl-now { width: 9.5rem; margin: 0 auto; }
      .xpl-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 9px; }
      .xpl-cell:disabled { cursor: default; }
      .xpl-small { font-size: 11px; line-height: 1.4; color: #e5d3a8; }
      #btn-xpl-undo:disabled, #btn-xpl-redo:disabled, .xpl-panel button:disabled, .xpl-side button:disabled { opacity: 0.45; cursor: default; }
      body.hc .xpl-panel, body.hc .xpl-top { background: #000; color: #fff; }
      @media (max-width: 1023px) { .xpl-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
      @media (max-width: 767px) { .xpl-sheet { grid-template-columns: minmax(0, 1fr); } .xpl-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .xpl-steps { grid-template-columns: repeat(3, minmax(0, 1fr)); } }`;
    function xplEl(tag, cls, text) { const el = document.createElement(tag); if (cls) el.className = cls; if (text != null) el.textContent = text; if (tag === 'button') el.type = 'button'; return el; }
    const XPL_BTN = 'brass-btn px-2.5 py-1 rounded text-xs font-mono-tech';
    const xplBtn = (text, title, run) => { const b = xplEl('button', XPL_BTN, text); if (title) b.title = title; b.addEventListener('click', run); return b; };
    function xplStyle() { if (!document.getElementById('xpl-css')) { const css = document.createElement('style'); css.id = 'xpl-css'; css.textContent = XPL_CSS; document.head.appendChild(css); } }

    // A capture on a square canvas of size css pixels
    function xplPaint(cv, cap, size) {
      const dpr = Math.min(2, window.devicePixelRatio || 1), px = Math.round(size * dpr), c = cv.getContext('2d'), R = state.baseRadiusMM || 45, b = cap && cap.box;
      cv.width = px; cv.height = px;
      c.fillStyle = PARCHMENT; c.fillRect(0, 0, px, px);
      if (!cap) return cv;
      let half = R * 1.12, mx = 0, my = 0;
      const need = Math.max(-b.x0, b.x1, -b.y0, b.y1) * 1.04;
      if (need > half) { if (need > half * 1.5) { mx = (b.x0 + b.x1) / 2; my = (b.y0 + b.y1) / 2; half = Math.max(b.w, b.h) / 2 * 1.06; } else half = need; }
      const k = px / 2 / half;
      makeReplay(cap.ops, c, k, px / 2 - mx * k, px / 2 - my * k);
      return cv;
    }
    // The words of a change on the page: every name and value on its own
    function xplWords(host, list, most) {
      host.textContent = '';
      if (list.length === most + 1) most++;                      // one more fits as well as the words for it
      list.slice(0, most).forEach((one, i) => {
        if (i) host.append(' · ');
        host.append(xplEl('span', '', I18N.mark(one.label)));
        if (one.now !== '') { host.append(' '); host.append(xplEl('b', '', I18N.mark((one.was !== '' && one.was !== undefined ? one.was + ' → ' : '') + one.now))); }
      });
      if (list.length > most) host.append(' ', xplEl('span', '', TX('and {1} more', list.length - most)));
    }

    /* ---------------- the lists of locks, in both windows ---------------- */
    // Gives { el, sync }. changed(): after a lock was changed
    function xplLocks(changed) {
      const box = xplEl('div'), tools = xplEl('div', 'xpl-row'), list = xplEl('div');
      const setAll = on => { xplItems().forEach(it => { if (it.on()) XPL.locks.set(it.id, on); }); sync(); if (changed) changed(); };
      tools.append(xplBtn('Lock all', 'No setting may change. Then open the locks of the few that may.', () => setAll(true)), xplBtn('Unlock all', 'Every setting may change, also frames, labels and the size.', () => setAll(false)),
        xplBtn('Usual locks', 'Locks only what rarely makes a drawing better: frames, labels, size and turn.', () => { xplItems().forEach(it => XPL.locks.delete(it.id)); sync(); if (changed) changed(); }));
      box.append(tools, list);
      function sync() {
        const at = [...list.querySelectorAll('.xpl-lock')].indexOf(document.activeElement); let group = '';
        list.textContent = '';
        const items = xplItems().filter(it => it.on()), groups = [...new Set(items.map(it => it.group))];
        groups.flatMap(name => items.filter(it => it.group === name)).forEach(it => {
          if (it.group !== group) { group = it.group; list.appendChild(xplEl('div', 'xpl-head', group)); }
          const shut = xplLocked(it), b = xplEl('button', 'xpl-lock'), sign = xplEl('span', '', shut ? '🔒' : '🔓'); sign.setAttribute('aria-hidden', 'true');
          b.setAttribute('aria-pressed', String(shut)); b.title = shut ? 'Locked: this setting stays as it is.' : 'Open: this setting may change.';
          b.append(sign, xplEl('span', 'xpl-name', it.p.label), xplEl('span', 'xpl-val', I18N.mark(xplSayFmt(it.p, xplGet(it)))));
          b.addEventListener('click', () => { XPL.locks.set(it.id, !xplLocked(it)); sync(); if (changed) changed(); });
          list.appendChild(b);
        });
        if (at >= 0) { const next = list.querySelectorAll('.xpl-lock')[at]; if (next) next.focus({ preventScroll: true }); }
      }
      sync();
      return { el: box, sync };
    }

    /* ---------------- the panel beside the drawing: history, Surprise me ---------------- */
    // Over the list at the left where that is on screen, else over the buttons above the drawing (a phone), else at the foot: the drawing stays in sight
    function xplPlace() {
      const el = XPL.panel && XPL.panel.el; if (!el) return;
      const list = document.getElementById('catalog-sidebar'), box = list && list.getBoundingClientRect(), beside = box && box.right > 200 && innerWidth >= 1024, page = document.getElementById('canvas-wrapper'), above = page ? page.getBoundingClientRect().top - 10 : 0;
      if (beside) Object.assign(el.style, { left: box.left + 4 + 'px', top: box.top + 4 + 'px', width: box.width - 8 + 'px', right: 'auto', bottom: 'auto', maxHeight: 'none', height: box.height - 8 + 'px' });
      else if (above > 240) Object.assign(el.style, { left: 6 + 'px', right: 6 + 'px', top: 6 + 'px', bottom: 'auto', width: 'auto', height: 'auto', maxHeight: above - 6 + 'px' });
      else Object.assign(el.style, { left: 6 + 'px', right: 6 + 'px', bottom: 6 + 'px', top: 'auto', width: 'auto', height: 'auto', maxHeight: '42vh' });
    }
    function xplClose() { const was = XPL.panel; if (!was) return; XPL.panel = null; XPL.job++; ctlHide(); const inside = was.el.contains(document.activeElement); was.el.remove(); if (inside && was.from && was.from.isConnected) was.from.focus(); xplButtons(); }
    function xplOpen(kind, title, from, build) {
      xplClose(); hideLibPage();
      const el = xplEl('section', 'xpl-panel'), top = xplEl('div', 'xpl-top'), shut = xplBtn('✕', '', xplClose);
      el.setAttribute('role', 'region'); el.setAttribute('aria-label', title); shut.setAttribute('aria-label', 'Close');
      top.append(xplEl('h2', 'font-display text-sm tracking-wider uppercase text-amber-300', title), shut); el.appendChild(top);
      el.addEventListener('keydown', ev => { if (ev.key === 'Escape') { ev.stopPropagation(); xplClose(); } });
      document.body.appendChild(el);
      XPL.panel = { kind, el, from, sync: () => {} };
      XPL.panel.sync = build(el) || (() => {});
      xplPlace(); xplButtons();
      return XPL.panel;
    }

    function xplHistory(from) {
      if (XPL.panel && XPL.panel.kind === 'history') { xplClose(); return; }
      xplNote();
      xplOpen('history', 'Undo history', from, el => {
        const row = xplEl('div', 'xpl-row'), undo = xplBtn('↶ Undo', 'One step back (Ctrl+Z)', xplUndo), redo = xplBtn('↷ Redo', 'One step forward again (Ctrl+Y)', xplRedo), grid = xplEl('div', 'xpl-steps');
        row.append(undo, redo);
        el.append(xplEl('p', 'xpl-small', 'The newest is at the top. Click a picture to go back to it. The history lasts until you close or reload this page.'), row, grid);
        const sync = () => {
          const job = ++XPL.job, was = document.activeElement, focus = grid.contains(was);
          undo.disabled = XPL.at <= 0; redo.disabled = XPL.at >= XPL.list.length - 1;
          grid.textContent = '';
          const todo = [];
          for (let i = XPL.list.length - 1; i >= 0; i--) {
            const step = XPL.list[i], before = XPL.list[i - 1], b = xplEl('button', 'xpl-step' + (i > XPL.at ? ' xpl-later' : ''));
            if (i === XPL.at) b.setAttribute('aria-current', 'true');
            if (!step.pic) todo.push(step);
            b.appendChild(step.pic || (step.pic = xplPaint(xplEl('canvas'), null, 118)));
            const name = xplEl('b', '', xplName(step.parts)); b.appendChild(name);
            if (before && xplWhich(before.parts) === xplWhich(step.parts)) { const words = xplEl('span'); xplWords(words, xplDiff(before.parts, step.parts), 2); b.appendChild(words); }
            else b.appendChild(xplEl('span', '', before ? 'Another drawing' : 'The start'));
            b.addEventListener('click', () => { xplNote(); xplGo(XPL.list.indexOf(step)); });
            grid.appendChild(b);
          }
          if (focus) grid.querySelector('[aria-current]')?.focus({ preventScroll: true });
          // the pictures, one after another, the nearest first
          todo.sort((one, two) => Math.abs(XPL.list.indexOf(one) - XPL.at) - Math.abs(XPL.list.indexOf(two) - XPL.at));
          const next = () => {
            if (job !== XPL.job || !XPL.panel) { todo.forEach(step => { step.pic = null; }); return; }
            if (!todo.length) return;
            if (!XPL.down) { const step = todo.shift(), cap = xplWith(step.parts, () => xplCapture()); if (cap) xplPaint(step.pic, cap, 118); }
            setTimeout(next, XPL.down ? 200 : 15);
          };
          setTimeout(next, 30);
        };
        sync();
        return sync;
      });
    }

    function xplSurprise(from) {
      if (XPL.panel && XPL.panel.kind === 'surprise') { XPL.panel.again(); return; }
      xplNote();
      xplOpen('surprise', 'Surprise me', from, el => {
        const row = xplEl('div', 'xpl-row'), say = xplEl('p', 'xpl-say'), set = xplEl('div', 'space-y-2'), more = xplEl('details', 'ctl-adv'), body = xplEl('div', 'ctl-adv-body');
        say.setAttribute('role', 'status');
        const go = xplBtn('🎲 Another one', 'Other settings by chance for the drawing on screen', () => again()), back = xplBtn('↶ Go back', 'Back to the drawing before this one (Ctrl+Z)', () => { XPL.job++; go.disabled = false; if (xplUndo()) say.textContent = TX('This is the one before.'); });
        row.append(go, back);
        const params = [gR('wild', 'How wild', 45, 5, 100, 5, { tip: 'Low stays close to the drawing you have. High changes more settings, and changes them further.' }),
          gS('other', 'Which drawing', 'same', [['same', 'The same drawing'], ['group', 'Another from the same group'], ['any', 'Any plate or generator']], { tip: 'Keeps the drawing you have, or takes another one from the library as well.' })];
        if (FX.stages.some(s => !s.hidden)) params.push(gB('withFx', 'Try an effect as well', false, { tip: 'Now and then switches on one of the effects, such as those in the Effects part of the settings.' }));
        ctlPanel(set, params, { get: () => ({ wild: XPL.wild, other: XPL.other, withFx: XPL.withFx }), set: vals => Object.assign(XPL, vals) });
        more.open = true; more.appendChild(xplEl('summary', '', 'What may change')); more.appendChild(body);
        body.appendChild(xplEl('p', 'xpl-small', 'Click a setting to lock it: it then stays as it is.'));
        const locks = xplLocks(); body.appendChild(locks.el);
        el.append(row, say, set, more);
        const sync = () => { back.disabled = XPL.at <= 0; locks.sync(); };
        async function again() {
          xplNote();
          const job = ++XPL.job, base = XPL.list[XPL.at], alive = () => job === XPL.job && XPL.panel && el.isConnected && XPL.list[XPL.at] === base;
          go.disabled = true; say.textContent = 'Looking for a good one…';
          let got = null;
          try { got = await xplRun(xplHunt(base.parts, { wild: XPL.wild / 100, other: XPL.other, fx: XPL.withFx, want: 3 }), alive); } catch (err) { console.error(err); }
          if (job === XPL.job) go.disabled = false;
          if (!alive()) return;
          if (!got) { say.textContent = xplItems().some(it => it.on() && !xplLocked(it)) ? 'Nothing good was found this time. Try again, or open more locks.' : 'Every setting is locked. Open at least one lock.'; return; }
          const same = xplWhich(base.parts) === xplWhich(got.parts);
          xplApply(got.parts); xplNote();
          if (same) xplWords(say, xplDiff(base.parts, got.parts), 6); else { say.textContent = ''; say.appendChild(xplEl('b', '', xplName(got.parts))); }
        }
        setTimeout(() => { if (XPL.panel && XPL.panel.el === el) { XPL.panel.again = again; again(); } }, 0);
        return sync;
      });
      XPL.panel.again = () => {};
    }

    /* ---------------- the variation sheet ---------------- */
    function xplVariations() {
      xplNote();
      if (!XPL.list[XPL.at]) return null;
      xplClose(); hideLibPage();
      return atelierDialog('Variation sheet', (body, close) => {
        const wrap = xplEl('div', 'xpl-sheet'), side = xplEl('div', 'xpl-side'), main = xplEl('div'), grid = xplEl('div', 'xpl-grid'), now = xplEl('div', 'xpl-now'), nowPic = xplEl('canvas'), say = xplEl('p', 'xpl-say');
        const trail = [];                                         // the sheets before this one, to go back to
        let sheet = null, job = 0;
        const alive = mine => mine === job && body.isConnected;
        say.setAttribute('role', 'status'); nowPic.setAttribute('role', 'img'); nowPic.setAttribute('aria-label', 'The drawing you have now');
        now.append(nowPic);
        const back = xplBtn('↶ Go back', 'Back to the sheet before this one', () => goBack()), fresh = xplBtn('Another 12', 'Twelve others round the same drawing', () => make(sheet.parts));
        const row = xplEl('div', 'xpl-row'); row.append(back, fresh);
        const set = xplEl('div'), more = xplEl('details', 'ctl-adv'), inside = xplEl('div', 'ctl-adv-body');
        let late = 0; const later = () => { clearTimeout(late); late = setTimeout(() => { if (body.isConnected) make(sheet.parts); }, 500); };
        ctlPanel(set, [gR('far', 'Near or far', 35, 5, 100, 5, { tip: 'How far the twelve may lie from the drawing you have. Low gives small differences, high very different ones.' })], { get: () => ({ far: XPL.far }), set: vals => { Object.assign(XPL, vals); later(); } });
        more.appendChild(xplEl('summary', '', 'Settings to vary')); more.appendChild(inside);
        inside.appendChild(xplEl('p', 'xpl-small', 'Open locks may change, closed ones stay. New pictures are made after each change.'));
        const locks = xplLocks(later); inside.appendChild(locks.el);
        const paper = xplEl('div'); paper.innerHTML = radioRow('xpl-paper', [['a4', 'A4'], ['letter', 'US Letter']], defaultPaper()); paper.setAttribute('role', 'group'); paper.setAttribute('aria-label', 'Paper');
        const print = xplBtn('Save the sheet as PDF', 'All twelve on one page to print, with the settings under each', async () => {
          const key = (paper.querySelector('input:checked') || {}).value || 'a4';
          try { localStorage.setItem('atelier-paper-size', key); } catch (err) { /* ignore */ }
          try { const page = xplPage(sheet, PAPERS[key]); await savePagesPDF([page], { title: 'Variation sheet', subtitle: '', params: '', stamp: new Date().toLocaleString() }, ['variations', slugTime()].join('-') + '.pdf'); showToast('Saved the variation sheet as a PDF.'); } catch (err) { console.error(err); showToast(`Export failed: ${err.message}`); }
        });
        const done = xplBtn('Keep it and close', 'Closes the sheet and keeps the drawing you have now', close);
        const end = xplEl('div', 'xpl-row'); end.append(print, done);
        side.append(now, say, row, set, more, paper, end);
        const lead = xplEl('p', 'xpl-small', 'Click the best one: it becomes your drawing, and twelve new ones are made round it.'); lead.style.marginBottom = 8 + 'px';
        main.append(lead, grid); wrap.append(side, main); body.appendChild(wrap);

        const cell = (item, n) => {
          const b = xplEl('button', 'xpl-cell'), words = xplEl('span'); b.disabled = !item || !item.parts;
          b.appendChild(item && item.pic ? item.pic : xplPaint(xplEl('canvas'), null, 170));
          if (item && item.parts) { const num = xplEl('b', '', String(n + 1) + '. '); xplWords(words, item.words, 3); words.prepend(num); b.addEventListener('click', () => choose(item)); }
          else words.textContent = item ? 'No other good one was found.' : '…';
          b.appendChild(words); return b;
        };
        const show = () => {
          xplPaint(nowPic, sheet.look && sheet.look.cap, 152); back.disabled = !trail.length; locks.sync();
          grid.textContent = ''; for (let i = 0; i < 12; i++) grid.appendChild(cell(sheet.cells[i], i));
          state12();
        };
        const state12 = () => {
          const ready = sheet.cells.length, good = sheet.cells.filter(one => one.parts).length;
          print.disabled = ready < 12 || !good;
          if (ready < 12) say.textContent = TX('Drawing {1} of 12…', ready + 1); else { say.textContent = ''; say.append(xplEl('b', '', xplName(sheet.parts))); if (!good) say.append(' ', xplEl('span', '', 'Nothing good was found. Open more locks, or go further.')); }
        };
        async function make(parts) {
          const mine = ++job;
          sheet = { parts, look: xplWith(parts, xplLook), cells: [] };
          show();
          await fill(mine);
        }
        async function fill(mine) {
          const own = sheet;
          while (own.cells.length < 12) {
            const avoid = own.cells.filter(one => one.parts).map(one => one.look), wild = XPL.far / 100;
            let got = null;
            try { got = await xplRun(xplHunt(own.parts, { wild, was: own.look, avoid, apart: 0.12 + 0.25 * wild, tries: 9 }), () => alive(mine)); } catch (err) { console.error(err); }
            if (!alive(mine)) return;
            const n = own.cells.length, item = got ? { parts: got.parts, look: got.look, words: xplDiff(own.parts, got.parts), pic: xplPaint(xplEl('canvas'), got.look.cap, 170) } : {};
            own.cells.push(item);
            grid.replaceChild(cell(item, n), grid.children[n]);
            state12();
            if (!got && !own.cells.some(one => one.parts) && own.cells.length >= 2) { while (own.cells.length < 12) own.cells.push({}); show(); }
          }
        }
        function choose(item) { trail.push(sheet); xplApply(item.parts); xplNote(); make(XPL.list[XPL.at].parts); (grid.querySelector('.xpl-cell:not(:disabled)') || fresh).focus({ preventScroll: true }); }
        function goBack() {
          if (!trail.length) return;
          const mine = ++job; sheet = trail.pop();
          xplApply(sheet.parts); xplNote(); show();
          fill(mine);                                             // one that was left before it was full goes on
        }
        XPL.sheet = goBack;
        const gone = new MutationObserver(() => { if (body.isConnected) return; gone.disconnect(); XPL.sheet = null; job++; ctlHide(); xplShow(); });
        gone.observe(document.body, { childList: true });
        make(XPL.list[XPL.at].parts);
      }, 66);
    }

    // The sheet as a page to print: 3 x 4 pictures, under each what is different, at the foot what they have in common
    function xplPage(sheet, paper) {
      const ppm = state.pxPerMM, W = paper.w, H = paper.h, edge = 12, rec = new VectorRecorder(), R = state.baseRadiusMM || 45;
      const cols = 3, rows = 4, top = 22, foot = 19, gap = 4, cw = (W - 2 * edge - (cols - 1) * gap) / cols, rh = (H - edge - top - foot) / rows, pic = Math.min(cw, rh - 14.5), size = 2.25 * ppm;
      const text = (str, x, y, font, align) => { rec.font = font; rec.textAlign = align || 'left'; rec.fillText(str, x * ppm, y * ppm); };
      const join = list => list.map(one => I18N.mark(one.label + (one.now !== '' ? ' ' + one.now : ''))).join(' · ');
      const lines = (str, wide, most) => { const all = I18N.rawRun(() => wrapText(str, wide * ppm, size)); I18N.mark(all); if (all.length > most) { all.length = most; all[most - 1] = I18N.mark(all[most - 1].replace(/[\s·]+$/, '') + ' …'); } return all; };
      rec.fillStyle = '#000000'; rec.textBaseline = 'alphabetic';
      text(xplName(sheet.parts), edge, 14, `bold ${4.6 * ppm}px Georgia`);
      text('Variation sheet: under each picture, what is different from the drawing it began with', edge, 18.8, `italic ${2.6 * ppm}px Georgia`);
      sheet.cells.slice(0, 12).forEach((item, n) => {
        if (!item.parts) return;
        const x = edge + (n % cols) * (cw + gap), y = top + Math.floor(n / cols) * rh, b = item.look.cap.box, half = Math.max(R * 1.06, -b.x0, b.x1, -b.y0, b.y1), k = pic / 2 / half * ppm;
        const cx = (x + cw / 2) * ppm, cy = (y + pic / 2) * ppm;
        rec.save(); rec.beginPath(); rec.rect((x + cw / 2 - pic / 2) * ppm, y * ppm, pic * ppm, pic * ppm); rec.clip();
        makeReplay(item.look.cap.ops, rec, k, cx, cy);
        rec.restore();
        rec.fillStyle = '#000000';
        text(String(n + 1), x, y + 3.4, `bold ${3.4 * ppm}px Georgia`);
        lines(join(item.words), cw, 4).forEach((ln, i) => text(ln, x, y + pic + 2.9 + i * 2.75, `${size}px Georgia`));
      });
      const all = xplWith(sheet.parts, () => xplItems().filter(it => it.on()).map(it => ({ label: xplShort(it.p.label), now: xplBrief(it.p, xplGet(it)) })));
      rec.fillStyle = '#000000';
      text('The drawing it began with:', edge, H - foot - 1.5 + 3, `bold ${size}px Georgia`);
      lines(join(all), W - 2 * edge, 4).forEach((ln, i) => text(ln, edge, H - foot + 4.6 + i * 2.8, `${size}px Georgia`));
      return { rec, wPx: W * ppm, hPx: H * ppm };
    }

    /* ---------------- buttons and start ---------------- */
    function xplButtons() {
      const off = (id, on) => { const b = document.getElementById(id); if (b) b.disabled = on; };
      off('btn-xpl-undo', XPL.at <= 0); off('btn-xpl-redo', XPL.at >= XPL.list.length - 1);
      const open = XPL.panel ? XPL.panel.kind : '';
      [['btn-xpl-history', 'history'], ['btn-xpl-surprise', 'surprise']].forEach(([id, kind]) => { const b = document.getElementById(id); if (b) b.setAttribute('aria-expanded', String(open === kind)); });
    }
    // The buttons and the open panel follow the history
    function xplShow() { xplButtons(); if (XPL.panel) XPL.panel.sync(); }

    toolButton({ id: 'btn-xpl-undo', label: '↶', title: 'Undo the last change of the settings or the drawing (Ctrl+Z)', modes: XPL_MODES, run: xplUndo });
    toolButton({ id: 'btn-xpl-redo', label: '↷', title: 'Do it again after an undo (Ctrl+Y)', modes: XPL_MODES, run: xplRedo });
    toolButton({ id: 'btn-xpl-history', label: 'Earlier versions', title: 'Small pictures of the drawings and settings before this one, to go back to', modes: XPL_MODES, run: xplHistory });
    toolButton({ id: 'btn-xpl-surprise', label: 'Surprise me', title: 'Other settings by chance for this drawing. You can lock what must stay', run: xplSurprise });
    toolButton({ id: 'btn-xpl-variations', label: 'Variations', title: 'Twelve small versions of this drawing: click the best and go on from there', run: xplVariations });

    xplStyle();
    xplKeys();
    window.addEventListener('resize', xplPlace);
    // the history begins when the last session is back; a mode without it closes the panel
    { const wait = setInterval(() => { if (XPL.list.length) { clearInterval(wait); return; } if (currentGeom) { xplNote(); xplButtons(); } }, 150); }
    setInterval(() => { if (!XPL.panel) return; if (!(XPL.panel.kind === 'history' ? XPL_MODES : FX.modes).includes(state.mode)) xplClose(); }, 400);
