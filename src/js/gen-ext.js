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

    // Parameter shorthands: range, select, true/false, text, buttons that set several values
    const gR = (k, label, def, min, max, step, extra) => Object.assign({ k, label, t: 'range', def, min, max, step: step || 1 }, extra || {});
    const gS = (k, label, def, opts, extra) => Object.assign({ k, label, t: 'sel', def, opts }, extra || {});
    const gB = (k, label, def, extra) => Object.assign({ k, label, t: 'bool', def: !!def }, extra || {});
    const gT = (k, label, def, extra) => Object.assign({ k, label, t: 'text', def }, extra || {});
    const gP = (label, presets) => ({ k: '_p' + label.replace(/\W+/g, ''), label, t: 'presets', presets });

    function defGen(def) {
      def.code = def.code || ('G' + gxCodeN++);
      const P = {};
      def.params.forEach(p => { if (p.t !== 'presets') P[p.k] = p.def; });
      state.generators.ext[def.id] = P;
      GENERATORS_LIST.push({ id: def.id, code: def.code, name: def.name, subtitle: def.subtitle, group: def.group });
      GENERATOR_STEPS[def.id] = def.steps;
      GX[def.id] = def;
      return def;
    }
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
        colour(col, w, alpha) { c.globalAlpha = alpha == null ? 1 : alpha; c.setLineDash([]); c.strokeStyle = col; c.lineWidth = w || 1.2; c.lineJoin = 'round'; c.lineCap = 'round'; return h; },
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
        rng(seed) { let a = (seed >>> 0) || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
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
      const P = gxParams(id);
      const rows = [];
      const set = (k, v) => { state.generators.ext[id][k] = v; refresh(); updateHUD(); requestRedraw(); };
      const refresh = () => { const Q = gxParams(id); rows.forEach(r => r.sync(Q)); };
      def.params.forEach(p => {
        const row = document.createElement('div');
        let sync = () => {};
        if (p.t === 'range') {
          const fmt = v => (p.fmt ? p.fmt(v) : String(+(+v).toFixed(4)));
          row.innerHTML = `<div class="flex justify-between items-center mb-0.5 gap-2"><span>${escapeXML(p.label)}</span><input type="number" class="gx-num w-20 bg-stone-950 border border-amber-500/30 rounded px-1 text-right font-mono-tech text-amber-300" step="${p.step}" min="${p.min}" max="${p.max}" aria-label="${escapeXML(p.label)}"></div><input type="range" class="w-full" min="${p.min}" max="${p.max}" step="${p.step}" aria-label="${escapeXML(p.label)}">`;
          const num = row.querySelector('input[type=number]'), rng = row.querySelector('input[type=range]');
          num.value = fmt(P[p.k]); rng.value = P[p.k];
          rng.addEventListener('input', () => { num.value = fmt(+rng.value); set(p.k, +rng.value); });
          num.addEventListener('change', () => { let v = +num.value; if (!Number.isFinite(v)) v = p.def; v = Math.max(p.min, Math.min(p.max, v)); num.value = fmt(v); rng.value = v; set(p.k, v); });
          sync = Q => { if (document.activeElement !== num) num.value = fmt(Q[p.k]); rng.value = Q[p.k]; };
        } else if (p.t === 'sel') {
          row.innerHTML = `<div class="mb-0.5">${escapeXML(p.label)}</div><select class="w-full bg-stone-950 border border-amber-500/30 rounded px-1 py-0.5 text-amber-100" aria-label="${escapeXML(p.label)}">${p.opts.map(o => `<option value="${escapeXML(String(o[0]))}">${escapeXML(o[1])}</option>`).join('')}</select>`;
          const sel = row.querySelector('select'); sel.value = String(P[p.k]);
          sel.addEventListener('change', () => { const o = p.opts.find(o => String(o[0]) === sel.value); set(p.k, o ? o[0] : p.def); });
          sync = Q => { sel.value = String(Q[p.k]); };
        } else if (p.t === 'bool') {
          row.innerHTML = `<label class="flex items-center justify-between bg-stone-950/60 px-2 py-1 rounded border border-amber-500/20 cursor-pointer"><span>${escapeXML(p.label)}</span><input type="checkbox" class="accent-amber-500 w-3.5 h-3.5"></label>`;
          const cb = row.querySelector('input'); cb.checked = !!P[p.k];
          cb.addEventListener('change', () => set(p.k, cb.checked));
          sync = Q => { cb.checked = !!Q[p.k]; };
        } else if (p.t === 'text') {
          row.innerHTML = `<div class="mb-0.5">${escapeXML(p.label)}</div><input type="text" class="w-full bg-stone-950 border border-amber-500/30 rounded px-1 py-0.5 text-amber-100 font-mono-tech" aria-label="${escapeXML(p.label)}">`;
          const tx = row.querySelector('input'); tx.value = P[p.k];
          tx.addEventListener('input', () => set(p.k, tx.value));
          sync = Q => { if (document.activeElement !== tx) tx.value = Q[p.k]; };
        } else if (p.t === 'presets') {
          row.innerHTML = `<div class="mb-0.5">${escapeXML(p.label)}</div><div class="grid grid-cols-2 gap-1 font-mono-tech text-[11px]"></div>`;
          const grid = row.querySelector('div.grid');
          p.presets.forEach(pr => {
            const b = document.createElement('button'); b.type = 'button'; b.className = 'brass-btn py-1 px-1 rounded'; b.textContent = pr.label;
            if (pr.title) b.title = pr.title;
            b.addEventListener('click', () => { Object.assign(state.generators.ext[id], pr.set); refresh(); updateHUD(); requestRedraw(); });
            grid.appendChild(b);
          });
        }
        const grey = () => { if (!p.on) return; const on = !!p.on(gxParams(id)); row.style.opacity = on ? '' : '0.4'; row.querySelectorAll('input,select,button').forEach(el => { el.disabled = !on; }); };
        rows.push({ sync: Q => { sync(Q); grey(); } });
        grey();
        host.appendChild(row);
      });
      if (def.animate) {
        const note = document.createElement('p'); note.className = 'text-[11px] text-amber-100/60'; note.textContent = 'Animation runs while its box is ticked; downloads use the frame on screen.';
        host.appendChild(note);
      }
    }
