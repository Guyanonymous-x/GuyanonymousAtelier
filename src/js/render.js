    /**
     * ============================================================================
     * CANVAS RENDERING & HUD
     * Every drawing function takes a 2D context `c`. The same functions draw to
     * the screen and to the vector recorder used for SVG / PDF / AI export.
     * ============================================================================
     */
    const canvas = document.getElementById('drafting-canvas');
    const ctx = canvas ? canvas.getContext('2d') : null;
    const wrapper = document.getElementById('canvas-wrapper');

    let currentGeom = null;

    function showToast(msg) {
      const box = document.getElementById('toast-box');
      if (!box) return;
      box.textContent = msg;
      box.style.opacity = '1';
      clearTimeout(box._timer);
      box._timer = setTimeout(() => { box.style.opacity = '0'; }, 2800);
    }

    function currentPattern() {
      return PATTERNS[state.patternIndex] || PATTERNS[0];
    }

    function activeFoldFor(pat) {
      let f = (pat.supportsFoldMorph && state.customFold) ? state.customFold : pat.defaultFold;
      if (pat.minFold) f = Math.max(pat.minFold, f);
      return f;
    }

    // Centre and scale (px per mm) of the plate drawing on screen
    function plateView(forExport) {
      const pat = currentPattern();
      let f = 1;
      if (pat && pat.islamic && !pat.single) f = state.tileCount === 3 ? 0.5 : (state.tileCount === 5 ? 0.3 : 1);
      const z = forExport ? 1 : (state.plateZoom || 1);
      return {
        cx: state.viewW / 2 + (forExport ? 0 : state.platePanX),
        cy: Math.max(70, (state.viewH - 54) / 2) + (forExport ? 0 : state.platePanY),
        scale: state.pxPerMM * f * z
      };
    }

    // Plate zoom and pan --------------------------------------------------
    let plateUserZoomed = false;

    // Bounding box (mm) of everything the plate can draw, all steps included
    function plateExtent() {
      const g = currentGeom;
      if (!g) return null;
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      const add = (x, y) => { if (!Number.isFinite(x) || !Number.isFinite(y)) return; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; };
      const prim = s => {
        if (!s) return;
        if (s.type === 'circle') { add(s.cx - s.r, s.cy - s.r); add(s.cx + s.r, s.cy + s.r); }
        else if (s.type === 'arc') { let a = s.start, b = s.end; if (b < a) b += TAU; for (let i = 0; i <= 24; i++) { const t = a + (b - a) * i / 24; add(s.cx + s.r * Math.cos(t), s.cy + s.r * Math.sin(t)); } }
        else if (s.type === 'line') { add(s.x1, s.y1); add(s.x2, s.y2); }
        else if (s.type === 'point') add(s.x, s.y);
      };
      (g.guides || []).forEach(prim);
      (g.primary || []).forEach(prim);
      (g.dualLines || []).forEach(d => { add(d.x1, d.y1); add(d.x2, d.y2); });
      (g.polygons || []).forEach(p => (p.points || []).forEach(pt => add(pt.x, pt.y)));
      if (!(x1 > x0) || !(y1 > y0)) return null;
      if (g.clip) {
        const hw = g.clip.type === 'circle' ? g.clip.r : g.clip.hw, hh = g.clip.type === 'circle' ? g.clip.r : g.clip.hh;
        x0 = Math.max(x0, -hw); x1 = Math.min(x1, hw); y0 = Math.max(y0, -hh); y1 = Math.min(y1, hh);
      }
      return { x0, y0, x1, y1 };
    }

    // The part of the canvas that is free to show the plate (above the step card)
    function plateRegion() {
      const card = document.getElementById('step-guide-card');
      const cardH = card && card.offsetParent ? card.offsetHeight + 12 : 0;
      const top = 14, bottom = Math.max(top + 120, state.viewH - cardH - 10);
      return { left: 14, right: state.viewW - 14, top, bottom };
    }

    // Zoom so the whole plate shows. onlyIfNeeded: never enlarge past 100 %.
    function fitPlate(onlyIfNeeded) {
      plateUserZoomed = false;
      state.plateZoom = 1; state.platePanX = 0; state.platePanY = 0;
      const e = plateExtent();
      if (!e) { updatePlateZoomLabel(); return; }
      const R = plateRegion(), base = plateView().scale, c0x = state.viewW / 2, c0y = Math.max(70, (state.viewH - 54) / 2);
      const pad = 1.04;
      const fits = c0x + e.x0 * base >= R.left && c0x + e.x1 * base <= R.right && c0y + e.y0 * base >= R.top && c0y + e.y1 * base <= R.bottom;
      if (!(onlyIfNeeded && fits)) {
        let z = Math.min((R.right - R.left) / ((e.x1 - e.x0) * pad * base), (R.bottom - R.top) / ((e.y1 - e.y0) * pad * base));
        if (onlyIfNeeded) z = Math.min(1, z);
        z = Math.max(0.1, Math.min(10, z));
        state.plateZoom = z;
        const s = base * z;
        state.platePanX = (R.left + R.right) / 2 - c0x - (e.x0 + e.x1) / 2 * s;
        state.platePanY = (R.top + R.bottom) / 2 - c0y - (e.y0 + e.y1) / 2 * s;
      }
      updatePlateZoomLabel();
      if (typeof requestRedraw === 'function') requestRedraw();
    }

    // Zoom by factor k, keeping the screen point (px, py) still (default: the region centre)
    function plateZoomAt(k, px, py) {
      const R = plateRegion();
      if (px == null) { px = (R.left + R.right) / 2; py = (R.top + R.bottom) / 2; }
      const v = plateView();
      const z = Math.max(0.1, Math.min(10, (state.plateZoom || 1) * k));
      const mx = (px - v.cx) / v.scale, my = (py - v.cy) / v.scale;
      state.plateZoom = z;
      const s = plateView().scale;
      state.platePanX = px - state.viewW / 2 - mx * s;
      state.platePanY = py - Math.max(70, (state.viewH - 54) / 2) - my * s;
      plateUserZoomed = true;
      updatePlateZoomLabel();
      if (typeof requestRedraw === 'function') requestRedraw();
    }

    function resetPlateZoom() {
      plateUserZoomed = false;
      state.plateZoom = 1; state.platePanX = 0; state.platePanY = 0;
      updatePlateZoomLabel();
      if (typeof requestRedraw === 'function') requestRedraw();
    }

    function updatePlateZoomLabel() {
      const el = document.getElementById('plate-zoom-val');
      if (el) el.textContent = Math.round((state.plateZoom || 1) * 100) + '%';
    }

    function resizeCanvas() {
      if (!canvas || !ctx || !wrapper) return;
      const rect = wrapper.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      state.viewW = rect.width;
      state.viewH = rect.height;
      const usableHeight = Math.max(220, rect.height - 115);
      const minDim = Math.min(rect.width, usableHeight);
      state.pxPerMM = Math.max(1.8, minDim / 155);
      rebuildGeometry();
      if (!plateUserZoomed) fitPlate(true);
    }

    function rebuildGeometry() {
      const pat = currentPattern();
      try {
        currentGeom = pat.build(state.baseRadiusMM, state.variationIndex, activeFoldFor(pat));
        const n = (pat.steps || []).length;
        if (n && state.currentStep > n - 1) { state.currentStep = n - 1; state.stepProgress = 1; }
      } catch (err) {
        console.error('Plate build failed', err);
        currentGeom = { guides: [], primary: [], polygons: [], dualLines: [], vertices: [] };
      }
      if (typeof requestRedraw === 'function') requestRedraw();
      updateHUD();
    }

    function getActiveGeneratorSummary() {
      const g = state.generators;
      if (GX[g.activeId]) return gxSummary(g.activeId);
      if (g.activeId === 'rose-trochoid') {
        const r = g.rose;
        if (r.kind === 'rose') return `Rose k = ${r.k}`;
        if (r.kind === 'maurer') return `Maurer n = ${r.k}, d = ${r.dDeg}°`;
        return `${r.kind} R:r = ${r.k}, pen ${r.dDeg}%`;
      }
      if (g.activeId === 'maurer-star') return `Maurer n = ${g.rose.k}, d = ${g.rose.dDeg}°`;
      if (g.activeId === 'celtic-knots') return `${g.celtic.rows}×${g.celtic.cols} grid, ${g.celtic.strands === 1 ? 'no' : g.celtic.strands} break${g.celtic.strands === 2 ? '' : 's'} pattern`;
      if (g.activeId === 'truchet-tiles') return `${g.truchet.grid}×${g.truchet.grid} ${g.truchet.mode}, seed ${g.truchet.seed}`;
      if (g.activeId === 'penrose-girih') return `${g.penrose.kind === 'rhombus' ? 'P3 rhombs' : 'P2 kite & dart'}, depth ${g.penrose.iterations}`;
      if (g.activeId === 'chladni-nodal') return `Mode (${g.chladni.m}, ${g.chladni.n}) ${g.chladni.shape}`;
      if (g.activeId === 'phyllotaxis') return `N = ${g.phyllo.count}, α = ${g.phyllo.angleDeg.toFixed(3)}°`;
      return g.kaleido.mode === 'wallpaper' ? 'p4m wallpaper' : `D${g.kaleido.n} mirrors`;
    }

    function setText(id, txt) {
      const el = document.getElementById(id);
      if (el) el.textContent = txt;
    }

    function updateHUD() {
      const fbEl = document.getElementById('practice-feedback');
      if (typeof requestRedraw === 'function') requestRedraw();
      if (state.mode === 'paper') { paperHUD(); return; }

      if (state.mode === 'perspective') {
        const lesson = PERSPECTIVE_LESSONS[state.perspective.lessonIndex] || PERSPECTIVE_LESSONS[0];
        const step = lesson.steps[state.perspective.stepIndex] || lesson.steps[0];
        setText('hud-radius', `D ${formatMMCM(state.perspective.vpSpreadMM)}`);
        setText('hud-angle', `${state.perspective.tiltDeg.toFixed(1)}°`);
        setText('hud-ratio', lesson.ratioText);
        setText('hud-symmetry', lesson.tag);
        setText('step-badge', `${lesson.tag} • STEP ${state.perspective.stepIndex + 1} OF ${lesson.steps.length}`);
        setText('step-title', step.title);
        setText('step-desc', step.desc);
        if (fbEl) fbEl.classList.add('hidden');
        return;
      }

      if (state.mode === 'generators') {
        const gen = GENERATORS_LIST.find(g => g.id === state.generators.activeId) || GENERATORS_LIST[0];
        const stepIdx = state.generators.stepIndex;
        const st = (GENERATOR_STEPS[gen.id] || [])[stepIdx] || ['', ''];
        setText('hud-radius', formatMMCM(state.baseRadiusMM));
        setText('hud-angle', gen.id === 'kaleidoscope' ? `${(360 / Math.max(3, state.generators.kaleido.n)).toFixed(1)}°` : '—');
        setText('hud-ratio', getActiveGeneratorSummary());
        setText('hud-symmetry', gen.code);
        setText('step-badge', `${gen.code} • STAGE ${stepIdx + 1} OF 5`);
        setText('step-title', `${stepIdx + 1}. ${st[0]}`);
        setText('step-desc', I18N.mark(`${TX(st[1])} (${TX(getActiveGeneratorSummary())})`)); // each part translated on its own
        if (fbEl) fbEl.classList.add('hidden');
        return;
      }

      if (state.mode === 'lissajous') {
        const L = state.lissajous;
        const step = LISSAJOUS_STEPS[L.stepIndex] || LISSAJOUS_STEPS[4];
        setText('hud-radius', formatMMCM(state.baseRadiusMM));
        setText('hud-angle', `δ ${Math.round(L.phaseDeg)}°`);
        setText('hud-ratio', `a:b = ${L.a}:${L.b}`);
        setText('hud-symmetry', TX('HARMONIC'));
        setText('step-badge', `HARMONIC • STEP ${L.stepIndex + 1} OF ${LISSAJOUS_STEPS.length}`);
        setText('step-title', step.title);
        setText('step-desc', step.desc);
        if (fbEl) fbEl.classList.add('hidden');
        return;
      }

      const pat = currentPattern();
      const activeFold = activeFoldFor(pat);
      const steps = pat.steps;
      if (state.currentStep > steps.length - 1) state.currentStep = steps.length - 1;
      const step = steps[state.currentStep] || steps[0];
      setText('hud-radius', formatMMCM(state.baseRadiusMM));
      setText('hud-angle', `${(360 / activeFold).toFixed(1)}°`);
      if (pat.islamic && currentGeom && currentGeom.info) {
        setText('hud-ratio', `θ ${(+currentGeom.theta).toFixed(1)}° • e ${currentGeom.info.edgeMM.toFixed(1)} mm`);
      } else {
        setText('hud-ratio', pat.ratioText);
      }
      setText('hud-symmetry', `${activeFold}-Fold`);
      setText('step-badge', `PLATE ${pat.plate} • STEP ${state.currentStep + 1} OF ${steps.length}`);
      setText('step-title', step.title);
      setText('step-desc', step.desc);
      setText('nfold-val', String(activeFold));
      setText('fold-readout', `${activeFold}-Fold`);
      const nfoldSlider = document.getElementById('nfold-slider');
      if (nfoldSlider) {
        nfoldSlider.value = String(activeFold);
        nfoldSlider.disabled = !pat.supportsFoldMorph;
        nfoldSlider.min = String(pat.minFold || 3);
      }
      const nfoldWrap = document.getElementById('nfold-wrap');
      if (nfoldWrap) nfoldWrap.classList.toggle('opacity-40', !pat.supportsFoldMorph);
      // Hankin controls
      const hk = document.getElementById('hankin-panel');
      if (hk) hk.classList.toggle('hidden', !pat.islamic);
      if (pat.islamic && currentGeom) {
        const th = document.getElementById('theta-slider');
        const dl = document.getElementById('delta-slider');
        if (th) th.value = String(currentGeom.theta);
        if (dl) dl.value = String(currentGeom.delta);
        setText('theta-val', `${(+currentGeom.theta).toFixed(1)}°`);
        setText('delta-val', `${(+currentGeom.delta).toFixed(2)}`);
      }

      if (fbEl) {
        if (state.mode === 'practice') {
          fbEl.classList.remove('hidden');
          fbEl.textContent = `Practice (${state.practiceTool === 'compass' ? 'compass: drag from centre to radius' : 'straightedge: drag from point to point'}). ${state.sandboxMode ? 'Sandbox: blank parchment, snapping only to your own marks.' : 'Points snap to the plate’s construction points.'}${practiceFeedbackText()}`;
        } else {
          fbEl.classList.add('hidden');
        }
      }
    }

    function drawDraftingBorder(c, w, h) {
      c.save();
      c.strokeStyle = 'rgba(122, 88, 28, 0.35)';
      c.lineWidth = 1;
      const pad = 12;
      c.strokeRect(pad, pad, Math.max(20, w - pad * 2), Math.max(20, h - pad * 2));
      c.restore();
    }

    function drawBrassInstruments(c, stepObj, progress, cx, cy, scale) {
      if (!state.showInstruments || !stepObj || (!stepObj.compass && !stepObj.ruler)) return;
      const k = state.baseRadiusMM * scale;
      const prog = progress == null ? 1 : progress;
      if (stepObj.ruler) {
        // a straightedge laid through two points; its edge runs along the line to draw
        const r = stepObj.ruler;
        const ax = cx + r.x1 * k, ay = cy + r.y1 * k, bx = cx + r.x2 * k, by = cy + r.y2 * k;
        const L = Math.hypot(bx - ax, by - ay);
        if (L > 1) {
          const ux = (bx - ax) / L, uy = (by - ay) / L;
          let nx = -uy, ny = ux;
          // put the body of the ruler on the side away from the centre of the drawing
          const mx = (ax + bx) / 2 - cx, my = (ay + by) / 2 - cy;
          if (nx * mx + ny * my < 0) { nx = -nx; ny = -ny; }
          const ext = Math.max(18, L * 0.12), w = 13;
          const p0x = ax - ux * ext, p0y = ay - uy * ext, p1x = bx + ux * ext, p1y = by + uy * ext;
          c.save();
          c.globalAlpha = 0.5 + 0.35 * Math.min(1, prog * 2);
          c.fillStyle = 'rgba(214, 178, 98, 0.55)';
          c.strokeStyle = 'rgba(140, 100, 36, 0.9)';
          c.lineWidth = 1;
          c.beginPath();
          c.moveTo(p0x, p0y); c.lineTo(p1x, p1y); c.lineTo(p1x + nx * w, p1y + ny * w); c.lineTo(p0x + nx * w, p0y + ny * w); c.closePath();
          c.fill(); c.stroke();
          // millimetre ticks along the edge
          c.beginPath();
          const total = L + 2 * ext, stepPx = Math.max(4, scale * 5);
          for (let t = 0, i = 0; t <= total; t += stepPx, i++) {
            const tl = i % 2 ? 3 : 5.5;
            c.moveTo(p0x + ux * t, p0y + uy * t); c.lineTo(p0x + ux * t + nx * tl, p0y + uy * t + ny * tl);
          }
          c.globalAlpha *= 0.7; c.stroke();
          c.restore();
          // the two points it is laid on
          c.save();
          c.strokeStyle = HILITE_COLOR; c.lineWidth = 1.6;
          [[ax, ay], [bx, by]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 6.5, 0, TAU); c.stroke(); });
          // the pencil running along the edge
          const t = Math.min(1, prog);
          c.fillStyle = 'rgba(176, 58, 36, 0.9)';
          c.beginPath(); c.arc(ax + (bx - ax) * t, ay + (by - ay) * t, 3, 0, TAU); c.fill();
          c.restore();
        }
      }
      if (stepObj.compass) {
        const comp = stepObj.compass;
        const px = cx + comp.cx * k, py = cy + comp.cy * k;
        const rad = Math.max(8, comp.r * k);
        const a0 = comp.from != null ? comp.from : -Math.PI / 2;
        const sweep = comp.sweep != null ? comp.sweep : TAU;
        const angle = a0 + Math.min(1, prog) * sweep;
        const tipX = px + rad * Math.cos(angle), tipY = py + rad * Math.sin(angle);
        // hinge above the midpoint of the two legs
        const mx = (px + tipX) / 2, my = (py + tipY) / 2;
        const hx = mx, hy = my - Math.min(60, rad * 0.55);
        c.save();
        c.lineCap = 'round';
        c.strokeStyle = 'rgba(150, 108, 34, 0.85)';
        c.lineWidth = 2.2;
        c.beginPath(); c.moveTo(px, py); c.lineTo(hx, hy); c.lineTo(tipX, tipY); c.stroke();
        c.fillStyle = 'rgba(214, 178, 98, 0.95)';
        c.beginPath(); c.arc(hx, hy, 4, 0, TAU); c.fill();
        // radius being held, dashed
        c.setLineDash([3, 3]); c.lineWidth = 1; c.strokeStyle = 'rgba(176, 58, 36, 0.7)';
        c.beginPath(); c.moveTo(px, py); c.lineTo(tipX, tipY); c.stroke();
        c.setLineDash([]);
        // needle point: ring and cross
        c.strokeStyle = HILITE_COLOR; c.lineWidth = 1.6;
        c.beginPath(); c.arc(px, py, 6.5, 0, TAU); c.stroke();
        c.beginPath(); c.moveTo(px - 3, py); c.lineTo(px + 3, py); c.moveTo(px, py - 3); c.lineTo(px, py + 3); c.stroke();
        // pencil lead
        c.fillStyle = 'rgba(176, 58, 36, 0.95)';
        c.beginPath(); c.arc(tipX, tipY, 3, 0, TAU); c.fill();
        c.restore();
      }
    }

    // Letters beside marked points, pushed away from the label origin (default: the centre)
    function drawPointLabels(c, pts, scale, isNew, origin) {
      const o = origin || { x: 0, y: 0 };
      c.save();
      c.font = 'bold 12px Georgia, serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      pts.forEach(p => {
        const fresh = isNew(p);
        if (fresh) {
          c.strokeStyle = HILITE_COLOR; c.lineWidth = 1.5; c.globalAlpha = 0.9;
          c.beginPath(); c.arc(p.x * scale, p.y * scale, 5.5, 0, TAU); c.stroke();
        }
        if (!p.label) return;
        let dx = p.x - o.x, dy = p.y - o.y;
        if (p.dir != null) { dx = Math.cos(p.dir); dy = Math.sin(p.dir); }
        const L = Math.hypot(dx, dy) || 1;
        if (L < 1e-6 && p.dir == null) { dx = 0.7; dy = -0.7; }
        const tx = p.x * scale + (dx / (Math.hypot(dx, dy) || 1)) * 12, ty = p.y * scale + (dy / (Math.hypot(dx, dy) || 1)) * 12;
        c.globalAlpha = 1;
        c.lineWidth = 3; c.strokeStyle = 'rgba(246, 236, 210, 0.9)';
        c.strokeText(p.label, tx, ty);
        c.fillStyle = fresh ? HILITE_COLOR : '#3b2a18';
        c.fillText(p.label, tx, ty);
      });
      c.restore();
    }

    function tracePrim(c, seg, scale) {
      if (seg.type === 'circle') {
        c.moveTo((seg.cx + seg.r) * scale, seg.cy * scale);
        c.arc(seg.cx * scale, seg.cy * scale, seg.r * scale, 0, TAU);
      } else if (seg.type === 'arc') {
        c.moveTo((seg.cx + seg.r * Math.cos(seg.start)) * scale, (seg.cy + seg.r * Math.sin(seg.start)) * scale);
        c.arc(seg.cx * scale, seg.cy * scale, seg.r * scale, seg.start, seg.end);
      } else if (seg.type === 'line') {
        c.moveTo(seg.x1 * scale, seg.y1 * scale);
        c.lineTo(seg.x2 * scale, seg.y2 * scale);
      }
    }

    // Interlaced strapwork: every band, then the "over" pieces redrawn on top at each crossing
    function drawInterlace(c, g, scale) {
      const wpx = Math.max(2.2, g.bandMM * scale);
      const out = Math.max(0.8, wpx * 0.2);
      const core = '#f8efd8';
      c.save();
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.beginPath();
      g.rays.forEach(r => { c.moveTo(r.s.x * scale, r.s.y * scale); c.lineTo(r.e.x * scale, r.e.y * scale); });
      c.strokeStyle = state.inkColor;
      c.lineWidth = wpx + out * 2;
      c.stroke();
      c.strokeStyle = core;
      c.lineWidth = wpx;
      c.stroke();
      // over pieces
      const Lmm = (wpx * 1.7) / scale;
      const coreP = [], sides = [];
      g.rays.forEach(r => {
        if (!r.over) return;
        const dx = r.e.x - r.s.x, dy = r.e.y - r.s.y, L = Math.hypot(dx, dy);
        if (L < 1e-9) return;
        const ux = dx / L, uy = dy / L;
        const tx = (r.x.x - r.s.x) * ux + (r.x.y - r.s.y) * uy;
        const t0 = Math.max(0, tx - Lmm), t1 = Math.min(L, tx + Lmm);
        if (t1 - t0 < 1e-6) return;
        const a = { x: (r.s.x + ux * t0) * scale, y: (r.s.y + uy * t0) * scale };
        const b = { x: (r.s.x + ux * t1) * scale, y: (r.s.y + uy * t1) * scale };
        coreP.push([a, b]);
        const h = wpx / 2 + out / 2, nx = -uy * h, ny = ux * h;
        sides.push([{ x: a.x + nx, y: a.y + ny }, { x: b.x + nx, y: b.y + ny }]);
        sides.push([{ x: a.x - nx, y: a.y - ny }, { x: b.x - nx, y: b.y - ny }]);
      });
      c.lineCap = 'butt';
      c.beginPath();
      coreP.forEach(([a, b]) => { c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); });
      c.strokeStyle = core;
      c.lineWidth = wpx + 0.6;
      c.stroke();
      c.beginPath();
      sides.forEach(([a, b]) => { c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); });
      c.strokeStyle = state.inkColor;
      c.lineWidth = out;
      c.stroke();
      c.restore();
    }

    // Draws the current plate centred at (cx, cy) with `scale` px per mm
    function renderPlate(c, cx, cy, scale, opts) {
      opts = opts || {};
      const g = currentGeom;
      if (!g) return;
      const pat = currentPattern();
      const practice = state.mode === 'practice';
      const maxStep = practice ? 99 : state.currentStep;
      const palette = PALETTES[state.illumination] || null;
      const sandbox = practice && state.sandboxMode;
      // Guided lessons: what this step adds is drawn in the highlight colour (not on the finished last step)
      const hilite = state.mode === 'guided' && !sandbox && maxStep < pat.steps.length - 1;
      c.save();
      c.translate(cx, cy);
      const clip = g.clip;
      if (clip) {
        c.save();
        c.beginPath();
        if (clip.type === 'circle') c.arc(0, 0, clip.r * scale, 0, TAU);
        else c.rect(-clip.hw * scale, -clip.hh * scale, clip.hw * 2 * scale, clip.hh * 2 * scale);
        c.clip();
      }
      if (!sandbox) {
        const fillStep = g.fillStep != null ? g.fillStep : 3;
        if (palette && maxStep >= fillStep) {
          ['accent', 'secondary', 'primary'].forEach(role => {
            c.beginPath();
            g.polygons.forEach(poly => {
              if (poly.role !== role || !poly.points || poly.points.length < 3) return;
              poly.points.forEach((pt, idx) => {
                if (idx === 0) c.moveTo(pt.x * scale, pt.y * scale);
                else c.lineTo(pt.x * scale, pt.y * scale);
              });
              c.closePath();
            });
            c.fillStyle = palette[role];
            c.fill();
          });
        }

        if (state.guideOpacity > 0.01) {
          c.save();
          c.strokeStyle = GUIDE_COLOR;
          c.fillStyle = GUIDE_COLOR;
          c.lineWidth = 1;
          const groups = [
            { alpha: 0.65, dash: [4, 3], test: x => !x.faint && x.type !== 'point' },
            { alpha: 0.38, dash: [2, 4], test: x => x.faint && x.type !== 'point' }
          ];
          const isNew = gd => hilite && gd.step === maxStep;
          groups.forEach(grp => {
            c.globalAlpha = state.guideOpacity * grp.alpha;
            c.setLineDash(grp.dash);
            c.beginPath();
            g.guides.forEach(gd => {
              if (gd.step > maxStep || !grp.test(gd) || isNew(gd)) return;
              if (gd.hideAfter != null && !practice && maxStep > gd.hideAfter) return;
              tracePrim(c, gd, scale);
            });
            c.stroke();
          });
          if (hilite) {
            // this step's construction lines, in the highlight colour
            c.save();
            c.strokeStyle = HILITE_COLOR;
            c.globalAlpha = Math.max(0.35, state.guideOpacity) * Math.max(0.15, state.stepProgress);
            c.lineWidth = 1.4;
            c.setLineDash([5, 3]);
            c.beginPath();
            g.guides.forEach(gd => { if (isNew(gd) && gd.type !== 'point') tracePrim(c, gd, scale); });
            c.stroke();
            c.restore();
          }
          c.setLineDash([]);
          c.globalAlpha = state.guideOpacity * 0.85;
          c.beginPath();
          const pr = Math.max(1.1, Math.min(2.2, scale * 0.45));
          const shownPts = [];
          g.guides.forEach(gd => {
            if (gd.type !== 'point' || gd.step > maxStep) return;
            if (gd.hideAfter != null && !practice && maxStep > gd.hideAfter) return;
            shownPts.push(gd);
            c.moveTo(gd.x * scale + pr, gd.y * scale);
            c.arc(gd.x * scale, gd.y * scale, pr, 0, TAU);
          });
          c.fill();
          c.restore();
          // point letters (A, B, …), and a ring round the points this step marks
          if (state.showLabels !== false) drawPointLabels(c, shownPts, scale, isNew, g.labelOrigin);
        }

        if (state.showDual && g.dualLines && g.dualLines.length) {
          c.save();
          c.strokeStyle = 'rgba(24, 118, 128, 0.55)';
          c.lineWidth = 1;
          c.setLineDash([2, 3]);
          c.beginPath();
          g.dualLines.forEach(dl => { c.moveTo(dl.x1 * scale, dl.y1 * scale); c.lineTo(dl.x2 * scale, dl.y2 * scale); });
          c.stroke();
          c.restore();
        }

        const lastStep = pat.steps.length - 1;
        if (g.rays && state.strapwork && maxStep >= lastStep) {
          drawInterlace(c, g, scale);
        } else {
          // group by step so each step fades in during animation
          const byStep = {};
          g.primary.forEach(seg => {
            if (seg.step > maxStep) return;
            (byStep[seg.step] = byStep[seg.step] || []).push(seg);
          });
          Object.keys(byStep).forEach(k => {
            const stp = +k;
            const segs = byStep[k];
            const pRatio = (stp === maxStep && !practice) ? Math.max(0.05, state.stepProgress) : 1;
            c.save();
            c.globalAlpha = pRatio;
            c.lineCap = 'round';
            const inkNow = hilite && stp === maxStep ? HILITE_COLOR : state.inkColor;
            if (state.strapwork && !g.rays) {
              const wpx = Math.max(2, 1.3 * scale);
              c.beginPath(); segs.forEach(s => tracePrim(c, s, scale));
              c.strokeStyle = state.inkColor; c.lineWidth = wpx + 1.8; c.stroke();
              c.strokeStyle = '#f8efd8'; c.lineWidth = wpx; c.stroke();
            } else {
              const thin = segs.filter(s => !s.thick), thick = segs.filter(s => s.thick);
              c.strokeStyle = inkNow;
              c.lineWidth = g.rays ? Math.max(1, Math.min(1.6, scale * 0.42)) : 1.5;
              c.beginPath(); thin.forEach(s => tracePrim(c, s, scale)); c.stroke();
              c.lineWidth = 2.1;
              c.beginPath(); thick.forEach(s => tracePrim(c, s, scale)); c.stroke();
            }
            c.restore();
          });
        }
      }
      if (clip) {
        c.restore();
        // frame
        if (pat.islamic) {
          c.save();
          c.strokeStyle = state.inkColor;
          c.globalAlpha = 0.75;
          c.lineWidth = 1.2;
          c.beginPath();
          if (clip.type === 'circle') c.arc(0, 0, clip.r * scale, 0, TAU);
          else c.rect(-clip.hw * scale, -clip.hh * scale, clip.hw * 2 * scale, clip.hh * 2 * scale);
          c.stroke();
          c.restore();
        }
      }

      if (state.userStrokes.length > 0) {
        c.save();
        c.strokeStyle = '#146c54';
        c.lineWidth = 1.8;
        c.beginPath();
        state.userStrokes.forEach(st => tracePrim(c, st, scale));
        c.stroke();
        c.restore();
      }

      if (practice && !opts.forExport) {
        c.save();
        if (state.snappedVertex) {
          c.strokeStyle = '#b8862b';
          c.lineWidth = 1.5;
          c.beginPath();
          c.arc(state.snappedVertex.x * scale, state.snappedVertex.y * scale, 5, 0, TAU);
          c.stroke();
        }
        if (state.dragStart && state.pointerPos) {
          const end = state.snappedVertex || state.pointerPos;
          c.strokeStyle = 'rgba(20, 108, 84, 0.75)';
          c.setLineDash([5, 4]);
          c.lineWidth = 1.4;
          c.beginPath();
          if (state.practiceTool === 'compass') {
            const r = dist(state.dragStart, end) * scale;
            c.arc(state.dragStart.x * scale, state.dragStart.y * scale, r, 0, TAU);
            c.moveTo(state.dragStart.x * scale, state.dragStart.y * scale);
          } else {
            c.moveTo(state.dragStart.x * scale, state.dragStart.y * scale);
          }
          c.lineTo(end.x * scale, end.y * scale);
          c.stroke();
        }
        c.restore();
      }
      c.restore();
    }

    // Magnifier that follows the pointer in practice mode (screen only)
    function drawLoupe() {
      if (state.mode !== 'practice' || !state.showLoupe || !state.pointerPx || !canvas) return;
      const dpr = window.devicePixelRatio || 1;
      const mag = 2.5, rad = 58;
      const px = state.pointerPx.x, py = state.pointerPx.y;
      let lx = px + 80, ly = py - 80;
      if (lx + rad > state.viewW - 14) lx = px - 80;
      if (ly - rad < 14) ly = py + 80;
      const src = rad / mag;
      ctx.save();
      ctx.beginPath();
      ctx.arc(lx, ly, rad, 0, TAU);
      ctx.fillStyle = PARCHMENT;
      ctx.fill();
      ctx.clip();
      ctx.drawImage(canvas, (px - src) * dpr, (py - src) * dpr, src * 2 * dpr, src * 2 * dpr, lx - rad, ly - rad, rad * 2, rad * 2);
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = '#8b6c42';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(lx, ly, rad, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(139,108,66,0.6)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(lx - 8, ly); ctx.lineTo(lx + 8, ly);
      ctx.moveTo(lx, ly - 8); ctx.lineTo(lx, ly + 8);
      ctx.stroke();
      ctx.restore();
    }
