    /**
     * LISSAJOUS & HARMONOGRAPH LAB
     * x(t) = A·sin(a·t + δ), y(t) = A·sin(b·t). For whole numbers a, b the
     * figure closes after t = 2π / gcd(a, b); damping (harmonograph) traces
     * several periods while the amplitude decays as e^(−γt).
     */
    function lissajousPoint(L, t, amp, phase, final) {
      const decay = final && L.damping > 0 ? Math.exp(-L.damping * t * 0.5) : 1;
      const ot = final && L.overtone > 0 ? (1 + L.overtone * 0.35 * Math.cos((L.a + L.b) * t)) / (1 + L.overtone * 0.35) : 1;
      return { x: amp * decay * ot * Math.sin(L.a * t + phase), y: amp * decay * ot * Math.sin(L.b * t) };
    }

    function renderLissajousLab(c, cx, cy, scale) {
      const L = state.lissajous;
      const amp = state.baseRadiusMM * scale * 0.86;
      const drift = L.drift ? (performance.now() * 0.0006 * state.animSpeed) : 0;
      const phase = L.phaseDeg * DEG + drift;
      const step = L.stepIndex;
      const final = step >= 4;
      const period = TAU / gcd(L.a, L.b);
      const tMax = final && L.damping > 0 ? period * Math.min(40, Math.max(4, Math.ceil(3 / Math.max(0.02, L.damping)))) : period;
      const samples = Math.min(24000, Math.ceil(tMax / period) * 260 * Math.max(L.a, L.b));

      c.save();
      c.translate(cx, cy);
      if (state.guideOpacity > 0.02) {
        c.save();
        c.globalAlpha = state.guideOpacity * 0.55;
        c.strokeStyle = GUIDE_COLOR;
        c.lineWidth = 1;
        c.setLineDash([4, 4]);
        c.beginPath();
        c.moveTo(-amp * 1.15, 0); c.lineTo(amp * 1.15, 0);
        c.moveTo(0, -amp * 1.15); c.lineTo(0, amp * 1.15);
        c.stroke();
        c.setLineDash([]);
        c.beginPath();
        [-amp, amp].forEach(v => { c.moveTo(v, -4); c.lineTo(v, 4); c.moveTo(-4, v); c.lineTo(4, v); });
        c.stroke();
        c.strokeRect(-amp, -amp, amp * 2, amp * 2);
        c.restore();
      }

      const wheelR = Math.max(10, amp * 0.16);
      const topY = -amp - wheelR - 10, leftX = -amp - wheelR - 10;
      const ticks = 8;
      if (L.showWheels && step >= 1) {
        c.save();
        c.strokeStyle = 'rgba(160, 120, 48, 0.8)';
        c.fillStyle = 'rgba(160, 120, 48, 0.8)';
        c.lineWidth = 1.2;
        // horizontal oscillator: a wheel above, its pen projected straight down
        c.beginPath(); c.arc(0, topY, wheelR, 0, TAU); c.stroke();
        c.font = '600 10px Georgia, serif'; c.textAlign = 'left';
        c.fillText(`a = ${L.a}`, wheelR + 4, topY);
        c.save();
        c.globalAlpha = 0.45; c.setLineDash([2, 3]);
        c.beginPath();
        for (let i = 0; i < ticks; i++) {
          const t = period * i / ticks;
          const x = amp * Math.sin(L.a * t + phase);
          c.moveTo(x, topY + wheelR); c.lineTo(x, step >= 3 ? lissajousPoint(L, t, amp, phase, false).y : amp);
        }
        c.stroke();
        c.restore();
        if (step >= 2) {
          c.beginPath(); c.arc(leftX, 0, wheelR, 0, TAU); c.stroke();
          c.textAlign = 'center'; c.fillText(`b = ${L.b}`, leftX, wheelR + 12);
          c.save();
          c.globalAlpha = 0.45; c.setLineDash([2, 3]);
          c.beginPath();
          for (let i = 0; i < ticks; i++) {
            const t = period * i / ticks;
            const y = amp * Math.sin(L.b * t);
            c.moveTo(leftX + wheelR, y); c.lineTo(step >= 3 ? lissajousPoint(L, t, amp, phase, false).x : amp, y);
          }
          c.stroke();
          c.restore();
        }
        c.restore();
      }

      if (step >= 3) {
        c.save();
        c.strokeStyle = state.inkColor;
        c.lineWidth = 1.6;
        c.lineJoin = 'round';
        c.beginPath();
        for (let i = 0; i <= samples; i++) {
          const p = lissajousPoint(L, tMax * i / samples, amp, phase, final);
          if (i === 0) c.moveTo(p.x, p.y); else c.lineTo(p.x, p.y);
        }
        c.stroke();
        c.restore();
      }
      c.restore();
    }
