    /**
     * LISSAJOUS & HARMONOGRAPH LAB
     * x(t) = A·sin(a·t + δ), y(t) = A·sin(b·t). For whole numbers a, b the
     * figure closes after t = 2π / gcd(a, b); damping (harmonograph) traces
     * several periods while the amplitude decays as e^(−γt).
     */
    function lissajousPoint(L, t, amp, phase, final) {
      const decay = final && L.damping > 0 ? Math.exp(-L.damping * t * 0.5) : 1;
      const ot = final && L.overtone > 0 ? (1 + L.overtone * 0.35 * Math.cos((L.a + L.b) * (L.ripple || 1) * t)) / (1 + L.overtone * 0.35) : 1;
      return { x: amp * decay * ot * Math.sin(L.a * t + phase), y: amp * decay * ot * Math.sin(L.b * t) };
    }

    function renderLissajousLab(c, cx, cy, scale) {
      if (fxWanted()) return fxRender(c, cx, cy, scale, false, (rec, k) => renderLissajousLab(rec, 0, 0, k));
      c.save();
      c.translate(cx, cy);
      withLook(c, state.adv.liss, k => drawLissajousLab(c, scale * k));
      c.restore();
    }
    function drawLissajousLab(c, scale) {
      const A = state.adv.liss, wide = A.wide / 100, high = A.high / 100;
      const L = Object.assign({}, state.lissajous, { ripple: A.ripple });
      const amp = state.baseRadiusMM * scale * 0.86;
      const drift = L.drift ? (performance.now() * 0.0006 * state.animSpeed) : 0;
      const phase = L.phaseDeg * DEG + drift;
      const step = L.stepIndex;
      const final = step >= 4;
      const period = TAU / gcd(L.a, L.b);
      const tMax = final && L.damping > 0 ? period * (A.turns || Math.min(40, Math.max(4, Math.ceil(3 / Math.max(0.02, L.damping))))) : period;
      const samples = Math.min(24000, Math.ceil(tMax / period) * 260 * Math.max(L.a, L.b, final && L.overtone > 0 && A.ripple > 1 ? (L.a + L.b) * A.ripple / 4 : 0));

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
        [-1, 1].forEach(v => { c.moveTo(v * amp * wide, -4); c.lineTo(v * amp * wide, 4); c.moveTo(-4, v * amp * high); c.lineTo(4, v * amp * high); });
        c.stroke();
        c.strokeRect(-amp * wide, -amp * high, amp * wide * 2, amp * high * 2);
        c.restore();
      }

      const wheelR = Math.max(10, amp * 0.16);
      const topY = -amp - wheelR - 10, leftX = -amp - wheelR - 10;
      const ticks = A.ticks;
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
          const x = amp * wide * Math.sin(L.a * t + phase);
          c.moveTo(x, topY + wheelR); c.lineTo(x, (step >= 3 ? lissajousPoint(L, t, amp, phase, false).y : amp) * high);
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
            const y = amp * high * Math.sin(L.b * t);
            c.moveTo(leftX + wheelR, y); c.lineTo((step >= 3 ? lissajousPoint(L, t, amp, phase, false).x : amp) * wide, y);
          }
          c.stroke();
          c.restore();
        }
        c.restore();
      }

      if (step >= 3) {
        c.save();
        c.strokeStyle = state.inkColor;
        c.lineWidth = 1.6 * GEN_LOOK.w;
        if (GEN_LOOK.dash) { c.setLineDash(lookDash(1.6)); c.lineCap = 'round'; }
        c.lineJoin = 'round';
        c.beginPath();
        for (let i = 0; i <= samples; i++) {
          const p = lissajousPoint(L, tMax * i / samples, amp, phase, final);
          if (i === 0) c.moveTo(p.x * wide, p.y * high); else c.lineTo(p.x * wide, p.y * high);
        }
        c.stroke();
        c.restore();
      }
    }
