    /**
     * ============================================================================
     * V11 CELTIC KNOT DESIGNER: the tools that change the knot by clicking, its panel, the keys, and the app's own SVG files
     *
     * 1. CKD, CKD.ui   what is chosen (tool, steps, symmetry). It is not part of the knot: no undo, not in links
     * 2. ckdChange     makes one change: a copy of the design is changed, every strand gets one colour, and P.knot is written anew
     *    ckdAll        does the same thing at all places that match by the chosen symmetry
     * 3. The tools     ckdDoSwap, ckdDoTurn, ckdDoCut, ckdDoLay, ckdDoSpin, ckdDoLength, ckdDoSquare, ckdDoColour ...
     * 4. ckdPointer    mouse and finger; the marks over the drawing. The right mouse button turns away, back or shorter, as in the app
     * 5. ckdPress        the same with keys, after "Work with the keys" was pressed: before that all keys do what they do everywhere in the atelier
     * 6. ckdPanel      the panel
     * 7. ckdText, ckdOpenText   the text of the Celtic Knots app: in every SVG saved here, and read from files of the app or from here
     * 8. A warning where a knot is too large for a share link
     * Undo is that of the atelier (Ctrl+Z, Earlier versions): one click, or one drag, is one step.
     * ============================================================================
     */
    const CKD_STANDARD = 0x2000000;   // while something is changed: this strand has the colour of all
    const CKD = {
      ui: { tool: 'cross', sym: '0', step: 15, whole: 'all', way: 1, dir: 0, straight: false, len: 5, grow: 1, pics: false, more: false },
      sel: null, keys: false, at: null, added: null, over: null, path: null, paint: null, pull: null, inside: false, said: '', build: null, sync: null, key: '', pat: null, link: 8000
    };
    const CKD_TOOLS = [
      ['cross', 'Swap over and under', 'Click a crossing to put the other strand on top. A right click makes the strands turn away from each other.'],
      ['turn', 'Cross or turn away', 'Click where two strands meet: they turn away from each other, then the other way, then they cross again.'],
      ['cut', 'Cut rope, or mend a cut', 'Click a rope to cut it there. Click a cut to mend it. To take a cut piece away, use "Choose a strand".'],
      ['add', 'Add rope', 'Drag to lay a rope. Begin or end at a circle to go on from that loose end. End where you began to make a ring. A click lays the dashed piece.'],
      ['spin', 'Turn rope', 'Click a rope to turn it by one step. A right click turns it back.'],
      ['length', 'Make an end longer or shorter', 'Drag a loose end (circle) along its rope or away from it. Or click it to make it longer by one step; a right click makes it shorter.'],
      ['strand', 'Choose a strand', 'Click a strand to give it its own colour, to put it over or under all the others, or to take it away.'],
      ['shape', 'Add or remove squares', 'Click a square, or drag over several, to take them out or put them back.'],
      ['off', 'Do nothing', 'The knot is safe from clicks, and a finger on it moves the page.']
    ];
    const CKD_ANGLES = [1, 5, 10, 15, 22.5, 30, 45, 90];
    const ckdOnNow = () => state.mode === 'generators' && state.generators.activeId === CKD_ID, ckdP = () => gxParams(CKD_ID), ckdNow = () => ckdMake(ckdP()), ckdR = () => state.baseRadiusMM || 45;
    const ckdSym = d => { const kind = +CKD.ui.sym; return ckdFits(kind, d) ? kind : 0; }, ckdUnits = () => ckdView(ckdP(), ckdR()).u;
    function ckdTell(text) { CKD.said = text || ''; if (CKD.sync) CKD.sync(true); if (!text) return; if (typeof hdTell === 'function') hdTell(text); const line = CKD.box && CKD.box.querySelector('[role="status"]'), r = line && line.getBoundingClientRect(); if (r && (r.left >= innerWidth || r.right <= 0 || r.top >= innerHeight || r.bottom <= 0 || !r.width)) showToast(text); }   // out of sight, as on a phone with its settings shut: say it over the drawing

    /* ======================== 2. one change ======================== */
    // Settings of the generator. Only the knot itself and the colours leave the panel as it is; anything else builds it again, with the focus where it was
    function ckdSet(vals) {
      if (Object.keys(vals).every(k => ['knot', 'col', 'lineCol', 'back', 'lay'].includes(k))) { state.generators.ext[CKD_ID] = Object.assign({}, state.generators.ext[CKD_ID], vals); if (CKD.sync) CKD.sync(true); updateHUD(); requestRedraw(); return; }
      const now = document.activeElement, name = now && now.closest && now.closest('#gen-params-ext') ? now.getAttribute('data-ckd') || now.getAttribute('aria-label') : ''; gxSet(CKD_ID, vals);
      if (name) { const next = [...document.querySelectorAll('#gen-params-ext [data-ckd], #gen-params-ext [aria-label]')].find(el => (el.getAttribute('data-ckd') || el.getAttribute('aria-label')) === name && el.tagName === now.tagName && el.type === now.type); if (next) next.focus({ preventScroll: true }); }
    }
    const ckdNote = () => { if (typeof xplNote === 'function' && !XPL.down) xplNote(); };   // what came before is one step of the undo, what comes now another
    // act(d, f) changes the design d; false: nothing was done. set: other settings to change with it. Gives true if it was done
    function ckdChange(act, set) {
      const P = Object.assign(ckdP(), set || {}), made = ckdMake(P), d = ckdCopy(made.d), all = ckdTrace(d), u = ckdView(P, ckdR()).u, cols = P.colour === 'each' ? ckdColours(P, all) : null; ckdNote();
      all.forEach((s, i) => { if (cols) ckdPaint(d, s, s.col || CKD_OWN + parseInt(cols[i].slice(1), 16)); else if (!s.col) ckdPaint(d, s, CKD_STANDARD); });
      d.size = ckdExtent(made.f, 0)[0] * u; d.angle = 0; if (act(d, made.f) === false) return false;
      const same = k => made.d[k].every((v, i) => v === d[k][i]), each = !!cols && !(same('me') && same('sq') && same('cuts') && d.extras.length === made.d.extras.length);   // with one colour for each strand: they keep them when strands are cut or joined
      const after = ckdSettle(d); after.forEach((s, i) => { if (s.col === CKD_STANDARD || (cols && !each && !made.f.strands[i].col && s.col === CKD_OWN + parseInt(cols[i].slice(1), 16))) ckdPaint(d, s, 0); });
      const vals = Object.assign({}, set || {}, each ? { colour: 'one' } : {}); vals.knot = ckdPack(Object.assign({}, P, vals), d);
      if (P.mm > 0) { const was = ckdExtent(made.f, 0)[0], now = ckdExtent(ckdFigure(d, after), 0)[0]; if (Math.abs(now - was) > 1e-6) { vals.mm = Math.max(5, Math.min(230, Math.round(now * u * 10) / 10)); if (now * u > 230.05) CKD.said = 'The knot is now at its largest, 230 mm, so all of it became a little smaller.'; } }
      ckdSet(vals); ckdNote(); return true;
    }
    // act(d, f, move) at every place that matches; f is always the figure of d as it is by then. true if anything was done
    function ckdAll(act, set) {
      return ckdChange((d, first) => { let f = first, any = false; ckdMoves(ckdSym(d), d).forEach(move => { if (act(d, f, move)) { any = true; f = null; } if (!f) f = ckdFigure(d); }); return any; }, set);
    }
    // For places where something was done already: is this one new?
    const ckdOnce = off => { const done = []; return p => { if (done.some(q => ckdFar(q, p) < off)) return false; done.push(p); return true; }; };

    /* ======================== 3. the tools ======================== */
    function ckdDoSwap(x, y) { return ckdChange(d => { ckdImages(ckdSym(d), x, y, 2 * d.W, 2 * d.H).forEach(i => { d.ri[ckdAt(d, i.x, i.y)] ^= 1; }); }); }
    function ckdDoTurn(x, y) { return ckdChange(d => { const next = (d.me[ckdAt(d, x, y)] + 1) % 3; ckdImages(ckdSym(d), x, y, 2 * d.W, 2 * d.H).forEach(i => { d.me[ckdAt(d, i.x, i.y)] = ckdOther(next, i.turned); }); }); }
    function ckdDoSwapAdded(p) { const once = ckdOnce(1e-6); return ckdAll((d, f, move) => { const k = ckdCrossingAt(f, move(p), 0.3); if (!k || !once(k.at)) return false; ckdSwap(d, k); return true; }); }
    function ckdDoCut(p) {
      const f = ckdNow().f, at = ckdCutAt(f, p); if (!at) { ckdTell('There is no rope here to cut.'); return false; }
      const q = ckdPieceAt(at), hit = ckdStrandAt(f, at), mend = !(hit && f.courses[hit.s].own[hit.index] >= 0) && ckdIsCut(f.d, q[0], q[1], q[2]), once = ckdOnce(0.05); let first = true;
      return ckdAll((d, now, move) => { const t = move(at); if (!once(t)) return false; if (first) { first = false; return ckdCut(now, d, t, null); } return ckdCut(now, d, t, !mend); });
    }
    function ckdMendWhole() { return ckdChange(d => ckdMendAll(d)); }
    // Twelve steps along the chosen direction: what a click lays
    const ckdPiece3 = from => Array.from({ length: 13 }, (_, i) => { const v = ckdTurn([i / 4, 0], [0, 0], +CKD.ui.dir); return [from[0] + v[0], from[1] + v[1]]; });
    function ckdDoLay(path) {
      const line = path.length === 1 ? ckdPiece3(path[0]) : path, P = ckdP(), made = ckdMake(P), used = P.colour === 'none' ? [] : ckdColours(P, made.f.strands), free = CKD_PALETTE.find(c => !used.includes(ckdCss(c))), col = CKD_OWN + (free === undefined ? CKD_PALETTE[made.d.extras.length % 12] : free), done = [];
      const near = (a, b) => a.every((p, i) => ckdFar(p, b[i]) < 0.1), ok = ckdAll((d, f, move) => { const t = line.map(move); if (done.some(o => near(o, t) || near(o.slice().reverse(), t))) return false; done.push(t); return ckdLay(f, d, t, col); }); if (!ok) ckdTell('That piece is too short.'); return ok;
    }
    function ckdDoSpin(p, way) {
      let why = ''; const once = ckdOnce(0.05), step = +CKD.ui.step;
      const ok = ckdAll((d, f, move) => {
        const o = move([0, 0]), x = move([1, 0]), y = move([0, 1]), t = move(p); if (!once(t)) return false; const by = step * (ckdX([x[0] - o[0], x[1] - o[1]], [y[0] - o[0], y[1] - o[1]]) < 0 ? -way : way);   // mirror images turn the other way
        const no = CKD.ui.whole === 'end' ? ckdTurnEnd(f, d, t, by) : ckdSpin(f, d, t, by); why = why || no; return !no;
      }); if (why) ckdTell(why); return ok;
    }
    // by: in units, below 0 shorter
    function ckdDoLength(p, by) {
      const tail = ckdTailAt(ckdNow().f, p, true); if (tail.why) { ckdTell(tail.why); return false; } let why = ''; const once = ckdOnce(0.05);
      const ok = ckdAll((d, f, move) => { const t = move(tail.tip); if (!once(t)) return false; const no = ckdLengthen(f, d, t, by); why = why || no; return !no; }); if (why) ckdTell(why); return ok;
    }
    // on: put this square and its images in, or take them out
    function ckdDoSquare(c, r, on) { const d0 = ckdNow().d, list = ckdImages(ckdSym(d0), c, r, d0.W - 1, d0.H - 1); if (list.every(i => ckdHas(d0, i.x, i.y) === on)) return false; return ckdChange(d => { list.forEach(i => { d.sq[i.x + i.y * d.W] = on ? 1 : 0; }); }); }
    // The chosen strand: it is known by a point on it, so that it stays chosen while the knot changes
    function ckdSel() { if (!CKD.sel) return -1; const hit = ckdStrandAt(ckdNow().f, CKD.sel); return hit ? hit.s : -1; }
    function ckdPick(s) { const c = ckdNow().f.courses[s]; CKD.sel = c ? c.pts[c.pts.length >> 1].slice() : null; ckdTell(c ? TX('Strand {1} of {2} is chosen.', s + 1, ckdNow().f.courses.length) : ''); requestRedraw(); }
    const ckdLifted = over => { const s = ckdSel(); return s >= 0 && ckdChange((d, f) => ckdLift(f, d, s, over)); }, ckdRewoven = () => { const s = ckdSel(); return s >= 0 && ckdChange((d, f) => ckdReset(f, d, s)); };
    function ckdTaken() { const s = ckdSel(); if (s < 0) return false; const ok = ckdChange((d, f) => { ckdRemove(d, f.strands[s]); }); CKD.sel = null; if (CKD.sync) CKD.sync(true); return ok; }
    // hex: '#rrggbb', or '' for the standard colour. Only the chosen strand, or all of them
    function ckdDoColour(hex) {
      const s = ckdSel(), v = hex ? CKD_OWN + parseInt(hex.slice(1), 16) : CKD_STANDARD, shown = ckdP().colour === 'none' ? { colour: 'one' } : null; if (!ckdNow().f.strands.length) { ckdTell('There is no rope to colour yet.'); return false; }
      if (s >= 0) return ckdChange((d, f) => { ckdPaint(d, ckdTrace(d)[s], v); }, shown); return ckdChange(d => { ckdTrace(d).forEach(one => ckdPaint(d, one, CKD_STANDARD)); }, { colour: 'one', col: hex });
    }
    const ckdDoEach = () => ckdChange(d => { ckdTrace(d).forEach(one => ckdPaint(d, one, CKD_STANDARD)); }, { colour: 'each' });
    const ckdStraighten = () => ckdChange(d => { ckdWeave(d, d.weave); d.extras = d.extras.map(e => (e.flips.length ? Object.assign({}, e, { flips: [] }) : e)); });
    const ckdMatched = () => ckdChange(d => { const kind = ckdSym(d); if (!kind) return false; ckdMatch(kind, d); return true; });
    function ckdNew() { ckdNote(); CKD.sel = null; CKD.ui.tool = 'shape'; ckdSet({ make: 'pattern', pat: '18', knot: '' }); ckdTell(CKD_PATTERNS[18].next); CKD.pat = 'pattern18'; ckdNote(); }
    // Another random knot on the same squares, with the chosen symmetry (none: both ways)
    function ckdSurprise(number) {
      const P = ckdP(), sym = ckdSym(ckdNow().d) || 3, seed = number || 1 + Math.floor(Math.random() * 9999), Q = Object.assign({}, P, { make: 'random', seed, csym: String(sym) }), sq = ckdNow().d.sq, plain = ckdPattern(+P.pat, P.cols, P.rows).sq;
      ckdNote(); CKD.sel = null; let knot = ''; if (sq.some(v => v) && sq.some((v, i) => v !== plain[i])) knot = ckdPack(Q, ckdBase(ckdHead(Q), sq)); ckdSet({ make: 'random', seed, csym: String(sym), knot }); ckdNote();
    }

    /* ======================== 4. the pointer ======================== */
    const ckdUnitsAt = p => { const v = ckdView(ckdP(), ckdR()); return [p[0] / v.u + v.cx, p[1] / v.u + v.cy]; };
    // What lies under a point: a square, a place where strands meet, or a crossing of an added rope
    function ckdFind(p) {
      const f = ckdNow().f, d = f.d, tool = CKD.ui.tool; CKD.over = p; CKD.at = CKD.added = null;
      if (tool === 'shape') { const c = Math.floor(p[0] / 2), r = Math.floor(p[1] / 2); if (c >= 0 && r >= 0 && c < d.W && r < d.H) CKD.at = [c, r]; return; }
      const u = Math.floor((p[0] + p[1]) / 2), v = Math.floor((p[0] - p[1]) / 2), x = u + v + 1, y = u - v;   // the places lie like the black squares of a chessboard: turned by 45 degrees they are a plain grid
      if (x >= 0 && y >= 0 && x <= 2 * d.W && y <= 2 * d.H && ckdOpen(d, x, y)) CKD.at = [x, y];
      const k = tool === 'cross' ? ckdCrossingAt(f, p, 0.45) : null; if (k && !(CKD.at && ckdFar(p, CKD.at) < ckdFar(p, k.at))) CKD.added = k.at;
    }
    // What the chosen tool does where the pointer or the mark of the keys is. back: the other way round
    function ckdAct(back) {
      const tool = CKD.ui.tool, p = CKD.over, u = ckdUnits(); CKD.said = ''; if (!p) return false;
      if (tool === 'cut') return ckdDoCut(p); if (tool === 'add') return ckdDoLay([p]); if (tool === 'spin') return ckdDoSpin(p, (back ? -1 : 1) * CKD.ui.way); if (tool === 'length') return ckdDoLength(p, (back ? -1 : 1) * CKD.ui.grow * CKD.ui.len / u);
      if (tool === 'strand') { const hit = ckdStrandAt(ckdNow().f, p); ckdPick(hit ? hit.s : -1); return true; } if (tool === 'shape') return !!CKD.at && ckdDoSquare(CKD.at[0], CKD.at[1], !ckdHas(ckdNow().d, CKD.at[0], CKD.at[1]));
      if (tool === 'cross' && !back && CKD.added) return ckdDoSwapAdded(CKD.added); if (!CKD.at || (tool !== 'cross' && tool !== 'turn')) return false;
      return tool === 'turn' || back || !ckdCrosses(ckdNow().d, CKD.at[0], CKD.at[1]) ? ckdDoTurn(CKD.at[0], CKD.at[1]) : ckdDoSwap(CKD.at[0], CKD.at[1]);   // nothing is on top where strands do not cross
    }
    // How far the end is dragged, in whole tenths of a millimetre
    function ckdPullBy() { const u = ckdUnits(); return Math.round(ckdPulled(ckdNow().f, CKD.pull.tail, CKD.over) * u * 10) / 10 / u; }
    // What was drawn: one point for a click. A quick drag gives only a few places of the pointer: its length decides, and it gets points in between
    function ckdDrawn(path) {
      const far = Math.max(...path.map(p => ckdFar(p, path[0]))); if (path.length >= 4) return path; if (far < 0.5) return path.slice(0, 1);
      return path.slice(1).reduce((all, p) => { const a = all[all.length - 1], n = Math.max(1, Math.ceil(ckdFar(a, p) / 0.25)); for (let i = 1; i <= n; i++) all.push([a[0] + (p[0] - a[0]) * i / n, a[1] + (p[1] - a[1]) * i / n]); return all; }, [path[0]]);
    }
    const ckdPointer = {
      down(p, P, ev) {
        const tool = CKD.ui.tool; if (tool === 'off') return false; if (CKD.keys && ev) CKD.keys = false; CKD.said = ''; ckdFind(ckdUnitsAt(p)); CKD.inside = true;
        if (tool === 'shape') { if (!CKD.at) return false; CKD.paint = { on: !ckdHas(ckdNow().d, CKD.at[0], CKD.at[1]) }; ckdDoSquare(CKD.at[0], CKD.at[1], CKD.paint.on); return true; }
        if (tool === 'add') { CKD.path = [CKD.over]; CKD.path.straight = false; return true; }
        if (tool === 'length') { const f = ckdNow().f, end = ckdEndAt(f, CKD.over); if (end) { CKD.pull = { tail: ckdTailAt(f, CKD.over, true), moved: false, from: CKD.over }; return true; } }
        ckdAct(false); return true;
      },
      move(p, P, ev) {
        ckdFind(ckdUnitsAt(p)); const view = drawingView(), u = ckdUnits() * (view ? view.scale : 4);
        if (CKD.paint && CKD.at) ckdDoSquare(CKD.at[0], CKD.at[1], CKD.paint.on); if (CKD.pull && ckdFar(CKD.over, CKD.pull.from) * u > 9) CKD.pull.moved = true; if (!CKD.path) return;
        if (CKD.ui.straight || (ev && ev.shiftKey)) {   // a straight line, in steps of the angle
          const a = CKD.path[0], v = [CKD.over[0] - a[0], CKD.over[1] - a[1]], step = +CKD.ui.step, far = Math.hypot(v[0], v[1]), to = ckdTurn([far, 0], [0, 0], Math.round(Math.atan2(v[1], v[0]) * 180 / Math.PI / step) * step), n = Math.max(2, Math.floor(far / 0.25)); CKD.path = [a].concat(Array.from({ length: n }, (_, i) => [a[0] + to[0] * (i + 1) / n, a[1] + to[1] * (i + 1) / n]));
        } else if (ckdFar(CKD.over, CKD.path[CKD.path.length - 1]) > 0.06 && CKD.path.length < 4000) CKD.path.push(CKD.over);
      },
      up(p, P, ev) {
        const path = CKD.path, pull = CKD.pull, by = pull && pull.moved ? ckdPullBy() : 0; CKD.path = CKD.pull = CKD.paint = null; if (ev && ev.type === 'pointercancel') { requestRedraw(); return; }
        if (path) ckdDoLay(ckdDrawn(path)); if (pull && !pull.moved) ckdDoLength(pull.tail.tip, CKD.ui.grow * CKD.ui.len / ckdUnits()); else if (by) ckdDoLength(pull.tail.tip, by);
      },
      hover(p) { if (CKD.ui.tool === 'off') return; CKD.inside = true; const was = [CKD.at, CKD.added].join('|'); ckdFind(ckdUnitsAt(p)); if (was !== [CKD.at, CKD.added].join('|') || ['cut', 'add', 'spin', 'length'].includes(CKD.ui.tool)) requestRedraw(); },
      get cursor() { const tool = CKD.ui.tool; return tool === 'off' ? '' : ['cut', 'add', 'spin', 'length'].includes(tool) ? 'crosshair' : 'pointer'; },
      overlay(h, P, view) { ckdMarks(h.c, view.scale, P); }
    };
    // What lies over the drawing on the screen: the grid, loose ends, the chosen strand, and what a click would change
    function ckdMarks(c, scale, P) {
      const f = ckdMake(P).f, d = f.d, v = ckdView(P, ckdR()), s = v.u * scale, tool = CKD.ui.tool, blue = '#1e90ff', at = p => [(p[0] - v.cx) * s, (p[1] - v.cy) * s], sym = ckdSym(d), moves = ckdMoves(sym, d); if (tool === 'off') return; c.setLineDash([]); c.globalAlpha = 1; c.lineJoin = c.lineCap = 'round';
      const line = (pts, col, w, dash, shut) => { c.strokeStyle = col; c.lineWidth = w; c.setLineDash(dash || []); c.beginPath(); pts.forEach((p, i) => { const q = at(p); if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }); if (shut) c.closePath(); c.stroke(); c.setLineDash([]); };
      const ring = (p, r) => { const q = at(p); [['#ffffff', 5], [blue, 2.5]].forEach(([col, w]) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(q[0], q[1], r, 0, TAU); c.stroke(); }); }, square = (x, y) => [[2 * x, 2 * y], [2 * x + 2, 2 * y], [2 * x + 2, 2 * y + 2], [2 * x, 2 * y + 2]];
      if (tool === 'shape' || !f.strands.length) { for (let x = 0; x < d.W; x++) for (let y = 0; y < d.H; y++) { if (!ckdHas(d, x, y)) { const q = at([2 * x, 2 * y]); c.fillStyle = 'rgba(128, 128, 128, 0.2)'; c.fillRect(q[0], q[1], 2 * s, 2 * s); } line(square(x, y), 'rgba(110, 110, 110, 0.5)', 1, null, true); } }
      const chosen = ckdSel(); if (chosen >= 0) { const q = f.courses[chosen]; line(q.pts, '#ffffff', Math.max(3, s * 0.16), null, q.closed); line(q.pts, '#000000', Math.max(1.2, s * 0.06), [6, 5], q.closed); }
      if (tool === 'add' || tool === 'spin' || tool === 'length') ckdEnds(f).forEach(e => ring(e.at, 8));
      if (CKD.path) { moves.forEach(move => line(CKD.path.map(move), 'rgba(30, 144, 255, 0.6)', Math.max(3, s * d.width))); return; } if (!CKD.over || !(CKD.inside || CKD.keys)) return;
      if (CKD.pull) {
        if (!CKD.pull.moved) return; const by = ckdPullBy();
        moves.forEach(move => { const t = ckdTailAt(f, move(CKD.pull.tail.tip), true); if (t.why) return; const piece = ckdPulledLine(f, t, Math.max(by, CKD_SHORT - t.length)); line(piece, by < 0 ? 'rgba(255, 255, 255, 0.7)' : 'rgba(30, 144, 255, 0.6)', Math.max(3, s * d.width)); ring(piece[by < 0 ? 0 : piece.length - 1], 8); });
        const q = at(CKD.over), text = (by < 0 ? '\u2212' : '+') + I18N.num((Math.abs(by) * v.u).toFixed(1)) + ' mm'; c.save(); c.translate(q[0], q[1]); c.rotate(-((P._t || 0) * DEG)); c.font = '600 14px Georgia, serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; const w = c.measureText(text).width; c.fillStyle = 'rgba(32, 32, 32, 0.9)'; c.fillRect(14, -36, w + 12, 24); c.fillStyle = '#ffffff'; c.fillText(text, 20, -24); c.restore(); return;
      }
      if (tool === 'spin' && CKD.ui.whole === 'end') { moves.forEach(move => { const t = ckdTurningAt(f, move(CKD.over)); if (t.why) return; const part = ckdTailLine(f, t); line(part, '#ffffff', Math.max(3, s * 0.16)); line(part, blue, Math.max(1.6, s * 0.08)); ring(part[0], 5); }); if (!CKD.keys) return; }
      if (tool === 'cut') { const p = ckdCutAt(f, CKD.over) || (CKD.keys ? CKD.over : null); if (p) moves.forEach(move => ring(move(p), Math.max(6, s * d.width * 0.6))); return; }
      if (tool === 'spin' || tool === 'length') { if (CKD.keys) moves.forEach(move => ring(move(CKD.over), Math.max(6, s * d.width * 0.6))); return; }
      if (tool === 'add') { line(ckdPiece3(CKD.over), blue, 2, [7, 5]); return; } const big = Math.max(7, s * d.width * 0.85);
      if (tool === 'cross' && CKD.added) { moves.forEach(move => { const k = ckdCrossingAt(f, move(CKD.added), 0.3); if (k) ring(k.at, big); }); return; } if (!CKD.at) return;
      if (tool === 'shape') ckdImages(sym, CKD.at[0], CKD.at[1], d.W - 1, d.H - 1).forEach(i => line(square(i.x, i.y), blue, 2.5, null, true)); else if (tool !== 'strand') ckdImages(sym, CKD.at[0], CKD.at[1], 2 * d.W, 2 * d.H).forEach(i => { if (ckdOpen(d, i.x, i.y)) ring([i.x, i.y], big); });
    }

    /* ======================== 5. the keys ======================== */
    function ckdKeysOn(on) {
      CKD.keys = on; if (on) { const d = ckdNow().d; if (CKD.ui.tool === 'off') CKD.ui.tool = 'cross'; if (!CKD.over || !CKD.inside) CKD.over = [1, 1]; if (canvas && canvas.focus) canvas.focus({ preventScroll: true }); ckdFind(CKD.over); if (!CKD.at && CKD.ui.tool !== 'strand') ckdStep(1, 0, d); ckdTell('Arrow keys move the mark, Space does what the chosen tool does, Escape ends it.'); }
      if (CKD.sync) CKD.sync(true); requestRedraw();
    }
    // Moves the mark by one place in a direction
    function ckdStep(dx, dy, d) {
      const tool = CKD.ui.tool; CKD.added = null;
      if (['cut', 'add', 'spin', 'length'].includes(tool)) { CKD.over = [Math.max(-2, Math.min(2 * d.W + 2, CKD.over[0] + dx * 0.5)), Math.max(-2, Math.min(2 * d.H + 2, CKD.over[1] + dy * 0.5))]; return; }
      if (tool === 'shape') { const at = CKD.at || [0, 0]; CKD.at = CKD.at ? [Math.max(0, Math.min(d.W - 1, at[0] + dx)), Math.max(0, Math.min(d.H - 1, at[1] + dy))] : at; CKD.over = [2 * CKD.at[0] + 1, 2 * CKD.at[1] + 1]; return; }
      const list = ckdPlaces(d).filter(([x, y]) => ckdOpen(d, x, y)), at = CKD.at; if (!list.length) return;
      const next = at ? ckdLeast(list.filter(([x, y]) => (x - at[0]) * dx + (y - at[1]) * dy > 0), ([x, y]) => Math.abs(x - at[0]) + Math.abs(y - at[1]) + 1.5 * Math.abs((x - at[0]) * dy + (y - at[1]) * dx)) : list[0]; if (next) { CKD.at = next; CKD.over = next.slice(); }
    }
    function ckdWhere() {
      const f = ckdNow().f, p = CKD.over; if (CKD.ui.tool === 'shape' && CKD.at) return ckdHas(f.d, CKD.at[0], CKD.at[1]) ? TX('Square {1} across, {2} down: part of the knot.', CKD.at[0] + 1, CKD.at[1] + 1) : TX('Square {1} across, {2} down: empty.', CKD.at[0] + 1, CKD.at[1] + 1);
      const hit = ckdStrandAt(f, p), at = [Math.floor(p[0] / 2) + 1, Math.floor(p[1] / 2) + 1]; return hit ? TX('Square {1} across, {2} down: strand {3}.', at[0], at[1], hit.s + 1) : TX('Square {1} across, {2} down: no rope.', at[0], at[1]);
    }
    // true: the key was used here
    function ckdPress(ev) {
      if (!CKD.keys || !ckdOnNow() || ev.ctrlKey || ev.metaKey || ev.altKey) return false; const f = ckdNow().f, d = f.d, tool = CKD.ui.tool, way = (/^Arrow(Left|Right|Up|Down)$/.exec(ev.key) || [])[1], dx = way === 'Left' ? -1 : way === 'Right' ? 1 : 0, dy = way === 'Up' ? -1 : way === 'Down' ? 1 : 0, go = ev.key === ' ' || ev.key === 'Enter';
      if (ev.key === 'Escape') { ckdKeysOn(false); const b = document.querySelector('[data-ckd="keys"]'); if (b) b.focus({ preventScroll: true }); return true; }
      if (tool === 'strand') { const n = f.strands.length, by = dx + dy + (go ? 1 : 0); if (!by || !n) return false; ckdPick((ckdSel() + by + n + (ckdSel() < 0 && by < 0 ? 1 : 0)) % n); return true; }
      if (dx || dy) { ckdStep(dx, dy, d); CKD.said = ''; if (typeof hdTell === 'function') hdTell(ckdWhere()); requestRedraw(); return true; }
      if (go) { ckdAct(false); return true; } if ((ev.key === 'Backspace' || ev.key === '-') && (tool === 'spin' || tool === 'length')) { ckdAct(true); return true; } if (/^t$/i.test(ev.key) && (tool === 'cross' || tool === 'turn')) { ckdAct(true); return true; } return false;
    }
    if (canvas && canvas.addEventListener) {
      canvas.addEventListener('keydown', ev => { if (ckdPress(ev)) { ev.preventDefault(); ev.stopImmediatePropagation(); } }, true);
      canvas.addEventListener('blur', () => { if (CKD.keys) { CKD.keys = false; if (CKD.sync) CKD.sync(true); requestRedraw(); } });
      canvas.addEventListener('pointerleave', () => { if (CKD.inside && !CKD.path && !CKD.pull) { CKD.inside = false; if (ckdOnNow()) requestRedraw(); } });
      canvas.addEventListener('contextmenu', ev => { if (!ckdOnNow() || CKD.pull || CKD.path || !['cross', 'turn', 'spin', 'length'].includes(CKD.ui.tool)) return; const view = drawingView(); if (!view) return; ev.preventDefault(); ckdFind(ckdUnitsAt(drawingPoint(ev, view))); ckdAct(true); });
    }

    /* ======================== 6. the panel ======================== */
    function ckdPanel(host) {
      const box = document.createElement('div'), find = [], el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }; box.id = 'ckd-box'; box.className = 'space-y-2 border border-amber-500/30 rounded-lg p-2';
      const button = (to, id, text, title, run, show) => { const b = el('button', 'brass-btn w-full py-1 px-2 rounded text-[11px] font-mono-tech', text); b.type = 'button'; b.dataset.ckd = id; b.title = title; b.addEventListener('click', () => { CKD.said = ''; run(b); }); to.appendChild(b); if (show) find.push(now => b.classList.toggle('hidden', !show(now))); return b; };
      const two = to => { const g = el('div', 'grid grid-cols-2 gap-1'); to.appendChild(g); return g; }, head = (to, text) => { const e = el('h3', 'font-display text-[11px] tracking-wider uppercase text-amber-300', text); to.appendChild(e); return e; };
      const ui = { get: () => CKD.ui, set: (k, v) => { CKD.ui[k] = v; if (CKD.sync) CKD.sync(true); requestRedraw(); }, many() {} }, row = (to, p, show, api) => { const r = ctlRow(p, api || ui); to.appendChild(r.el); find.push(now => { r.sync((api || ui).get()); if (show) r.el.classList.toggle('hidden', !show(now)); }); return r; };
      const quick = two(box);
      button(quick, 'new', 'Empty grid', 'An empty grid, to start from scratch. Undo brings your knot back.', ckdNew); button(quick, 'chance', 'Another random knot', 'A new knot by chance on these squares, with the symmetry chosen below', () => ckdSurprise());
      button(quick, 'undo', 'Undo', 'Takes the last change back (Ctrl+Z)', () => { if (typeof xplUndo === 'function') xplUndo(); }); button(quick, 'redo', 'Redo', 'Makes it again (Ctrl+Y)', () => { if (typeof xplRedo === 'function') xplRedo(); });
      // the tools
      const list = el('fieldset', 'space-y-1'), name = el('legend', 'font-display text-[11px] tracking-wider uppercase text-amber-300 mb-1', 'Click on the knot to ...'); list.appendChild(name); box.appendChild(list);
      CKD_TOOLS.forEach(([id, text, tip]) => {
        const l = el('label', 'flex items-center gap-2 px-2 py-1 rounded border border-amber-500/20 cursor-pointer text-[12px] leading-tight'), r = document.createElement('input'); r.type = 'radio'; r.name = 'ckd-tool'; r.value = id; r.className = 'accent-amber-500'; r.dataset.ckd = 'tool-' + id; l.title = tip; l.append(r, el('span', '', text)); list.appendChild(l);
        r.addEventListener('change', () => { if (!r.checked) return; CKD.ui.tool = id; CKD.said = ''; if (id !== 'strand') CKD.sel = null; CKD.at = CKD.added = null; if (id === 'off') CKD.keys = false; CKD.sync(true); requestRedraw(); }); find.push(() => { r.checked = CKD.ui.tool === id; l.classList.toggle('bg-amber-500/20', r.checked); });
      });
      const hint = el('p', 'text-[11px] text-amber-100/75 leading-snug'), said = el('p', 'text-[12px] text-amber-200 leading-snug'); said.setAttribute('role', 'status'); box.append(hint, said);
      find.push(() => { const words = CKD_TOOLS.find(t => t[0] === CKD.ui.tool)[2]; if (hint.dataset.word !== words) { hint.dataset.word = words; hint.textContent = words; } if (said.dataset.word !== CKD.said) { said.dataset.word = CKD.said; said.textContent = CKD.said; } said.classList.toggle('hidden', !CKD.said); });
      const isTool = (...ids) => () => ids.includes(CKD.ui.tool);
      row(box, gS('step', 'Step for turning', 15, CKD_ANGLES.map(a => [a, a + '°']), { tip: 'How far one click turns a rope. Straight lines with "Add rope" follow the same steps.' }), isTool('spin', 'add'));
      row(box, gS('whole', 'What turns', 'all', [['all', 'The whole piece'], ['end', 'Only the end, from where I click']], { tip: 'The whole piece: added rope, and loose ends (circles). Only the end: the blue part, up to the nearer loose end. Rope without a loose end has to be cut first.' }), isTool('spin'));
      row(box, gS('way', 'Direction', 1, [[1, 'Clockwise'], [-1, 'Back']], { tip: 'Which way a click turns the rope. The right mouse button always turns it the other way.' }), isTool('spin'));
      row(box, gR('dir', 'Direction of the straight piece (°)', 0, 0, 355, 5, { tip: 'The direction of the dashed piece that a click lays. 0 runs to the right, 90 down.' }), isTool('add')); row(box, gB('straight', 'Lay straight lines', false, { tip: 'Dragging lays a straight line instead of following your hand. The Shift key does the same.' }), isTool('add'));
      row(box, gR('len', 'Step for length (mm)', 5, 0.1, 50, 0.1, { tip: 'How much longer or shorter one click makes a loose end.' }), isTool('length')); row(box, gS('grow', 'A click makes the end', 1, [[1, 'Longer'], [-1, 'Shorter']], { tip: 'The right mouse button always does the opposite.' }), isTool('length'));
      button(box, 'mend', 'Put all cut rope back', 'Mends every cut and takes away what was laid from cut ends', ckdMendWhole, now => CKD.ui.tool === 'cut' && (now.f.d.cuts.some(v => v) || now.f.d.extras.some(e => e.freed)));
      const picked = el('div', 'space-y-1'), which = el('p', 'text-[12px] text-amber-200'), pair = two(picked); picked.insertBefore(which, pair); box.appendChild(picked);
      button(pair, 'prev', 'Previous strand', 'Chooses the strand before this one', () => { const n = ckdNow().f.strands.length; if (n) ckdPick((ckdSel() + n - 1 + (ckdSel() < 0 ? 1 : 0)) % n); }); button(pair, 'next', 'Next strand', 'Chooses the strand after this one', () => { const n = ckdNow().f.strands.length; if (n) ckdPick((ckdSel() + 1) % n); });
      button(picked, 'over', 'Put it over all the others', 'This strand lies on top wherever it crosses another one', () => ckdLifted(true), now => now.sel >= 0); button(picked, 'under', 'Put it under all the others', 'This strand lies underneath wherever it crosses another one', () => ckdLifted(false), now => now.sel >= 0);
      button(picked, 'weave', 'Weave it in again', 'This strand goes over and under as the weave says', ckdRewoven, now => now.sel >= 0); button(picked, 'take', 'Take this strand away', 'Takes the whole strand out of the knot', ckdTaken, now => now.sel >= 0);
      find.push(now => { picked.classList.toggle('hidden', CKD.ui.tool !== 'strand'); which.textContent = now.sel >= 0 ? TX('Strand {1} of {2}', now.sel + 1, now.f.strands.length) : TX('No strand is chosen.'); });
      button(box, 'keys', 'Work with the keys', 'Puts the keys to work on the knot: arrows move the mark, Space does what the tool does, T turns strands away, minus turns back or shortens, Escape ends it', () => ckdKeysOn(true)); find.push(() => { const b = box.querySelector('[data-ckd="keys"]'); b.classList.toggle('active', CKD.keys); b.setAttribute('aria-pressed', String(CKD.keys)); });
      // symmetry
      row(box, gS('sym', 'Repeat each change', '0', ckdOpts(CKD_SYMMETRY), { tip: 'Every change is made in all matching places at once. Quarter turns and 8 parts need as many squares across as down.' }));
      find.push(now => { box.querySelectorAll('select').forEach(sel => { if (sel.options.length === 7) [5, 6].forEach(i => { sel.options[i].disabled = !ckdFits(i, now.f.d); }); }); if (!ckdFits(+CKD.ui.sym, now.f.d)) CKD.ui.sym = '3'; });
      button(box, 'match', 'Make the whole knot match', 'Copies the part at the top left to all the others', ckdMatched, () => +CKD.ui.sym > 0);
      // colours
      const title = head(box, 'Colour'), dabs = el('div', 'flex flex-wrap gap-1'); box.appendChild(dabs); find.push(now => { title.textContent = now.sel >= 0 ? TX('Colour of this strand') : TX('Colour of all strands'); });
      CKD_PALETTE.forEach((c, i) => { const b = el('button', 'rounded border border-amber-200/60'); b.type = 'button'; b.dataset.ckd = 'dab' + i; b.style.cssText = 'flex:none;width:30px;height:28px'; b.style.background = ckdCss(c); b.title = TX('Colour {1}', ckdCss(c)); b.setAttribute('aria-label', b.title); b.addEventListener('click', () => ckdDoColour(ckdCss(c))); dabs.appendChild(b); });
      const colour = (to, text, title2, get, set) => { const l = el('label', 'flex items-center justify-between gap-2 text-[12px] cursor-pointer'), n = document.createElement('input'); n.type = 'color'; n.dataset.ckd = 'col' + text; n.setAttribute('aria-label', text); n.style.cssText = 'flex:none;width:44px;height:26px;background:none;border:0;padding:0;cursor:pointer'; l.title = title2; l.append(el('span', '', text), n); n.addEventListener('change', () => set(n.value)); find.push(now => { if (document.activeElement !== n) n.value = get(now); }); to.appendChild(l); return l; };
      colour(box, 'Another colour', 'Any colour, for the chosen strand or for all', now => ckdColours(now.P, now.f.strands)[Math.max(0, now.sel)] || ckdCss(CKD_PALETTE[0]), v => ckdDoColour(v));
      const more2 = two(box); button(more2, 'each', 'One for each strand', 'Gives every strand another colour', ckdDoEach); button(more2, 'plain', 'Standard colour', 'Takes the chosen colours away: the knot follows the colours of the page again', () => ckdDoColour(''));
      // more
      const more = el('details', 'ctl-adv'), body = el('div', 'ctl-adv-body space-y-2'); more.append(el('summary', '', 'Outline, size and files'), body); more.open = CKD.ui.more; more.addEventListener('toggle', () => { CKD.ui.more = more.open; }); box.appendChild(more);
      const hex6 = v => (/^#[0-9a-f]{6}$/i.test(v) ? v : '#241f1c'); colour(body, 'Colour of the outline', 'The lines on both sides of the rope', now => hex6(ckdInk(now.P)), v => ckdSet({ lineCol: v })); button(body, 'ink', 'Outline in the ink of the page', 'The outline follows the ink again', () => ckdSet({ lineCol: '' }), now => !!now.P.lineCol);
      colour(body, 'Colour of the background', 'A rectangle behind the whole knot', now => now.P.back || '#f7f1e1', v => ckdSet({ back: v })); button(body, 'bare', 'No background', 'The knot lies on the page itself', () => ckdSet({ back: '' }), now => !!now.P.back);
      button(body, 'odd', 'Undo all changes to over and under', 'All crossings follow the weave again', ckdStraighten, now => ckdCount(now.f).odd > 0);
      const turnBy = way => { const t = (ckdP()._t || 0) + way * CKD.ui.step; ckdSet({ _t: t > 180 ? t - 360 : t < -180 ? t + 360 : t }); }, turns = two(body); button(turns, 'back', 'Turn the knot back', 'Turns the whole knot by one step, against the clock', () => turnBy(-1)); button(turns, 'on', 'Turn the knot clockwise', 'Turns the whole knot by one step', () => turnBy(1));
      // sizes: measured on the finished rope
      const sized = { get: () => { const P = ckdP(), f = ckdMake(P).f, e = ckdExtent(f, 0), u = ckdView(P, ckdR()).u; return { high: Math.round(e[1] * u * 10) / 10, thick: Math.round(f.d.width * u * 100) / 100 }; }, set: (k, v) => { const P = ckdP(), f = ckdMake(P).f, e = ckdExtent(f, 0), u = ckdView(P, ckdR()).u; if (k === 'high') { const mm = Math.round(v * e[0] / e[1] * 10) / 10; if (mm >= 5 && mm <= 230) ckdSoft({ mm }); } else ckdSoft({ band: Math.max(20, Math.min(90, Math.round(v / u * 100))) }); } };
      const size = el('p', 'text-[11px] text-amber-100/75'); body.appendChild(size); find.push(now => { const e = ckdExtent(now.f, 0), u = ckdView(now.P, ckdR()).u; size.textContent = TX('The knot is {1} mm wide and {2} mm high. The width is set under Advanced.', I18N.num((e[0] * u).toFixed(1)), I18N.num((e[1] * u).toFixed(1))); });
      row(body, gR('high', 'Height of the finished knot (mm)', 87, 5, 230, 0.1, { tip: 'The width changes with it, so that the knot keeps its shape.' }), null, sized); row(body, gR('thick', 'Thickness of the rope (mm)', 3, 0.1, 30, 0.1, { tip: 'Sets the width of the rope in millimetres. It can be 20 to 90 % of half a square.' }), null, sized);
      const file = document.createElement('input'); file.type = 'file'; file.accept = 'image/svg+xml'; file.className = 'hidden'; file.addEventListener('change', () => { ckdOpenFile(file.files && file.files[0]); file.value = ''; }); body.appendChild(file);
      button(body, 'open', 'Open a knot (SVG)', 'Opens an SVG saved by the Celtic Knots app or by this tool, to go on with it', () => file.click()); body.appendChild(el('p', 'text-[11px] text-amber-100/75 leading-snug', 'Save SVG keeps the whole knot in the file: it opens here again, and in the Celtic Knots app.'));
      // pictures of the patterns
      const pics = el('details', 'ctl-adv'), grid = el('div', 'grid grid-cols-4 gap-1 ctl-adv-body'); pics.append(el('summary', '', 'Pictures of the patterns'), grid); let filled = false; const fill = () => { if (filled) return; filled = true; ckdPictures(grid); }; pics.open = CKD.ui.pics; pics.addEventListener('toggle', () => { CKD.ui.pics = pics.open; if (pics.open) fill(); }); if (pics.open) fill();
      const rows = [...host.children], at = rows.findIndex(r => r.querySelector && r.querySelector('[value=random]')); if (at > 0) host.insertBefore(pics, rows[at]); else host.appendChild(pics); if (rows[at + 4]) host.insertBefore(box, rows[at + 4]); else host.appendChild(box);
      CKD.box = box; CKD.key = '';
      CKD.sync = force => {
        if (!box.isConnected || CKD.box !== box) return; const P = ckdP(); ckdBegin(P); const key = [ckdMake(P).key, P.colour, P.col, P.lineCol, P.back, P.mm, state.illumination, state.inkColor, ckdR(), JSON.stringify(CKD.ui), CKD.said, CKD.sel, CKD.keys].join('|'); if (!force && key === CKD.key) return; CKD.key = key;
        const now = { P, f: ckdMake(P).f, sel: ckdSel() }; find.forEach(fn => fn(now));
      };
      CKD.sync(true);
    }
    // A setting of a slider that stands in the panel itself: the panel must not be built again under the hand
    function ckdSoft(vals) { Object.assign(state.generators.ext[CKD_ID], vals); updateHUD(); requestRedraw(); }
    // Another pattern was chosen: a simple beginning brings its tool and says what to do next
    function ckdBegin(P) { const now = P.make + P.pat; if (CKD.pat === now) return; const first = CKD.pat === null, one = CKD_PATTERNS[+P.pat] || {}; CKD.pat = now; if (first || P.make !== 'pattern' || P.knot || !one.next) return; CKD.ui.tool = one.tool; CKD.said = one.next; }
    function ckdPictures(grid) {
      let i = 0; const next = () => {
        const until = performance.now() + 25;
        for (; i < CKD_PATTERNS.length && performance.now() < until; i++) {
          const n = i, b = document.createElement('button'), cv = document.createElement('canvas'), k = 2; b.type = 'button'; b.className = 'rounded border border-amber-500/30'; b.dataset.ckd = 'pic' + n; b.style.cssText = 'flex:none;background:#f7f1e1;padding:2px;line-height:0'; b.title = CKD_PATTERNS[n].name; b.setAttribute('aria-label', CKD_PATTERNS[n].name); cv.width = cv.height = 56 * k; cv.style.cssText = 'flex:none;width:100%;height:auto';
          const P = Object.assign(ctlDefaults(CKD_PARAMS), { pat: String(n), cols: 8, rows: 8 }), made = ckdMake(P), c = cv.getContext('2d'); if (c) { c.translate(28 * k, 28 * k); ckdRopes(c, made, 3.3 * k, [8, 8], ckdColours(P, made.f.strands), '#14241c', 0.5, false); if (!made.f.strands.length) { c.strokeStyle = '#8b6c42'; c.lineWidth = 1; for (let g = 0; g <= 8; g += 2) { c.strokeRect((g - 8) * 3.3 * k, -8 * 3.3 * k, 6.6 * k, 16 * 3.3 * k); c.strokeRect(-8 * 3.3 * k, (g - 8) * 3.3 * k, 16 * 3.3 * k, 6.6 * k); } } }
          b.appendChild(cv); b.addEventListener('click', () => { ckdNote(); CKD.sel = null; CKD.said = ''; CKD.pat = ''; ckdSet({ pat: String(n), make: 'pattern', knot: '' }); ckdNote(); }); grid.appendChild(b);
        }
        if (i < CKD_PATTERNS.length && grid.isConnected) setTimeout(next, 0);
      }; setTimeout(next, 0);
    }
    GX[CKD_ID].pointer = ckdPointer; GX[CKD_ID].panel = ckdPanel;
    canvasTool({ id: 'knot-designer', active: () => { if (ckdOnNow()) { if (CKD.sync) CKD.sync(); } else if (CKD.keys) CKD.keys = false; return false; } });   // asked at every drawing: the panel follows undo and other changes

    /* ======================== 7. the SVG files of the app ======================== */
    // This knot as the text that the Celtic Knots app keeps in its files
    function ckdText(P) {
      const f = ckdMake(P).f, u = ckdView(P, ckdR()).u, hex = v => { const m = /^#([0-9a-f]{6})$/i.exec(v || ''); return m ? parseInt(m[1], 16) : -1; }; let lay = CKD_LAY; if (P.lay) { const v = String(P.lay).split(',').map(Number); if (v.length === 17 && v.every(Number.isFinite)) lay = v; }
      lay = lay.slice(); lay[8] = Math.max(5, Math.min(230, Math.round(ckdExtent(f, 0)[0] * u * 100) / 100)); lay[15] = (((P._t || 0) % 360) + 360) % 360; const ink = hex(ckdInk(P)), plain = P.make === 'pattern' && !P.knot;
      return 'celtic-knots-design' + ': ' + ckdWrite(f.d, { lineCol: ink < 0 ? 0x14241C : ink, back: hex(P.back), pattern: plain ? +P.pat : -1, lay, cols: ckdColours(P, f.strands).map(hex) });
    }
    // The settings for such a text. An error with the word foreign or damaged if it is none
    function ckdFromText(text) {
      const got = /celtic-knots-design:\s*([0-9A-Za-z.,;_\- ]+)/.exec(text); if (!got) throw new Error('foreign'); const { d, lineCol, back, pattern, lay } = ckdRead(got[1]), strands = ckdTrace(d), cols = new Set(strands.map(s => s.col));
      const out = { make: 'pattern', seed: 1, csym: '3', cols: d.W, rows: d.H, corners: String(d.corners), band: Math.round(d.width * 10000) / 100, gap: Math.round(d.gap * 10000) / 100, line: Math.round(d.line * 10000) / 100, colour: 'one', col: '', lineCol: ckdCss(lineCol), back: back < 0 ? '' : ckdCss(back), mm: Math.round(lay[8] * 10) / 10, caps: false, _t: lay[15] > 180 ? lay[15] - 360 : lay[15], _s: 100, knot: '' };
      if (cols.size === 1) { const one = [...cols][0]; out.col = one === CKD_OWN + CKD_PALETTE[0] ? '' : ckdCss(one); strands.forEach(s => ckdPaint(d, s, 0)); }
      const own = lay.slice(); own[8] = CKD_LAY[8]; own[15] = 0; out.lay = own.some((v, i) => Math.abs(v - CKD_LAY[i]) > 1e-9) ? own.join(',') : '';
      let best = null; [pattern >= 0 ? pattern : 0, 0, 18].forEach(pat => { const P = Object.assign({}, out, { pat: String(pat), weave: d.weave === (CKD_PATTERNS[pat].weave || 0) ? 'pat' : String(d.weave) }), knot = ckdPack(P, d); if (!best || knot.length < best.knot.length) best = Object.assign(P, { knot }); }); return best;
    }
    async function ckdOpenFile(f) {
      if (!f) return; try { if (f.size > 20000000) throw new Error('large'); const set = ckdFromText(await f.text()); ckdNote(); CKD.sel = null; CKD.pat = set.make + set.pat; CKD.said = ''; ckdSet(set); ckdNote(); ckdTell(TX('The knot is open: {1} squares across, {2} down.', set.cols, set.rows)); }
      catch (e) { ckdTell(e.message === 'foreign' ? 'This SVG holds no knot: it was not saved by the Celtic Knots app or by this tool, or another program left the data of the knot out.' : e.message === 'large' ? 'This file is larger than 20 MB.' : 'The data of the knot in this file is damaged.'); }
    }
    { const own = getActiveExportContext; getActiveExportContext = function () { const meta = own(); if (ckdOnNow()) try { meta.more = ckdText(ckdP()); } catch (e) { console.error(e); } return meta; }; }

    /* ======================== 8. too large for a link ======================== */
    document.addEventListener('click', e => {
      const btn = document.getElementById('btn-share'); if (!btn || !ckdOnNow() || !e.target || !btn.contains(e.target)) return; const long = shareLink().length; if (long <= CKD.link) return; e.stopImmediatePropagation(); e.preventDefault();
      atelierDialog('Share these settings', body => {
        const p = document.createElement('p'), q = document.createElement('p'); p.textContent = TX('This knot is too large for a link. The link would be {1} characters long, and mail and chat programs often cut such links off, so it would not open. No link was made.', long);
        q.className = 'text-amber-100/80'; q.textContent = 'To pass it on, use Save SVG and send that file: "Open a knot (SVG)" brings the knot back with all its settings.'; body.append(p, q);
      });
    }, true);
