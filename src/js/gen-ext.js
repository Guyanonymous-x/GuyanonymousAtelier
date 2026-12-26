    /**
     * ============================================================================
     * V4 GENERATOR FRAMEWORK: each new generator or lab declares its controls,
     * five stages and a draw function; the panel, saving, HUD and export follow.
     * Drawing is in mm from the centre (x right, y down); h.* scale to pixels.
     * ============================================================================
     */
    const GX = {};
    const GX_T = {};          // running clocks for animated generators (not saved)
    let gxCodeN = 9;

    // Parameter shorthands: range, select, true/false, text, buttons that set several values.
    // extra: { tip: 'what it does', adv: true for the Advanced area, on: P => usable now, fmt } (see controls.js)
    const gR = (k, label, def, min, max, step, extra) => Object.assign({ k, label, t: 'range', def, min, max, step: step || 1 }, extra || {});
    const gS = (k, label, def, opts, extra) => Object.assign({ k, label, t: 'sel', def, opts }, extra || {});
    const gB = (k, label, def, extra) => Object.assign({ k, label, t: 'bool', def: !!def }, extra || {});
    const gT = (k, label, def, extra) => Object.assign({ k, label, t: 'text', def }, extra || {});
    // V11: a setting without a control of its own, such as drawn strokes: a string or an array (see v11-base.js)
    const gD = (k, def, extra) => Object.assign({ k, label: k, t: 'data', def }, extra || {});
    const gP = (label, presets, extra) => Object.assign({ k: '_p' + label.replace(/\W+/g, ''), label, t: 'presets', presets }, extra || {});

    // def.repeat(P, R), optional (V11): for a drawing that really repeats, the two shifts that bring it onto itself, in mm before the
    // size and turn that every generator has: { T1: [x, y], T2: [x, y], origin: [x, y] (the middle of a tile, standard the centre),
    // field: need => ({ R, set, gen }) }, or null when these settings do not repeat. field says how to draw at least need mm to
    // every side of the centre: the radius to use, settings to change for it (set), and for the older generators other state (gen).
    // Without field the radius alone is enough. A setting called frame is always switched off. See make-tile.js.
    function defGen(def) {
      def.code = def.code || ('G' + gxCodeN++);
      def.params = def.params.concat(lookParams());   // V11: line thickness and style, size, turn
      const P = {};
      def.params.forEach(p => { if (p.t !== 'presets') P[p.k] = p.def; });
      state.generators.ext[def.id] = P;
      GENERATORS_LIST.push({ id: def.id, code: def.code, name: def.name, subtitle: def.subtitle, group: def.group });
      GENERATOR_STEPS[def.id] = def.steps;
      GX[def.id] = def;
      return def;
    }
    // Random numbers that come out the same for the same seed
    function gxRng(seed) { let a = (seed >>> 0) || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    function gxParams(id) {
      const def = GX[id], P = Object.assign({}, state.generators.ext[id] || {});
      def.params.forEach(p => { if (p.t !== 'presets' && P[p.k] === undefined) P[p.k] = p.def; });
      return P;
    }
    function gxSummary(id) {
      const def = GX[id];
      try { return def.summary ? def.summary(gxParams(id)) : def.name; } catch (e) { return def.name; }
    }

    /* ---------------- drawing helpers, all in mm ---------------- */
    function gxHelpers(c, s, st) {
      const pal = PALETTES[state.illumination] || null;
      const h = {
        c, s, st, R: 45, pal,
        guide(alpha, dash) { genGuide(c, alpha, dash); return h; },
        ink(w) { genInk(c, w); return h; },
        thin(alpha) { genInk(c, 0.9); c.globalAlpha = alpha == null ? 0.55 : alpha; return h; },
        colour(col, w, alpha) { c.globalAlpha = alpha == null ? 1 : alpha; c.setLineDash(lookDash(w || 1.2)); c.strokeStyle = col; c.lineWidth = (w || 1.2) * GEN_LOOK.w; c.lineJoin = 'round'; c.lineCap = 'round'; return h; },
        poly(pts, closed) { if (pts.length < 2) return h; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0] * s, p[1] * s) : c.moveTo(p[0] * s, p[1] * s)); if (closed) c.closePath(); c.stroke(); return h; },
        polys(list, closed) { c.beginPath(); list.forEach(pts => { pts.forEach((p, i) => i ? c.lineTo(p[0] * s, p[1] * s) : c.moveTo(p[0] * s, p[1] * s)); if (closed) c.closePath(); }); c.stroke(); return h; },
        fillPoly(pts, col, alpha) { if (pts.length < 3) return h; c.save(); c.globalAlpha = alpha == null ? 1 : alpha; c.fillStyle = col; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0] * s, p[1] * s) : c.moveTo(p[0] * s, p[1] * s)); c.closePath(); c.fill(); c.restore(); return h; },
        line(x1, y1, x2, y2) { c.beginPath(); c.moveTo(x1 * s, y1 * s); c.lineTo(x2 * s, y2 * s); c.stroke(); return h; },
        lines(list) { c.beginPath(); list.forEach(([x1, y1, x2, y2]) => { c.moveTo(x1 * s, y1 * s); c.lineTo(x2 * s, y2 * s); }); c.stroke(); return h; },
        circle(x, y, r) { c.beginPath(); c.moveTo((x + r) * s, y * s); c.arc(x * s, y * s, Math.max(0, r) * s, 0, TAU); c.stroke(); return h; },
        arc(x, y, r, a0, a1, ccw) { c.beginPath(); c.arc(x * s, y * s, Math.max(0, r) * s, a0, a1, !!ccw); c.stroke(); return h; },
        fillCircle(x, y, r, col, alpha) { c.save(); c.globalAlpha = alpha == null ? 1 : alpha; c.fillStyle = col; c.beginPath(); c.arc(x * s, y * s, Math.max(0, r) * s, 0, TAU); c.fill(); c.restore(); return h; },
        dots(pts, r, col) { c.save(); c.globalAlpha = 1; c.fillStyle = col || state.inkColor; c.beginPath(); pts.forEach(p => { c.moveTo(p[0] * s + r * s, p[1] * s); c.arc(p[0] * s, p[1] * s, r * s, 0, TAU); }); c.fill(); c.restore(); return h; },
        text(t, x, y, size, col, align) { c.save(); c.globalAlpha = 1; c.fillStyle = col || state.inkColor; c.font = `${Math.max(7, (size || 3) * s)}px "Cormorant Garamond", Georgia, serif`; c.textAlign = align || 'center'; c.textBaseline = 'middle'; c.fillText(String(t), x * s, y * s); c.restore(); return h; },
        frame(r) { h.guide(0.5, [6, 4]).circle(0, 0, r || h.R); return h; },
        square(half) { const a = half || h.R; h.guide(0.5, [6, 4]).poly([[-a, -a], [a, -a], [a, a], [-a, a]], true); return h; },
        clipCircle(r) { c.beginPath(); c.arc(0, 0, (r || h.R) * s, 0, TAU); c.clip(); return h; },
        clipRect(hw, hh) { c.beginPath(); c.rect(-hw * s, -hh * s, 2 * hw * s, 2 * hh * s); c.clip(); return h; },
        fill(i) { if (!pal) return ['#d9c79a', '#a9c4cf', '#e6b8a2', '#bcd3b0'][i % 4]; return [pal.primary, pal.secondary, pal.accent][i % 3]; },
        // fit a list of points into a circle of radius r (keeps shape, centres it)
        fit(pts, r) {
          let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
          pts.forEach(p => { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; });
          const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, k = 2 * (r || h.R) / Math.max(1e-9, x1 - x0, y1 - y0);
          return pts.map(p => [(p[0] - cx) * k, (p[1] - cy) * k]);
        },
        fitAll(lists, r) {
          const all = lists.flat(); if (!all.length) return lists;
          let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
          all.forEach(p => { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; });
          const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, k = 2 * (r || h.R) / Math.max(1e-9, x1 - x0, y1 - y0);
          return lists.map(l => l.map(p => [(p[0] - cx) * k, (p[1] - cy) * k]));
        },
        // a deterministic random source from a seed
        rng: gxRng
      };
      return h;
    }

    function gxDraw(c, scale) {
      const id = state.generators.activeId, def = GX[id];
      if (!def) return;
      const P = gxParams(id), st = state.generators.stepIndex;
      const h = gxHelpers(c, scale, st);
      h.R = state.baseRadiusMM || 45;
      h.t = GX_T[id] || 0;
      c.save();
      let note = '';
      try { note = def.draw(h, P, st) || ''; }
      catch (e) { console.error(`${def.name} could not be drawn`, e); note = 'This setting could not be drawn.'; }
      c.restore();
      GEN_CACHE.gxNote = note;
    }
    function gxAnimating() {
      if (state.mode !== 'generators') return false;
      const def = GX[state.generators.activeId];
      return !!(def && def.animate && def.animate(gxParams(def.id)));
    }
    function gxTick(dt) {
      const def = GX[state.generators.activeId];
      if (def && def.animate && def.animate(gxParams(def.id))) GX_T[def.id] = (GX_T[def.id] || 0) + dt;
    }

    /* ---------------- the control panel ---------------- */
    function gxBuildPanel() {
      const host = document.getElementById('gen-params-ext');
      const id = state.generators.activeId, def = GX[id];
      if (!host || !def) return;
      host.innerHTML = '';
      if (def.blurb) { const b = document.createElement('p'); b.className = 'text-[11px] text-amber-100/70 leading-snug'; b.textContent = def.blurb; host.appendChild(b); }
      ctlPanel(host, def.params, { get: () => gxParams(id), set: o => { Object.assign(state.generators.ext[id], o); updateHUD(); requestRedraw(); } });
      if (def.panel) def.panel(host);   // V11: more than settings, such as a list or buttons
      if (def.animate) {
        const note = document.createElement('p'); note.className = 'text-[11px] text-amber-100/60'; note.textContent = 'Animation runs while its box is ticked; downloads use the frame on screen.';
        host.appendChild(note);
      }
    }
