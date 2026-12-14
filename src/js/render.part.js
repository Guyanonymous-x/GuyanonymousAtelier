    /**
     * ============================================================================
     * CANVAS RENDERING & INTERACTION ENGINE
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
      box._timer = setTimeout(() => { box.style.opacity = '0'; }, 2400);
    }

    function resizeCanvas() {
      if (!canvas || !ctx || !wrapper) return;
      const rect = wrapper.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, rect.width * dpr);
      canvas.height = Math.max(1, rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Scale pxPerMM so a 55mm radius pattern fits generously above the step card
      const usableHeight = Math.max(220, rect.height - 115);
      const minDim = Math.min(rect.width, usableHeight);
      state.pxPerMM = Math.max(1.8, minDim / 155);
      rebuildGeometry();
    }

    function rebuildGeometry() {
      const pat = PATTERNS[state.patternIndex] || PATTERNS[0];
      const activeFold = (pat.supportsFoldMorph && state.customFold) ? state.customFold : pat.defaultFold;
      currentGeom = pat.build(state.baseRadiusMM, state.variationIndex, activeFold);
      updateHUD();
    }

    function getActiveGeneratorSummary() {
      const g = state.generators;
      if (g.activeId === 'rose-trochoid') {
        return `${g.rose.kind.toUpperCase()} k=${g.rose.k} d=${g.rose.dDeg}°`;
      }
      if (g.activeId === 'maurer-star') {
        return `Maurer n=${g.rose.k} d=${g.rose.dDeg}°`;
      }
      if (g.activeId === 'celtic-knots') {
        return `${g.celtic.rows}×${g.celtic.cols} strands=${g.celtic.strands}`;
      }
      if (g.activeId === 'truchet-tiles') {
        return `${g.truchet.grid}×${g.truchet.grid} ${g.truchet.mode}`;
      }
      if (g.activeId === 'penrose-girih') {
        return `${g.penrose.kind} depth=${g.penrose.iterations}`;
      }
      if (g.activeId === 'chladni-nodal') {
        return `Mode (${g.chladni.m},${g.chladni.n}) ${g.chladni.shape}`;
      }
      if (g.activeId === 'phyllotaxis') {
        return `N=${g.phyllo.count} α=${g.phyllo.angleDeg.toFixed(3)}°`;
      }
      return `D${g.kaleido.n} ${g.kaleido.mode}`;
    }

    function updateHUD() {
      const setText = (id, txt) => {
        const el = document.getElementById(id);
        if (el) el.textContent = txt;
      };
      const fbEl = document.getElementById('practice-feedback');

      if (state.mode === 'perspective') {
        const lesson = PERSPECTIVE_LESSONS[state.perspective.lessonIndex] || PERSPECTIVE_LESSONS[0];
        const step = lesson.steps[state.perspective.stepIndex] || lesson.steps[0];
        setText('hud-radius', formatMMCM(state.baseRadiusMM));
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
        setText('hud-radius', formatMMCM(state.baseRadiusMM));
        setText('hud-angle', `${(360 / Math.max(3, state.generators.kaleido.n)).toFixed(1)}°`);
        setText('hud-ratio', getActiveGeneratorSummary());
        setText('hud-symmetry', gen.code);
        setText('step-badge', `${gen.code} • STAGE ${stepIdx + 1} OF 5`);
        setText('step-title', `${gen.name} — Live Parametric Synthesis`);
        setText('step-desc', `${gen.subtitle} • Active parameters: ${getActiveGeneratorSummary()}.`);
        if (fbEl) fbEl.classList.add('hidden');
        return;
      }

      if (state.mode === 'lissajous') {
        const L = state.lissajous;
        const step = LISSAJOUS_STEPS[L.stepIndex] || LISSAJOUS_STEPS[4];
        setText('hud-radius', formatMMCM(state.baseRadiusMM));
        setText('hud-angle', `${Math.round(L.phaseDeg)}°`);
        setText('hud-ratio', `a:b = ${L.a}:${L.b}`);
        setText('hud-symmetry', 'HARMONIC');
        setText('step-badge', `HARMONIC • STEP ${L.stepIndex + 1} OF ${LISSAJOUS_STEPS.length}`);
        setText('step-title', step.title);
        setText('step-desc', step.desc);
        if (fbEl) fbEl.classList.add('hidden');
        return;
      }

      const pat = PATTERNS[state.patternIndex] || PATTERNS[0];
      const activeFold = (pat.supportsFoldMorph && state.customFold) ? state.customFold : pat.defaultFold;
      const step = pat.steps[state.currentStep] || pat.steps[0];
      setText('hud-radius', formatMMCM(state.baseRadiusMM));
      setText('hud-angle', `${(360 / activeFold).toFixed(1)}°`);
      setText('hud-ratio', pat.ratioText);
      setText('hud-symmetry', `${activeFold}-Fold`);
      setText('step-badge', `STEP ${state.currentStep + 1} OF ${pat.steps.length}`);
      setText('step-title', step.title);
      setText('step-desc', step.desc);
      setText('nfold-val', String(activeFold));
      setText('fold-readout', `${activeFold}-Fold`);
      const nfoldSlider = document.getElementById('nfold-slider');
      if (nfoldSlider) nfoldSlider.value = String(activeFold);

      if (fbEl) {
        if (state.mode === 'practice') {
          fbEl.classList.remove('hidden');
          fbEl.textContent = `Interactive Practice (${state.practiceTool === 'compass' ? 'Compass' : 'Straightedge'}): Snap to vertices and drag on parchment.`;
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
      if (!state.showInstruments || !stepObj || !stepObj.compass) return;
      const comp = stepObj.compass;
      const px = cx + comp.cx * state.baseRadiusMM * scale;
      const py = cy + comp.cy * state.baseRadiusMM * scale;
      const rad = Math.max(8, comp.r * state.baseRadiusMM * scale);
      const angle = (progress || 1) * TAU * 0.75 - Math.PI / 2;
      const tipX = px + rad * Math.cos(angle);
      const tipY = py + rad * Math.sin(angle);

      c.save();
      c.strokeStyle = 'rgba(218, 173, 68, 0.72)';
      c.fillStyle = 'rgba(231, 201, 124, 0.85)';
      c.lineWidth = 1.5;

      c.beginPath();
      c.arc(px, py, 3.5, 0, TAU);
      c.fill();

      c.beginPath();
      c.moveTo(px, py);
      c.lineTo(tipX, tipY);
      c.stroke();

      c.beginPath();
      c.arc(tipX, tipY, 3, 0, TAU);
      c.fill();
      c.restore();
    }

    function renderMotifTile(c, cx, cy, scale, isTile) {
      if (!currentGeom) return;
      const maxStep = state.mode === 'practice' ? 99 : state.currentStep;
      const palette = PALETTES[state.illumination] || null;

      c.save();
      c.translate(cx, cy);

      if (palette && maxStep >= 3) {
        currentGeom.polygons.forEach(poly => {
          if (!poly.points || poly.points.length < 3) return;
          c.beginPath();
          poly.points.forEach((pt, idx) => {
            const x = pt.x * scale;
            const y = pt.y * scale;
            if (idx === 0) c.moveTo(x, y);
            else c.lineTo(x, y);
          });
          c.closePath();
          c.fillStyle = poly.role === 'primary' ? palette.primary : (poly.role === 'secondary' ? palette.secondary : palette.accent);
          c.fill();
        });
      }

      if (!isTile && state.guideOpacity > 0.01) {
        c.save();
        c.globalAlpha = state.guideOpacity * 0.65;
        c.strokeStyle = '#8b6c42';
        c.lineWidth = 1;
        c.setLineDash([4, 3]);
        currentGeom.guides.forEach(g => {
          if (g.step > maxStep) return;
          c.beginPath();
          if (g.type === 'circle') {
            c.arc(g.cx * scale, g.cy * scale, g.r * scale, 0, TAU);
          } else if (g.type === 'arc') {
            c.arc(g.cx * scale, g.cy * scale, g.r * scale, g.start, g.end);
          } else if (g.type === 'line') {
            c.moveTo(g.x1 * scale, g.y1 * scale);
            c.lineTo(g.x2 * scale, g.y2 * scale);
          }
          c.stroke();
        });
        c.restore();
      }

      if (state.showDual && currentGeom.dualLines) {
        c.save();
        c.strokeStyle = 'rgba(24, 118, 128, 0.5)';
        c.lineWidth = 1;
        c.setLineDash([2, 3]);
        currentGeom.dualLines.forEach(dl => {
          c.beginPath();
          c.moveTo(dl.x1 * scale, dl.y1 * scale);
          c.lineTo(dl.x2 * scale, dl.y2 * scale);
          c.stroke();
        });
        c.restore();
      }

      const drawSegment = seg => {
        c.beginPath();
        if (seg.type === 'circle') {
          c.arc(seg.cx * scale, seg.cy * scale, seg.r * scale, 0, TAU);
        } else if (seg.type === 'arc') {
          c.arc(seg.cx * scale, seg.cy * scale, seg.r * scale, seg.start, seg.end);
        } else if (seg.type === 'line') {
          c.moveTo(seg.x1 * scale, seg.y1 * scale);
          c.lineTo(seg.x2 * scale, seg.y2 * scale);
        }
        c.stroke();
      };

      currentGeom.primary.forEach(seg => {
        if (seg.step > maxStep) return;
        const pRatio = seg.step === maxStep ? Math.max(0.05, state.stepProgress) : 1;
        c.save();
        c.globalAlpha = pRatio;
        if (state.strapwork && seg.type === 'line') {
          const dx = (seg.x2 - seg.x1) * scale;
          const dy = (seg.y2 - seg.y1) * scale;
          const len = Math.hypot(dx, dy) || 1;
          const nx = (-dy / len) * 2.2;
          const ny = (dx / len) * 2.2;
          c.strokeStyle = state.inkColor;
          c.lineWidth = 1.4;
          c.beginPath();
          c.moveTo(seg.x1 * scale + nx, seg.y1 * scale + ny);
          c.lineTo(seg.x2 * scale + nx, seg.y2 * scale + ny);
          c.moveTo(seg.x1 * scale - nx, seg.y1 * scale - ny);
          c.lineTo(seg.x2 * scale - nx, seg.y2 * scale - ny);
          c.stroke();
        } else {
          c.strokeStyle = state.inkColor;
          c.lineWidth = seg.thick ? 2.1 : 1.5;
          drawSegment(seg);
        }
        c.restore();
      });

      if (!isTile && state.userStrokes.length > 0) {
        c.save();
        c.strokeStyle = '#146c54';
        c.lineWidth = 1.8;
        state.userStrokes.forEach(st => {
          c.beginPath();
          if (st.type === 'circle') {
            c.arc(st.cx * scale, st.cy * scale, st.r * scale, 0, TAU);
          } else {
            c.moveTo(st.x1 * scale, st.y1 * scale);
            c.lineTo(st.x2 * scale, st.y2 * scale);
          }
          c.stroke();
        });
        c.restore();
      }

      c.restore();
    }

