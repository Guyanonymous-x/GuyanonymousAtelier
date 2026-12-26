    /**
     * ============================================================================
     * V11 COLOUR, PART 3: click to colour (the effect "Click to colour", and the bar at the foot of the drawing)
     * Colours given by hand are kept as marks in state.fx.paint.marks, one text per drawing:
     *     drawing ; reach ; look|look|... ; mark mark mark ...
     *   drawing  its name (clkDrawing): the marks belong to this drawing only
     *   reach    how far the drawing reached from its middle, in units, and how many mm a thousand units were
     *   look     '#rrggbb', '-' (no colour), '*kind,distance,thickness,direction' (a texture) or '*' (no texture)
     *   mark     o (this shape), m (all matching ones) or s (all in the same place of the symmetry), the number of the look, and then
     *            x, y, the root of the area and the radius of the largest circle of the clicked shape; a capital O, M or S when the edge
     *            of the drawing cut that shape off
     * A unit is a thousandth of the size of the drawing, its turn taken off: so marks stay with their shape when the drawing is made
     * larger, smaller or turned, and the thickness of lines never matters. A shape counts as the same only when its size fits as well.
     * state.fx.paint.kept has the marks of the last ten drawings, so that they are there again when one comes back. Links carry only marks.
     * ============================================================================
     */
    const CLK_PAINT = { open: false, brush: { what: '', mode: 'o' }, pick: false, focus: -1, hover: -1, keys: false, undo: [], redo: [], stroke: null, bar: null, sync: [], lost: '' };

    /* ---------------- marks ---------------- */
    // The size of one unit in mm, and the turn, as the settings say
    function clkUnit() {
      const R = state.baseRadiusMM || 45, pat = state.mode === 'guided' ? currentPattern() : null;
      if (pat) { const A = state.adv.plate; return pat.islamic ? { k: R * (pat.single ? 1 : A.tile / 100) / 1000, turn: A.turn * DEG } : { k: R / 1000, turn: 0 }; }
      const id = state.generators.activeId, P = state.mode === 'lissajous' ? state.adv.liss : GX[id] ? gxParams(id) : classicAdv(id);
      return { k: R * (P._s || 100) / 100 / 1000, turn: (P._t || 0) * DEG };
    }
    const clkSame = (got, i, mode) => (mode === 'o' ? [i] : clkOnce(got, 'same' + mode + i, () => { const of = (mode === 'm' ? clkKinds(got) : clkPlaces(got)).of, out = []; of.forEach((c, j) => { if (c === of[i]) out.push(j); }); return out; }));
    function clkPack(got, list) {
      const { k, turn } = clkUnit(), co = Math.cos(-turn), si = Math.sin(-turn), looks = [], num = v => String(Math.round(v)), mids = clkMids(got), rim = clkRim(got), sign = (mode, cut) => (cut ? mode.toUpperCase() : mode);
      const text = list.map(m => {
        let n = looks.indexOf(m.look); if (n < 0) n = looks.push(m.look) - 1;
        if (m.i < 0) return sign(m.mode, m.cut) + n.toString(36) + '.' + m.raw;
        const f = got.faces[m.i], [x, y] = f.centre;
        return sign(m.mode, rim.any && rim.cut(mids[m.i])) + n.toString(36) + '.' + [(x * co - y * si) / k, (x * si + y * co) / k, Math.sqrt(f.area) / k, f.inR / k].map(num).join('.');
      });
      return list.length ? [clkDrawing(), num(got.reach / k) + ',' + Math.round(k * 1e5) / 100, looks.join('|'), text.join(' ')].join(';') : '';
    }
    // The marks laid on the shapes: { list: [{ mode, look, i, raw }], fit, total, out, lost }
    function clkResolve(got, marks) {
      const key = JSON.stringify(clkUnit()) + marks, before = got.laid || (got.laid = []), was = before.find(e => e.key === key); if (was) return was.res;
      const res = (() => {
        const [, reach, looks, text] = String(marks || '').split(';'), empty = { list: [], fit: 0, total: 0, out: 0, weak: 0, lost: false };
        if (!text) return empty;
        const table = looks.split('|'), all = text.split(' ').map(word => { const parts = word.slice(1).split('.'); const mode = word[0].toLowerCase(); return { mode: 'oms'.includes(mode) ? mode : 'o', cut: mode !== word[0], look: table[parseInt(parts[0], 36)] || '-', raw: parts.slice(1).join('.'), at: parts.slice(1).map(Number) }; }).filter(m => m.at.length === 4 && m.at.every(Number.isFinite));
        const { k, turn } = clkUnit(), co = Math.cos(turn), si = Math.sin(turn), mids = clkMids(got), rim = clkRim(got), cut = i => rim.any && rim.cut(mids[i]);
        const [span, was] = reach.split(',').map(Number), other = got.reach / Math.max(1, span || 1);
        const lay = unit => {
          const sameRim = Math.abs(got.reach / unit / Math.max(1, span || 1) - 1) < 0.01;      // the edge cuts the same shapes in the same way
          let fit = 0, out = 0, weak = 0; const list = all.map(m => {
            const x = (m.at[0] * co - m.at[1] * si) * unit, y = (m.at[0] * si + m.at[1] * co) * unit, i = clkAt(got, [x, y]), far = Math.hypot(x, y) > got.reach * 0.93;
            if (i < 0) { if (far) out++; return Object.assign({}, m, { i: -1 }); }
            const f = got.faces[i], side = Math.max(1, m.at[2]), slack = 1.5 + 0.1 / unit, sure = Math.abs(Math.sqrt(f.area) / unit - side) < 0.08 * side + slack && Math.abs(f.inR / unit - m.at[3]) < 0.1 * m.at[3] + slack, ok = sure || (!sameRim && (m.cut || cut(i)));
            if (ok) fit++; if (ok && !sure) weak++;                    // a shape cut off by another edge may have another size; it proves nothing
            return Object.assign({}, m, { i: ok ? i : -1 });
          });
          return { list, fit, out, weak, total: all.length, unit };
        };
        let best = lay(k);
        // some drawings keep their size in mm, or fill their frame, whatever the settings say: then the marks follow that
        [other, was / 1000].forEach(unit => { if (best.fit - best.weak < best.total && unit > 0 && Math.abs(unit / best.unit - 1) > 0.002) { const two = lay(unit); if (two.fit - two.weak > best.fit - best.weak) best = two; } });
        best.lost = best.fit - best.weak < 0.6 * Math.max(1, best.total - best.out - best.weak);
        if (best.unit !== k) best.list = best.list.filter(m => m.i >= 0);     // places in another unit cannot be kept
        return best;
      })();
      before.unshift({ key, res }); before.length = Math.min(before.length, 5); return res;
    }
    // The colour and the texture of each shape after all marks: undefined where nothing was given
    function clkLooks(got, list) {
      const col = new Array(got.faces.length), tex = new Array(got.faces.length); let cols = 0, texs = 0;
      list.forEach(m => { if (m.i < 0) return; const isTex = m.look[0] === '*', put = isTex ? tex : col; if (isTex) texs++; else cols++; clkSame(got, m.i, m.mode).forEach(j => { put[j] = m.look; }); });
      return { col: cols ? col : null, tex: texs ? tex : null };
    }
    const clkMarksOf = marks => String(marks || '').split(';')[0];
    function clkPut(marks, quiet) {
      const name = clkDrawing(), F = state.fx.paint; let kept = (Array.isArray(F.kept) ? F.kept : []).filter(text => clkMarksOf(text) !== name);
      if (marks) kept.unshift(marks);
      let size = 0; kept = kept.slice(0, 10).filter((text, i) => { size += text.length; return i === 0 || size < 60000; });
      if (!quiet) { CLK_PAINT.undo.push(clkMarksOf(F.marks) === name ? F.marks : ''); if (CLK_PAINT.undo.length > 100) CLK_PAINT.undo.shift(); CLK_PAINT.redo = []; }
      fxSet('paint', { on: true, marks, kept }); clkBarSync();
    }
    // Another drawing has come: its own marks take the place of the ones before
    function clkSwap() {
      const F = state.fx.paint, name = clkDrawing(); if (!name || clkMarksOf(F.marks) === name) return;
      const kept = Array.isArray(F.kept) ? F.kept.slice() : [], here = kept.find(text => clkMarksOf(text) === name) || '';
      if (F.marks && !kept.some(text => clkMarksOf(text) === clkMarksOf(F.marks))) kept.unshift(F.marks);
      if (!here && !F.marks) return;
      CLK_PAINT.undo = []; CLK_PAINT.redo = []; CLK_PAINT.focus = CLK_PAINT.hover = -1;
      fxSet('paint', { marks: here, kept: kept.slice(0, 10) }); clkBarSync();
    }
    function clkUndo(back) {
      const from = back ? CLK_PAINT.undo : CLK_PAINT.redo, to = back ? CLK_PAINT.redo : CLK_PAINT.undo; if (!from.length) { clkSay(back ? 'There is nothing to undo.' : 'There is nothing to redo.'); return; }
      const F = state.fx.paint; to.push(clkMarksOf(F.marks) === clkDrawing() ? F.marks : ''); clkPut(from.pop(), true);
    }
    // The marks that hold for the drawing on screen now
    const clkHere = () => (CLK.last && CLK.last.name === clkDrawing() ? CLK.last.got : null);
    function clkNow() { const got = clkHere(), F = state.fx.paint; if (!got) return null; const res = clkResolve(got, clkMarksOf(F.marks) === clkDrawing() ? F.marks : ''); return { got, res, list: res.lost ? [] : res.list }; }
    // Gives a shape (and those that go with it) the look of the brush. Returns false when it had it already
    function clkGive(i, look, mode, quiet) {
      const now = clkNow(); if (!now || !now.got.faces[i]) return false;
      const { got, list } = now, same = clkSame(got, i, mode), hit = new Set(same), isTex = look[0] === '*', had = clkLooks(got, list)[isTex ? 'tex' : 'col'];
      if (had && same.every(j => had[j] === look)) return false;
      const rest = list.filter(m => (m.look[0] === '*') !== isTex || m.i < 0 || !clkSame(got, m.i, m.mode).every(j => hit.has(j)));
      if (rest.length > 2500) { clkSay('That is the most that can be coloured by hand. Clear some of it, or colour matching shapes together.'); return false; }
      rest.push({ mode, look, i }); clkPut(clkPack(got, rest), quiet); return true;
    }

    /* ---------------- the effect ---------------- */
    fxStage({
      id: 'paint', name: 'Click to colour', order: 52,
      tip: 'Colours you place yourself, shape by shape. They lie over the colours of the other effects and under the lines.',
      params: [gD('marks', '')],
      run(ops, P, info) {
        const mine = clkMarksOf(P.marks) === clkDrawing();
        if (!mine && info.screen) setTimeout(clkSwap, 0);
        if (!(mine && P.marks) && !(CLK_PAINT.open && info.screen)) return ops;
        const got = clkFaces(ops, info, 'paint'); if (!got) return ops;
        const res = clkResolve(got, mine ? P.marks : '');
        if (res.lost) {
          clkNote(info, 'paint', 'The pattern itself has changed, so the colours you placed were taken off. Go back to the earlier settings to see them again, or start anew.', 'warn');
          if (info.screen && CLK_PAINT.lost !== P.marks) { CLK_PAINT.lost = P.marks; showToast('The pattern itself has changed: the colours you placed were taken off.'); }
          return ops;
        }
        CLK_PAINT.lost = ''; const gone = res.total - res.fit - res.out;
        clkNote(info, 'paint', gone ? clkT('{1} of {2} coloured places no longer fit the changed pattern and are not shown.', gone, res.total) : clkT('{1} shapes can be coloured. {2} colours or textures placed.', got.faces.length, res.total), gone ? 'warn' : '');
        if (!res.list.length) return ops;
        const look = clkLooks(got, res.list), C = info.clk, cut = clkUnder(ops, got), own = cut.under.filter(op => !op.mine), rule = fxParams('colour'), byRule = C.col;
        let under = own; const fills = [];
        if (look.col) {
          const hand = Array.from(look.col, hex => (hex && hex !== '-' ? hex : null)), bare = got.faces.map((f, i) => i).filter(i => look.col[i] === '-');
          if (byRule) fills.push(...clkFills(got, byRule.map((hex, i) => (look.col[i] ? null : hex)), rule.a / 100, rule.edge));
          if (own.length && bare.length) {      // the drawing's own colours, with these shapes cut out
            const b = mkBox(got.faces.map(f => f.pts)), d = []; clkRing(d, [[b.x0 - 9, b.y0 - 9], [b.x1 + 9, b.y0 - 9], [b.x1 + 9, b.y1 + 9], [b.x0 - 9, b.y1 + 9]], true); bare.forEach(i => clkPath(d, got.faces[i], 0));
            under = [{ t: 'save', u: 1 }, { t: 'clip', d, u: 1 }, ...own, { t: 'restore', u: 1 }];
          }
          fills.push(...clkFills(got, hand, 1, byRule ? rule.edge : 0));
          C.col = got.faces.map((f, i) => (look.col[i] ? hand[i] : byRule ? byRule[i] : f.col));
        } else if (byRule) fills.push(...clkFills(got, byRule, rule.a / 100, rule.edge));
        let marks = [];
        if (look.tex) { C.tex = look.tex; if (!state.fx.texture.on) marks = clkTexOps(got, Array.from(look.tex, clkTexRead), 'ink', C.col).ops; }
        return [...under, ...fills, ...marks, ...cut.over];
      },
      panel(body) {
        const row = document.createElement('div'); row.className = 'flex flex-wrap gap-1.5';
        row.append(clkButton('Start colouring', 'Click or tap the shapes of the drawing to colour them', () => clkOpen(true)), clkButton('Clear all', 'Take away every colour and texture you placed on this drawing. Undo brings them back.', clkClear));
        body.append(row, clkNoteEl('paint'));
      }
    });
    state.fx.paint.kept = [];

    /* ---------------- the bar ---------------- */
    const clkSay = text => { clkTell('bar', text); };
    function clkClear() { if (clkMarksOf(state.fx.paint.marks) !== clkDrawing() || !state.fx.paint.marks) { clkSay('Nothing has been coloured by hand yet.'); return; } clkPut(''); clkSay('All colours you placed were taken away. Undo brings them back.'); }
    function clkBarSync() { CLK_PAINT.sync.forEach(fn => fn()); }
    function clkAtEnd() { return state.mode === 'guided' ? state.currentStep >= (currentPattern().steps || []).length - 1 : (state.mode === 'generators' ? state.generators.stepIndex : state.lissajous.stepIndex) >= 4; }
    function clkOpen(on) {
      if (on === CLK_PAINT.open) { if (on && canvas) canvas.focus({ preventScroll: true }); return; }
      if (on && !FX.modes.includes(state.mode)) return;
      if (on) hideLibPage();                  // the drawing must be in sight
      CLK_PAINT.open = on; CLK_PAINT.pick = false; CLK_PAINT.hover = CLK_PAINT.focus = -1; CLK_PAINT.keys = false;
      const card = document.getElementById('step-guide-card'), button = document.getElementById('btn-colour');
      if (card) card.style.display = on ? 'none' : '';
      const hud = document.getElementById('hud-radius'), stage = document.getElementById('canvas-wrapper'), top = hud && stage && stage.parentElement && [...stage.parentElement.children].find(el => el !== stage && el.contains(hud)); if (top) top.style.display = on && clkSmall() ? 'none' : '';      // a small screen needs its height for the drawing
      if (button) { button.classList.toggle('active', on); button.setAttribute('aria-pressed', String(on)); }
      if (canvas) { canvas.tabIndex = on ? 0 : -1; if (on) canvas.setAttribute('aria-label', 'The drawing. Arrow keys choose a shape, Enter colours it.'); else canvas.removeAttribute('aria-label'); canvas.style.cursor = ''; canvas.style.touchAction = ''; }
      if (!on) { if (CLK_PAINT.bar) CLK_PAINT.bar.remove(); CLK_PAINT.bar = null; CLK_PAINT.sync = []; CLK.noteEls.bar = []; if (!state.fx.paint.marks) fxSet('paint', { on: false }); requestRedraw(); return; }
      if (!CLK_PAINT.brush.what) CLK_PAINT.brush.what = clkSplit(state.fx.colour.cols)[0] || '#1f4e79';
      if (state.isPlaying || !clkAtEnd()) { const end = document.getElementById('btn-complete-all'); if (end) end.click(); }
      clkTell('bar', clkMoving() ? 'Stop the movement first: a moving drawing cannot be coloured.' : (state.tileCount !== 1 && state.mode !== 'guided') || (state.compare && state.compare.on) ? 'Set “Repeat Grid” to one copy and close the comparison: only a single drawing can be coloured by clicking.' : 'Click or tap a shape. With the keyboard: arrow keys and Enter.');
      clkBuildBar(); fxSet('paint', { on: true }); clkSwap(); if (canvas && canvas.focus) canvas.focus({ preventScroll: true });
    }
    const clkSmall = () => window.innerWidth < 640;
    function clkBuildBar() {
      const bar = document.createElement('div'), B = CLK_PAINT.brush; CLK_PAINT.bar = bar; CLK_PAINT.sync = []; CLK.noteEls.bar = [];
      bar.id = 'clk-bar'; bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'Click to colour'); bar.className = 'wood-panel rounded-xl border border-amber-400/50 shadow-2xl pointer-events-auto text-amber-100 text-xs';
      bar.style.cssText = 'flex:none;margin-top:8px;padding:7px 10px;max-height:38vh;overflow:auto';      // under the drawing, which gets smaller: nothing of it is covered
      const row = () => { const r = document.createElement('div'); r.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:5px'; if (clkSmall()) r.style.cssText += ';flex-wrap:nowrap;overflow-x:auto;padding:3px'; bar.appendChild(r); return r; };
      const first = row(), chips = document.createElement('div'); chips.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px;align-items:center'; first.appendChild(chips);
      const setBrush = what => { B.what = what; CLK_PAINT.pick = false; clkBarSync(); };
      const chip = (hex, n) => { const b = document.createElement('button'), on = B.what === hex; b.type = 'button'; b.style.cssText = `width:28px;height:28px;min-width:0;padding:0;background:${hex};border:2px solid ${on ? '#fff' : 'rgba(0,0,0,0.5)'};box-shadow:0 0 0 2px ${on ? '#e7a93c' : 'transparent'};border-radius:6px`; b.title = clkName(hex) + ' ' + hex; b.setAttribute('aria-label', (n ? n + ': ' : '') + clkName(hex)); b.setAttribute('aria-pressed', String(on)); b.addEventListener('click', () => setBrush(hex)); return b; };
      const free = document.createElement('input'); free.type = 'color'; free.title = 'Any other colour'; free.setAttribute('aria-label', 'Any other colour'); free.style.cssText = 'width:34px;height:28px;padding:1px;border-radius:6px;background:#2a1b0f;border:1px solid #c79b4b;cursor:pointer';
      free.addEventListener('input', () => setBrush(free.value));
      const none = clkButton('No colour', 'The next shapes you click lose their colour', () => setBrush(B.what[0] === '*' ? '*' : '-')), pick = clkButton('Pick up', 'Takes the colour or texture of the shape you click next (key P)', () => { CLK_PAINT.pick = !CLK_PAINT.pick; clkBarSync(); });
      const what = document.createElement('select'); what.className = 'bg-stone-950 border border-amber-500/30 rounded px-1 py-0.5 text-amber-100'; what.title = 'What the shapes get. Distance, thickness and direction of a texture are those set under Textures.'; what.setAttribute('aria-label', 'Colour or texture');
      [['', 'Colour']].concat(CLK_TEX.filter(t => t[0] !== 'none')).forEach(([id, label]) => { const o = document.createElement('option'); o.value = id; o.textContent = label; what.appendChild(o); });
      what.addEventListener('change', () => setBrush(what.value ? clkTexLook(what.value) : clkSplit(state.fx.colour.cols)[0] || '#1f4e79'));
      first.append(free, none, pick, what);
      const second = row(), mode = document.createElement('select'); mode.className = what.className; mode.setAttribute('aria-label', 'What one click colours'); mode.title = 'What one click colours'; [['o', 'One shape', 'Colours only the shape you click'], ['m', 'Matching shapes', 'Colours every shape of the same form and size, also turned or mirrored'], ['s', 'Same place in the symmetry', 'Colours every shape that has the same place when the drawing is turned, mirrored or repeated']].forEach(([id, label, title]) => { const o = document.createElement('option'); o.value = id; o.textContent = label; o.title = title; mode.appendChild(o); });
      mode.addEventListener('change', () => { B.mode = mode.value; clkBarSync(); requestRedraw(); }); second.appendChild(mode);
      const undo = clkButton('Undo', 'Undo the last colour (Ctrl+Z)', () => clkUndo(true)), redo = clkButton('Redo', 'Do it again (Ctrl+Y)', () => clkUndo(false));
      second.append(undo, redo, clkButton('Clear all', 'Take away every colour and texture you placed on this drawing. Undo brings them back.', clkClear), clkButton('Palettes…', 'Choose, make and change palettes', () => clkPaletteDialog()), clkButton('Close the bar', 'Close this bar. The colours stay.', () => { clkOpen(false); const b = document.getElementById('btn-colour'); if (b) b.focus(); }));
      bar.append(clkNoteEl('bar'), clkNoteEl('paint'));
      const show = () => {
        const cols = clkSplit(state.fx.colour.cols), extra = B.what[0] === '#' && !cols.includes(B.what) ? [B.what] : [], isTex = B.what[0] === '*'; held = [...chips.children].indexOf(document.activeElement); chips.innerHTML = ''; cols.concat(extra).forEach((hex, i) => chips.appendChild(chip(hex, i < 9 ? i + 1 : 0))); if (held >= 0 && chips.children[held]) chips.children[held].focus({ preventScroll: true });
        if (B.what[0] === '#') free.value = B.what; if (!isTex) what.value = ''; else if (B.what.length > 1) what.value = B.what.slice(1).split(',')[0];
        none.classList.toggle('active', B.what === '-' || B.what === '*'); none.textContent = isTex ? 'No texture' : 'No colour'; pick.classList.toggle('active', CLK_PAINT.pick); pick.setAttribute('aria-pressed', String(CLK_PAINT.pick));
        mode.value = B.mode;
        undo.disabled = !CLK_PAINT.undo.length; redo.disabled = !CLK_PAINT.redo.length; [undo, redo].forEach(b => { b.style.opacity = b.disabled ? 0.45 : 1; });
      };
      if (clkSmall()) [first, second].forEach(r => [...r.children].forEach(el => { el.style.flexShrink = '0'; el.style.whiteSpace = 'nowrap'; }));
      if (clkSmall()) chips.style.flexWrap = 'nowrap';
      CLK_PAINT.sync.push(show); show(); const stage = document.getElementById('canvas-wrapper'); if (stage) stage.after(bar); else document.body.appendChild(bar);
    }

    /* ---------------- names of colours, for the ear and for the hint ---------------- */
    function clkName(hex) {
      const [L, a, b] = clkLab(hex), strong = Math.hypot(a, b), hue = (Math.atan2(b, a) / DEG + 360) % 360; let name;
      if (strong < 0.025) return I18N.T(L > 0.95 ? 'white' : L < 0.22 ? 'black' : L > 0.75 ? 'light grey' : L < 0.42 ? 'dark grey' : 'grey');
      if (hue < 12 || hue >= 345) name = 'pink'; else if (hue < 40) name = L > 0.75 ? 'pink' : 'red'; else if (hue < 78) name = L < 0.55 ? 'brown' : 'orange'; else if (hue < 112) name = L < 0.5 ? 'brown' : 'yellow'; else if (hue < 165) name = 'green'; else if (hue < 215) name = 'turquoise'; else if (hue < 285) name = 'blue'; else name = 'purple';
      name = I18N.T(name); return L > 0.82 ? I18N.T('light {1}', name) : L < 0.42 ? I18N.T('dark {1}', name) : name;
    }
    function clkDescribe(got, i) {
      const kinds = clkKinds(got), alike = kinds.of.reduce((sum, c) => sum + (c === kinds.of[i] ? 1 : 0), 0), look = clkColAt(i);
      return clkT('Shape {1} of {2}: {3} matching.', i + 1, got.faces.length, alike) + ' ' + (look ? clkT('Colour: {1}.', clkName(look)) : I18N.T('No colour.'));
    }

    /* ---------------- the pointer and the keyboard ---------------- */
    // A place of the pointer (size and turn of a generator taken off) as a place in the shapes, and the same for drawing on the screen
    const clkBase = view => (state.mode === 'guided' ? view.scale : state.pxPerMM);
    function clkPlace(p, view) { const k = view.scale / clkBase(view), co = Math.cos(view.turn), si = Math.sin(view.turn); return [(p[0] * co - p[1] * si) * k, (p[0] * si + p[1] * co) * k]; }
    function clkUse(i, more) {
      const B = CLK_PAINT.brush;
      if (CLK_PAINT.pick) {
        CLK_PAINT.pick = false; const tex = CLK.last.clk.tex && CLK.last.clk.tex[i], col = clkColAt(i);
        B.what = B.what[0] === '*' && tex ? tex : col || tex || '-'; clkSay(B.what[0] === '#' ? clkT('Picked up: {1}.', clkName(B.what)) : B.what === '-' ? 'This shape has no colour.' : 'Picked up the texture.'); clkBarSync(); requestRedraw(); return false;
      }
      return clkGive(i, B.what, B.mode, more);
    }
    canvasTool({
      id: 'paint',
      active() { if (CLK_PAINT.open && !FX.modes.includes(state.mode)) setTimeout(() => { if (CLK_PAINT.open && !FX.modes.includes(state.mode)) clkOpen(false); }, 0); return CLK_PAINT.open && FX.modes.includes(state.mode); },
      down(p, ev, view) {
        // beside the shapes the drawing can be moved; but a generator in which one draws must not take a click meant for colouring
        const got = clkHere(), others = FX.tools.some(tool => tool.id !== 'paint' && tool.down && tool.active()); if (!got) return others;
        const i = clkAt(got, clkPlace(p, view)); CLK_PAINT.keys = false; if (canvas.focus) canvas.focus({ preventScroll: true }); if (i < 0) return others;
        CLK_PAINT.focus = i; const picked = CLK_PAINT.pick, gave = clkUse(i, false); CLK_PAINT.stroke = picked ? null : { gave, seen: new Set([i]) }; return true;
      },
      move(p, ev, view) { const S = CLK_PAINT.stroke, got = clkHere(); if (!S || !got) return; const i = clkAt(got, clkPlace(p, view)); if (i < 0 || S.seen.has(i)) return; S.seen.add(i); CLK_PAINT.focus = i; if (ev.pointerType !== 'touch') CLK_PAINT.hover = i; if (clkUse(i, S.gave)) S.gave = true; },
      up() { CLK_PAINT.stroke = null; },
      hover(p, ev, view) { const got = clkHere(), i = got && ev.pointerType !== 'touch' ? clkAt(got, clkPlace(p, view)) : -1; if (i !== CLK_PAINT.hover) { CLK_PAINT.hover = i; requestRedraw(); } },
      cursor() { return CLK_PAINT.pick ? 'copy' : CLK_PAINT.hover >= 0 ? 'pointer' : 'default'; },
      overlay(c, view) {
        const got = clkHere(), i = CLK_PAINT.keys ? CLK_PAINT.focus : CLK_PAINT.hover; if (!got || i < 0 || !got.faces[i]) return;
        const k = clkBase(view); c.rotate(-view.turn);
        const trace = list => { c.beginPath(); list.forEach(j => [got.faces[j].pts, ...got.faces[j].holes].forEach(ring => { ring.forEach((q, n) => (n ? c.lineTo(q[0] * k, q[1] * k) : c.moveTo(q[0] * k, q[1] * k))); c.closePath(); })); };
        const line = (col, w) => { c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
        const same = CLK_PAINT.pick ? [i] : clkSame(got, i, CLK_PAINT.brush.mode); c.lineJoin = 'round'; c.setLineDash([]);
        trace(same.slice(0, 3000)); line('rgba(255, 255, 255, 0.95)', 4); line('#b5202a', 1.8);
        if (CLK_PAINT.keys) { trace([i]); line('#ffffff', 7); line('#b5202a', 4); }
      }
    });
    FX.tools.unshift(FX.tools.pop());          // while the bar is open, the click is for colouring before anything else
    // The next shape in a direction: near, and rather straight ahead than aside
    function clkStep(got, i, dx, dy) {
      const from = got.faces[i].centre; let best = -1, least = Infinity;
      got.faces.forEach((f, j) => { if (j === i) return; const x = f.centre[0] - from[0], y = f.centre[1] - from[1], ahead = x * dx + y * dy, aside = Math.abs(x * dy - y * dx); if (ahead < 0.05 || aside > 2.2 * ahead) return; const cost = ahead + 1.8 * aside; if (cost < least) { least = cost; best = j; } });
      return best;
    }
    const clkMiddle = got => got.faces.reduce((best, f, i) => (Math.hypot(...f.centre) < Math.hypot(...got.faces[best].centre) - 1e-6 ? i : best), 0);
    function clkKey(ev) {
      if (!CLK_PAINT.open || LIB_UI.open || !FX.modes.includes(state.mode)) return;
      const at = ev.target, tag = (at && at.tagName) || '', typing = /INPUT|SELECT|TEXTAREA/.test(tag), take = () => { ev.preventDefault(); ev.stopImmediatePropagation(); }, key = ev.key;
      if ([...document.querySelectorAll('[aria-modal="true"]')].some(el => !el.classList.contains('hidden') && el.getClientRects().length)) return;      // an open window has its own keys
      if ((ev.ctrlKey || ev.metaKey) && !ev.altKey) { const low = key.toLowerCase(); if ((low === 'z' || low === 'y') && !typing) { take(); clkUndo(low === 'z' && !ev.shiftKey); } return; }
      if (ev.altKey || typing) return;
      if (key === 'Escape') { take(); clkOpen(false); const b = document.getElementById('btn-colour'); if (b) b.focus(); return; }
      if (at !== canvas && at !== document.body) return;            // the buttons of the page keep their own keys
      const got = clkHere(); if (!got) return;
      const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[key], n = got.faces.length, cols = clkSplit(state.fx.colour.cols), B = CLK_PAINT.brush, on = CLK_PAINT.focus >= 0 && CLK_PAINT.focus < n;
      const go = i => { if (i < 0) { clkSay('There is no shape further that way.'); return; } CLK_PAINT.focus = i; CLK_PAINT.keys = true; clkSay(clkDescribe(got, i)); requestRedraw(); };
      if (arrows || key === 'PageDown' || key === 'PageUp') { take(); go(!on ? clkMiddle(got) : arrows ? clkStep(got, CLK_PAINT.focus, arrows[0], arrows[1]) : (CLK_PAINT.focus + (key === 'PageDown' ? 1 : n - 1)) % n); }
      else if (key === 'Enter' || key === ' ') { take(); if (!on) return; CLK_PAINT.keys = true; if (!CLK_PAINT.pick) clkSay(clkT('Coloured: {1} shapes.', clkSame(got, CLK_PAINT.focus, B.mode).length)); clkUse(CLK_PAINT.focus, false); }
      else if (/^[1-9]$/.test(key)) { take(); if (cols[+key - 1]) { B.what = cols[+key - 1]; CLK_PAINT.pick = false; clkSay(clkT('Colour: {1}.', clkName(B.what))); clkBarSync(); } }
      else if (key === '0') { take(); B.what = B.what[0] === '*' ? '*' : '-'; clkSay(B.what === '-' ? 'No colour.' : 'No texture'); clkBarSync(); }
      else if (key === 'Delete' || key === 'Backspace') { take(); if (on) clkGive(CLK_PAINT.focus, B.what[0] === '*' ? '*' : '-', B.mode); }
      else if (key === 'p' || key === 'P') { take(); CLK_PAINT.pick = true; clkSay('Choose the shape whose colour you want.'); clkBarSync(); }
    }
    document.addEventListener('keydown', clkKey, true);
    toolButton({ id: 'btn-colour', label: 'Colour…', title: 'Click or tap the shapes of the drawing to colour them', run: () => { if (CLK_PAINT.open && LIB_UI.open) hideLibPage(); else clkOpen(!CLK_PAINT.open); } });
