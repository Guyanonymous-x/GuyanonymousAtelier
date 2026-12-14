    function renderLissajousLab(c, cx, cy, scale) {
      const L = state.lissajous;
      const amp = state.baseRadiusMM * scale;
      const phaseRad = L.phaseDeg * DEG;
      const driftOffset = L.drift ? (performance.now() * 0.0006 * state.animSpeed) : 0;
      const totalPhase = phaseRad + driftOffset;
      const step = L.stepIndex;

      c.save();
      c.translate(cx, cy);

      if (step >= 0 && state.guideOpacity > 0.02) {
        c.save();
        c.globalAlpha = state.guideOpacity * 0.45;
        c.strokeStyle = '#8b6c42';
        c.lineWidth = 1;
        c.setLineDash([4, 4]);
        c.beginPath();
        c.moveTo(-amp * 1.2, 0);
        c.lineTo(amp * 1.2, 0);
        c.moveTo(0, -amp * 1.2);
        c.lineTo(0, amp * 1.2);
        c.stroke();
        c.restore();
      }

      if (L.showWheels && step >= 1) {
        const wheelR = Math.max(12, amp * 0.24);
        const topY = -amp * 1.18;
        const leftX = -amp * 1.18;
        c.save();
        c.strokeStyle = 'rgba(184, 140, 58, 0.65)';
        c.lineWidth = 1.2;
        c.beginPath();
        c.arc(0, topY, wheelR, 0, TAU);
        c.stroke();

        if (step >= 2) {
          c.beginPath();
          c.arc(leftX, 0, wheelR, 0, TAU);
          c.stroke();
        }
        c.restore();
      }

      if (step >= 3) {
        const samples = 900;
        const maxT = TAU * 4;
        c.save();
        c.strokeStyle = state.inkColor;
        c.lineWidth = 1.8;
        c.beginPath();
        for (let i = 0; i <= samples; i++) {
          const t = (i / samples) * maxT;
          const decay = L.damping > 0 ? Math.exp(-L.damping * t * 3) : 1;
          const env = step >= 4 ? decay : 1;
          const ot = step >= 4 && L.overtone > 0 ? (1 + L.overtone * Math.cos((L.a + L.b) * t)) : 1;
          const x = amp * env * ot * Math.sin(L.a * t + totalPhase);
          const y = amp * env * ot * Math.sin(L.b * t);
          if (i === 0) c.moveTo(x, y);
          else c.lineTo(x, y);
        }
        c.stroke();
        c.restore();
      }

      c.restore();
    }
