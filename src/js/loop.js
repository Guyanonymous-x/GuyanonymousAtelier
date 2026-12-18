    /**
     * RENDER LOOP
     * The canvas is redrawn only when something visible changed: the loop compares
     * a signature of the state each frame, so an idle page costs almost nothing.
     * Animation (play, Lissajous drift) keeps it drawing while it runs.
     */
    let redrawFlag = true;
    let lastSignature = '';
    function requestRedraw() { redrawFlag = true; }

    function stateSignature() {
      return JSON.stringify(state, (k, v) => (k === 'lastFrameTime' || (state.mode === 'paper' && (k === 'pointerPx' || k === 'pointerPos' || k === 'snappedVertex')) ? undefined : v));
    }

    function generatorNote() {
      const id = state.generators.activeId, C = GEN_CACHE;
      if (GX[id]) return C.gxNote || '';
      if (id === 'rose-trochoid' || id === 'maurer-star') return C.roseNote || '';
      if (id === 'celtic-knots') return C.celticNote || '';
      if (id === 'chladni-nodal') return C.chladniNote || '';
      if (id === 'phyllotaxis') return C.phylloNote || '';
      return '';
    }

    // Draws the whole view (w × h px) into any context: the screen or the vector recorder
    function drawScene(c, w, h, opts) {
      opts = opts || {};
      const cx = w / 2;
      const cy = Math.max(70, (h - 54) / 2);
      if (state.mode === 'paper') { drawPaperScreen(c); return; }
      if (state.mode === 'perspective') {
        renderPerspectiveAtelier(c, w, h, cx, cy, state.pxPerMM);
      } else if (state.mode === 'generators' || state.mode === 'lissajous') {
        const tiles = state.tileCount;
        const s = tiles === 1 ? state.pxPerMM : (tiles === 3 ? state.pxPerMM * 0.44 : state.pxPerMM * 0.27);
        const pitch = state.baseRadiusMM * (state.mode === 'lissajous' ? 2.35 : 2.25) * s;
        const half = Math.floor(tiles / 2);
        for (let ty = -half; ty <= half; ty++) {
          for (let tx = -half; tx <= half; tx++) {
            if (state.mode === 'generators') renderGeneratorsLab(c, cx + tx * pitch, cy + ty * pitch, s);
            else renderLissajousLab(c, cx + tx * pitch, cy + ty * pitch, s);
          }
        }
      } else {
        if (state.compare && state.compare.on && typeof drawCompare === 'function') { try { drawCompare(c, w, h, opts); if (!opts.forExport) drawDraftingBorder(c, w, h); return; } catch (err) { console.error(err); state.compare.on = false; if (typeof syncComparePanel === 'function') syncComparePanel(true); } }
        const v = plateView(opts.forExport);
        renderPlate(c, v.cx, v.cy, v.scale, opts);
        if (state.mode === 'guided' && !opts.forExport) {
          const pat = currentPattern();
          drawBrassInstruments(c, pat.steps[state.currentStep], state.stepProgress, v.cx, v.cy, v.scale);
        }
      }
      if (!opts.forExport) drawDraftingBorder(c, w, h);
    }

    function render(now) {
      if (!canvas || !ctx || !wrapper) return;
      const t = now || performance.now();
      if (!state.lastFrameTime) state.lastFrameTime = t;
      const dt = Math.min(0.05, (t - state.lastFrameTime) / 1000);
      state.lastFrameTime = t;

      if (state.isPlaying && (state.mode === 'guided' || state.mode === 'practice')) {
        const pat = currentPattern();
        state.stepProgress += dt * 0.75 * state.animSpeed;
        if (state.stepProgress >= 1) {
          state.stepProgress = 1;
          if (state.currentStep < pat.steps.length - 1) {
            state.currentStep += 1;
            state.stepProgress = 0.08;
            updateHUD();
          } else {
            state.isPlaying = false;
            setText('play-icon', '▶');
            setText('play-label', 'Animate');
          }
        }
      }

      if (gxAnimating()) gxTick(dt);
      const animating = (state.mode === 'lissajous' && state.lissajous.drift) || gxAnimating();
      const sig = stateSignature();
      if (sig !== lastSignature && !animating) scheduleAutosave();
      if (redrawFlag || animating || sig !== lastSignature) {
        redrawFlag = false;
        lastSignature = sig;
        ctx.clearRect(0, 0, state.viewW, state.viewH);
        drawScene(ctx, state.viewW, state.viewH);
        screenDirty();   // V8: the second screen redraws too
        drawLoupe();
        if (state.mode === 'paper') paperAfterDraw();
        syncNumberBoxes();
        if (state.mode === 'generators') {
          const gen = GENERATORS_LIST.find(g => g.id === state.generators.activeId) || GENERATORS_LIST[0];
          const st = (GENERATOR_STEPS[gen.id] || [])[state.generators.stepIndex] || ['', ''];
          const note = generatorNote();
          setText('step-desc', I18N.mark(`${TX(st[1])} (${TX(note || getActiveGeneratorSummary())})`)); // each part translated on its own
        }
      }
      requestAnimationFrame(render);
    }
