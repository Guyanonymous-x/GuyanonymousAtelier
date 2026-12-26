    /**
     * ============================================================================
     * V11 HANDLES ON THE DRAWING: points to drag that stand for the settings of what is on the page.
     *
     * hdAdd(generatorId, [handles]) gives a drawing its handles. 'plate' and 'lissajous' are drawings too.
     * A handle is { k, at(P, V) } or, for two settings at once, { ks: [k1, k2], at(P, V), set([x, y], P, V) }:
     *  - k: the key of a setting declared with gR. Its name, limits and step come from there, and so does "does it apply now" (on)
     *  - at: where the handle stands for the settings P, [x, y] in mm from the centre; null hides it. V = { R }
     *  - set: what a dragged point makes of the settings, { key: value }. Without it the value is looked for whose place lies nearest
     *    to the point, so at is enough for most handles
     *  - rail: true for a scale beside the drawing, for a setting that has no place of its own
     * Builders: hdLine(k, from, to), hdDial(k, radius, zero, centre), hdCount(k, radius), hdRail(k), hdPad(kx, ky, place, back).
     * Every generator also gets a handle for its size and one for its turn. One without a list gets scales for its first settings.
     * Drawings with their own points to drag (def.pointer) have no handles, so that two tools never want the same finger.
     * ============================================================================
     */
    const HD = { on: false, lists: {}, params: {}, sel: null, hover: null, drag: null, late: 0, live: null };
    function hdAdd(id, list) { HD.lists[id] = list; return list; }

    /* ---------------- numbers ---------------- */
    const hdPlaces = step => { const s = String(step || 1), i = s.indexOf('.'); return i < 0 ? 0 : s.length - i - 1; };
    // a value within the limits of its setting and on one of its steps
    function hdSnap(q, v) { const s = q.step || 1, w = Math.max(q.min, Math.min(q.max, q.min + Math.round((v - q.min) / s) * s)); return +w.toFixed(Math.max(hdPlaces(s), hdPlaces(q.min))); }
    const hdGap = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
    // The value whose place lies nearest to p. Of places that are equally near, the one closest to the value of now
    function hdFind(h, q, P, V, p) {
      const now = P[q.k], span = q.max - q.min || 1, off = v => { const a = h.at(Object.assign({}, P, { [q.k]: v }), V); return a ? hdGap(a, p) + 1e-3 * Math.abs(v - now) / span : Infinity; };
      const steps = Math.round(span / (q.step || 1)), many = Math.min(steps, 180);
      let best = now, d = off(now);
      const look = v => { const w = hdSnap(q, v), e = off(w); if (e < d) { d = e; best = w; } };
      for (let i = 0; i <= many; i++) look(q.min + span * i / many);
      if (steps > many) for (let part = span / many; part > (q.step || 1) / 2; part /= 4) { const mid = best; for (let i = -4; i <= 4; i++) look(mid + part * i / 4); }
      return best;
    }

    /* ---------------- builders ---------------- */
    const hdOf = (v, P, V) => (typeof v === 'function' ? v(P, V) : v);
    // on a line: at its start for the value lo, at its end for the value hi (the limits of the setting unless given)
    const hdLine = (k, from, to, lo, hi) => ({ k, at(P, V) { const A = hdOf(from, P, V), B = hdOf(to, P, V), t = (P[k] - (lo == null ? this.q.min : lo)) / ((hi == null ? this.q.max : hi) - (lo == null ? this.q.min : lo)); return A && B ? [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t] : null; } });
    // on a circle: the angle is the value (times per), counted clockwise from zero degrees (0 = to the right)
    const hdDial = (k, r, zero, centre, per) => ({ k, at(P, V) { const c = hdOf(centre, P, V) || [0, 0], a = ((hdOf(zero, P, V) || 0) + P[k] * (per ? hdOf(per, P, V) : 1)) * DEG, d = hdOf(r, P, V); return [c[0] + d * Math.cos(a), c[1] + d * Math.sin(a)]; } });
    // a number of equal parts: the handle stands at the end of the first part, counted from the top
    const hdCount = (k, r) => ({ k, at(P, V) { const a = (360 / Math.max(1, P[k]) - 90) * DEG, d = hdOf(r, P, V); return [d * Math.cos(a), d * Math.sin(a)]; } });
    const hdRail = k => ({ k, rail: true });
    const hdPad = (kx, ky, at, set) => ({ ks: [kx, ky], at, set });
    // the scales stand round the drawing, two on each side
    const HD_SLOTS = [[1, -0.5, 0], [1, 0.5, 0], [-0.5, 1, 1], [0.5, 1, 1], [-1, -0.5, 0], [-1, 0.5, 0], [-0.5, -1, 1], [0.5, -1, 1]];
    function hdPlaceRail(h, slot) {
      const [sx, sy, flat] = HD_SLOTS[slot % HD_SLOTS.length];
      h.from = V => (flat ? [sx * V.R - V.R * 0.42, sy * (V.R + 4.5)] : [sx * (V.R + 4.5), sy * V.R + V.R * 0.42]);
      h.to = V => (flat ? [sx * V.R + V.R * 0.42, sy * (V.R + 4.5)] : [sx * (V.R + 4.5), sy * V.R - V.R * 0.42]);
      h.flat = !!flat; h.side = flat ? sy : sx;
      h.at = (P, V) => { const A = h.from(V), B = h.to(V), t = (P[h.k] - h.q.min) / (h.q.max - h.q.min || 1); return [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]; };
    }

    /* ---------------- what is on the page ---------------- */
    // The settings of a drawing: { id, params, get(), set(values), done() }, or null when it takes no handles
    function hdSource() {
      if (state.mode === 'guided') return HD_PLATE;
      if (state.mode === 'lissajous') return HD_LISS;
      if (state.mode !== 'generators') return null;
      const id = state.generators.activeId, def = GX[id];
      if (def) return def.pointer ? null : { id, params: def.params, get: () => gxParams(id), set: vals => { state.generators.ext[id] = Object.assign({}, state.generators.ext[id], vals); }, done: gxBuildPanel };
      return CLASSIC_ADV[id] ? hdClassic(id) : null;
    }
    // a slider written in the page, and the value behind it
    const hdPage = (k, label, min, max, step, slider, from, on) => ({ k, label, t: 'range', min, max, step, slider, from, on });
    function hdPageSet(q, v) {
      q.from()[q.at || q.k] = v;
      const el = document.getElementById(q.slider);
      if (el && typeof Event === 'function' && el.dispatchEvent) { el.value = String(v); el.dispatchEvent(new Event('input', { bubbles: true })); }
    }
    const hdPageGet = list => { const P = {}; list.forEach(q => { P[q.k] = q.from()[q.at || q.k]; }); return P; };
    const hdRose = () => state.generators.rose, hdCeltic = () => state.generators.celtic;
    const HD_PAGE = {
      'rose-trochoid': [hdPage('k', 'Number k', 1, 16, 0.5, 'rose-k-slider', hdRose), hdPage('dDeg', 'Step or pen distance', 5, 175, 1, 'rose-d-slider', hdRose, () => hdRose().kind !== 'rose'), hdPage('loops', 'Turned copies', 1, 12, 1, 'rose-phase-slider', hdRose)],
      'maurer-star': [hdPage('k', 'Number k', 1, 16, 0.5, 'rose-k-slider', hdRose), hdPage('dDeg', 'Step from point to point (°)', 5, 175, 1, 'rose-d-slider', hdRose), hdPage('loops', 'Turned copies', 1, 12, 1, 'rose-phase-slider', hdRose)],
      'celtic-knots': [hdPage('rows', 'Rows', 2, 8, 1, 'celtic-rows-slider', hdCeltic), hdPage('cols', 'Columns', 2, 8, 1, 'celtic-cols-slider', hdCeltic)],
      'truchet-tiles': [hdPage('grid', 'Tiles across', 3, 14, 1, 'truchet-grid-slider', () => state.generators.truchet)],
      'penrose-girih': [hdPage('iterations', 'Times cut into smaller tiles', 1, 5, 1, 'penrose-iter-slider', () => state.generators.penrose)]
    };
    function hdClassic(id) {
      const own = HD_PAGE[id] || [];
      return {
        id, params: own.concat(CLASSIC_ADV[id]), get: () => Object.assign(classicAdv(id), hdPageGet(own)),
        set(vals) { Object.keys(vals).forEach(k => { const q = own.find(o => o.k === k); if (q) hdPageSet(q, vals[k]); else state.generators.ext[id][k] = vals[k]; }); },
        done: ctlSyncFixed
      };
    }
    const hdLiss = () => state.lissajous;
    const HD_LISS_PAGE = [hdPage('a', 'Frequency a', 1, 24, 1, 'liss-a-slider', hdLiss), hdPage('b', 'Frequency b', 1, 24, 1, 'liss-b-slider', hdLiss), hdPage('phaseDeg', 'Phase (°)', 0, 360, 1, 'liss-phase-slider', hdLiss), hdPage('damping', 'Damping', 0, 0.035, 0.001, 'liss-damp-slider', hdLiss)];
    const HD_LISS = {
      id: 'lissajous', params: HD_LISS_PAGE.concat(LISS_ADV), get: () => Object.assign({}, state.adv.liss, hdPageGet(HD_LISS_PAGE)),
      set(vals) { Object.keys(vals).forEach(k => { const q = HD_LISS_PAGE.find(o => o.k === k); if (q) hdPageSet(q, vals[k]); else state.adv.liss[k] = vals[k]; }); }, done: ctlSyncFixed
    };
    const hdStar = () => isIslamic();
    const HD_PLATE = {
      id: 'plate',
      params: [
        { k: 'theta', label: 'Contact angle (°)', min: 10, max: 85, step: 0.5, on: hdStar },
        { k: 'delta', label: 'Offset of the two lines', min: 0, max: 0.3, step: 0.01, on: hdStar },
        { k: 'fold', label: 'Equal parts', get min() { return currentPattern().minFold || 3; }, max: 36, step: 1, on: () => !!currentPattern().supportsFoldMorph }
      ].concat(PLATE_ADV.filter(q => q.k === 'tile' || q.k === 'turn')),
      get: () => ({ theta: currentGeom && currentGeom.theta, delta: currentGeom && currentGeom.delta, fold: activeFoldFor(currentPattern()), tile: state.adv.plate.tile, turn: state.adv.plate.turn }),
      set(vals) {
        if ('theta' in vals) state.thetaOverride = vals.theta;
        if ('delta' in vals) state.deltaOverride = vals.delta;
        if ('fold' in vals) state.customFold = vals.fold;
        ['tile', 'turn'].forEach(k => { if (k in vals) state.adv.plate[k] = vals[k]; });
        rebuildGeometry();
      },
      done: ctlSyncFixed
    };

    /* ---------------- the handles of the drawing on the page ---------------- */
    // the first settings that are numbers, for a drawing without a list of its own
    const hdPlain = src => src.params.filter(q => q.t === 'range' && !q.adv && q.k[0] !== '_' && !/seed/i.test(q.k)).slice(0, 6).map(q => hdRail(q.k));
    function hdList(src) {
      const made = HD.params[src.id];
      if (made && made.from === (HD.lists[src.id] || null)) return made.list;
      const list = (HD.lists[src.id] || hdPlain(src)).map(h => Object.assign({}, h));
      if (src.params.some(q => q.k === '_s')) list.push(
        { k: '_t', at: (P, V) => [V.R + 2.5, -(V.R + 2.5)], set: (p, P) => { const a = Math.atan2(p[1], p[0]) / DEG + 45; return { _t: ((P._t + a + 180) % 360 + 360) % 360 - 180 }; } },
        { k: '_s', at: (P, V) => [V.R + 2.5, V.R + 2.5], set: (p, P, V) => ({ _s: P._s * Math.max(0, (p[0] + p[1]) / (2 * (V.R + 2.5))) }) });
      list.forEach((h, i) => { h.n = i; h.qs = (h.ks || [h.k]).map(k => src.params.find(q => q.k === k)); h.q = h.qs[0]; });
      const good = list.filter(h => h.qs.every(Boolean));
      HD.params[src.id] = { from: HD.lists[src.id] || null, list: good };
      return good;
    }
    const hdV = () => ({ R: state.baseRadiusMM || 45 });
    // The handles that apply now, with their places in mm; two that lie on each other are moved a little apart
    function hdSpots(src, scale) {
      const P = src.get(), V = hdV(), out = [], px = 1 / (scale || 4.6); let slot = 0;
      hdList(src).forEach(h => {
        if (!h.qs.every(q => !q.on || q.on(P))) return;
        if (h.rail) hdPlaceRail(h, slot++);
        const p = h.at(P, V);
        if (!p || !p.every(Number.isFinite)) return;
        const q = p.slice();
        for (let go = 0; go < 8 && out.some(o => hdGap(o.q, q) < 17 * px); go++) { if (h.rail) q[h.flat ? 1 : 0] += h.side * 9 * px; else q[0] += (p[0] > V.R * 0.8 ? -1 : 1) * 18 * px; }
        out.push({ h, p, q, P });
      });
      return out;
    }
    // Where the drawing stands, with the size and turn of the Lissajous figure (drawingView leaves them out)
    function hdView() {
      const v = drawingView();
      if (!v || state.mode !== 'lissajous') return v;
      const A = state.adv.liss; return Object.assign({}, v, { scale: v.scale * (A._s || 100) / 100, turn: v.turn + (A._t || 0) * DEG });
    }
    const hdSame = (a, b) => !!a && !!b && a.id === b.id && a.n === b.n;
    const hdMark = (src, h) => ({ id: src.id, n: h.n });

    /* ---------------- name and value ---------------- */
    const hdName = q => { const s = TX(q.label), i = s.search(/ ?[(:]/); return i > 2 ? s.slice(0, i) : s; };
    function hdValue(q, v) { const u = /\(([^)]*)\)\s*$/.exec(q.label), w = u ? u[1] : ''; return String(+(+v).toFixed(Math.max(hdPlaces(q.step), hdPlaces(q.min)))) + (/^°/.test(w) ? '°' : /^%/.test(w) ? ' %' : /^mm/.test(w) ? ' mm' : ''); }
    const hdSays = (h, P) => h.qs.map(q => TX('{1}: {2}', hdName(q), hdValue(q, P[q.k]))).join(', ');
    function hdTell(text) {
      if (!HD.live && document.body && document.body.appendChild) { HD.live = document.createElement('div'); HD.live.id = 'hd-live'; HD.live.setAttribute('role', 'status'); HD.live.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)'; document.body.appendChild(HD.live); }
      if (HD.live) HD.live.textContent = text;
    }

    /* ---------------- dragging ---------------- */
    // new values for the settings of a handle, kept within their limits; done: the drag is over, so the panel follows
    function hdApply(src, h, vals, done) {
      const P = src.get(), out = {};
      h.qs.forEach(q => { if (q.k in vals && Number.isFinite(vals[q.k])) { const v = hdSnap(q, vals[q.k]); if (v !== P[q.k]) out[q.k] = v; } });
      if (Object.keys(out).length) { src.set(out); updateHUD(); requestRedraw(); }
      if (done && src.done) src.done();
      return out;
    }
    const hdTo = (src, h, p) => { const P = src.get(), V = hdV(); return h.set ? h.set(p, P, V) : { [h.k]: hdFind(h, h.q, P, V, p) }; };
    function hdPick(p, view, finger) {
      const src = hdSource(); if (!src) return null;
      const reach = (finger ? 24 : 14) / view.scale; let best = null, d = reach;
      hdSpots(src, view.scale).forEach(s => { const e = hdGap(s.q, p); if (e < d) { d = e; best = s; } });
      return best && Object.assign(best, { src });
    }
    const HD_TOOL = canvasTool({
      id: 'handles', active: () => HD.on && !!hdSource(),
      down(raw, ev) {
        const view = hdView(), p = drawingPoint(ev, view), s = hdPick(p, view, ev.pointerType === 'touch');
        if (!s) { if (HD.sel) { HD.sel = null; requestRedraw(); } return false; }
        HD.sel = hdMark(s.src, s.h);
        // the distance between the pointer and the handle is kept, in px, so that nothing jumps
        HD.drag = { src: s.src, h: s.h, off: [(s.p[0] - p[0]) * view.scale, (s.p[1] - p[1]) * view.scale], last: null, moved: false };
        if (canvas.focus) canvas.focus({ preventScroll: true });
        return true;
      },
      move(raw, ev) {
        const g = HD.drag, view = hdView(); if (!g || !view) return;
        const p = drawingPoint(ev, view); g.last = [p[0] + g.off[0] / view.scale, p[1] + g.off[1] / view.scale]; g.moved = true;
        // a plate that takes long to work out is not worked out for every small movement
        const t0 = Date.now(); if (t0 < HD.late) return;
        hdApply(g.src, g.h, hdTo(g.src, g.h, g.last)); HD.late = Date.now() + Math.min(150, (Date.now() - t0) / 2);
        g.last = null;
      },
      up() { const g = HD.drag; HD.drag = null; if (!g) return; hdApply(g.src, g.h, g.last ? hdTo(g.src, g.h, g.last) : {}, g.moved); hdTell(hdSays(g.h, g.src.get())); },
      hover(raw, ev) { const view = hdView(), s = view && ev.pointerType !== 'touch' ? hdPick(drawingPoint(ev, view), view) : null, was = HD.hover; HD.hover = s ? hdMark(s.src, s.h) : null; if (!!was !== !!HD.hover || (was && !hdSame(was, HD.hover))) requestRedraw(); },
      // only over a handle: elsewhere a plate can still be moved and a phone can still scroll
      get cursor() { return HD.drag ? 'grabbing' : HD.hover ? 'grab' : ''; },
      overlay(c, base) { const src = hdSource(), view = hdView(); if (src && view) { c.rotate(view.turn - base.turn); hdDraw(c, view, src); } }
    });

    /* ---------------- the look ---------------- */
    const HD_COL = '#8a3f12';
    function hdDraw(c, view, src) {
      const spots = hdSpots(src, view.scale), k = view.scale, V = hdV(), at = p => [p[0] * k, p[1] * k];
      const lineTo = pts => { c.beginPath(); pts.forEach((p, i) => { const q = at(p); if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }); c.stroke(); };
      c.save(); c.setLineDash([]); c.globalAlpha = 1;
      let show = null;
      spots.forEach(s => {
        const mine = hdMark(src, s.h), on = HD.drag ? HD.drag.h.n === s.h.n : hdSame(HD.hover, mine) || hdSame(HD.sel, mine);
        s.on = on; if (on && (!show || hdSame(HD.hover, mine))) show = s;
        if (s.h.rail) {
          const move = [s.q[0] - s.p[0], s.q[1] - s.p[1]], A = s.h.from(V), B = s.h.to(V), a = [A[0] + move[0], A[1] + move[1]], b = [B[0] + move[0], B[1] + move[1]];
          c.strokeStyle = '#ffffff'; c.globalAlpha = 0.7; c.lineWidth = 5; lineTo([a, b]); c.strokeStyle = HD_COL; c.globalAlpha = on ? 0.95 : 0.55; c.lineWidth = on ? 2.2 : 1.4; lineTo([a, b]);
          // the name of the setting along its scale
          const m = at([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]), room = hdGap(A, B) * k; c.save(); c.translate(m[0], m[1]); if (!s.h.flat) c.rotate(s.h.side > 0 ? Math.PI / 2 : -Math.PI / 2);
          c.globalAlpha = 0.9; c.fillStyle = HD_COL; c.font = '11px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
          let name = hdName(s.h.q); while (name.length > 4 && c.measureText(name).width > room) name = name.slice(0, -2).trim() + '…';
          c.fillText(name, 0, s.h.flat && s.h.side > 0 ? 17 : -16); c.restore();
        } else if (on && s.h.k) {
          // the way this handle can go
          const q = s.h.q, way = []; if (!s.h.set) for (let i = 0; i <= 72; i++) { const p = s.h.at(Object.assign({}, s.P, { [q.k]: q.min + (q.max - q.min) * i / 72 }), V); if (p) way.push(p); }
          if (way.length > 1) { c.strokeStyle = HD_COL; c.globalAlpha = 0.45; c.lineWidth = 1.5; c.setLineDash([3, 4]); lineTo(way); c.setLineDash([]); }
        }
        c.globalAlpha = 1;
      });
      spots.forEach(s => {
        const p = at(s.q), r = s.on ? 9 : 7;
        if (s.on) { c.fillStyle = '#f0b429'; c.beginPath(); c.arc(p[0], p[1], r + 3.5, 0, TAU); c.fill(); }
        c.fillStyle = '#ffffff'; c.beginPath(); c.arc(p[0], p[1], r, 0, TAU); c.fill();
        c.strokeStyle = HD_COL; c.lineWidth = 2; c.beginPath(); c.arc(p[0], p[1], r, 0, TAU); c.stroke();
        c.fillStyle = HD_COL; c.beginPath(); c.arc(p[0], p[1], s.h.ks ? 4 : 2.5, 0, TAU); c.fill();
        if (s.h.k === '_t') { c.beginPath(); c.arc(p[0], p[1], r + 6, -2.5, -0.65); c.lineWidth = 1.6; c.stroke(); }
        if (s.h.k === '_s') { c.lineWidth = 1.6; c.beginPath(); c.moveTo(p[0] + r + 2, p[1] + r + 8); c.lineTo(p[0] + r + 8, p[1] + r + 8); c.lineTo(p[0] + r + 8, p[1] + r + 2); c.stroke(); }
      });
      if (show) {
        const p = at(show.q); c.save(); c.translate(p[0], p[1]); c.rotate(-view.turn);
        const text = hdSays(show.h, show.P); c.font = '600 13px Georgia, serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
        // upright, beside the handle, and always on the page
        const wide = c.measureText(text).width + 14, co = Math.cos(view.turn), si = Math.sin(view.turn), sx = view.cx + p[0] * co - p[1] * si, sy = view.cy + p[0] * si + p[1] * co;
        const x = Math.max(4 - sx, Math.min(state.viewW - 4 - wide - sx, 16)), y = sy < 46 ? 28 : -28;
        c.fillStyle = '#241f1c'; c.globalAlpha = 0.92; c.beginPath(); c.rect(x, y - 12, wide, 24); c.fill();
        c.globalAlpha = 1; c.fillStyle = '#ffffff'; c.fillText(text, x + 7, y); c.restore();
      }
      c.restore();
    }

    /* ---------------- keys ---------------- */
    const HD_ARROWS = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
    // Returns true when the key was for the handles. Tab after the last handle leaves the drawing, so nobody gets caught in it
    function hdKey(ev) {
      if (state.mode === 'generators' && state.generators.activeId === SHP.id) return shpKey(ev);
      const src = HD.on ? hdSource() : null, view = hdView(); if (!src || !view) return false;
      const spots = hdSpots(src, view.scale), i = spots.findIndex(s => hdSame(HD.sel, hdMark(src, s.h)));
      if (ev.key === 'Tab') {
        const to = i < 0 ? (ev.shiftKey ? spots.length - 1 : 0) : i + (ev.shiftKey ? -1 : 1);
        HD.sel = spots[to] ? hdMark(src, spots[to].h) : null; requestRedraw();
        if (spots[to]) hdTell(hdSays(spots[to].h, spots[to].P));
        return !!spots[to];
      }
      if (i < 0) return false;
      if (ev.key === 'Escape') { HD.sel = null; requestRedraw(); return true; }
      const d = HD_ARROWS[ev.key]; if (!d || ev.ctrlKey || ev.altKey || ev.metaKey) return false;
      const h = spots[i].h, P = spots[i].P, many = ev.shiftKey ? 10 : 1, two = h.qs.length > 1, vals = {};
      if (two) { if (d[0]) vals[h.qs[0].k] = P[h.qs[0].k] + d[0] * many * h.qs[0].step; else vals[h.qs[1].k] = P[h.qs[1].k] - d[1] * many * h.qs[1].step * (h.up ? -1 : 1); }
      else vals[h.q.k] = P[h.q.k] + (d[0] + d[1]) * many * h.q.step;
      hdApply(src, h, vals, true); hdTell(hdSays(h, src.get()));
      return true;
    }
    // The points of your own tile by keyboard: Tab from point to point, arrows move, Delete removes, Ctrl+Z and Ctrl+Y
    function shpKey(ev) {
      const P = gxParams(SHP.id), st = state.generators.stepIndex; if (st === 0 || st === 1) return false;
      if ((ev.ctrlKey || ev.metaKey) && /^[zy]$/i.test(ev.key)) { const back = /z/i.test(ev.key) && !ev.shiftKey; gxSet(SHP.id, (back ? shpUndo : shpRedo)() || {}); return true; }
      if (P.tool !== 'edge' || !P.points) return false;
      const spots = shpSpots(P).filter(s => !s.twin), i = spots.findIndex(s => SHP.sel && SHP.sel.kind === s.kind && SHP.sel.n === s.n && (s.kind !== 'pt' || SHP.sel.k === s.k));
      if (ev.key === 'Tab') { const to = i < 0 ? (ev.shiftKey ? spots.length - 1 : 0) : i + (ev.shiftKey ? -1 : 1); SHP.sel = spots[to] || null; if (spots[to]) hdTell(TX('Point {1} of {2}', to + 1, spots.length)); requestRedraw(); return !!spots[to]; }
      if (i < 0) return false;
      if (ev.key === 'Escape') { SHP.sel = null; requestRedraw(); return true; }
      if (ev.key === 'Delete' || ev.key === 'Backspace') { gxSet(SHP.id, shpRemove() || {}); return true; }
      const d = HD_ARROWS[ev.key]; if (!d || ev.ctrlKey || ev.altKey || ev.metaKey) return false;
      const s = spots[i], by = P.size * (ev.shiftKey ? 0.05 : 0.01), p = [s.p[0] + d[0] * by, s.p[1] - d[1] * by];
      shpRemember(); shpPut(P, s, p); gxBuildPanel();
      return true;
    }
    if (canvas && canvas.addEventListener) {
      canvas.tabIndex = -1;   // a press on the drawing gives it the keys; with the handles on, Tab reaches it as well
      canvas.addEventListener('keydown', ev => { if (hdKey(ev)) { ev.preventDefault(); ev.stopPropagation(); } });
    }

    /* ---------------- the button ---------------- */
    function hdSwitch(on) {
      HD.on = on; HD.sel = HD.hover = HD.drag = null;
      const b = document.getElementById('btn-handles');
      if (b) { b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on)); }
      if (canvas) canvas.tabIndex = on ? 0 : -1;
      requestRedraw();
      if (!on) return '';
      const own = state.mode === 'generators' && (GX[state.generators.activeId] || {}).pointer, src = hdSource(), view = hdView();
      const say = !view ? 'Handles need one drawing on the page: switch off the comparison or the repeats.'
        : own ? 'This drawing has its own points to drag.'
        : !src || !hdSpots(src, view.scale).length ? 'This drawing has no settings with a handle.'
        : 'Drag a handle, or use Tab and the arrow keys.';
      if (view && canvas && canvas.focus) canvas.focus({ preventScroll: true });
      showToast(TX(say)); hdTell(TX(say));
      return say;
    }
    toolButton({ id: 'btn-handles', label: 'Handles', title: 'Shows points on the drawing to drag: angles, sizes, numbers and places. The arrow keys move them as well.', modes: ['guided', 'generators', 'lissajous'], run: () => hdSwitch(!HD.on) });

    /* ---------------- the Islamic plates and the other plates ---------------- */
    // The edge of a tile near the centre: from a to b, with the middle M, the way along it e and the way into the tile n
    function hdEdge(tiles) {
      let best = null, d = Infinity;
      tiles.forEach(pts => { const m = pts.reduce((s, p) => [s[0] + p[0] / pts.length, s[1] + p[1] / pts.length], [0, 0]), e = Math.hypot(m[0], m[1]); if (e < d - 1e-6) { d = e; best = pts; } });
      if (!best) return null;
      let side = 0, low = -Infinity; best.forEach((p, i) => { const q = best[(i + 1) % best.length], y = (p[1] + q[1]) / 2 + (p[0] + q[0]) * 0.02; if (y > low + 1e-6) { low = y; side = i; } });
      const a = best[side], b = best[(side + 1) % best.length], L = hdGap(a, b) || 1, e = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
      return { M: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], e, n: [-e[1], e[0]], L };
    }
    // where a line leaves that edge (split by the offset), and a point further along it
    const hdLeave = (E, delta) => [E.M[0] - E.e[0] * delta * E.L, E.M[1] - E.e[1] * delta * E.L];
    const hdAlong = (E, theta, delta, far) => { const s = hdLeave(E, delta), a = theta * DEG, x = Math.cos(a), y = Math.sin(a); return [s[0] + (E.e[0] * x + E.n[0] * y) * far, s[1] + (E.e[1] * x + E.n[1] * y) * far]; };
    // the step-by-step lesson makes a drawing of its own and leaves the tiles behind: remember which tiles belong to it
    const HD_TILES = new WeakMap();
    if (islamicLessonHook) { const hook = islamicLessonHook; islamicLessonHook = (spec, g, R, th, dl) => { const out = hook(spec, g, R, th, dl); if (out && out.g && g.tilesMM) HD_TILES.set(out.g, g.tilesMM); return out; }; }
    function hdPlateEdge() {
      const g = currentGeom, tiles = g && (g.tilesMM || HD_TILES.get(g)); if (!tiles || !tiles.length) return null;
      if (g !== HD.geom) { HD.geom = g; HD.edge = hdEdge(tiles.map(t => t.pts.map(p => [p.x, p.y]))); }
      return HD.edge;
    }
    hdAdd('plate', [
      { k: 'theta', at(P) { const E = hdPlateEdge(); return E && hdAlong(E, P.theta, P.delta, Math.max(9, Math.min(20, E.L * 0.9))); } },
      { k: 'delta', at(P) { const E = hdPlateEdge(); return E && hdLeave(E, P.delta); } },
      hdLine('tile', [0, 0], (P, V) => [V.R * 0.9, 0], 0, 200),
      hdDial('turn', (P, V) => V.R + 3, -90),
      hdCount('fold', (P, V) => V.R * 0.82)
    ]);

    /* ---------------- the Lissajous figure and the first five generators ---------------- */
    hdAdd('lissajous', [
      hdLine('wide', [0, 0], (P, V) => [V.R * 0.86, 0], 0, 100), hdLine('high', [0, 0], (P, V) => [0, -V.R * 0.86], 0, 100),
      hdDial('phaseDeg', (P, V) => V.R * 0.45, 0), hdRail('a'), hdRail('b'), hdRail('damping')
    ]);
    hdAdd('rose-trochoid', [hdRail('k'), hdRail('dDeg'), hdCount('loops', (P, V) => V.R * 0.98), hdRail('core'), hdRail('shrink'), hdRail('joins')]);
    hdAdd('maurer-star', [hdRail('k'), hdDial('dDeg', (P, V) => V.R * 0.98, 0), hdRail('loops'), hdRail('joins'), hdRail('shrink')]);
    hdAdd('celtic-knots', [hdRail('rows'), hdRail('band'), hdRail('cols'), hdRail('edge'), hdRail('breaks')]);
    hdAdd('truchet-tiles', [hdRail('grid'), hdRail('lean'), hdRail('line'), hdRail('split')]);
    hdAdd('penrose-girih', [hdRail('iterations'), hdRail('theta'), hdRail('split')]);

    /* ---------------- the labs ---------------- */
    const hdA = (P, V) => V.R * 0.95, hdB = (P, V) => V.R * 0.92, hdUp = part => (P, V) => [0, -V.R * part], hdDown = part => (P, V) => [0, V.R * part];
    hdAdd('harmonograph', [hdLine('high', [0, 0], hdUp(0.95), 0, 100), hdDial('phase', (P, V) => V.R * 0.42, 0), hdRail('fx'), hdRail('fy'), hdRail('damp'), hdRail('detune'), hdRail('dur')]);
    hdAdd('guilloche', [hdLine('inner', [0, 0], (P, V) => [V.R * 0.95, 0], 0, 100), hdLine('hollow', [0, 0], (P, V) => [V.R * 0.95, 0], 0, 100), hdLine('oval', [0, 0], hdUp(0.95), 0, 100), hdDial('swirl', hdA, 45), hdRail('ring'), hdRail('gear'), hdRail('hole'), hdRail('lobes'), hdRail('lines'), hdRail('layers'), hdRail('amp')]);
    hdAdd('superformula', [hdRail('m'), hdRail('n1'), hdRail('n2'), hdRail('n3'), hdRail('copies'), hdLine('scaleStep', (P, V) => [V.R * 0.95, 0], (P, V) => [V.R * 0.665, 0], 0, 30), hdDial('rotStep', (P, V) => V.R * 0.55, -90), hdDial('swirl', hdA, 45)]);
    // the circle that carries the planet, and the planet's own circle on it: their sum fills the frame
    const hdEpi = (P, V) => { const s = P.defR + P.epiR + P.epi2, k = V.R * 0.95 / s; return [P.defR * k, P.epiR * k]; };
    hdAdd('planet-dance', [
      { k: 'defR', at: (P, V) => [hdEpi(P, V)[0], 0] }, { k: 'epiR', at: (P, V) => { const [D, E] = hdEpi(P, V); return [D, -E]; } },
      { k: 'reach', at(P, V) { const a = Math.pow(PLANETS[P.p1][1], P.scale / 100), b = Math.pow(PLANETS[P.p2][1], P.scale / 100), k = V.R * 0.95 / Math.max(a, b); return Math.abs(a - b) * k < 3 ? null : [(a + (b - a) * P.reach / 100) * k, 0]; } },
      hdRail('ratio'), hdRail('loops'), hdRail('epi2'), hdRail('years'), hdRail('every'), hdRail('scale')
    ]);
    hdAdd('times-table', [hdDial('k', hdA, 180, null, P => 360 / P.N), hdRail('N'), hdRail('every'), hdRail('rounds')]);
    hdAdd('string-art', [
      { k: 'angleDeg', at(P, V) { const [Y, L, a] = hdArms(P, V); return [-L * Math.sin(a), Y - L * Math.cos(a)]; } },
      { k: 'arm2', at(P, V) { if (P.shape === 'angle') { const [Y, L, a] = hdArms(P, V), m = L * P.arm2 / 100; return [m * Math.sin(a), Y - m * Math.cos(a)]; } const a = (360 / P.sides - 90) * DEG, r = V.R * 0.92 * P.arm2 / 100; return [r * Math.cos(a), r * Math.sin(a)]; } },
      { k: 'reach', at(P, V) { const a = (-360 / P.sides - 90) * DEG, r = V.R * 0.92, t = P.reach / 100; return [r * Math.cos(a) * t, -r + (r * Math.sin(a) + r) * t]; } },
      hdCount('sides', (P, V) => V.R * 0.99), hdRail('pins'), hdRail('free'), hdRail('circlePins'), hdRail('skip'), hdRail('shift')
    ]);
    // the corner of the two arms (its height), their length and half their angle
    function hdArms(P, V) { const R = V.R * 0.92, a = P.angleDeg * DEG / 2, L = Math.min(R / Math.sin(a), 1.9 * R / Math.max(0.05, Math.cos(a))); return [L * Math.cos(a) / 2, L, a]; }
    // three circles, each carried by the one before; together they fill the frame
    const hdWheels = (P, V) => { const s = P.r1 + P.r2 + P.r3 + P.r4 || 1, k = V.R * 0.95 / s; return [P.r1 * k, P.r2 * k, P.r3 * k]; };
    hdAdd('farris-wheels', [
      { k: 'r1', at: (P, V) => [0, -hdWheels(P, V)[0]] }, { k: 'r2', at: (P, V) => { const w = hdWheels(P, V); return [w[0], -w[1]]; } }, { k: 'r3', at: (P, V) => { const w = hdWheels(P, V); return [w[0] + w[1], -w[2]]; } },
      hdDial('phase', hdA, 90), hdRail('f1'), hdRail('f2'), hdRail('f3'), hdRail('r4'), hdRail('copies')
    ]);
    hdAdd('spirals', [hdDial('ribbon', hdA, P => P.turns * 360), hdCount('arms', (P, V) => V.R * 0.6), hdRail('turns'), hdRail('growth'), hdRail('inner'), hdRail('power'), hdRail('waves'), hdRail('depth')]);
    hdAdd('torus-knots', [{ k: 'tube', at(P, V) { const t = P.tube / 100; return [0, V.R * 0.92 * (1 - t) / (1 + t)]; } }, hdCount('p', hdB), hdRail('q'), hdRail('point'), hdRail('gapW'), hdRail('strands'), hdRail('bandW')]);
    const hdMid = (P, V) => [0, V.R * 0.95 * P.move / 100], hdReachOf = P => (P.layout === 'line' ? (P.n - 1) / 2 : 0.5);
    hdAdd('ripple-tank', [
      hdLine('move', hdUp(0.95), hdDown(0.95), -100, 100),
      Object.assign(hdPad('gap', 'lean', (P, V) => { const r = P.gap * hdReachOf(P), a = P.lean * DEG, m = hdMid(P, V); return [m[0] + r * Math.cos(a), m[1] + r * Math.sin(a)]; }, (p, P, V) => {
        const m = hdMid(P, V), x = p[0] - m[0], y = p[1] - m[1]; let a = Math.atan2(y, x) / DEG;
        // a row of sources is the same after half a turn; a circle of them stops at the ends of the setting
        if (a < 0) a = P.layout === 'line' ? a + 180 : a < -90 ? 180 : 0;
        return { gap: Math.hypot(x, y) / hdReachOf(P), lean: a };
      })),
      hdRail('lambda'), hdRail('n'), hdRail('phase'), hdRail('levels'), hdRail('still')
    ]);
    hdAdd('harmonic-series', [{ k: 'high', at: (P, V) => { const row = V.R * 1.8 / P.n; return [-V.R * 0.25, -V.R * 0.9 + row * (0.5 - P.high / 100)]; } }, hdRail('n'), hdRail('first'), hdRail('less')]);
    hdAdd('pintograph', [hdRail('r1'), hdRail('r2'), hdRail('w1'), hdRail('w2'), hdRail('dist'), hdRail('paper'), hdRail('turns'), hdRail('fade')]);
    const hdSquare = (kx, ky) => hdPad(kx, ky, (P, V) => [P[kx] / 3 * V.R * 0.9, P[ky] / 3 * V.R * 0.9], (p, P, V) => ({ [kx]: p[0] / V.R / 0.9 * 3, [ky]: p[1] / V.R / 0.9 * 3 }));
    hdAdd('attractors', [hdSquare('a', 'b'), hdSquare('cc', 'd'), hdDial('yaw', hdA, 0), hdLine('tilt', hdUp(0.8), hdDown(0.8), -90, 90), hdRail('count'), hdRail('fold'), hdRail('rho'), hdRail('rc')]);
    hdAdd('chladni-lab', [{ k: 'aspect', at(P, V) { const H = V.R * 0.95; return P.aspect >= 1 ? [H, H / P.aspect] : [H * P.aspect, H]; } }, hdRail('m'), hdRail('n'), hdRail('share'), hdRail('levels')]);
    hdAdd('phyllo-lab', [hdDial('angle', (P, V) => V.R * 0.57, 0), hdLine('hollow', [0, 0], hdUp(0.95), 0, 100), hdRail('count'), hdRail('size'), hdRail('tilt'), hdRail('pack'), hdRail('grow')]);
    hdAdd('lissajous-table', [hdRail('size'), hdRail('phase'), hdRail('fill'), hdRail('step')]);
    hdAdd('lissajous-3d', [hdDial('yaw', hdA, 0), hdLine('pitch', hdUp(0.8), hdDown(0.8), -90, 90), hdRail('a'), hdRail('b'), hdRail('cz'), hdRail('persp'), hdRail('px'), hdRail('pz')]);

    /* ---------------- the pattern generators ---------------- */
    // The two sides of the repeat cell, the corner it starts from, and where the motif stands before it is moved
    function hdCell(P) {
      const r = GX.wallpaper.repeat(Object.assign({}, P, { colour: true })), A = r.T1, B = r.T2, S = P.cell, hex = Math.abs(B[0] - S / 2) < 1e-9 && Math.abs(Math.hypot(B[0], B[1]) - S) < 1e-6;
      return { A, B, at: (x, y) => [(x - 0.5) * A[0] + (y - 0.5) * B[0], (x - 0.5) * A[1] + (y - 0.5) * B[1]], own: hex ? [0.2 * S, 0.035 * S] : [0.24 * A[0] + 0.05 * B[0], 0.24 * A[1] + 0.05 * B[1]] };
    }
    const hdMotif = P => { const C = hdCell(P), o = C.at(P.mx / 100, P.my / 100); return [o[0] + C.own[0], o[1] + C.own[1]]; };
    hdAdd('wallpaper', [
      hdPad('mx', 'my', P => hdMotif(P), (p, P) => { const C = hdCell(P), o = C.at(0, 0), x = p[0] - o[0] - C.own[0], y = p[1] - o[1] - C.own[1], d = C.A[0] * C.B[1] - C.A[1] * C.B[0]; return { mx: 100 * (x * C.B[1] - y * C.B[0]) / d, my: 100 * (C.A[0] * y - C.A[1] * x) / d }; }),
      hdDial('spin', P => Math.max(7, P.msize / 100 * P.cell), -90, hdMotif),
      { k: 'cell', at: P => hdCell(P).at(1, 0) }, { k: 'tall', at: P => hdCell(P).at(0, 1) }, { k: 'slant', at: P => hdCell(P).at(1, 1) }, hdRail('msize')
    ]);
    hdAdd('lsystems', [hdDial('angle', (P, V) => V.R * 0.4, 0), hdRail('depth'), hdRail('bend'), hdRail('wind'), hdRail('round'), hdRail('wild'), hdRail('trunk')]);
    hdAdd('mazes', [hdRail('size'), hdRail('branch'), hdRail('loops')]);
    hdAdd('apollonian', [{ k: 'first', at: (P, V) => [V.R * (1 - 2 * P.first / 100), 0] }, hdRail('minR'), hdRail('csize'), hdRail('gens'), hdRail('parts')]);
    hdAdd('aperiodic', [hdRail('size'), hdRail('gap'), hdRail('n'), hdRail('ratio'), hdRail('tint')]);
    const hdTiling = P => { const key = P.tiling + !!P.dual; if (HD.tiling !== key) { HD.tiling = key; let list = ISLAMIC.latticeTiles(ISLAMIC.TILINGS[P.tiling], P.dual ? 6 : 3); if (P.dual) list = ISLAMIC.dualTiles(list, 3); HD.unit = hdEdge(list.map(t => t.map(p => [p.x, p.y]))); } const E = HD.unit, s = P.edge; return E && { M: [(E.M[0] + P.mx / 100) * s, (E.M[1] + P.my / 100) * s], e: E.e, n: E.n, L: E.L * s }; };
    hdAdd('hankin', [
      { k: 'angle', at(P) { const E = hdTiling(P); return E && hdAlong(E, P.angle, P.delta, Math.max(9, Math.min(20, E.L * 0.9))); } },
      { k: 'delta', at(P) { const E = hdTiling(P); return E && hdLeave(E, P.delta); } },
      hdPad('mx', 'my', P => [P.mx / 100 * P.edge, P.my / 100 * P.edge], (p, P) => ({ mx: 100 * p[0] / P.edge, my: 100 * p[1] / P.edge })),
      hdRail('edge'), hdRail('angle2'), hdRail('band')
    ]);
    hdAdd('kolam', [hdRail('n'), hdRail('density'), hdRail('dot'), hdRail('soft'), hdRail('extra')]);
    hdAdd('escher', [{ k: 'size', at: P => [P.size / 2, -P.size / 2] }, hdRail('amp'), hdRail('fine'), hdRail('amp2'), hdRail('eyeS'), hdRail('eyeY')]);
    hdAdd('borders', [{ k: 'reach', at: (P, V) => [V.R * P.reach / 100, 0] }, hdRail('repeats'), hdRail('width'), hdRail('pad'), hdRail('gap'), hdRail('rows'), hdRail('nest')]);
    hdAdd('opart', [hdLine('shift', [0, 0], [20, 0], 0, 40), hdDial('angle', (P, V) => V.R * 0.7, 0), hdPad('bx', 'by', (P, V) => [P.bx / 100 * V.R, P.by / 100 * V.R], (p, P, V) => ({ bx: 100 * p[0] / V.R, by: 100 * p[1] / V.R })), hdRail('spacing'), hdRail('squares'), hdRail('bulge'), hdRail('amp'), hdRail('turns'), hdRail('ratio'), hdRail('duty')]);
    hdAdd('kaleido-studio', [hdCount('n', hdA), hdLine('hole', [0, 0], hdDown(0.95), 0, 100), hdLine('cell', [0, 0], [30, -30], 0, 60), hdDial('swirl', (P, V) => V.R * 0.6, 0), hdRail('strokes'), hdRail('echo'), hdRail('echoS')]);
    hdAdd('quilt', [hdRail('sash'), hdRail('border'), hdRail('inches')]);
