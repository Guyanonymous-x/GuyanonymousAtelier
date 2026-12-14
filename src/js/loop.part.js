    function render(now) {
      if (!canvas || !ctx || !wrapper) return;
      if (!state.lastFrameTime) state.lastFrameTime = now || performance.now();
      const dt = Math.min(0.05, ((now || performance.now()) - state.lastFrameTime) / 1000);
      state.lastFrameTime = now || performance.now();

      if (state.isPlaying && (state.mode === 'guided' || state.mode === 'practice')) {
        const pat = PATTERNS[state.patternIndex] || PATTERNS[0];
        state.stepProgress += dt * 0.75 * state.animSpeed;
        if (state.stepProgress >= 1) {
          state.stepProgress = 1;
          if (state.currentStep < pat.steps.length - 1) {
            state.currentStep += 1;
            state.stepProgress = 0.08;
            updateHUD();
          } else {
            state.isPlaying = false;
            const playIcon = document.getElementById('play-icon');
            const playLabel = document.getElementById('play-label');
            if (playIcon) playIcon.textContent = '▶';
            if (playLabel) playLabel.textContent = 'Animate';
          }
        }
      }

      const rect = wrapper.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      const cx = w / 2;
      const cy = Math.max(70, (h - 54) / 2);

      ctx.clearRect(0, 0, w, h);

      if (state.mode === 'perspective') {
        renderPerspectiveAtelier(ctx, w, h, cx, cy, state.pxPerMM);
        drawDraftingBorder(ctx, w, h);
        requestAnimationFrame(render);
        return;
      }

      if (state.mode === 'generators') {
        const tiles = state.tileCount;
        const tileScale = tiles === 1 ? state.pxPerMM : (tiles === 3 ? state.pxPerMM * 0.44 : state.pxPerMM * 0.27);
        const pitch = state.baseRadiusMM * 2.25 * tileScale;
        const half = Math.floor(tiles / 2);
        for (let ty = -half; ty <= half; ty++) {
          for (let tx = -half; tx <= half; tx++) {
            renderGeneratorsLab(ctx, cx + tx * pitch, cy + ty * pitch, tileScale);
          }
        }
        drawDraftingBorder(ctx, w, h);
        requestAnimationFrame(render);
        return;
      }

      if (state.mode === 'lissajous') {
        const tiles = state.tileCount;
        const tileScale = tiles === 1 ? state.pxPerMM : (tiles === 3 ? state.pxPerMM * 0.44 : state.pxPerMM * 0.27);
        const pitch = state.baseRadiusMM * 2.35 * tileScale;
        const half = Math.floor(tiles / 2);

        for (let ty = -half; ty <= half; ty++) {
          for (let tx = -half; tx <= half; tx++) {
            renderLissajousLab(ctx, cx + tx * pitch, cy + ty * pitch, tileScale);
          }
        }
        drawDraftingBorder(ctx, w, h);
        requestAnimationFrame(render);
        return;
      }

      const tiles = state.tileCount;
      const tileScale = tiles === 1 ? state.pxPerMM : (tiles === 3 ? state.pxPerMM * 0.44 : state.pxPerMM * 0.27);
      const pitch = state.baseRadiusMM * 2.15 * tileScale;
      const half = Math.floor(tiles / 2);

      for (let ty = -half; ty <= half; ty++) {
        for (let tx = -half; tx <= half; tx++) {
          const isCenter = (tx === 0 && ty === 0);
          renderMotifTile(ctx, cx + tx * pitch, cy + ty * pitch, tileScale, !isCenter);
        }
      }

      // Draw brass compass ghost in guided mode
      if (state.mode === 'guided') {
        const pat = PATTERNS[state.patternIndex] || PATTERNS[0];
        drawBrassInstruments(ctx, pat.steps[state.currentStep], state.stepProgress, cx, cy, tileScale);
      }

      drawDraftingBorder(ctx, w, h);
      requestAnimationFrame(render);
    }
