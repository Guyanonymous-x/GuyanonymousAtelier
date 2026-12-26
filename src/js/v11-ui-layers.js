    /**
     * ============================================================================
     * V11 LAYERS (idea 9): two or more drawings on top of each other. The mix of two designs (idea 21) uses the first half of this file.
     *
     * A kept drawing is its settings, as in a share link, never its lines:
     *   lyTake()                    the drawing on screen as settings: { m, p, v, t ... } as linkPayload (v41.js) writes them, with the ink
     *                               and colouring, and without effects, step and number of copies
     *   lyRecord(d, scale, X, plain) such a drawing as recorded ops in mm (see make.js), finished, without guides. scale: px per mm, it
     *                               decides how thick lines are. X: its own effects. plain: single lines instead of woven bands.
     *                               The screen, the settings and the plates stay exactly as they were. Remembered.
     *   lyOpen(d)                   puts it on the screen as the present drawing; the effects stay as they are
     *   lyName(d)                   what it is called, translated
     *
     * state.fx.layers = { on, list, edit, base, cut, cutR }
     *   list  from the lowest to the highest: { d: drawing, X: its own effects, b: 1 below the present drawing, h: 1 hidden, s size %, t turn,
     *         x, y in mm, w line thickness, a see-through %, c '#rrggbb' line colour, m: 1 mirrored, f: 1 lines only }; standard values are left out
     *   edit  [] or [number of the layer that is open for editing, the drawing that was on the screen before]
     * The limit of nesting: a layer's own effects are all effects except Layers; a drawing in a mix has none of its own.
     * ============================================================================
     */
    const LY_MOST = 12;            // so many layers at most
    const LY_LISS = JSON.parse(JSON.stringify(state.lissajous));   // the settings a new visit starts with
    const LY_OWN = JSON.parse(JSON.stringify({ rose: state.generators.rose, celtic: state.generators.celtic, truchet: state.generators.truchet, penrose: state.generators.penrose }));
    const LY = { mem: new Map(), sel: -1, step: true, take: true, drag: false, grab: null, undo: [], last: '', paint: null, notes: [] };
    const lyCopy = v => JSON.parse(JSON.stringify(v));
    const lyNum = (v, std, min, max) => (Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : std);

    /* ---------------- a drawing as its settings ---------------- */
    // full: also the step and the number of copies, to come back to it later
    function lyTake(full) {
      const drift = state.mode === 'lissajous' && state.lissajous.drift, d = lyCopy(linkPayload());
      delete d.X;
      if (!full) { delete d.s; delete d.tc; }
      if (state.tileCount !== 1 && full) d.tc = state.tileCount;
      if (state.inkColor !== '#241f1c') d.ik = state.inkColor;
      if (state.illumination !== 'none') d.il = state.illumination;
      if (state.baseRadiusMM !== 45) d.r = state.baseRadiusMM;
      if (d.L) {
        const L = {};
        Object.keys(d.L).forEach(key => { if (key in LY_LISS && d.L[key] !== LY_LISS[key] && !(key === 'drift' || (!full && (key === 'stepIndex' || key === 'showWheels')))) L[key] = d.L[key]; });
        if (drift && !full) L.phaseDeg = Math.round(((state.lissajous.phaseDeg + performance.now() * 0.0006 * state.animSpeed / DEG) % 360) * 10) / 10;   // a moving figure is kept as it stands
        if (drift && full) L.drift = true;
        d.L = L;
      }
      if (d.G) {
        if (!full) delete d.G.stepIndex;
        const clock = GX_T[d.G.activeId];
        if (clock && gxAnimating() && !full) d.gt = Math.round(clock * 100) / 100;
      }
      return d;
    }
    function lyPlate(d) { return PATTERNS.findIndex(p => p.id === d.p); }
    // Can this version draw it?
    const lyKnown = d => !!d && typeof d === 'object' && (d.m === 'guided' ? lyPlate(d) >= 0 : d.m === 'generators' ? !!d.G && GENERATORS_LIST.some(g => g.id === d.G.activeId) : d.m === 'lissajous');
    function lyName(d) {
      if (!lyKnown(d)) return TX('A drawing this version does not have');
      if (d.m === 'guided') { const pat = PATTERNS[lyPlate(d)]; return TX(pat.name); }
      if (d.m === 'generators') return TX(GENERATORS_LIST.find(g => g.id === d.G.activeId).name);
      const L = Object.assign({}, LY_LISS, d.L);
      return TX('Lissajous figure {1} : {2}', L.a, L.b);
    }

    const LY_KEYS = ['mode', 'patternIndex', 'variationIndex', 'customFold', 'thetaOverride', 'deltaOverride', 'currentStep', 'stepProgress', 'userStrokes', 'baseRadiusMM', 'pxPerMM', 'tileCount', 'illumination', 'inkColor', 'strapwork', 'showDual', 'guideOpacity', 'showInstruments', 'compare', 'adv', 'lissajous', 'generators', 'fx'];
    // Runs fn while the state holds the drawing d, then puts everything back, also when something fails
    function lyWith(d, X, mem, scale, plain, fn) {
      const keep = LY_KEYS.map(key => state[key]), geom = currentGeom, cache = Object.assign({}, GEN_CACHE), busy = FX.busy, fxCache = FX.cache, plate = d.m === 'guided', pat = plate ? PATTERNS[lyPlate(d)] : null;
      const own = pat ? Object.entries(Object.getOwnPropertyDescriptors(pat)).filter(([, desc]) => 'value' in desc && desc.writable) : [];   // a build renews the plate's own steps and words
      const id = d.G ? d.G.activeId : '', hadClock = id in GX_T, clock = GX_T[id];
      const swap = from => { Object.keys(GEN_CACHE).forEach(key => { delete GEN_CACHE[key]; }); Object.assign(GEN_CACHE, from); };
      try {
        Object.assign(state, {
          mode: d.m, currentStep: 999, stepProgress: 1, userStrokes: [], baseRadiusMM: lyNum(d.r, 45, 5, 200), pxPerMM: scale, tileCount: 1, guideOpacity: 0, showInstruments: false,
          illumination: d.il in PALETTES ? d.il : 'none', inkColor: /^#[0-9a-f]{6}$/i.test(d.ik) ? d.ik : '#241f1c', strapwork: !!d.sw && !plain, showDual: !!d.du && !plain,
          compare: Object.assign({}, state.compare, { on: false }), adv: ctlFillAdv(d.A)
        });
        // ink in the very colour of the guides would be taken for a guide: draw it one shade off
        if (state.inkColor.toLowerCase() === GUIDE_COLOR) state.inkColor = '#8b6b42';
        swap(mem.gen || {});
        if (X) { state.fx = fxFill(X); if (state.fx.layers) state.fx.layers.on = false; FX.busy = 0; FX.cache = []; } else FX.busy = busy + 1;
        if (plate) {
          Object.assign(state, { patternIndex: PATTERNS.indexOf(pat), variationIndex: lyNum(d.v, 0, 0, Math.max(0, pat.variations.length - 1)), customFold: d.f == null ? null : lyNum(d.f, null, 3, 36), thetaOverride: d.t == null ? null : lyNum(d.t, null, 1, 89), deltaOverride: d.d == null ? null : lyNum(d.d, null, 0, 1) });
          currentGeom = mem.geom || (mem.geom = pat.build(state.baseRadiusMM, state.variationIndex, activeFoldFor(pat)));
        } else if (d.m === 'generators') {
          const from = d.G, G = Object.assign({}, state.generators, { activeId: id, stepIndex: 4 });
          Object.keys(LY_OWN).forEach(key => { G[key] = Object.assign({}, LY_OWN[key], from[key]); });
          G.ext = Object.assign({}, state.generators.ext, { [id]: ctlFilled(GX[id] ? GX[id].params : CLASSIC_ADV[id] || [], from.ext && from.ext[id]) });
          if (plain) G.celtic.weave = false;
          state.generators = G;
          GX_T[id] = lyNum(d.gt, 0, 0, 1e6);
        } else state.lissajous = Object.assign({}, LY_LISS, d.L, { stepIndex: 4, showWheels: false, drift: false });
        return fn();
      } finally {
        LY_KEYS.forEach((key, i) => { state[key] = keep[i]; });
        mem.gen = Object.assign({}, GEN_CACHE); swap(cache);
        currentGeom = geom; FX.busy = busy; FX.cache = fxCache;
        own.forEach(([key, desc]) => { pat[key] = desc.value; });
        if (hadClock) GX_T[id] = clock; else delete GX_T[id];
      }
    }
    // A small memory: the most recently used stay
    function lyMem(map, key, most, make) {
      const hit = map.get(key) || make();
      map.delete(key); map.set(key, hit);
      while (map.size > most) map.delete(map.keys().next().value);
      return hit;
    }
    // once: do not remember it (an in-between that is seen for one moment)
    function lyRecord(d, scale, X, plain, once) {
      if (!lyKnown(d)) return [];
      const mem = once ? { ops: [] } : lyMem(LY.mem, JSON.stringify([d, X || 0, plain ? 1 : 0, I18N.menu]), 24, () => ({ ops: [] }));
      let hit = mem.ops.find(item => item.scale === scale);
      if (hit) return hit.ops;
      let ops = [];
      try {
        ops = lyWith(d, X, mem, scale, plain, () => {
          const rec = new MakeRecorder(), guides = mkGuideColours();
          if (d.m === 'guided') renderPlate(rec, 0, 0, scale, { forExport: true });
          else if (d.m === 'generators') renderGeneratorsLab(rec, 0, 0, scale);
          else renderLissajousLab(rec, 0, 0, scale);
          const guide = s => guides.some(g => Math.abs(g.r - s.r) < 0.5 && Math.abs(g.g - s.g) < 0.5 && Math.abs(g.b - s.b) < 0.5 && (g.a === 1 || Math.abs(g.a - s.a) < 0.02));
          return rec.ops.filter(op => !((op.t === 'stroke' || op.t === 'fill') && guide(op.s))).map(op => mkMoveOp(op, 1 / scale, 0, 0));
        });
      } catch (e) { console.error('layer', d.m, e); }
      hit = { scale, ops };
      mem.ops.unshift(hit); mem.ops.length = Math.min(mem.ops.length, 2);
      return ops;
    }
    // Puts a kept drawing on the screen, as a share link would; the effects are not touched
    function lyOpen(d) {
      const o = lyCopy(d), fx = lyCopy(state.fx);         // a copy: opening settings writes into the effects
      if (o.G) { if (o.G.stepIndex == null) o.G.stepIndex = 4; o.G.ext = Object.assign({}, state.generators.ext, o.G.ext); }   // the other generators keep their settings
      if (o.L) o.L = Object.assign({}, LY_LISS, o.L);
      if (!openLinkSettings('#a=' + b64urlEncode(JSON.stringify(o)))) return false;
      Object.assign(state, { fx, inkColor: o.ik || '#241f1c', illumination: o.il || 'none', baseRadiusMM: o.r || 45, tileCount: o.tc || 1 });
      if (o.gt && o.G) GX_T[o.G.activeId] = o.gt;
      document.querySelectorAll('.ink-btn').forEach(b => b.classList.toggle('active', b.dataset.ink === state.inkColor));
      document.querySelectorAll('.illum-btn').forEach(b => b.classList.toggle('active', b.dataset.illum === state.illumination));
      document.querySelectorAll('.tile-btn').forEach(b => b.classList.toggle('active', parseInt(b.dataset.tile, 10) === state.tileCount));
      if (state.mode === 'generators') syncGeneratorGroupVisibility();
      fxSync(); updateHUD(); requestRedraw();
      return true;
    }

    /* ---------------- the look of a layer ---------------- */
    // One recorded op made k times as large, turned (radians), mirrored left to right if wanted, and moved: a copy
    function lyMoveOp(op, k, turn, mirror, dx, dy) {
      const co = Math.cos(turn), si = Math.sin(turn), f = mirror ? -1 : 1;
      const X = (x, y) => k * (f * x * co - y * si) + dx, Y = (x, y) => k * (f * x * si + y * co) + dy;
      const out = mkMoveOp(op, k, 0, 0);          // sizes, line widths, dashes; the places are set below
      if (op.d) {
        const arcs = new Map();
        out.d = op.d.map(o => {
          const seg = [o[0]];
          for (let i = 1; i < o.length; i += 2) seg.push(X(o[i], o[i + 1]), Y(o[i], o[i + 1]));
          if (o.arc) {
            if (!arcs.has(o.arc)) { const at = o.arc, ang = v => (mirror ? Math.PI - v : v) + turn; arcs.set(at, Object.assign({}, at, { cx: X(at.cx, at.cy), cy: Y(at.cx, at.cy), r: at.r * k, a0: ang(at.a0), a1: ang(at.a1) })); }
            Object.defineProperty(seg, 'arc', { value: arcs.get(o.arc), enumerable: false });
          }
          return seg;
        });
      }
      if (op.t === 'text') {                      // words are turned, never written backwards
        const r = op.rot || [1, 0, 0, 1];
        out.x = X(op.x, op.y); out.y = Y(op.x, op.y);
        out.rot = [co * r[0] - si * r[1], si * r[0] + co * r[1], co * r[2] - si * r[3], si * r[2] + co * r[3]];
      }
      if (op.t === 'img') { const m = op.m, o = [X(m[4], m[5]), Y(m[4], m[5])]; out.m = [k * (f * m[0] * co - m[1] * si), k * (f * m[0] * si + m[1] * co), k * (f * m[2] * co - m[3] * si), k * (f * m[2] * si + m[3] * co), o[0], o[1]]; }
      return out;
    }
    const lyList = list => (Array.isArray(list) ? list.filter(L => L && typeof L === 'object' && L.d && typeof L.d === 'object').slice(0, LY_MOST) : []);
    const lyColour = c => (typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c) ? parseColour(c) : null);
    const lySame = (s, c) => Math.abs(s.r - c.r) < 1.5 && Math.abs(s.g - c.g) < 1.5 && Math.abs(s.b - c.b) < 1.5;
    function lyOps(L, scale) {
      const ink = parseColour(/^#[0-9a-f]{6}$/i.test(L.d.ik) ? L.d.ik : '#241f1c'), to = lyColour(L.c), k = lyNum(L.s, 100, 5, 500) / 100, turn = lyNum(L.t, 0, -360, 360) * DEG;
      const wide = lyNum(L.w, 1, 0.1, 10), clear = 1 - lyNum(L.a, 0, 0, 100) / 100, x = lyNum(L.x, 0, -500, 500), y = lyNum(L.y, 0, -500, 500);
      let ops = lyRecord(L.d, scale, L.X && typeof L.X === 'object' ? L.X : null);
      if (L.f) ops = ops.filter(op => op.t !== 'img' && (op.t !== 'fill' || lySame(op.s, ink)));
      // "one colour" changes what is drawn in ink; a drawing without any ink gets all its lines in that colour
      const inked = to && ops.some(op => op.t === 'stroke' && lySame(op.s, ink));
      return ops.map(op => {
        const out = lyMoveOp(op, k, turn, !!L.m, x, y);
        if (out.s) {
          if (to && (inked ? lySame(op.s, ink) : op.t === 'stroke')) { out.s.r = to.r; out.s.g = to.g; out.s.b = to.b; }
          out.s.a = op.s.a * clear;
          if (op.t === 'stroke') { out.s.lw *= wide; out.s.dash = out.s.dash.map(v => v * wide); }
        }
        return out;
      });
    }
    // Remembers whether the drawing on the screen is the finished one, and has the panel say so when that changes
    function lyStep(last) {
      if (LY.step === last) return;
      LY.step = last;
      setTimeout(() => { if (LY.paint) LY.paint(); if (MX.paint) MX.paint(); }, 0);
    }
    const LY_WAIT = 'The drawing stands at a step on the way. Press Final to see this with the finished drawing.';
    // How far the drawing of a layer reaches from its own centre, in mm at 100 %
    function lyReach(L) {
      const scale = LY.scale || state.pxPerMM, ops = lyRecord(L.d, scale, L.X || null);
      if (!ops.length) return 45;
      if (!ops.reach) { let far = 0; const got = mkRead(ops, 0.5); got.lines.concat(got.fills).forEach(item => item.pts.forEach(p => { far = Math.max(far, Math.hypot(p[0], p[1])); })); Object.defineProperty(ops, 'reach', { value: Math.max(5, Math.min(120, far)), enumerable: false }); }
      return ops.reach;
    }
    function lyRun(ops, P, info) {
      lyStep(info.last);
      if (!info.last) return ops;               // the steps of a construction stay clear of other drawings
      const scale = info.scale || state.pxPerMM, list = lyList(P.list), edit = Array.isArray(P.edit) && P.edit.length ? P.edit[0] : -1;
      LY.scale = scale;
      const layer = below => {
        const out = [];
        list.forEach((L, i) => { if (L.h || i === edit || !!L.b !== below) return; lyOps(L, scale).forEach(op => out.push(op)); });
        if (!out.length || P.cut === 'none') return out;
        const rec = new VectorRecorder(), r = P.cutR;
        if (P.cut === 'square') rec.rect(-r, -r, 2 * r, 2 * r); else rec.arc(0, 0, r, 0, TAU);
        return [{ t: 'save' }, { t: 'clip', d: rec.path }].concat(out, [{ t: 'restore' }]);
      };
      const shown = P.base || edit >= 0 || !list.some((L, i) => !L.h && i !== edit);
      return layer(true).concat(shown ? ops : [], layer(false));
    }

    fxStage({
      id: 'layers', name: 'Layers: drawings on top of each other', order: 15,
      tip: 'Shows the drawings that you keep as layers together with the drawing on the screen. They show with the finished drawing, not with its steps.',
      params: [
        gB('base', 'Show the present drawing too', true, { tip: 'Off shows only the layers. The drawing that you are working on is then left out.' }),
        gS('cut', 'Cut the layers to a shape', 'none', [['none', 'Not cut'], ['circle', 'Circle'], ['square', 'Square']], { adv: true, tip: 'Cuts everything in the layers off at the edge of a circle or a square. The present drawing is not cut.' }),
        gR('cutR', 'From the centre to the cut (mm)', 45, 5, 120, 1, { adv: true, on: P => P.cut !== 'none', tip: 'The radius of the circle, or half the side of the square. The frame of a plate is 45 mm from the centre.' }),
        gD('list', []), gD('edit', [])
      ],
      run: lyRun, panel: lyPanel
    });

    /* ---------------- changing the list ---------------- */
    const lyNow = () => { const P = fxParams('layers'); return { list: lyList(P.list), edit: Array.isArray(P.edit) ? P.edit : [], P }; };
    // Every change goes through here. what: a name for a run of small changes (a slider), which one Undo takes back together
    function lyPut(vals, what) {
      const S = lyNow();
      if (!what || what !== LY.last) { LY.undo.push({ list: S.list, edit: S.edit }); if (LY.undo.length > 40) LY.undo.shift(); }
      LY.last = what || '';
      fxSet('layers', vals);
    }
    function lySet(i, vals) {
      const list = lyNow().list.slice(), L = Object.assign({}, list[i], vals);
      LY_LOOK.forEach(p => { if (L[p.k] === p.def || L[p.k] === false) delete L[p.k]; else if (L[p.k] === true) L[p.k] = 1; });
      ['c', 'h'].forEach(key => { if (!L[key]) delete L[key]; });
      list[i] = L;
      const sorted = lySorted(list), what = i + Object.keys(vals).join();
      if (LY.sel === i) LY.sel = sorted.indexOf(L);
      lyPut({ list: sorted }, what);
    }
    // Those below the present drawing come first; within each part the order stays
    const lySorted = list => list.filter(L => L.b).concat(list.filter(L => !L.b));
    function lyKeep() {
      const S = lyNow();
      if (S.edit.length) return;
      if (S.list.length >= LY_MOST) { showToast(TX('There is room for {1} layers. Remove one first.', LY_MOST)); return; }
      const L = { d: lyTake() }, X = LY.take ? lyEffects() : null;
      if (X) L.X = lyCopy(X);
      LY.sel = S.list.length;
      if (X) Object.keys(X).forEach(id => { state.fx[id] = Object.assign({}, state.fx[id], { on: false }); });   // they belong to the layer now
      lyPut({ on: true, list: S.list.concat([L]) });
      if (X) LY.undo[LY.undo.length - 1].fx = Object.keys(X);
      showToast(X ? 'Kept as a layer with its effects. They are now off for the drawing that you go on with.' : 'Kept as a layer. Now choose another drawing: it comes together with this one.');
    }
    // The effects that are on, without the layers themselves, or null
    function lyEffects() { const X = fxChanged() || {}; delete X.layers; return Object.keys(X).length ? X : null; }
    function lyMoveInList(i, up) {
      const list = lyNow().list.slice(), L = list[i], j = up ? i + 1 : i - 1, other = list[j];
      if (!L) return;
      if (up && L.b && (!other || !other.b)) { list[i] = Object.assign({}, L); delete list[i].b; }
      else if (!up && !L.b && (!other || other.b)) list[i] = Object.assign({}, L, { b: 1 });
      else if (other) { list[i] = other; list[j] = L; LY.sel = j; } else return;
      lyPut({ list });
    }
    function lyRemove(i) { const list = lyNow().list.slice(); list.splice(i, 1); LY.sel = Math.min(i, list.length - 1); lyPut({ list }); showToast('Layer removed. Undo brings it back.'); }
    function lyDouble(i) {
      const list = lyNow().list.slice();
      if (list.length >= LY_MOST) { showToast(TX('There is room for {1} layers. Remove one first.', LY_MOST)); return; }
      list.splice(i + 1, 0, lyCopy(list[i])); LY.sel = i + 1; lyPut({ list });
    }
    function lyUndo() {
      const was = LY.undo.pop();
      if (!was) return;
      LY.last = ''; LY.sel = Math.min(LY.sel, was.list.length - 1); if (LY.sel < 0 && was.list.length) LY.sel = was.list.length - 1;
      (was.fx || []).forEach(id => { state.fx[id] = Object.assign({}, state.fx[id], { on: true }); });
      const back = lyNow().edit, opened = back.length && !was.edit.length;
      fxSet('layers', { list: was.list, edit: was.edit });
      if (opened) lyOpen(back[1]);          // undoing "open for editing" brings the drawing from before back as well
    }
    function lyEdit(i) {
      const S = lyNow(), L = S.list[i];
      if (!L || !lyKnown(L.d)) { showToast('This version cannot open that drawing.'); return; }
      const was = lyTake(true);
      lyPut({ on: true, edit: [i, was] });
      if (lyOpen(L.d)) showToast('The layer is open: change it as you like, then put it back.');
    }
    // done: the drawing on the screen goes into the layer; else the layer stays as it was
    function lyEditEnd(done) {
      const S = lyNow(), [i, was] = S.edit, list = S.list.slice();
      if (done && list[i]) list[i] = Object.assign({}, list[i], { d: lyTake() });
      LY.undo.length = 0; LY.last = '';     // an older state of the list would ask for the edited drawing again
      fxSet('layers', { list, edit: [] });
      LY.sel = i;
      if (was) lyOpen(was);
      showToast(done ? 'The layer is changed, and your drawing is back.' : 'The layer is as it was, and your drawing is back.');
    }

    /* ---------------- how long the link gets ---------------- */
    // Plain words about the share link, or '' when nothing has to be said
    function lyLinkWords() {
      const link = shareLink();
      if (link.length > 2000) return TX('The share link is now {1} characters long. It opens in a browser, but some mail and message programs cut off links of more than about 2,000. To pass this on safely, save the settings as a file.', link.length);
      if (link.length > 300 && !QR.encode(link)) return TX('The share link is now {1} characters long: too long for a QR code, but it still works as a link.', link.length);
      return '';
    }
    // Shows them in el whenever the settings have been still for a moment
    function lyLinkNote(el, id) {
      let timer = 0;
      const show = () => { const words = state.fx[id].on ? lyLinkWords() : ''; el.textContent = words; el.hidden = !words; };
      return () => { clearTimeout(timer); timer = setTimeout(show, 300); };
    }

    /* ---------------- the panel ---------------- */
    const LY_LOOK = [
      gS('b', 'Place in the pile', 0, [[0, 'Above the present drawing'], [1, 'Below the present drawing']], { tip: 'Whether this layer lies over or under the drawing on the screen.' }),
      gR('s', 'Size of this layer (%)', 100, 10, 300, 1, { tip: 'Makes the layer smaller or larger. Its lines get thinner or thicker with it; set them with the line thickness.' }),
      gR('t', 'Turn this layer (°)', 0, -180, 180, 1, { tip: 'Turns the layer round its own centre. A plus value turns it clockwise.' }),
      gR('x', 'Move to the side (mm)', 0, -100, 100, 0.5, { tip: 'Moves the layer to the right, or with a minus value to the left.' }),
      gR('y', 'Move up or down (mm)', 0, -100, 100, 0.5, { tip: 'Moves the layer down, or with a minus value up.' }),
      gR('w', 'Line thickness (×)', 1, 0.25, 4, 0.05, { tip: 'Makes the lines of this layer thinner or thicker.' }),
      gR('a', 'See-through (%)', 0, 0, 90, 5, { tip: 'Lets what lies under it show through. Each line and each area becomes see-through by itself, so crossings look darker.' }),
      gB('m', 'Mirror this layer', false, { adv: true, tip: 'Swaps left and right in this layer. Words in it stay readable.' }),
      gB('f', 'Lines only', false, { adv: true, tip: 'Leaves out the coloured areas of this layer. Areas in the colour of the ink stay.' })
    ];
    const LY_CSS = `
      .lyr-box { font-size: 12px; }
      .lyr-box > * + * { margin-top: 8px; }
      .lyr-list { list-style: none; padding: 0; border: 1px solid rgba(212, 172, 92, 0.35); border-radius: 8px; overflow: hidden; }
      .lyr-list li { display: flex; align-items: center; gap: 4px; padding: 4px 6px; background: rgba(12, 10, 9, 0.55); }
      .lyr-list li + li { border-top: 1px solid rgba(212, 172, 92, 0.2); }
      .lyr-list li.lyr-on { background: rgba(231, 201, 124, 0.22); box-shadow: inset 3px 0 0 #e7c97c; }
      .lyr-list li.lyr-base { font-style: italic; color: rgba(254, 243, 199, 0.75); }
      .lyr-name { flex: 1; min-width: 0; text-align: left; background: none; border: 0; padding: 4px 2px; color: inherit; font: inherit; cursor: pointer; line-height: 1.25; overflow-wrap: anywhere; }
      .lyr-hid .lyr-name { opacity: 0.5; text-decoration: line-through; }
      .lyr-small { flex: none; min-width: 28px; min-height: 28px; padding: 0 5px; border-radius: 6px; font-size: 12px; }
      .lyr-small:disabled, .lyr-row button:disabled { opacity: 0.35; cursor: default; }
      .lyr-row { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
      .lyr-row button { padding: 5px 9px; border-radius: 6px; font-size: 11px; }
      .lyr-main { width: 100%; padding: 7px 9px; border-radius: 6px; font-size: 12px; }
      .lyr-set { border-left: 2px solid rgba(231, 201, 124, 0.5); padding-left: 8px; }
      .lyr-set > * + * { margin-top: 8px; }
      .lyr-note { color: #ffd9a0; line-height: 1.4; }
      .lyr-say { color: rgba(254, 243, 199, 0.8); line-height: 1.4; }
      .lyr-box [hidden] { display: none; }
      .lyr-box input[type=color] { width: 44px; height: 28px; padding: 1px; border-radius: 5px; border: 1px solid rgba(212, 172, 92, 0.5); background: #0c0a09; }`;
    function lyEl(tag, cls, text, title) { const el = document.createElement(tag); if (cls) el.className = cls; if (text) el.textContent = text; if (title) { el.title = title; } return el; }
    function lyButton(cls, text, title, run) { const b = lyEl('button', 'brass-btn ' + cls, text, title); b.type = 'button'; b.addEventListener('click', run); return b; }
    // A button with a sign on it: the words are for the reader of the page
    function lySign(sign, words, run) { const b = lyButton('lyr-small', sign, words, run); b.setAttribute('aria-label', words); return b; }
    function lyStyle() { if (LY.styled) return; LY.styled = true; const css = document.createElement('style'); css.textContent = LY_CSS; document.head.appendChild(css); }

    // The sliders of the settings have a number box already; this keeps attachNumberBoxes from adding a second one at the start
    function lyOneBox(body) { body.querySelectorAll('input[type="range"]').forEach(slider => { slider.dataset.nb = '1'; }); }
    function lyPanel(body) {
      lyOneBox(body);
      lyStyle();
      const box = lyEl('div', 'lyr-box'); body.appendChild(box);
      const keep = lyButton('lyr-main', 'Keep this drawing as a layer', 'Keeps the drawing on the screen, with all its settings. Then choose another drawing: both show together.', lyKeep);
      const with1 = lyEl('label', 'lyr-row'), tick = lyEl('input', 'accent-amber-500'); tick.type = 'checkbox'; tick.checked = LY.take;
      with1.append(tick, lyEl('span', '', 'Together with the effects that are on now')); with1.title = 'The effects go into the layer and are then switched off for the next drawing. Without this they stay on, for everything together.';
      tick.addEventListener('change', () => { LY.take = tick.checked; });
      const editing = lyEl('div', 'lyr-set'), list = lyEl('ul', 'lyr-list'), tools = lyEl('div', 'lyr-row'), set = lyEl('div', 'lyr-set'), say = lyEl('p', 'lyr-say'), note = lyEl('p', 'lyr-note'); note.hidden = true;
      editing.append(lyEl('p', 'lyr-say', 'A layer is open for editing: it is the drawing on the screen now. Change it with its own settings. Its place, size and effects as a layer come back afterwards.'));
      const ends = lyEl('div', 'lyr-row');
      ends.append(lyButton('', 'Put it back in the layer', 'The layer gets the drawing as it is on the screen now, and your earlier drawing returns.', () => lyEditEnd(true)), lyButton('', 'Leave the layer as it was', 'Forgets the changes, and your earlier drawing returns.', () => lyEditEnd(false)));
      editing.append(ends);
      const undo = lyButton('', 'Undo', 'Takes back the last change to the layers.', lyUndo);
      const drag = lyButton('', 'Move on the drawing', 'Drag the chosen layer on the drawing itself. The round handle sets its size and turn.', () => { LY.drag = !LY.drag; if (LY.drag && LY.sel < 0) LY.sel = lyNow().list.length - 1; LY.shown = ''; show(); requestRedraw(); });
      const clear = lyButton('', 'Remove all layers', 'Removes every layer. Undo brings them back.', () => { LY.sel = -1; lyPut({ list: [] }); });
      tools.append(undo, drag, clear);
      box.append(keep, with1, editing, list, tools, set, say, note);
      const linkNote = lyLinkNote(note, 'layers');

      // the settings of the chosen layer
      const api = { get: () => { const L = lyNow().list[LY.sel] || {}; return Object.assign(ctlDefaults(LY_LOOK), L, { b: L.b ? 1 : 0 }); }, set: vals => { if (lyNow().list[LY.sel]) lySet(LY.sel, vals); } };
      let look = null, colour = null;
      const paintSet = L => {
        set.innerHTML = ''; look = colour = null;
        if (!L) return;
        set.appendChild(lyEl('p', 'lyr-say', TX('Settings of the layer {1}', lyName(L.d))));
        const row = lyEl('div', ''), name = lyEl('span', 'ctl-name', ''), line = lyEl('div', 'lyr-row');
        name.appendChild(lyEl('span', '', 'Colour of its lines'));
        const pick = lyEl('input'); pick.type = 'color'; pick.setAttribute('aria-label', 'Colour of its lines');
        pick.addEventListener('input', () => lySet(LY.sel, { c: pick.value }));
        const own = lyButton('', 'Its own colours', 'Goes back to the colours in which the layer was kept.', () => lySet(LY.sel, { c: '' }));
        line.append(pick, own); row.append(name, line);
        ctlTip(row, 'Gives everything that is drawn in ink one colour of your choice. A drawing without ink lines gets it on all its lines.', name);
        colour = M => { pick.value = lyColour(M.c) ? M.c : M.d.ik || '#241f1c'; own.disabled = !M.c; };
        colour(L);
        const holder = lyEl('div', 'space-y-2');
        look = ctlPanel(holder, LY_LOOK, api);
        set.append(holder, row);
        const acts = lyEl('div', 'lyr-row');
        const edit = lyButton('', 'Open for editing', 'Puts this layer on the screen as the present drawing, to change its own settings. Your present drawing waits and comes back.', () => lyEdit(LY.sel));
        edit.disabled = !lyKnown(L.d);
        acts.append(edit, lyButton('', 'Copy this layer', 'Adds the same layer once more, right above this one.', () => lyDouble(LY.sel)), lyButton('', 'Remove this layer', 'Takes the layer away. Undo brings it back.', () => lyRemove(LY.sel)));
        set.append(acts);
        if (L.X) set.append(lyEl('p', 'lyr-say', TX('It has its own effects: {1}.', Object.keys(L.X).map(id => { const s = FX.stages.find(item => item.id === id); return s ? TX(s.name) : ''; }).filter(Boolean).join(', '))));
      };
      const paintList = (S, on) => {
        list.innerHTML = '';
        const base = () => { const li = lyEl('li', 'lyr-base'); li.appendChild(lyEl('span', 'lyr-name', S.P.base ? 'The present drawing' : 'The present drawing (not shown)')); return li; };
        let placed = false;
        for (let i = S.list.length - 1; i >= 0; i--) {
          const L = S.list[i];
          if (L.b && !placed) { list.appendChild(base()); placed = true; }
          const li = lyEl('li', (i === LY.sel ? 'lyr-on ' : '') + (L.h ? 'lyr-hid' : ''));
          const eye = lyEl('input', 'accent-amber-500'); eye.type = 'checkbox'; eye.checked = !L.h; eye.title = 'Show this layer'; eye.setAttribute('aria-label', 'Show this layer');
          eye.addEventListener('change', () => lySet(i, { h: eye.checked ? 0 : 1 }));
          const name = lyEl('button', 'lyr-name', lyName(L.d), 'Choose this layer to change it'); name.type = 'button'; name.setAttribute('aria-pressed', String(i === LY.sel));
          name.addEventListener('click', () => { LY.sel = LY.sel === i ? -1 : i; show(); requestRedraw(); });
          const up = lySign('▲', 'Move this layer up', () => lyMoveInList(i, true)), down = lySign('▼', 'Move this layer down', () => lyMoveInList(i, false));
          up.disabled = i === S.list.length - 1 && !L.b; down.disabled = i === 0 && !!L.b;
          li.append(eye, name, up, down); list.appendChild(li);
        }
        if (!placed) list.appendChild(base());
        list.hidden = !S.list.length || !on;
      };
      function show() {
        const S = lyNow(), on = !!state.fx.layers.on, editOn = S.edit.length > 0;
        if (LY.sel >= S.list.length) LY.sel = S.list.length - 1;
        const L = editOn || !on ? null : S.list[LY.sel], sign = JSON.stringify([S.list.map(M => [M.d, M.h, M.b, M.X ? 1 : 0]), LY.sel, S.edit, on, S.P.base, I18N.menu]);
        if (sign !== LY.shown) { LY.shown = sign; paintList(S, on && !editOn); paintSet(L); }
        else if (L && look) { look.sync(api.get()); colour(L); }
        keep.hidden = editOn; with1.hidden = editOn || !lyEffects(); editing.hidden = !editOn;
        tools.hidden = editOn || (!S.list.length && !LY.undo.length); undo.disabled = !LY.undo.length; clear.disabled = !S.list.length; drag.disabled = !on || !S.list.length;
        drag.setAttribute('aria-pressed', String(LY.drag)); drag.classList.toggle('active', LY.drag); set.hidden = !L;
        const lone = S.list.length && on && !editOn;
        say.textContent = editOn ? '' : S.list.length && !on ? 'The layers are kept, but not shown: tick “Use this effect” to see them.' : lone && !LY.step ? LY_WAIT : lone ? 'The list runs from the top layer to the bottom one. Layers show with the finished drawing, and they stand still.' : 'A layer keeps the settings of a drawing, not its lines, so it stays sharp and can be opened again. Up to 12 layers.';
        say.hidden = !say.textContent;
        linkNote();
      }
      LY.paint = show;
      FX.sync.push(show); body.addEventListener('change', show);
      I18N.onChange(() => { LY.shown = ''; show(); });
      show();
    }

    /* ---------------- moving a layer on the drawing itself ---------------- */
    // The pointer gives mm without the size and turn of a generator; layers lie on top of the finished drawing, in mm of the page
    function lyPagePoint(p, view) { const co = Math.cos(view.turn), si = Math.sin(view.turn), k = view.scale / lyPageScale(view); return [(p[0] * co - p[1] * si) * k, (p[0] * si + p[1] * co) * k]; }
    function lyPageScale(view) { if (state.mode !== 'generators') return view.scale; const id = state.generators.activeId, P = GX[id] ? gxParams(id) : classicAdv(id); return view.scale / ((P._s || 100) / 100); }
    function lyHandle(L) {
      const far = lyReach(L), k = lyNum(L.s, 100, 5, 500) / 100, turn = (lyNum(L.t, 0, -360, 360) - 90) * DEG, x = lyNum(L.x, 0, -500, 500), y = lyNum(L.y, 0, -500, 500);
      return { x, y, far, r: far * k, hx: x + far * k * Math.cos(turn), hy: y + far * k * Math.sin(turn) };
    }
    const lyChosen = () => { const S = lyNow(); return S.edit.length ? null : S.list[LY.sel] || null; };
    canvasTool({
      id: 'layers', cursor: () => 'move',
      active: () => LY.drag && FX.modes.includes(state.mode) && !!state.fx.layers.on && !!lyChosen(),
      down(p, ev, view) {
        const L = lyChosen(), at = lyPagePoint(p, view), H = lyHandle(L), near = 16 / lyPageScale(view);
        if (Math.hypot(at[0] - H.hx, at[1] - H.hy) < near) LY.grab = { kind: 'turn', H };
        else if (Math.hypot(at[0] - H.x, at[1] - H.y) < H.r + near) LY.grab = { kind: 'move', dx: H.x - at[0], dy: H.y - at[1] };
        else return false;
        LY.last = '';
        return true;
      },
      move(p, ev, view) {
        const at = lyPagePoint(p, view), G = LY.grab;
        if (!G || !lyChosen()) return;
        const snap = (v, step) => Math.round(v / step) * step;
        if (G.kind === 'move') { const x = lyNum(snap(at[0] + G.dx, 0.5), 0, -100, 100), y = lyNum(snap(at[1] + G.dy, 0.5), 0, -100, 100); lySet(LY.sel, { x: Math.abs(x) < 1 ? 0 : x, y: Math.abs(y) < 1 ? 0 : y }); }
        else {
          const dx = at[0] - G.H.x, dy = at[1] - G.H.y; let turn = Math.round(Math.atan2(dy, dx) / DEG + 90); if (turn > 180) turn -= 360;
          lySet(LY.sel, { s: lyNum(Math.round(Math.hypot(dx, dy) / G.H.far * 100), 100, 10, 300), t: turn });
        }
      },
      up() { LY.grab = null; LY.last = ''; },
      overlay(c, view) {
        const L = lyChosen(), k = lyPageScale(view);
        if (!L) return;
        const H = lyHandle(L);
        c.rotate(-view.turn);
        c.strokeStyle = '#1f5f8b'; c.lineWidth = 1.5; c.setLineDash([6, 4]);
        c.beginPath(); c.arc(H.x * k, H.y * k, H.r * k, 0, TAU); c.stroke(); c.setLineDash([]);
        c.beginPath(); c.moveTo(H.x * k - 6, H.y * k); c.lineTo(H.x * k + 6, H.y * k); c.moveTo(H.x * k, H.y * k - 6); c.lineTo(H.x * k, H.y * k + 6); c.stroke();
        c.fillStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.arc(H.hx * k, H.hy * k, 8, 0, TAU); c.fill(); c.stroke();
      }
    });
