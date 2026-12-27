    /**
     * ============================================================================
     * V11 MORE COMPASS-AND-STRAIGHTEDGE TOOLS (idea 12), in practice mode ("Compass & Sandbox")
     * Parallel, perpendicular, halve a line, halve an angle, equal parts, copy a length, erase one stroke, and constructions
     * kept under a name.
     *
     * - What a tool draws are ordinary strokes in state.userStrokes: { type: 'line', x1, y1, x2, y2, thick } and
     *   { type: 'circle', cx, cy, r, thick }, in mm from the centre, y down. Nothing else in the app has to know about these tools.
     * - Every change goes through praPut(list), so one press of Undo takes back a whole construction, an erased stroke or a clear.
     *   Strokes from an old file have no history: Undo then takes the last one, as before V11.
     * - The tool in hand is state.practiceTool ('compass' and 'line' are the old two, in ui.js); its settings are state.practiceOpts.
     * - The geometry (praParallel ... praParts) is plain: it gets lines and points and gives a list of strokes, or null.
     * Names that start with pra are for this file only.
     * ============================================================================
     */
    state.practiceOpts = { parts: 3, arcs: false, long: false };
    const PRA = { hist: [], got: [], from: null, at: null, open: 0, key: '', name: '', id: '', note: '', focus: false };
    const PRA_KEY = 'atelier-constructions';

    /* ======================== 1. The constructions ======================== */
    const praLine = (a, b) => ({ type: 'line', x1: a.x, y1: a.y, x2: b.x, y2: b.y, thick: true });
    const praCircle = (c, r) => ({ type: 'circle', cx: c.x, cy: c.y, r, thick: true });
    const praP = (x, y) => ({ x, y });
    const praAlong = (p, u, t) => ({ x: p.x + u.x * t, y: p.y + u.y * t });
    // A line as its two ends, its direction, its length and the direction at a right angle to it
    function praRead(l) {
      const a = praP(l.x1, l.y1), b = praP(l.x2, l.y2), len = Math.hypot(b.x - a.x, b.y - a.y);
      if (!(len > 1e-6)) return null;
      const u = praP((b.x - a.x) / len, (b.y - a.y) / len);
      return { a, b, len, u, n: praP(-u.y, u.x) };
    }
    const praT = (L, p) => (p.x - L.a.x) * L.u.x + (p.y - L.a.y) * L.u.y;        // how far along the line a point stands
    const praOff = (L, p) => (p.x - L.a.x) * L.n.x + (p.y - L.a.y) * L.n.y;      // and how far beside it
    // The line through p in direction u from t0 to t1; long: as far as the edge of the drawing
    function praStretch(p, u, t0, t1, o) {
      if (o.long) {
        const R = 1.1 * (state.baseRadiusMM || 45), m = p.x * u.x + p.y * u.y, q = m * m - (p.x * p.x + p.y * p.y) + R * R;
        if (q > 0) { t0 = Math.min(t0, -m - Math.sqrt(q)); t1 = Math.max(t1, -m + Math.sqrt(q)); }
      }
      return praLine(praAlong(p, u, t0), praAlong(p, u, t1));
    }
    // o: { arcs: also draw the circles and lines that make it by hand, long: lines to the edge of the drawing, parts }
    // The result stands first in the list, but for parts: there the marks do.
    function praParallel(l, p, o) {
      const L = praRead(l); if (!L) return null;
      const t = praT(L, p), d = praOff(L, p);
      if (Math.abs(d) < 0.05) return null;
      const t0 = Math.min(0, t), t1 = Math.max(L.len, t + (o.arcs ? L.len : 0));
      const out = [praStretch(p, L.u, t0 - t, t1 - t, o)];
      // by hand: the opening AB round the point, the distance from A to the point round B. They meet on the parallel line
      if (o.arcs) out.push(praCircle(p, L.len), praCircle(L.b, Math.hypot(p.x - L.a.x, p.y - L.a.y)));
      return out;
    }
    function praPerpendicular(l, p, o) {
      const L = praRead(l); if (!L) return null;
      const t = praT(L, p), d = praOff(L, p), foot = praAlong(L.a, L.u, t), away = Math.abs(d);
      if (away < 0.05) {
        const half = Math.max(3, L.len * 0.3), r = half * 1.6, reach = Math.max(L.len / 2, o.arcs ? Math.sqrt(r * r - half * half) + 2 : 0);
        const out = [praStretch(foot, L.n, -reach, reach, o)];
        if (o.arcs) out.push(praCircle(foot, half), praCircle(praAlong(foot, L.u, -half), r), praCircle(praAlong(foot, L.u, half), r));
        return out;
      }
      const side = praP(-L.n.x * Math.sign(d), -L.n.y * Math.sign(d)), r = Math.max(away * 1.3, away + 3), half = Math.sqrt(r * r - away * away);
      const out = [praStretch(p, side, 0, away + (o.arcs ? away : Math.max(4, away * 0.25)), o)];
      // one opening for all three: the two last circles meet at the point and at its mirror image
      if (o.arcs) out.push(praCircle(p, r), praCircle(praAlong(foot, L.u, -half), r), praCircle(praAlong(foot, L.u, half), r));
      return out;
    }
    function praHalfLine(l, p, o) {
      const L = praRead(l); if (!L) return null;
      const mid = praAlong(L.a, L.u, L.len / 2), r = L.len * 0.65, out = [praStretch(mid, L.n, -L.len / 2, L.len / 2, o)];
      if (o.arcs) out.push(praCircle(L.a, r), praCircle(L.b, r));
      return out;
    }
    function praHalfAngle(a, corner, b, o) {
      const A = praRead(praLine(corner, a)), B = praRead(praLine(corner, b)); if (!A || !B) return null;
      let w = praP(A.u.x + B.u.x, A.u.y + B.u.y); const size = Math.hypot(w.x, w.y);
      if (Math.hypot(A.u.x - B.u.x, A.u.y - B.u.y) < 1e-3) return null;          // the same direction: no angle
      w = size < 1e-6 ? A.n : praP(w.x / size, w.y / size);                       // a straight angle: the line at a right angle
      const short = Math.min(A.len, B.len), r = short * 0.6, X = praAlong(corner, A.u, r), Y = praAlong(corner, B.u, r), gap = Math.hypot(X.x - Y.x, X.y - Y.y) / 2;
      const r2 = gap > r * 0.9 ? gap * 1.4 : r, far = (X.x + Y.x) / 2 * w.x + (X.y + Y.y) / 2 * w.y - corner.x * w.x - corner.y * w.y + Math.sqrt(Math.max(0, r2 * r2 - gap * gap));
      const out = [praStretch(corner, w, 0, Math.max(Math.max(A.len, B.len), o.arcs ? far + 2 : 0), Object.assign({}, o, { long: false }))];
      if (o.long) { const all = praStretch(corner, w, 0, 0, o); if (Math.hypot(all.x2 - corner.x, all.y2 - corner.y) > praRead(out[0]).len) Object.assign(out[0], { x2: all.x2, y2: all.y2 }); }
      if (o.arcs) out.push(praCircle(corner, r), praCircle(X, r2), praCircle(Y, r2));
      return out;
    }
    function praParts(l, p, o) {
      const L = praRead(l), n = Math.max(2, Math.min(24, Math.round(o.parts) || 2)); if (!L) return null;
      const tick = Math.min(1.5, L.len / n / 3), out = [], at = i => praAlong(L.a, L.u, L.len * i / n);
      for (let i = 1; i < n; i++) out.push(praLine(praAlong(at(i), L.n, -tick), praAlong(at(i), L.n, tick)));
      if (o.arcs) {
        // by hand: equal steps on a slanting line from one end, the last one joined to the other end, and parallels to that
        const s = Math.max(1, L.len / n * 0.9), v = praP(L.u.x * Math.cos(35 * DEG) + L.n.x * Math.sin(35 * DEG), L.u.y * Math.cos(35 * DEG) + L.n.y * Math.sin(35 * DEG));
        out.push(praLine(L.a, praAlong(L.a, v, s * n)));
        for (let i = 1; i <= n; i++) out.push(praLine(praAlong(L.a, v, s * i), at(i)));
      }
      return out;
    }

    /* ======================== 2. The tools ======================== */
    // needs: what is pointed at, one after the other. ask: what to do for each. hand: how it is done with real tools
    const PRA_TOOLS = {
      parallel: { name: 'Parallel', needs: ['line', 'point'], icon: 'M3 14L13 4M7 17L17 7', make: (g, o) => praParallel(g[0], g[1], o), bad: 'That point lies on the line itself. Choose a point beside it.',
        title: 'Draws a line that runs beside another one at the same distance everywhere', ask: ['Click the line that the new one should run along.', 'Now click the point it should go through.'] },
      perpendicular: { name: 'Right angle', needs: ['line', 'point'], icon: 'M3 16H17M10 16V3M10 12.5H13.5V16', make: (g, o) => praPerpendicular(g[0], g[1], o),
        title: 'Draws a line at a right angle to another one, through a point on it or beside it', ask: ['Click the line that the new one should stand on.', 'Now click the point it should go through, on the line or beside it.'] },
      halfline: { name: 'Halve a line', needs: ['line'], icon: 'M2 12H18M10 3V17M5 10V14M15 10V14', make: (g, o) => praHalfLine(g[0], null, o),
        title: 'Finds the middle of a line and draws the line at a right angle through it', ask: ['Click the line to halve, or drag from one point to another.'] },
      halfangle: { name: 'Halve an angle', needs: ['point', 'point', 'point'], icon: 'M16 3L3 16H18M3 16L16.5 10', make: (g, o) => praHalfAngle(g[0], g[1], g[2], o), bad: 'These three points make no angle. Choose them again.',
        title: 'Draws the line that cuts an angle into two equal ones', ask: ['Click a point on the first side of the angle.', 'Now click the corner.', 'Now click a point on the second side.'] },
      parts: { name: 'Equal parts', needs: ['line'], icon: 'M2 10H18M2 6V14M7.3 7.5V12.5M12.6 7.5V12.5M18 6V14', make: (g, o) => praParts(g[0], null, o),
        title: 'Marks a line in as many equal parts as you choose', ask: ['Click the line to divide, or drag from one point to another.'] },
      copy: { name: 'Copy a length', needs: ['point', 'point', 'point'], icon: 'M10 2L5 17M10 2L15 17M7 11H13', make: g => { const r = Math.hypot(g[1].x - g[0].x, g[1].y - g[0].y); return r > 0.05 ? [praCircle(g[2], r)] : null; }, bad: 'The two ends of the length are the same point. Choose them again.',
        title: 'Opens the compass to a length you point at and keeps it open: every next click draws a circle of that size', ask: ['Click one end of the length to copy.', 'Now click its other end: the compass opens that far.', 'Click where the needle goes. The opening stays the same for the next circles.'] },
      erase: { name: 'Erase one', needs: ['stroke'], icon: 'M4 13L11 4L17 9L10 17H6ZM8 8L14 13', make: null,
        title: 'Takes away one of your own strokes', ask: ['Click the stroke of yours to take away.'] }
    };
    const praTool = () => (state.mode === 'practice' && Object.prototype.hasOwnProperty.call(PRA_TOOLS, state.practiceTool) ? PRA_TOOLS[state.practiceTool] : null);
    const praOpts = () => ({ parts: Math.max(2, Math.min(24, Math.round(+state.practiceOpts.parts) || 3)), arcs: !!state.practiceOpts.arcs, long: !!state.practiceOpts.long });

    function praChoose(id) {
      state.practiceTool = id; praForget();
      praSync(); updateHUD(); requestRedraw();
    }
    function praForget() { PRA.got = []; PRA.from = null; PRA.at = null; PRA.open = 0; PRA.note = ''; }
    // The strokes become list; one Undo brings back what was there
    function praPut(list) {
      PRA.hist.push({ before: state.userStrokes.slice(), after: list.slice() });
      if (PRA.hist.length > 300) PRA.hist.shift();
      strokeRedo = [];
      state.userStrokes = list.slice();
      updateHUD(); requestRedraw();
    }
    const praSame = (one, two) => one.length === two.length && one.every((s, i) => s === two[i]);
    function praUndo() {
      if (praTool() && (PRA.got.length || PRA.from)) { PRA.got.pop(); PRA.from = null; PRA.note = ''; updateHUD(); requestRedraw(); return; }   // first the last click
      const top = PRA.hist[PRA.hist.length - 1], now = state.userStrokes;
      if (top && praSame(top.after, now)) { PRA.hist.pop(); strokeRedo.push(top); state.userStrokes = top.before.slice(); }
      else if (now.length) { strokeRedo.push({ before: now.slice(0, -1), after: now.slice() }); state.userStrokes = now.slice(0, -1); }
      updateHUD(); requestRedraw();
    }
    function praRedo() {
      const top = strokeRedo[strokeRedo.length - 1];
      if (top && praSame(top.before, state.userStrokes)) { strokeRedo.pop(); PRA.hist.push(top); state.userStrokes = top.after.slice(); }
      updateHUD(); requestRedraw();
    }

    /* ---------------- what stands under the pointer ---------------- */
    const praScale = () => plateView().scale;
    const praSnapList = () => (state.sandboxMode ? userSnapPoints() : ((currentGeom && currentGeom.vertices) || []).concat(userSnapPoints().slice(1)));
    function praNearest(list, p, px) {
      let best = null, bestD = px / praScale();
      list.forEach(s => {
        const d = s.type === 'circle' ? Math.abs(Math.hypot(p.x - s.cx, p.y - s.cy) - s.r) : mkSegDist(p.x, p.y, s.x1, s.y1, s.x2, s.y2);
        if (d < bestD) { bestD = d; best = s; }
      });
      return best;
    }
    // Your own lines first; then those of the plate
    function praLineAt(p) {
      const own = praNearest(state.userStrokes.filter(s => s.type === 'line'), p, 12);
      if (own || state.sandboxMode || !currentGeom) return own;
      return praNearest((currentGeom.primary || []).concat(currentGeom.guides || []).filter(s => s.type === 'line'), p, 10);
    }
    const praStrokeAt = p => praNearest(state.userStrokes, p, 14);

    // Something was pointed at: from a to b, which is the same point for a click
    function praTake(a, b) {
      const tool = praTool(); if (!tool) return;
      const kind = tool.needs[PRA.got.length], dragged = Math.hypot(b.x - a.x, b.y - a.y) > Math.max(1, 8 / praScale());
      PRA.note = '';
      if (kind === 'stroke') {
        const s = praStrokeAt(b);
        if (s) praPut(state.userStrokes.filter(o => o !== s)); else PRA.note = 'There is no stroke of yours here. The lines of the plate stay.';
      } else {
        let got = b;
        if (kind === 'line') {
          const l = dragged ? null : praLineAt(a);
          got = dragged ? praLine(a, b) : l && { type: 'line', x1: l.x1, y1: l.y1, x2: l.x2, y2: l.y2 };
          if (!got) { PRA.note = 'There is no line here. Click closer to one, or drag from one point to another.'; updateHUD(); requestRedraw(); return; }
        }
        PRA.got.push(got);
        if (state.practiceTool === 'copy' && PRA.got.length === 2) {
          PRA.open = Math.hypot(PRA.got[1].x - PRA.got[0].x, PRA.got[1].y - PRA.got[0].y);
          if (PRA.open < 0.05) { PRA.got = []; PRA.open = 0; PRA.note = tool.bad; }
        }
        if (PRA.got.length === tool.needs.length) {
          const made = tool.make(PRA.got, praOpts());
          if (state.practiceTool === 'copy') PRA.got.pop();                       // the compass stays open
          else PRA.got = made ? [] : PRA.got.slice(0, tool.needs.length === 3 ? 0 : -1);
          if (made) praPut(state.userStrokes.concat(made)); else PRA.note = tool.bad || '';
        }
      }
      updateHUD(); requestRedraw();
    }
    // The compass opened to a number of mm, without pointing at a length
    function praOpen(mm) {
      if (!(mm > 0)) return;
      PRA.open = Math.min(200, mm); PRA.got = [praP(0, 0), praP(PRA.open, 0)]; PRA.from = null; PRA.note = '';
      updateHUD(); requestRedraw();
    }

    /* ---------------- the pointer ---------------- */
    const praSnap = p => findNearestVertex(p) || p;
    canvasTool({
      id: 'practice', active: () => state.mode === 'practice',
      cursor: () => 'crosshair',
      down(q, ev) {
        if (!praTool()) return false;                                             // compass and straightedge: ui.js
        const p = praP(q[0], q[1]); PRA.from = { raw: p, snap: praSnap(p) }; PRA.at = p; PRA.focus = false;
        return true;
      },
      move(q, ev) { this.follow(q, ev); },
      up(q, ev) {
        const p = praP(q[0], q[1]), from = PRA.from, tool = praTool(); this.follow(q, ev); PRA.from = null;
        if (!from || !tool) return;
        const still = Math.hypot(p.x - from.raw.x, p.y - from.raw.y) * praScale() < 8, spot = tool.needs[PRA.got.length] === 'point' ? from.snap : from.raw;
        if (still) praTake(spot, spot);
        else praTake(from.snap, praSnap(p));
      },
      hover(q) { PRA.at = praP(q[0], q[1]); },
      follow(q, ev) { PRA.at = praP(q[0], q[1]); state.pointerPos = PRA.at; state.pointerPx = pointerPx(ev); state.snappedVertex = findNearestVertex(PRA.at); },
      overlay(c, view) {
        const tool = praTool(), k = view.scale;
        if (PRA.focus && PRA.at) { c.strokeStyle = '#1f5f8b'; c.lineWidth = 2; c.beginPath(); c.arc(PRA.at.x * k, PRA.at.y * k, 9, 0, TAU); c.moveTo(PRA.at.x * k - 14, PRA.at.y * k); c.lineTo(PRA.at.x * k + 14, PRA.at.y * k); c.moveTo(PRA.at.x * k, PRA.at.y * k - 14); c.lineTo(PRA.at.x * k, PRA.at.y * k + 14); c.stroke(); }
        if (!tool) return;
        const trace = (list, col, w, dash) => { c.strokeStyle = col; c.lineWidth = w; c.setLineDash(dash || []); c.beginPath(); list.forEach(s => tracePrim(c, s, k)); c.stroke(); c.setLineDash([]); };
        const dot = p => { c.fillStyle = '#1f5f8b'; c.beginPath(); c.arc(p.x * k, p.y * k, 4, 0, TAU); c.fill(); };
        const kind = tool.needs[PRA.got.length], at = PRA.at && (state.pointerPx || PRA.from || PRA.focus) ? PRA.at : null, snap = at && praSnap(at);
        const got = state.practiceTool === 'copy' && PRA.open ? [] : PRA.got;
        got.forEach(g => (g.type === 'line' ? trace([g], 'rgba(31, 95, 139, 0.55)', 5) : dot(g)));
        if (!at) return;
        if (kind === 'stroke') { const s = praStrokeAt(at); if (s) trace([s], 'rgba(190, 40, 30, 0.65)', 5); return; }
        if (kind === 'line') {
          const drag = PRA.from && Math.hypot(at.x - PRA.from.raw.x, at.y - PRA.from.raw.y) * k >= 8, l = drag ? praLine(PRA.from.snap, snap) : praLineAt(at);
          if (l) { trace([l], 'rgba(31, 95, 139, 0.4)', 5); if (tool.needs.length === 1) this.preview(tool, [l], trace); }
          return;
        }
        if (PRA.got.length === tool.needs.length - 1) this.preview(tool, PRA.got.concat([snap]), trace);
        else if (PRA.got.length && state.practiceTool === 'copy') trace([praLine(PRA.got[0], snap)], 'rgba(31, 95, 139, 0.7)', 1.4, [5, 4]);
      },
      preview(tool, got, trace) { const made = tool.make(got, praOpts()); if (made) trace(made, 'rgba(20, 108, 84, 0.8)', 1.4, [5, 4]); }
    });

    /* ---------------- the keyboard: arrows go from point to point, Enter clicks ---------------- */
    function praKey(e) {
      if (state.mode !== 'practice' || e.ctrlKey || e.metaKey || e.altKey) return;
      let shown = false; try { shown = canvas.matches(':focus-visible'); } catch (err) { /* older browser */ }
      const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], press = e.key === 'Enter' || e.key === ' ';
      if (e.key === 'Escape' && (PRA.got.length || state.dragStart)) { state.dragStart = null; praForget(); updateHUD(); requestRedraw(); e.stopPropagation(); return; }
      if (!shown || (!way && !press)) return;
      e.preventDefault(); e.stopPropagation();
      PRA.focus = true;
      const at = PRA.at || praP(0, 0);
      if (way) {
        let next = null;
        if (e.shiftKey) next = praP(at.x + way[0], at.y + way[1]);                 // one mm, to any place
        else {
          let best = Infinity;
          praSnapList().forEach(p => { const dx = p.x - at.x, dy = p.y - at.y, on = dx * way[0] + dy * way[1], off = Math.abs(dx * way[1]) + Math.abs(dy * way[0]); if (on < 0.2 || off > on * 1.2) return; const cost = on + 1.5 * off; if (cost < best) { best = cost; next = praP(p.x, p.y); } });
        }
        if (next) PRA.at = next;
      } else if (praTool()) praTake(PRA.at || at, PRA.at || at);
      else if (!state.dragStart) state.dragStart = praP(at.x, at.y);
      else {
        const s = state.dragStart, d = Math.hypot(at.x - s.x, at.y - s.y); state.dragStart = null;
        if (d > 1) praPut(state.userStrokes.concat(state.practiceTool === 'compass' ? praCircle(s, d) : praLine(s, at)));
      }
      state.pointerPos = PRA.at; state.snappedVertex = findNearestVertex(PRA.at || at);
      updateHUD(); requestRedraw();
    }

    /* ======================== 3. The buttons and the line of help ======================== */
    const PRA_CSS = `
      #pra-box { position: absolute; top: 10px; left: 10px; z-index: 19; display: flex; flex-direction: column; gap: 4px; width: 9.6rem; max-height: calc(100% - 9rem); overflow-y: auto; background: rgba(38, 25, 16, 0.9); border: 1px solid rgba(251, 191, 36, 0.4); border-radius: 8px; padding: 6px; color: #fbeecb; font-size: 12px; }
      #pra-box.pra-off { display: none; }
      #pra-box .pra-tools { display: grid; grid-template-columns: minmax(0, 1fr); gap: 3px; }
      #pra-box button.pra-tool { display: flex; align-items: center; gap: 6px; text-align: left; padding: 3px 6px; line-height: 1.15; }
      #pra-box svg { width: 18px; height: 18px; flex: none; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
      #pra-box label { display: flex; align-items: center; gap: 6px; cursor: pointer; }
      #pra-box input[type="number"] { width: 3.6rem; background: #f6ecd2; color: #2a1b0f; border-radius: 4px; padding: 1px 4px; }
      #pra-box .pra-set { display: none; }
      #pra-box .pra-set.pra-on { display: flex; }
      #pra-help { position: absolute; top: 10px; left: 50%; transform: translateX(-50%); z-index: 18; max-width: min(28rem, calc(100% - 23rem)); background: rgba(38, 25, 16, 0.92); color: #fbeecb; border: 1px solid #e7c97c; border-radius: 8px; padding: 5px 11px; font-size: 13px; line-height: 1.3; text-align: center; pointer-events: none; }
      #pra-help:empty { display: none; }
      #drafting-canvas:focus-visible { outline: 3px solid #e7c97c; outline-offset: -3px; }
      .pra-list { display: grid; gap: 8px; max-height: 46vh; overflow-y: auto; }
      .pra-item { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; border: 1px solid rgba(212, 172, 92, 0.4); border-radius: 8px; padding: 6px 8px; }
      .pra-item canvas { width: 72px; height: 72px; border-radius: 6px; flex: none; }
      .pra-item b { display: block; overflow-wrap: anywhere; }
      @media (max-width: 767px) {
        /* a low drawing: the tools are one row at the bottom, and the line of help stands in for the card of the step */
        #pra-box { width: auto; max-height: none; top: auto; bottom: 6px; left: 6px; right: 6px; flex-flow: row nowrap; align-items: center; overflow: auto hidden; background: rgba(38, 25, 16, 0.86); padding: 4px; }
        #pra-box > *, #pra-box button { flex: none; white-space: nowrap; }
        #pra-box .pra-tools { display: flex; }
        #pra-box button.pra-tool span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
        #pra-box button.pra-tool { padding: 7px; }
        #pra-help { top: auto; bottom: 56px; max-width: calc(100% - 20px); width: max-content; padding: 3px 8px; font-size: 12px; }
        body.pra-on #step-guide-card { display: none; }
      }`;
    function praBuild() {
      const wrap = document.getElementById('canvas-wrapper');
      if (!wrap || !canvas || PRA.box) return;
      const css = document.createElement('style'); css.textContent = PRA_CSS; document.head.appendChild(css);
      const box = PRA.box = document.createElement('div'); box.id = 'pra-box'; box.className = 'pointer-events-auto'; box.classList.add('pra-off'); box.setAttribute('role', 'toolbar'); box.setAttribute('aria-label', 'More compass and ruler tools');
      const tools = document.createElement('div'); tools.className = 'pra-tools';
      PRA.buttons = Object.keys(PRA_TOOLS).map(id => {
        const t = PRA_TOOLS[id], b = document.createElement('button'); b.type = 'button'; b.className = 'brass-btn rounded pra-tool'; b.title = t.title; b.dataset.tool = id;
        b.innerHTML = `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${t.icon}"/></svg>`;
        const s = document.createElement('span'); s.textContent = t.name; b.appendChild(s);
        b.addEventListener('click', () => praChoose(id));
        tools.appendChild(b); return b;
      });
      const field = (id, label, title, set, min, max, step) => {
        const l = document.createElement('label'), s = document.createElement('span'), i = document.createElement('input'); l.className = 'pra-set'; l.title = title; s.textContent = label;
        i.type = 'number'; i.min = min; i.max = max; i.step = step; i.id = id; i.setAttribute('aria-label', label); l.append(s, i);
        i.addEventListener('change', () => { const v = parseFloat(String(i.value).replace(',', '.')); if (Number.isFinite(v)) set(Math.max(min, Math.min(max, v))); praSync(); updateHUD(); requestRedraw(); });
        PRA[id] = i; PRA[id + 'Row'] = l; return l;
      };
      const tick = (key, label, title) => {
        const l = document.createElement('label'), s = document.createElement('span'), i = document.createElement('input'); l.title = title; s.textContent = label; i.type = 'checkbox'; l.append(i, s);
        i.addEventListener('change', () => { state.practiceOpts[key] = i.checked; requestRedraw(); });
        PRA['is_' + key] = i; return l;
      };
      const mine = document.createElement('button'); mine.type = 'button'; mine.className = 'brass-btn rounded px-2 py-1'; mine.textContent = 'My constructions…'; mine.title = 'Keep this construction under a name, open one again, or make something from it';
      mine.addEventListener('click', praDialog);
      box.append(tools,
        field('partsBox', 'Parts', 'Into how many equal parts the line is divided', v => { state.practiceOpts.parts = Math.round(v); }, 2, 24, 1),
        field('openBox', 'Opening, mm', 'How far the compass is open. Type a number to set it without pointing at a length.', v => praOpen(v), 0.5, 200, 0.5),
        tick('arcs', 'Show how', 'Also draws the circles and lines that make it with a real compass and ruler'),
        tick('long', 'Long lines', 'Draws the new lines right across the drawing, so that they meet others'), mine);
      const help = PRA.help = document.createElement('div'); help.id = 'pra-help'; help.setAttribute('role', 'status');
      wrap.append(box, help);
      canvas.tabIndex = -1;
      canvas.addEventListener('keydown', praKey);
      canvas.addEventListener('blur', () => { PRA.focus = false; requestRedraw(); });
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && praTool() && e.target !== canvas && !document.querySelector('[aria-modal="true"]')) praKey(e); });
      ['tool-compass', 'tool-line'].forEach(id => { const b = document.getElementById(id); if (b) b.addEventListener('click', () => { praForget(); praSync(); }); });
    }
    // The buttons follow the tool in hand, also after a file or a link was opened
    function praSync() {
      if (!PRA.box) return;
      const on = state.mode === 'practice' && !(state.compare && state.compare.on), tool = praTool();
      PRA.box.classList.toggle('pra-off', !on); document.body.classList.toggle('pra-on', !!on);
      canvas.tabIndex = on ? 0 : -1;
      if (on) canvas.setAttribute('aria-label', 'The drawing. Arrow keys go from point to point, with Shift 1 mm at a time; Enter clicks.'); else canvas.removeAttribute('aria-label');
      PRA.buttons.forEach(b => { const is = on && b.dataset.tool === state.practiceTool; b.classList.toggle('active', is); b.setAttribute('aria-pressed', String(is)); });
      [['tool-compass', 'compass'], ['tool-line', 'line']].forEach(([id, name]) => { const b = document.getElementById(id); if (b) b.classList.toggle('active', state.practiceTool === name); });
      const o = praOpts(), put = (i, v) => { if (document.activeElement !== i && i.value !== String(v)) i.value = v; };
      PRA.partsBoxRow.classList.toggle('pra-on', state.practiceTool === 'parts'); put(PRA.partsBox, o.parts);
      PRA.openBoxRow.classList.toggle('pra-on', state.practiceTool === 'copy'); put(PRA.openBox, PRA.open ? +PRA.open.toFixed(2) : '');
      PRA.is_arcs.checked = o.arcs; PRA.is_long.checked = o.long;
      const words = on && tool ? PRA.note || tool.ask[PRA.got.length] || '' : '';
      if (PRA.words !== words) { PRA.words = words; PRA.help.textContent = words; }
    }
    // Asked by updateHUD in practice mode: the line of help for the tool in hand, or '' for compass and straightedge
    function praHelp() {
      const key = state.mode + '|' + state.patternIndex + '|' + state.practiceTool;
      if (key !== PRA.key) { PRA.key = key; praForget(); }
      if (!state.userStrokes.length) { PRA.name = ''; PRA.id = ''; }
      praSync();
      const tool = praTool();
      return tool ? tool.ask[PRA.got.length] || tool.ask[0] : '';
    }

    /* ======================== 4. Constructions kept under a name ======================== */
    // [{ id, name, strokes, sandbox, plate }]: a stroke is ['l', x1, y1, x2, y2] or ['c', cx, cy, r], in mm
    const praNum = v => +(+v).toFixed(4);
    const praPack = list => list.map(s => (s.type === 'circle' ? ['c', praNum(s.cx), praNum(s.cy), praNum(s.r)] : ['l', praNum(s.x1), praNum(s.y1), praNum(s.x2), praNum(s.y2)]));
    function praUnpack(list) {
      return (Array.isArray(list) ? list : []).filter(s => Array.isArray(s) && s.slice(1).every(Number.isFinite) && (s[0] === 'c' ? s.length === 4 && s[3] > 0 : s[0] === 'l' && s.length === 5))
        .map(s => (s[0] === 'c' ? { type: 'circle', cx: s[1], cy: s[2], r: s[3], thick: true } : { type: 'line', x1: s[1], y1: s[2], x2: s[3], y2: s[4], thick: true }));
    }
    function praKept() {
      try { const list = JSON.parse(localStorage.getItem(PRA_KEY) || '[]'); return Array.isArray(list) ? list.filter(o => o && o.id && typeof o.name === 'string' && praUnpack(o.strokes).length) : []; } catch (e) { return []; }
    }
    function praStore(list) { try { localStorage.setItem(PRA_KEY, JSON.stringify(list)); return true; } catch (e) { return false; } }
    // Keeps the strokes on screen. id: write over that one; else a new one, whose name gets a number when it is taken. null when it cannot be kept
    function praSave(name, id) {
      const list = praKept(), old = id && list.find(o => o.id === id); name = String(name || '').trim().slice(0, 60);
      if (!name || !state.userStrokes.length) return null;
      const taken = text => list.some(o => o !== old && o.name === text); let own = name; for (let n = 2; taken(own); n++) own = `${name} ${n}`;
      const one = { id: old ? old.id : 'c' + Date.now().toString(36) + list.length, name: own, strokes: praPack(state.userStrokes), sandbox: !!state.sandboxMode, plate: currentPattern().id };
      if (!praStore(old ? list.map(o => (o === old ? one : o)) : list.concat([one]))) return null;
      PRA.name = own; PRA.id = one.id;
      return one;
    }
    // Opens one in practice mode. One drawn on a blank sheet is shown on a blank sheet, on a plate without a frame of its own
    function praOpenKept(one) {
      const strokes = praUnpack(one.strokes); if (!strokes.length) return false;
      let at = PATTERNS.findIndex(p => p.id === one.plate); if (at < 0 || (one.sandbox && PATTERNS[at].islamic)) at = Math.max(0, PATTERNS.findIndex(p => !p.islamic));
      state.mode = 'practice';
      if (at !== state.patternIndex) selectPattern(at);
      state.sandboxMode = !!one.sandbox; const box = document.getElementById('toggle-sandbox'); if (box) box.checked = state.sandboxMode;
      state.userStrokes = []; PRA.hist = []; strokeRedo = []; praForget();
      setStudioMode('practice');
      praPut(strokes); PRA.name = one.name; PRA.id = one.id;
      updateHUD(); requestRedraw();
      return true;
    }
    // The name for files made from it, or '' (asked by getActiveExportContext)
    const praTitle = () => (state.mode === 'practice' && state.sandboxMode && state.userStrokes.length ? PRA.name || 'My construction' : '');
    function praThumb(cv, strokes) {
      const c = cv.getContext('2d'), W = cv.width; let r = 1; strokes.forEach(s => { r = Math.max(r, s.type === 'circle' ? Math.hypot(s.cx, s.cy) + s.r : Math.max(Math.hypot(s.x1, s.y1), Math.hypot(s.x2, s.y2))); });
      c.fillStyle = PARCHMENT; c.fillRect(0, 0, W, W); c.translate(W / 2, W / 2); c.strokeStyle = '#146c54'; c.lineWidth = 2; c.beginPath(); strokes.forEach(s => tracePrim(c, s, W * 0.46 / r)); c.stroke();
    }
    function praDialog() {
      atelierDialog('My constructions', (body, close) => {
        const el = (tag, cls, text) => { const node = document.createElement(tag); if (cls) node.className = cls; if (text) node.textContent = text; return node; };
        const button = (text, title, run) => { const b = el('button', 'brass-btn px-2.5 py-1 rounded text-xs font-mono-tech', text); b.type = 'button'; if (title) b.title = title; b.addEventListener('click', run); return b; };
        const full = 'The browser has no room left, or keeps nothing. Save it as a settings file instead (Save settings).';
        const show = () => {
          body.innerHTML = '';
          const list = praKept(), open = list.find(o => o.id === PRA.id);
          if (state.userStrokes.length) {
            const row = el('div', 'flex flex-wrap gap-2 items-center'), name = el('input', 'flex-1 min-w-0 rounded px-2 py-1 text-amber-950'); name.type = 'text'; name.maxLength = 60; name.style.background = '#f6ecd2'; name.value = PRA.name; name.placeholder = 'Name'; name.setAttribute('aria-label', 'Name of this construction');
            const keep = () => { const one = praSave(name.value, ''); if (one) { showToast(I18N.T('Kept as “{1}”.', one.name)); show(); } else showToast(name.value.trim() ? full : 'Type a name first.'); };
            name.addEventListener('keydown', e => { if (e.key === 'Enter') keep(); });
            row.append(name, button('Keep as new', 'Keeps the strokes on screen under this name', keep));
            if (open) row.append(button('Save changes', 'Writes what is on screen over the one that is open', () => { const one = praSave(name.value || open.name, open.id); showToast(one ? I18N.T('Kept as “{1}”.', one.name) : full); show(); }));
            body.append(el('p', 'text-amber-100/85', 'Keep the strokes on screen under a name, to go on with them later.'), row);
          } else body.append(el('p', 'text-amber-100/85', 'Draw something with the compass and the ruler first. Then you can keep it here under a name.'));
          if (list.length) body.append(el('p', 'text-xs text-amber-100/70', 'The app forgets these when you close it, unless you choose otherwise under “Stored here”. Opening one replaces the strokes on screen.'));
          const rows = el('div', 'pra-list'); body.append(rows);
          list.slice().reverse().forEach(one => {
            const item = el('div', 'pra-item'), cv = el('canvas'), words = el('div', 'flex-1 min-w-0'), title = el('b', '', one.name), strokes = praUnpack(one.strokes); title.dataset.notr = '';
            cv.width = cv.height = 144; cv.setAttribute('aria-hidden', 'true'); praThumb(cv, strokes);
            words.append(title, el('span', 'text-xs text-amber-100/70', I18N.T(strokes.length === 1 ? '{1} stroke' : '{1} strokes', strokes.length)));
            const gone = button('Delete', 'Takes this one out of the list', () => {
              if (!gone.__sure) { gone.__sure = true; gone.textContent = 'Delete for good?'; return; }
              praStore(praKept().filter(o => o.id !== one.id)); if (PRA.id === one.id) PRA.id = ''; show();
            });
            item.append(cv, words, button('Open', 'Shows it in practice mode, to go on with it', () => { praOpenKept(one); close(); }),
              button('Make…', 'Opens it and makes something real from it: a repeat tile, a lesson and more', () => { if (praOpenKept(one)) { close(); openMakeDialog(); } }), gone);
            rows.append(item);
          });
        };
        show();
      });
    }
    STORE_KINDS.splice(3, 0, { id: 'constructions', name: 'Constructions', desc: 'The compass and ruler drawings you kept under a name', keys: k => k === PRA_KEY });
    praBuild();
