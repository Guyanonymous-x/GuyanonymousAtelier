    /**
     * ============================================================================
     * UI CATALOG, MODE SWITCHING & EVENT WIRING
     * ============================================================================
     */
    const patternListEl = document.getElementById('pattern-list');
    let activeFilter = 'all';
    let searchQuery = '';

    function renderCatalogList() {
      if (!patternListEl) return;
      patternListEl.innerHTML = '';

      if (state.mode === 'perspective') {
        PERSPECTIVE_LESSONS.forEach((les, idx) => {
          const btn = document.createElement('button');
          const isActive = idx === state.perspective.lessonIndex;
          btn.type = 'button';
          btn.className = `w-full text-left p-2.5 rounded-lg border transition ${isActive ? 'bg-amber-500/20 border-amber-400 text-amber-100' : 'bg-stone-950/50 border-amber-500/15 text-amber-100/80 hover:border-amber-400/40'}`;
          btn.innerHTML = `
            <div class="flex items-center justify-between text-[11px] font-mono-tech text-amber-300 mb-0.5">
              <span>LESSON ${idx + 1}</span>
              <span>${les.tag}</span>
            </div>
            <div class="font-display text-xs sm:text-sm font-semibold leading-snug">${les.title}</div>
            <div class="text-[11px] text-amber-100/65 truncate">${les.subtitle}</div>
          `;
          btn.addEventListener('click', () => {
            state.perspective.lessonIndex = idx;
            state.perspective.stepIndex = 4;
            renderCatalogList();
            updateHUD();
            const catSidebar = document.getElementById('catalog-sidebar');
            if (catSidebar) catSidebar.classList.add('-translate-x-full');
          });
          patternListEl.appendChild(btn);
        });
        return;
      }

      if (state.mode === 'generators') {
        GENERATORS_LIST.forEach(gen => {
          const btn = document.createElement('button');
          const isActive = gen.id === state.generators.activeId;
          btn.type = 'button';
          btn.className = `w-full text-left p-2.5 rounded-lg border transition ${isActive ? 'bg-amber-500/20 border-amber-400 text-amber-100' : 'bg-stone-950/50 border-amber-500/15 text-amber-100/80 hover:border-amber-400/40'}`;
          btn.innerHTML = `
            <div class="flex items-center justify-between text-[11px] font-mono-tech text-amber-300 mb-0.5">
              <span>${gen.code}</span>
              <span>PARAMETRIC</span>
            </div>
            <div class="font-display text-xs sm:text-sm font-semibold leading-snug">${gen.name}</div>
            <div class="text-[11px] text-amber-100/65 truncate">${gen.subtitle}</div>
          `;
          btn.addEventListener('click', () => {
            state.generators.activeId = gen.id;
            state.generators.stepIndex = 4;
            syncGeneratorGroupVisibility();
            renderCatalogList();
            updateHUD();
            const catSidebar = document.getElementById('catalog-sidebar');
            if (catSidebar) catSidebar.classList.add('-translate-x-full');
          });
          patternListEl.appendChild(btn);
        });
        return;
      }

      const q = searchQuery.trim().toLowerCase();
      PATTERNS.forEach((p, idx) => {
        if (activeFilter !== 'all' && p.category !== activeFilter) return;
        if (q) {
          const hay = `${p.plate} ${p.name} ${p.subtitle} ${p.defaultFold}`.toLowerCase();
          if (!hay.includes(q)) return;
        }
        const btn = document.createElement('button');
        const isActive = idx === state.patternIndex;
        btn.type = 'button';
        btn.className = `w-full text-left p-2.5 rounded-lg border transition ${isActive ? 'bg-amber-500/20 border-amber-400 text-amber-100' : 'bg-stone-950/50 border-amber-500/15 text-amber-100/80 hover:border-amber-400/40'}`;
        btn.innerHTML = `
          <div class="flex items-center justify-between text-[11px] font-mono-tech text-amber-300 mb-0.5">
            <span>PLATE ${p.plate}</span>
            <span>${p.defaultFold}-FOLD</span>
          </div>
          <div class="font-display text-xs sm:text-sm font-semibold leading-snug">${p.name}</div>
          <div class="text-[11px] text-amber-100/65 truncate">${p.subtitle}</div>
        `;
        btn.addEventListener('click', () => {
          selectPattern(idx);
          const catSidebar = document.getElementById('catalog-sidebar');
          if (catSidebar) catSidebar.classList.add('-translate-x-full');
        });
        patternListEl.appendChild(btn);
      });
    }

    function syncGeneratorGroupVisibility() {
      const id = state.generators.activeId;
      const map = {
        'rose-trochoid': 'gen-params-rose',
        'maurer-star': 'gen-params-rose',
        'celtic-knots': 'gen-params-celtic',
        'truchet-tiles': 'gen-params-truchet',
        'penrose-girih': 'gen-params-penrose',
        'chladni-nodal': 'gen-params-chladni',
        'phyllotaxis': 'gen-params-phyllo',
        'kaleidoscope': 'gen-params-kaleido'
      };
      const targetGroupId = map[id] || 'gen-params-rose';
      document.querySelectorAll('.gen-param-group').forEach(el => {
        el.classList.toggle('hidden', el.id !== targetGroupId);
      });
      const badge = document.getElementById('gen-active-badge');
      const genObj = GENERATORS_LIST.find(g => g.id === id) || GENERATORS_LIST[0];
      if (badge) badge.textContent = genObj.code;
    }

    function selectPattern(idx) {
      state.patternIndex = idx;
      state.variationIndex = 0;
      state.customFold = null;
      state.currentStep = 0;
      state.stepProgress = 1;
      state.userStrokes = [];
      rebuildGeometry();
      renderVariationButtons();
      renderCatalogList();
    }

    function renderVariationButtons() {
      const container = document.getElementById('variation-buttons');
      if (!container) return;
      container.innerHTML = '';
      const pat = PATTERNS[state.patternIndex] || PATTERNS[0];
      pat.variations.forEach((vName, vIdx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `brass-btn text-left px-2.5 py-1.5 rounded text-xs font-mono-tech ${vIdx === state.variationIndex ? 'active' : ''}`;
        btn.textContent = vName;
        btn.addEventListener('click', () => {
          state.variationIndex = vIdx;
          rebuildGeometry();
          renderVariationButtons();
        });
        container.appendChild(btn);
      });
    }

    function setStudioMode(newMode) {
      state.mode = newMode;
      state.isPlaying = false;
      const playIcon = document.getElementById('play-icon');
      const playLabel = document.getElementById('play-label');
      if (playIcon) playIcon.textContent = '▶';
      if (playLabel) playLabel.textContent = 'Animate';

      document.getElementById('mode-guided-btn')?.classList.toggle('active', newMode === 'guided' || newMode === 'practice');
      document.getElementById('mode-perspective-btn')?.classList.toggle('active', newMode === 'perspective');
      document.getElementById('mode-generators-btn')?.classList.toggle('active', newMode === 'generators');
      document.getElementById('mode-lissajous-btn')?.classList.toggle('active', newMode === 'lissajous');

      document.getElementById('submode-guided')?.classList.toggle('active', newMode === 'guided');
      document.getElementById('submode-practice')?.classList.toggle('active', newMode === 'practice');

      const isPlateMode = (newMode === 'guided' || newMode === 'practice');
      document.getElementById('plate-submode-bar')?.classList.toggle('hidden', !isPlateMode);
      document.getElementById('practice-toolbar')?.classList.toggle('hidden', newMode !== 'practice');
      document.getElementById('plate-search-wrap')?.classList.toggle('hidden', !isPlateMode);
      document.getElementById('plate-filter-wrap')?.classList.toggle('hidden', !isPlateMode);
      document.getElementById('geometry-variations-panel')?.classList.toggle('hidden', !isPlateMode);

      document.getElementById('perspective-controls-panel')?.classList.toggle('hidden', newMode !== 'perspective');
      document.getElementById('generators-controls-panel')?.classList.toggle('hidden', newMode !== 'generators');
      document.getElementById('lissajous-controls-panel')?.classList.toggle('hidden', newMode !== 'lissajous');

      const leftTitle = document.getElementById('sidebar-left-title');
      const countBadge = document.getElementById('catalog-count-badge');
      if (newMode === 'perspective') {
        if (leftTitle) leftTitle.textContent = 'Perspective Atelier';
        if (countBadge) countBadge.textContent = '6 LESSONS';
      } else if (newMode === 'generators') {
        if (leftTitle) leftTitle.textContent = 'Pattern Generators';
        if (countBadge) countBadge.textContent = '8 ENGINES';
      } else {
        if (leftTitle) leftTitle.textContent = '60 Classical Plates';
        if (countBadge) countBadge.textContent = 'PLATE I–LX';
      }

      if (newMode === 'generators') syncGeneratorGroupVisibility();
      renderCatalogList();
      updateHUD();
    }

    document.getElementById('mode-guided-btn')?.addEventListener('click', () => setStudioMode('guided'));
    document.getElementById('mode-perspective-btn')?.addEventListener('click', () => setStudioMode('perspective'));
    document.getElementById('mode-generators-btn')?.addEventListener('click', () => setStudioMode('generators'));
    document.getElementById('mode-lissajous-btn')?.addEventListener('click', () => setStudioMode('lissajous'));

    document.getElementById('submode-guided')?.addEventListener('click', () => setStudioMode('guided'));
    document.getElementById('submode-practice')?.addEventListener('click', () => setStudioMode('practice'));

    document.querySelectorAll('.filter-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-pill').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeFilter = btn.dataset.filter || 'all';
        renderCatalogList();
      });
    });

    document.getElementById('pattern-search')?.addEventListener('input', e => {
      searchQuery = e.target.value || '';
      renderCatalogList();
    });

    // Step Navigation & Playback
    function stepBy(delta) {
      if (state.mode === 'perspective') {
        const total = PERSPECTIVE_LESSONS[state.perspective.lessonIndex].steps.length;
        state.perspective.stepIndex = Math.max(0, Math.min(total - 1, state.perspective.stepIndex + delta));
        updateHUD();
        return;
      }
      if (state.mode === 'lissajous') {
        state.lissajous.stepIndex = Math.max(0, Math.min(LISSAJOUS_STEPS.length - 1, state.lissajous.stepIndex + delta));
        updateHUD();
        return;
      }
      if (state.mode === 'generators') {
        state.generators.stepIndex = Math.max(0, Math.min(4, state.generators.stepIndex + delta));
        updateHUD();
        return;
      }
      const pat = PATTERNS[state.patternIndex] || PATTERNS[0];
      state.currentStep = Math.max(0, Math.min(pat.steps.length - 1, state.currentStep + delta));
      state.stepProgress = 1;
      updateHUD();
    }

    document.getElementById('btn-prev-step')?.addEventListener('click', () => {
      state.isPlaying = false;
      stepBy(-1);
    });

    document.getElementById('btn-next-step')?.addEventListener('click', () => {
      state.isPlaying = false;
      stepBy(1);
    });

    document.getElementById('btn-complete-all')?.addEventListener('click', () => {
      state.isPlaying = false;
      if (state.mode === 'perspective') {
        state.perspective.stepIndex = PERSPECTIVE_LESSONS[state.perspective.lessonIndex].steps.length - 1;
      } else if (state.mode === 'lissajous') {
        state.lissajous.stepIndex = LISSAJOUS_STEPS.length - 1;
      } else if (state.mode === 'generators') {
        state.generators.stepIndex = 4;
      } else {
        const pat = PATTERNS[state.patternIndex] || PATTERNS[0];
        state.currentStep = pat.steps.length - 1;
        state.stepProgress = 1;
      }
      updateHUD();
    });

    document.getElementById('btn-play-pause')?.addEventListener('click', () => {
      state.isPlaying = !state.isPlaying;
      const playIcon = document.getElementById('play-icon');
      const playLabel = document.getElementById('play-label');
      if (state.isPlaying) {
        if (state.mode === 'guided' || state.mode === 'practice') {
          const pat = PATTERNS[state.patternIndex] || PATTERNS[0];
          if (state.currentStep >= pat.steps.length - 1) {
            state.currentStep = 0;
            state.stepProgress = 0.05;
          }
        }
        if (playIcon) playIcon.textContent = '⏸';
        if (playLabel) playLabel.textContent = 'Pause';
      } else {
        if (playIcon) playIcon.textContent = '▶';
        if (playLabel) playLabel.textContent = 'Animate';
      }
    });

    // Perspective Controls Wiring
    document.getElementById('persp-hl-slider')?.addEventListener('input', e => {
      const val = parseFloat(e.target.value);
      state.perspective.horizonMM = val;
      const el = document.getElementById('persp-hl-val');
      if (el) el.textContent = `${val >= 0 ? '+' : ''}${val.toFixed(0)} mm (${(val / 10).toFixed(1)} cm)`;
      const hRead = document.getElementById('persp-horizon-readout');
      if (hRead) hRead.textContent = `HL: ${(val / 10).toFixed(1)} cm`;
      updateHUD();
    });

    document.getElementById('persp-vp-slider')?.addEventListener('input', e => {
      const val = parseFloat(e.target.value);
      state.perspective.vpSpreadMM = val;
      const el = document.getElementById('persp-vp-val');
      if (el) el.textContent = `${val.toFixed(1)} mm`;
      updateHUD();
    });

    document.getElementById('persp-tilt-slider')?.addEventListener('input', e => {
      const val = parseFloat(e.target.value);
      state.perspective.tiltDeg = val;
      const el = document.getElementById('persp-tilt-val');
      if (el) el.textContent = `${val.toFixed(1)}°`;
      updateHUD();
    });

    document.getElementById('toggle-persp-guides')?.addEventListener('change', e => {
      state.perspective.showGuides = e.target.checked;
    });

    document.getElementById('toggle-persp-drag')?.addEventListener('change', e => {
      state.perspective.allowDrag = e.target.checked;
    });

    // Generators Controls Wiring
    document.querySelectorAll('.rose-kind-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.rose-kind-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.generators.rose.kind = btn.dataset.roseKind || 'rose';
        updateHUD();
      });
    });

    document.getElementById('rose-k-slider')?.addEventListener('input', e => {
      const v = parseFloat(e.target.value);
      state.generators.rose.k = v;
      const el = document.getElementById('rose-k-val');
      if (el) el.textContent = String(v);
      updateHUD();
    });

    document.getElementById('rose-d-slider')?.addEventListener('input', e => {
      const v = parseFloat(e.target.value);
      state.generators.rose.dDeg = v;
      const el = document.getElementById('rose-d-val');
      if (el) el.textContent = `${v.toFixed(1)}°`;
      updateHUD();
    });

    document.getElementById('rose-phase-slider')?.addEventListener('input', e => {
      const v = parseInt(e.target.value, 10);
      state.generators.rose.loops = v;
      const el = document.getElementById('rose-phase-val');
      if (el) el.textContent = `${v} Loops`;
      updateHUD();
    });

    document.getElementById('celtic-rows-slider')?.addEventListener('input', e => {
      const v = parseInt(e.target.value, 10);
      state.generators.celtic.rows = v;
      const el = document.getElementById('celtic-rows-val');
      if (el) el.textContent = String(v);
      updateHUD();
    });

    document.getElementById('celtic-cols-slider')?.addEventListener('input', e => {
      const v = parseInt(e.target.value, 10);
      state.generators.celtic.cols = v;
      const el = document.getElementById('celtic-cols-val');
      if (el) el.textContent = String(v);
      updateHUD();
    });

    document.getElementById('celtic-strands-slider')?.addEventListener('input', e => {
      const v = parseInt(e.target.value, 10);
      state.generators.celtic.strands = v;
      const el = document.getElementById('celtic-strands-val');
      if (el) el.textContent = String(v);
      updateHUD();
    });

    document.getElementById('celtic-weave-toggle')?.addEventListener('change', e => {
      state.generators.celtic.weave = e.target.checked;
    });

    document.getElementById('truchet-grid-slider')?.addEventListener('input', e => {
      const v = parseInt(e.target.value, 10);
      state.generators.truchet.grid = v;
      const el = document.getElementById('truchet-grid-val');
      if (el) el.textContent = `${v}×${v}`;
      updateHUD();
    });

    document.querySelectorAll('.truchet-mode-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.truchet-mode-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.generators.truchet.mode = btn.dataset.truchetMode || 'arcs';
        updateHUD();
      });
    });

    document.getElementById('truchet-seed-slider')?.addEventListener('input', e => {
      const v = parseInt(e.target.value, 10);
      state.generators.truchet.seed = v;
      const el = document.getElementById('truchet-seed-val');
      if (el) el.textContent = String(v);
      updateHUD();
    });

    document.querySelectorAll('.penrose-kind-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.penrose-kind-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.generators.penrose.kind = btn.dataset.penroseKind || 'rhombus';
        updateHUD();
      });
    });

    document.getElementById('penrose-iter-slider')?.addEventListener('input', e => {
      const v = parseInt(e.target.value, 10);
      state.generators.penrose.iterations = v;
      const el = document.getElementById('penrose-iter-val');
      if (el) el.textContent = String(v);
      updateHUD();
    });

    document.getElementById('penrose-girih-toggle')?.addEventListener('change', e => {
      state.generators.penrose.girih = e.target.checked;
    });

    document.getElementById('chladni-m-slider')?.addEventListener('input', e => {
      const v = parseInt(e.target.value, 10);
      state.generators.chladni.m = v;
      const el = document.getElementById('chladni-m-val');
      if (el) el.textContent = String(v);
      updateHUD();
    });

    document.getElementById('chladni-n-slider')?.addEventListener('input', e => {
      const v = parseInt(e.target.value, 10);
      state.generators.chladni.n = v;
      const el = document.getElementById('chladni-n-val');
      if (el) el.textContent = String(v);
      updateHUD();
    });

    document.querySelectorAll('.chladni-shape-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.chladni-shape-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.generators.chladni.shape = btn.dataset.chladniShape || 'square';
        updateHUD();
      });
    });

    document.getElementById('chladni-sharp-slider')?.addEventListener('input', e => {
      const v = parseFloat(e.target.value);
      state.generators.chladni.sharpness = v;
      const el = document.getElementById('chladni-sharp-val');
      if (el) el.textContent = v.toFixed(2);
    });

    document.getElementById('phyllo-count-slider')?.addEventListener('input', e => {
      const v = parseInt(e.target.value, 10);
      state.generators.phyllo.count = v;
      const el = document.getElementById('phyllo-count-val');
      if (el) el.textContent = String(v);
      updateHUD();
    });

    document.getElementById('phyllo-angle-slider')?.addEventListener('input', e => {
      const v = parseFloat(e.target.value);
      state.generators.phyllo.angleDeg = v;
      const el = document.getElementById('phyllo-angle-val');
      if (el) el.textContent = `${v.toFixed(3)}°`;
      updateHUD();
    });

    document.getElementById('phyllo-golden-btn')?.addEventListener('click', () => {
      state.generators.phyllo.angleDeg = 137.508;
      const sl = document.getElementById('phyllo-angle-slider');
      const el = document.getElementById('phyllo-angle-val');
      if (sl) sl.value = '137.508';
      if (el) el.textContent = '137.508°';
      updateHUD();
    });

    document.getElementById('phyllo-144-btn')?.addEventListener('click', () => {
      state.generators.phyllo.angleDeg = 144.0;
      const sl = document.getElementById('phyllo-angle-slider');
      const el = document.getElementById('phyllo-angle-val');
      if (sl) sl.value = '144';
      if (el) el.textContent = '144.000°';
      updateHUD();
    });

    document.getElementById('phyllo-spirals-toggle')?.addEventListener('change', e => {
      state.generators.phyllo.spirals = e.target.checked;
    });

    document.getElementById('kaleido-n-slider')?.addEventListener('input', e => {
      const v = parseInt(e.target.value, 10);
      state.generators.kaleido.n = v;
      const el = document.getElementById('kaleido-n-val');
      if (el) el.textContent = String(v);
      updateHUD();
    });

    document.querySelectorAll('.kaleido-mode-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.kaleido-mode-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.generators.kaleido.mode = btn.dataset.kaleidoMode || 'dihedral';
        updateHUD();
      });
    });

    document.getElementById('kaleido-comp-slider')?.addEventListener('input', e => {
      const v = parseInt(e.target.value, 10);
      state.generators.kaleido.complexity = v;
      const el = document.getElementById('kaleido-comp-val');
      if (el) el.textContent = String(v);
    });

    document.getElementById('kaleido-lines-toggle')?.addEventListener('change', e => {
      state.generators.kaleido.showLines = e.target.checked;
    });

    // Lissajous Controls Wiring
    function syncLissajousUI() {
      const L = state.lissajous;
      const aSl = document.getElementById('liss-a-slider');
      const bSl = document.getElementById('liss-b-slider');
      const pSl = document.getElementById('liss-phase-slider');
      if (aSl) aSl.value = String(L.a);
      if (bSl) bSl.value = String(L.b);
      if (pSl) pSl.value = String(L.phaseDeg);
      const aVal = document.getElementById('liss-a-val');
      const bVal = document.getElementById('liss-b-val');
      const pVal = document.getElementById('liss-phase-val');
      const badge = document.getElementById('liss-ratio-badge');
      if (aVal) aVal.textContent = String(L.a);
      if (bVal) bVal.textContent = String(L.b);
      if (pVal) pVal.textContent = `${Math.round(L.phaseDeg)}°`;
      if (badge) badge.textContent = `${L.a} : ${L.b}`;
      updateHUD();
    }

    document.getElementById('liss-preset-select')?.addEventListener('change', e => {
      const parts = String(e.target.value || '3,4,45').split(',').map(Number);
      state.lissajous.a = parts[0] || 3;
      state.lissajous.b = parts[1] || 4;
      state.lissajous.phaseDeg = Number.isFinite(parts[2]) ? parts[2] : 45;
      syncLissajousUI();
    });

    document.getElementById('liss-a-slider')?.addEventListener('input', e => {
      state.lissajous.a = parseInt(e.target.value, 10);
      syncLissajousUI();
    });

    document.getElementById('liss-b-slider')?.addEventListener('input', e => {
      state.lissajous.b = parseInt(e.target.value, 10);
      syncLissajousUI();
    });

    document.getElementById('liss-phase-slider')?.addEventListener('input', e => {
      state.lissajous.phaseDeg = parseFloat(e.target.value);
      syncLissajousUI();
    });

    document.getElementById('liss-damp-slider')?.addEventListener('input', e => {
      const v = parseFloat(e.target.value);
      state.lissajous.damping = v;
      const el = document.getElementById('liss-damp-val');
      if (el) el.textContent = v.toFixed(3);
    });

    document.getElementById('liss-overtone-slider')?.addEventListener('input', e => {
      const v = parseFloat(e.target.value);
      state.lissajous.overtone = v;
      const el = document.getElementById('liss-overtone-val');
      if (el) el.textContent = `${Math.round(v * 100)}%`;
    });

    document.getElementById('toggle-liss-drift')?.addEventListener('change', e => {
      state.lissajous.drift = e.target.checked;
    });

    document.getElementById('toggle-liss-wheels')?.addEventListener('change', e => {
      state.lissajous.showWheels = e.target.checked;
    });

    // Practice Tools & Canvas Pointer Interactions
    document.getElementById('tool-compass')?.addEventListener('click', () => {
      state.practiceTool = 'compass';
      document.getElementById('tool-compass')?.classList.add('active');
      document.getElementById('tool-line')?.classList.remove('active');
      updateHUD();
    });

    document.getElementById('tool-line')?.addEventListener('click', () => {
      state.practiceTool = 'line';
      document.getElementById('tool-line')?.classList.add('active');
      document.getElementById('tool-compass')?.classList.remove('active');
      updateHUD();
    });

    document.getElementById('tool-undo')?.addEventListener('click', () => {
      state.userStrokes.pop();
    });

    document.getElementById('tool-clear-user')?.addEventListener('click', () => {
      state.userStrokes = [];
    });

    document.getElementById('toggle-loupe')?.addEventListener('change', e => {
      state.showLoupe = e.target.checked;
    });

    document.getElementById('toggle-sandbox')?.addEventListener('change', e => {
      state.sandboxMode = e.target.checked;
    });

    document.getElementById('btn-worksheet')?.addEventListener('click', () => {
      const ctxMeta = getActiveExportContext();
      const printArea = document.getElementById('print-area');
      if (!printArea) return;
      printArea.innerHTML = `
        <div style="padding:24px;font-family:Georgia,serif;color:#1b120b;">
          <h1 style="font-size:20px;margin-bottom:6px;">${escapeXML(ctxMeta.title)}</h1>
          <p style="font-size:12px;margin-bottom:12px;">${escapeXML(ctxMeta.subtitle)} • ${escapeXML(ctxMeta.paramsSummary)}</p>
          <img src="${canvas.toDataURL('image/png')}" style="max-width:100%;max-height:420px;border:1px solid #8b6c42;margin-bottom:14px;" />
          <div>${ctxMeta.allSteps.map(s => `<p style="font-size:12px;margin:4px 0;"><strong>${escapeXML(s.title)}:</strong> ${escapeXML(s.desc)}</p>`).join('')}</div>
        </div>
      `;
      printArea.classList.remove('hidden');
      window.print();
      setTimeout(() => { printArea.classList.add('hidden'); }, 400);
    });

    function getMMCoords(clientX, clientY) {
      if (!canvas || !wrapper) return { x: 0, y: 0 };
      const rect = wrapper.getBoundingClientRect();
      const px = clientX - rect.left;
      const py = clientY - rect.top;
      const cx = rect.width / 2;
      const cy = Math.max(70, (rect.height - 54) / 2);
      return {
        x: (px - cx) / state.pxPerMM,
        y: (py - cy) / state.pxPerMM
      };
    }

    function findNearestVertex(pt) {
      if (!currentGeom || !currentGeom.vertices || currentGeom.vertices.length === 0) return null;
      let best = null;
      let bestD = 5.5; // mm snap threshold
      for (const v of currentGeom.vertices) {
        const d = dist(pt, v);
        if (d < bestD) {
          bestD = d;
          best = v;
        }
      }
      return best;
    }

    canvas?.addEventListener('pointermove', e => {
      const pt = getMMCoords(e.clientX, e.clientY);
      state.pointerPos = pt;
      state.snappedVertex = findNearestVertex(pt);

      if (state.mode === 'perspective' && state.perspective.allowDrag && state.perspective.draggingHandle) {
        if (state.perspective.draggingHandle === 'hl') {
          state.perspective.horizonMM = Math.max(-55, Math.min(55, pt.y));
        } else if (state.perspective.draggingHandle === 'vp') {
          state.perspective.vpSpreadMM = Math.max(25, Math.min(110, Math.abs(pt.x)));
        }
        updateHUD();
        return;
      }

      if (state.mode === 'practice' && state.dragStart) {
        const endPt = state.snappedVertex || pt;
        const rMM = dist(state.dragStart, endPt);
        const radEl = document.getElementById('hud-radius');
        if (radEl) radEl.textContent = `${rMM.toFixed(1)} mm`;
        const ang = ((Math.atan2(endPt.y - state.dragStart.y, endPt.x - state.dragStart.x) * 180 / Math.PI) + 360) % 360;
        const angEl = document.getElementById('hud-angle');
        if (angEl) angEl.textContent = `${ang.toFixed(1)}°`;
      }
    });

    canvas?.addEventListener('pointerdown', e => {
      const pt = getMMCoords(e.clientX, e.clientY);
      if (state.mode === 'perspective' && state.perspective.allowDrag) {
        if (Math.abs(pt.y - state.perspective.horizonMM) < 6) {
          state.perspective.draggingHandle = 'hl';
          return;
        }
        if (Math.abs(Math.abs(pt.x) - state.perspective.vpSpreadMM) < 10) {
          state.perspective.draggingHandle = 'vp';
          return;
        }
      }
      if (state.mode !== 'practice') return;
      state.dragStart = findNearestVertex(pt) || pt;
    });

    canvas?.addEventListener('pointerup', e => {
      if (state.perspective.draggingHandle) {
        state.perspective.draggingHandle = null;
        return;
      }
      if (state.mode !== 'practice' || !state.dragStart) return;
      const pt = getMMCoords(e.clientX, e.clientY);
      const endPt = findNearestVertex(pt) || pt;
      const d = dist(state.dragStart, endPt);

      if (d > 2.5) {
        if (state.practiceTool === 'compass') {
          state.userStrokes.push({
            type: 'circle',
            cx: state.dragStart.x,
            cy: state.dragStart.y,
            r: d,
            thick: true
          });
          [0, Math.PI / 2, Math.PI, Math.PI * 1.5].forEach(a => {
            currentGeom?.vertices?.push(polar(state.dragStart.x, state.dragStart.y, d, a));
          });
        } else {
          state.userStrokes.push({
            type: 'line',
            x1: state.dragStart.x,
            y1: state.dragStart.y,
            x2: endPt.x,
            y2: endPt.y,
            thick: true
          });
          currentGeom?.vertices?.push({
            x: (state.dragStart.x + endPt.x) / 2,
            y: (state.dragStart.y + endPt.y) / 2
          });
        }
      }
      state.dragStart = null;
      updateHUD();
    });

    // Right Sidebar Controls
    document.getElementById('nfold-slider')?.addEventListener('input', e => {
      state.customFold = parseInt(e.target.value, 10);
      rebuildGeometry();
    });

    document.getElementById('guide-opacity-slider')?.addEventListener('input', e => {
      const val = parseInt(e.target.value, 10);
      state.guideOpacity = val / 100;
      const el = document.getElementById('guide-opacity-val');
      if (el) el.textContent = `${val}%`;
    });

    document.getElementById('speed-slider')?.addEventListener('input', e => {
      state.animSpeed = parseFloat(e.target.value);
      const el = document.getElementById('speed-val');
      if (el) el.textContent = `${state.animSpeed.toFixed(1)}x`;
    });

    document.getElementById('toggle-strapwork')?.addEventListener('change', e => {
      state.strapwork = e.target.checked;
    });

    document.getElementById('toggle-dual')?.addEventListener('change', e => {
      state.showDual = e.target.checked;
    });

    document.getElementById('toggle-instruments')?.addEventListener('change', e => {
      state.showInstruments = e.target.checked;
    });

    document.querySelectorAll('.ink-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.ink-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.inkColor = btn.dataset.ink || '#241f1c';
      });
    });

    document.querySelectorAll('.illum-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.illum-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.illumination = btn.dataset.illum || 'none';
        if (state.illumination !== 'none' && state.currentStep < 3) {
          state.currentStep = (PATTERNS[state.patternIndex]?.steps?.length || 5) - 1;
          state.stepProgress = 1;
          updateHUD();
        }
      });
    });

    document.querySelectorAll('.tile-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tile-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.tileCount = parseInt(btn.dataset.tile, 10) || 1;
        if (state.tileCount > 1) {
          state.currentStep = (PATTERNS[state.patternIndex]?.steps?.length || 5) - 1;
          state.stepProgress = 1;
          updateHUD();
        }
      });
    });

    // Mobile Quick Controls
    document.getElementById('toggle-catalog-btn')?.addEventListener('click', () => {
      document.getElementById('catalog-sidebar')?.classList.toggle('-translate-x-full');
    });

    document.getElementById('mobile-guide-slider')?.addEventListener('input', e => {
      state.guideOpacity = parseInt(e.target.value, 10) / 100;
    });

    document.getElementById('mobile-strap-btn')?.addEventListener('click', () => {
      state.strapwork = !state.strapwork;
      const cb = document.getElementById('toggle-strapwork');
      if (cb) cb.checked = state.strapwork;
    });

    document.getElementById('mobile-illum-btn')?.addEventListener('click', () => {
      const keys = Object.keys(PALETTES);
      const next = keys[(keys.indexOf(state.illumination) + 1) % keys.length];
      state.illumination = next;
      state.currentStep = (PATTERNS[state.patternIndex]?.steps?.length || 5) - 1;
      state.stepProgress = 1;
      updateHUD();
    });

    document.getElementById('mobile-tile-btn')?.addEventListener('click', () => {
      state.tileCount = state.tileCount === 1 ? 3 : 1;
      state.currentStep = (PATTERNS[state.patternIndex]?.steps?.length || 5) - 1;
      state.stepProgress = 1;
      updateHUD();
    });

    // Initialize Application Safely
    function initAtelier() {
      try {
        window.addEventListener('resize', resizeCanvas);
        selectPattern(0);
        resizeCanvas();
        requestAnimationFrame(render);
      } catch (err) {
        console.error('Atelier initialization error:', err);
        showToast(`Initialization Warning: ${err.message}`);
      }
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initAtelier);
    } else {
      initAtelier();
    }
