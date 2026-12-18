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
      if (state.mode === 'paper') { renderPaperCatalog(); return; }
      patternListEl.innerHTML = '';

      if (state.mode === 'perspective') {
        PERSPECTIVE_LESSONS.forEach((les, idx) => {
          const btn = document.createElement('button');
          const isActive = idx === state.perspective.lessonIndex;
          btn.type = 'button';
          btn.className = `w-full text-left p-2.5 rounded-lg border transition ${isActive ? 'bg-amber-500/20 border-amber-400 text-amber-100' : 'bg-stone-950/50 border-amber-500/15 text-amber-100/80 hover:border-amber-400/40'}`;
          btn.innerHTML = `
            <div class="flex items-center justify-between text-[11px] font-mono-tech text-amber-300 mb-0.5">
              <span>${TX('LESSON {1}', idx + 1)}</span>
              <span>${TX(les.tag)}</span>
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

      if (state.mode === 'generators' || state.mode === 'lissajous') {
        const LISS_GROUP = 'Harmonic & parametric labs', inLiss = state.mode === 'lissajous';
        const closeSidebar = () => { const cs = document.getElementById('catalog-sidebar'); if (cs) cs.classList.add('-translate-x-full'); };
        const cls = on => `w-full text-left p-2.5 rounded-lg border transition ${on ? 'bg-amber-500/20 border-amber-400 text-amber-100' : 'bg-stone-950/50 border-amber-500/15 text-amber-100/80 hover:border-amber-400/40'}`;
        // The Lissajous Lab is one of the generators: listed first among the harmonic labs, with its ratio presets under it while it is open
        const addLissajous = () => {
          const btn = document.createElement('button');
          btn.type = 'button'; btn.className = cls(inLiss);
          btn.innerHTML = `
            <div class="flex items-center justify-between text-[11px] font-mono-tech text-amber-300 mb-0.5">
              <span>〰️ LAB</span>
              <span>HARMONIC</span>
            </div>
            <div class="font-display text-xs sm:text-sm font-semibold leading-snug">Lissajous Lab</div>
            <div class="text-[11px] text-amber-100/65 truncate">Two frequencies, a phase and the figures they draw</div>
          `;
          btn.addEventListener('click', () => { if (!inLiss) setStudioMode('lissajous'); });
          patternListEl.appendChild(btn);
          if (!inLiss) return;
          const box = document.createElement('div'); box.className = 'pl-3 space-y-1 border-l border-amber-500/30 ml-1';
          LISSAJOUS_PRESETS.forEach(pr => {
            const L = state.lissajous, on = pr.a === L.a && pr.b === L.b && pr.phase === L.phaseDeg, pb = document.createElement('button');
            pb.type = 'button'; pb.className = cls(on).replace('p-2.5', 'px-2 py-1');
            pb.innerHTML = `<div class="flex items-center justify-between text-[11px] font-mono-tech text-amber-300"><span>${pr.a} : ${pr.b}</span><span>&delta; = ${pr.phase}&deg;</span></div><div class="text-xs leading-snug">${pr.label}</div>`;
            pb.addEventListener('click', () => { state.lissajous.a = pr.a; state.lissajous.b = pr.b; state.lissajous.phaseDeg = pr.phase; syncLissajousUI(); renderCatalogList(); closeSidebar(); });
            box.appendChild(pb);
          });
          patternListEl.appendChild(box);
        };
        let lastGroup = null, lissDone = false;
        GENERATORS_LIST.forEach(gen => {
          const grp = gen.group || 'Classic generators';
          if (grp !== lastGroup) {
            lastGroup = grp; const hd = document.createElement('div'); hd.className = 'text-[11px] font-mono-tech uppercase tracking-wider text-amber-300/80 pt-2 pb-0.5 px-1'; hd.textContent = grp; patternListEl.appendChild(hd);
            if (grp === LISS_GROUP && !lissDone) { addLissajous(); lissDone = true; }
          }
          const btn = document.createElement('button');
          const isActive = !inLiss && gen.id === state.generators.activeId;
          btn.type = 'button';
          btn.className = cls(isActive);
          btn.innerHTML = `
            <div class="flex items-center justify-between text-[11px] font-mono-tech text-amber-300 mb-0.5">
              <span>${gen.code}</span>
              <span>${TX('PARAMETRIC')}</span>
            </div>
            <div class="font-display text-xs sm:text-sm font-semibold leading-snug">${gen.name}</div>
            <div class="text-[11px] text-amber-100/65 truncate">${gen.subtitle}</div>
          `;
          btn.addEventListener('click', () => {
            state.generators.activeId = gen.id;
            state.generators.stepIndex = 4;
            if (state.mode !== 'generators') setStudioMode('generators');
            syncGeneratorGroupVisibility();
            renderCatalogList();
            updateHUD();
            closeSidebar();
          });
          patternListEl.appendChild(btn);
        });
        if (!lissDone) addLissajous();
        // V8 (Dave): every pattern generator in the atelier, those of the Paper & Templates lists too; choosing one opens it there
        PATTERN_TEMPLATE_GROUPS.forEach(c => {
          const ts = TEMPLATES.filter(t => t.cat === c && !t.lang);
          if (!ts.length) return;
          const hd = document.createElement('div'); hd.className = 'text-[11px] font-mono-tech uppercase tracking-wider text-amber-300/80 pt-2 pb-0.5 px-1'; hd.textContent = c; patternListEl.appendChild(hd);
          ts.forEach(t => {
            const btn = document.createElement('button');
            btn.type = 'button'; btn.className = cls(false);
            btn.innerHTML = `
            <div class="flex items-center justify-between text-[11px] font-mono-tech text-amber-300 mb-0.5">
              <span>${TX('No. {1}', t.n)}</span>
              <span>${TX('TEMPLATE')}</span>
            </div>
            <div class="font-display text-xs sm:text-sm font-semibold leading-snug">${escapeXML(t.name)}</div>`;
            btn.addEventListener('click', () => {
              state.paper.cat = inSection(t, state.paper.cat) ? state.paper.cat : 'all';
              state.paper.search = ''; const ps = document.getElementById('paper-search'); if (ps) ps.value = '';
              state.paper.id = t.id;
              setStudioMode('paper');
              selectTemplate(t.id);
            });
            patternListEl.appendChild(btn);
          });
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
            <span>${TX('PLATE {1}', p.plate)}</span>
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
      const targetGroupId = GX[id] ? 'gen-params-ext' : (map[id] || 'gen-params-rose');
      if (GX[id]) gxBuildPanel();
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
      state.thetaOverride = null;
      state.deltaOverride = null;
      state.currentStep = Math.max(0, ((PATTERNS[idx] && PATTERNS[idx].steps) || []).length - 1); // open on the finished pattern
      state.stepProgress = 1;
      state.userStrokes = [];
      rebuildGeometry();
      fitPlate(true);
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
          state.thetaOverride = null;
          state.deltaOverride = null;
          rebuildGeometry();
          state.currentStep = Math.max(0, (pat.steps || []).length - 1);
          state.stepProgress = 1;
          updateHUD();
          fitPlate(true);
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
      const zoomBar = document.getElementById('plate-zoom-bar');
      if (zoomBar) zoomBar.style.display = (newMode === 'guided' || newMode === 'practice') ? 'flex' : 'none';
      document.getElementById('mode-perspective-btn')?.classList.toggle('active', newMode === 'perspective');
      document.getElementById('mode-generators-btn')?.classList.toggle('active', newMode === 'generators' || newMode === 'lissajous');

      document.getElementById('submode-guided')?.classList.toggle('active', newMode === 'guided');
      document.getElementById('submode-practice')?.classList.toggle('active', newMode === 'practice');

      const isPlateMode = (newMode === 'guided' || newMode === 'practice');
      document.getElementById('plate-submode-bar')?.classList.toggle('hidden', !isPlateMode);
      document.getElementById('practice-toolbar')?.classList.toggle('hidden', newMode !== 'practice');
      document.getElementById('plate-search-wrap')?.classList.toggle('hidden', !isPlateMode);
      document.getElementById('plate-filter-wrap')?.classList.toggle('hidden', !isPlateMode);
      document.getElementById('geometry-variations-panel')?.classList.toggle('hidden', !isPlateMode);

      applyPaperModeUI(newMode === 'paper');
      document.getElementById('perspective-controls-panel')?.classList.toggle('hidden', newMode !== 'perspective');
      document.getElementById('generators-controls-panel')?.classList.toggle('hidden', newMode !== 'generators');
      document.getElementById('lissajous-controls-panel')?.classList.toggle('hidden', newMode !== 'lissajous');

      const leftTitle = document.getElementById('sidebar-left-title');
      const countBadge = document.getElementById('catalog-count-badge');
      if (newMode === 'paper') {
        // titles set by applyPaperModeUI
      } else if (newMode === 'perspective') {
        if (leftTitle) leftTitle.textContent = 'Perspective Atelier';
        if (countBadge) countBadge.textContent = '6 LESSONS';
      } else if (newMode === 'generators' || newMode === 'lissajous') {
        if (leftTitle) leftTitle.textContent = 'Pattern Generators';
        if (countBadge) countBadge.textContent = `${GENERATORS_LIST.length + 1 + TEMPLATES.filter(t => PATTERN_TEMPLATE_GROUPS.includes(t.cat) && !t.lang).length} GENERATORS`;
      } else {
        if (leftTitle) leftTitle.textContent = `${PATTERNS.length} Plates`;
        if (countBadge) countBadge.textContent = `PLATE I–${toRoman(PATTERNS.length)}`;
      }

      if (newMode === 'generators') syncGeneratorGroupVisibility();
      renderCatalogList();
      updateHUD();
    }

    document.getElementById('mode-guided-btn')?.addEventListener('click', () => setStudioMode('guided'));
    document.getElementById('mode-perspective-btn')?.addEventListener('click', () => setStudioMode('perspective'));
    document.getElementById('mode-generators-btn')?.addEventListener('click', () => setStudioMode('generators'));
    document.getElementById('mode-paper-btn')?.addEventListener('click', () => setStudioMode('paper'));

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
      if (state.mode === 'paper') { stepTemplate(delta); return; }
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
      if (el) el.textContent = `${v} cop${v === 1 ? 'y' : 'ies'}`;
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
      if (el) el.textContent = ['None (plain plait)', 'Frame', 'Cross', 'Scattered'][v - 1] || String(v);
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

    document.getElementById('tool-undo')?.addEventListener('click', () => practiceUndo());

    document.getElementById('tool-clear-user')?.addEventListener('click', () => {
      strokeRedo = state.userStrokes.slice().reverse();
      state.userStrokes = [];
      updateHUD();
    });

    document.getElementById('toggle-loupe')?.addEventListener('change', e => {
      state.showLoupe = e.target.checked;
    });

    document.getElementById('toggle-sandbox')?.addEventListener('change', e => {
      state.sandboxMode = e.target.checked;
    });

    function getMMCoords(clientX, clientY) {
      if (!canvas || !wrapper) return { x: 0, y: 0 };
      const rect = wrapper.getBoundingClientRect();
      const px = clientX - rect.left;
      const py = clientY - rect.top;
      if (state.mode === 'guided' || state.mode === 'practice') {
        const v = plateView();
        return { x: (px - v.cx) / v.scale, y: (py - v.cy) / v.scale };
      }
      const cx = rect.width / 2;
      const cy = Math.max(70, (rect.height - 54) / 2);
      return { x: (px - cx) / state.pxPerMM, y: (py - cy) / state.pxPerMM };
    }

    // Snap points made by the user's own strokes: centres, ends, midpoints and intersections
    function userSnapPoints() {
      const pts = [{ x: 0, y: 0 }];
      const S = state.userStrokes;
      S.forEach(st => {
        if (st.type === 'circle') { pts.push({ x: st.cx, y: st.cy }); [0, 1, 2, 3].forEach(i => pts.push(polar(st.cx, st.cy, st.r, i * Math.PI / 2))); }
        else { pts.push({ x: st.x1, y: st.y1 }, { x: st.x2, y: st.y2 }, { x: (st.x1 + st.x2) / 2, y: (st.y1 + st.y2) / 2 }); }
      });
      for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) {
        const a = S[i], b = S[j];
        if (a.type === 'circle' && b.type === 'circle') {
          const d = Math.hypot(b.cx - a.cx, b.cy - a.cy);
          if (d < 1e-9 || d > a.r + b.r || d < Math.abs(a.r - b.r)) continue;
          const l = (a.r * a.r - b.r * b.r + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a.r * a.r - l * l));
          const mx = a.cx + l * (b.cx - a.cx) / d, my = a.cy + l * (b.cy - a.cy) / d;
          pts.push({ x: mx + h * (b.cy - a.cy) / d, y: my - h * (b.cx - a.cx) / d }, { x: mx - h * (b.cy - a.cy) / d, y: my + h * (b.cx - a.cx) / d });
        } else if (a.type !== 'circle' && b.type !== 'circle') {
          const p = lineIntersection({ x: a.x1, y: a.y1 }, { x: a.x2, y: a.y2 }, { x: b.x1, y: b.y1 }, { x: b.x2, y: b.y2 });
          if (p && Number.isFinite(p.x)) pts.push(p);
        } else {
          const c = a.type === 'circle' ? a : b, l = a.type === 'circle' ? b : a;
          const dx = l.x2 - l.x1, dy = l.y2 - l.y1, fx = l.x1 - c.cx, fy = l.y1 - c.cy;
          const A = dx * dx + dy * dy, B = 2 * (fx * dx + fy * dy), C = fx * fx + fy * fy - c.r * c.r;
          const disc = B * B - 4 * A * C;
          if (A < 1e-12 || disc < 0) continue;
          [(-B - Math.sqrt(disc)) / (2 * A), (-B + Math.sqrt(disc)) / (2 * A)].forEach(t => pts.push({ x: l.x1 + t * dx, y: l.y1 + t * dy }));
        }
      }
      return pts;
    }

    function findNearestVertex(pt) {
      const sandbox = state.mode === 'practice' && state.sandboxMode;
      const list = sandbox ? userSnapPoints() : ((currentGeom && currentGeom.vertices) || []).concat(userSnapPoints().slice(1));
      const scale = state.mode === 'guided' || state.mode === 'practice' ? plateView().scale : state.pxPerMM;
      let best = null;
      let bestD = 14 / scale; // about 14 screen pixels
      for (const v of list) {
        const d = dist(pt, v);
        if (d < bestD) { bestD = d; best = v; }
      }
      return best;
    }

    function pointerPx(e) {
      const rect = wrapper.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }

    canvas?.addEventListener('pointermove', e => {
      const pt = getMMCoords(e.clientX, e.clientY);
      state.pointerPos = pt;
      state.pointerPx = state.mode === 'practice' ? pointerPx(e) : null;
      state.snappedVertex = state.mode === 'practice' ? findNearestVertex(pt) : null;

      const P = state.perspective;
      if (state.mode === 'perspective' && P.draggingHandle) {
        if (P.draggingHandle.kind === 'hl') {
          P.horizonMM = Math.max(-55, Math.min(55, Math.round(pt.y)));
          const sl = document.getElementById('persp-hl-slider');
          if (sl) sl.value = String(P.horizonMM);
          setText('persp-hl-val', `${P.horizonMM >= 0 ? '+' : ''}${P.horizonMM} mm (${(P.horizonMM / 10).toFixed(1)} cm)`);
        } else {
          P.vpSpreadMM = Math.max(25, Math.min(110, Math.abs(pt.x) * (P.draggingHandle.factor || 1)));
          const sl = document.getElementById('persp-vp-slider');
          if (sl) sl.value = String(P.vpSpreadMM);
          setText('persp-vp-val', `${P.vpSpreadMM.toFixed(1)} mm`);
        }
        updateHUD();
        return;
      }
      if (state.mode === 'perspective' && P.allowDrag && canvas) {
        const near = perspHandles.some(h => h.kind === 'hl' ? Math.abs(pt.y - h.y) < 3 : Math.hypot(pt.x - h.x, pt.y - h.y) < 5);
        canvas.style.cursor = near ? 'grab' : '';
      }

      if (state.mode === 'practice' && state.dragStart) {
        const endPt = state.snappedVertex || pt;
        const rMM = dist(state.dragStart, endPt);
        setText('hud-radius', `${rMM.toFixed(1)} mm`);
        const ang = ((Math.atan2(endPt.y - state.dragStart.y, endPt.x - state.dragStart.x) * 180 / Math.PI) + 360) % 360;
        setText('hud-angle', `${ang.toFixed(1)}°`);
      }
    });

    // Plate zoom: wheel zooms at the pointer; drag moves the plate
    // (Guided: left button; Practice: right or middle button, since the left button draws)
    const plateMode = () => state.mode === 'guided' || state.mode === 'practice';
    let plateDrag = null;
    canvas?.addEventListener('wheel', e => {
      if (!plateMode()) return;
      e.preventDefault();
      const p = pointerPx(e);
      plateZoomAt(Math.exp(-e.deltaY * 0.0015), p.x, p.y);
    }, { passive: false });
    canvas?.addEventListener('pointerdown', e => {
      if (!plateMode()) return;
      const panButton = state.mode === 'guided' ? e.button === 0 : (e.button === 1 || e.button === 2);
      if (!panButton) return;
      e.preventDefault();
      plateDrag = { x: e.clientX, y: e.clientY, px: state.platePanX, py: state.platePanY };
      canvas.setPointerCapture?.(e.pointerId);
      canvas.style.cursor = 'grabbing';
    });
    canvas?.addEventListener('pointermove', e => {
      if (!plateDrag) return;
      state.platePanX = plateDrag.px + e.clientX - plateDrag.x;
      state.platePanY = plateDrag.py + e.clientY - plateDrag.y;
      requestRedraw();
    });
    const endPlateDrag = () => {
      if (!plateDrag) return;
      plateUserZoomed = true;
      plateDrag = null;
      canvas.style.cursor = '';
    };
    canvas?.addEventListener('pointerup', endPlateDrag);
    canvas?.addEventListener('pointercancel', endPlateDrag);
    canvas?.addEventListener('contextmenu', e => { if (state.mode === 'practice') e.preventDefault(); });
    document.getElementById('plate-zoom-in')?.addEventListener('click', () => plateZoomAt(1.25));
    document.getElementById('plate-zoom-out')?.addEventListener('click', () => plateZoomAt(0.8));
    document.getElementById('plate-zoom-fit')?.addEventListener('click', () => fitPlate(false));

    canvas?.addEventListener('pointerleave', () => {
      state.pointerPx = null;
      state.snappedVertex = null;
    });

    canvas?.addEventListener('pointerdown', e => {
      const pt = getMMCoords(e.clientX, e.clientY);
      if (state.mode === 'perspective' && state.perspective.allowDrag) {
        // vanishing points first (they sit on the horizon), then the horizon itself
        const vp = perspHandles.filter(h => h.kind === 'vp').find(h => Math.hypot(pt.x - h.x, pt.y - h.y) < 5);
        const hl = perspHandles.find(h => h.kind === 'hl' && Math.abs(pt.y - h.y) < 3);
        const h = vp || hl;
        if (h) {
          state.perspective.draggingHandle = h;
          canvas.setPointerCapture?.(e.pointerId);
          return;
        }
      }
      if (state.mode !== 'practice' || e.button !== 0) return;
      state.dragStart = findNearestVertex(pt) || pt;
      canvas.setPointerCapture?.(e.pointerId);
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
      if (d > 1) {
        strokeRedo = [];
        if (state.practiceTool === 'compass') {
          state.userStrokes.push({ type: 'circle', cx: state.dragStart.x, cy: state.dragStart.y, r: d, thick: true });
        } else {
          state.userStrokes.push({ type: 'line', x1: state.dragStart.x, y1: state.dragStart.y, x2: endPt.x, y2: endPt.y, thick: true });
        }
      }
      state.dragStart = null;
      updateHUD();
    });

    // Hankin contact angle and offset (Islamic plates)
    document.getElementById('theta-slider')?.addEventListener('input', e => {
      state.thetaOverride = parseFloat(e.target.value);
      rebuildGeometry();
    });
    document.getElementById('delta-slider')?.addEventListener('input', e => {
      state.deltaOverride = parseFloat(e.target.value);
      rebuildGeometry();
    });
    document.getElementById('hankin-reset')?.addEventListener('click', () => {
      state.thetaOverride = null;
      state.deltaOverride = null;
      rebuildGeometry();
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
        resetPlateZoom();
        const pat = PATTERNS[state.patternIndex];
        if ((state.mode === 'guided' || state.mode === 'practice') && pat && (!pat.islamic || pat.single) && state.tileCount > 1) {
          showToast('This plate is a single figure. The repeat view applies to the lattice plates (XVI onward), the generators and the harmonic figures.');
        }
        if (state.tileCount > 1 && (state.mode === 'guided' || state.mode === 'practice')) {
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
      resetPlateZoom();
      document.querySelectorAll('.tile-btn').forEach(b => b.classList.toggle('active', parseInt(b.dataset.tile, 10) === state.tileCount));
      state.currentStep = (PATTERNS[state.patternIndex]?.steps?.length || 5) - 1;
      state.stepProgress = 1;
      updateHUD();
    });

    // Initialize Application Safely
    function initAtelier() {
      try {
        window.addEventListener('resize', resizeCanvas);
        if (typeof ResizeObserver !== 'undefined' && wrapper) new ResizeObserver(() => resizeCanvas()).observe(wrapper);
        wireExportButtons();
        selectPattern(0);
        setStudioMode('guided');
        initV3Features();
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
