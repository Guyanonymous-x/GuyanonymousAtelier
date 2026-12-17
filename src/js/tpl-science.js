    /**
     * TEMPLATES 25–45: maths, science and technical
     */
    // Positions (0..L) of log-scale lines over `cycles` decades. kind 0 = decade, 1 = whole digit, 2 = subdivision
    function logTicks(cycles, L, startExp) {
      const out = [], dl = L / cycles;
      for (let c = 0; c < cycles; c++) {
        for (let m = 1; m < 10; m++) {
          out.push({ pos: (c + Math.log10(m)) * dl, kind: m === 1 ? 0 : 1, m, val: m * Math.pow(10, c + (startExp || 0)) });
          let st = 0;
          if (dl > 70) st = m < 2 ? 0.05 : (m < 5 ? 0.1 : 0.2);
          else if (dl > 40) st = m < 2 ? 0.1 : (m < 5 ? 0.2 : 0.5);
          else if (dl > 22) st = m < 5 ? 0.5 : 0;
          if (st) for (let f = m + st; f < m + 1 - 1e-9; f += st) out.push({ pos: (c + Math.log10(f)) * dl, kind: 2, m: f });
        }
      }
      out.push({ pos: L, kind: 0, m: 1, val: Math.pow(10, cycles + (startExp || 0)) });
      return out;
    }
    function fmtNum(v) {
      if (v === 0) return '0';
      const a = Math.abs(v);
      if (a >= 1e5 || a < 1e-3) { const e = Math.floor(Math.log10(a)); const m = v / Math.pow(10, e); return `${Math.abs(m - 1) < 1e-9 ? '' : +m.toFixed(2) + '×'}10^${e}`; }
      return String(+v.toPrecision(4));
    }

    defTemplate(25, 'polar', 'Polar coordinate paper', 'Maths, science & technical',
      'Concentric circles crossed by radial lines that mark angles: for plotting r and θ.',
      [pLen('ring', 'Ring spacing', 5, 1, 40), pInt('every', 'Heavy ring every', 5, 0, 20), pDeg('step', 'Angle between radial lines', 5, 1, 90, 0.5), pDeg('majorStep', 'Heavy radial line every', 30, 1, 180, 1),
        pSel('zero', 'Zero angle at', 'east', [['east', 'Right (maths)'], ['north', 'Top (compass)']]), pSel('dir', 'Angles increase', 'ccw', [['ccw', 'Anticlockwise'], ['cw', 'Clockwise']]),
        pBool('angleLabels', 'Angle labels', true), pSel('angleUnit', 'Angle labels in', 'deg', [['deg', 'Degrees'], ['rad', 'Radians (π)']]), pBool('ringLabels', 'Ring labels', true),
        pNum('ringValue', 'Value per heavy ring', 1, 0.01, 1000, 0.01), pW('w', 'Line weight', 0.13), pW('wMajor', 'Heavy line weight', 0.3), pLen('inner', 'Start radial lines at radius', 5, 0, 100)],
      (g, P, A) => {
        const cx = A.x + A.w / 2, cy = A.y + A.h / 2, R = Math.min(A.w, A.h) / 2 - (P.angleLabels ? 7 : 1);
        const n = Math.floor(R / P.ring + 1e-6), Rr = n * P.ring;
        const minorC = [], majorC = [];
        for (let i = 1; i <= n; i++) ((P.every && i % P.every === 0) || i === n ? majorC : minorC).push([cx, cy, i * P.ring]);
        g.layer('Rings', () => { g.circles(minorC, { c: P.ink, w: P.w }); g.circles(majorC, { c: P.ink2, w: P.wMajor }); });
        const toScreen = deg => { const s = P.dir === 'ccw' ? -1 : 1; const base = P.zero === 'east' ? 0 : -90; return (base + s * deg) * DEG; };
        const minorL = [], majorL = [];
        const count = Math.round(360 / P.step);
        for (let i = 0; i < count; i++) {
          const deg = i * P.step, a = toScreen(deg), isMaj = Math.abs(deg / P.majorStep - Math.round(deg / P.majorStep)) < 1e-6;
          const r0 = isMaj ? 0 : Math.min(P.inner, Rr);
          (isMaj ? majorL : minorL).push([cx + r0 * Math.cos(a), cy + r0 * Math.sin(a), cx + Rr * Math.cos(a), cy + Rr * Math.sin(a)]);
        }
        g.layer('Radial lines', () => { g.lines(minorL, { c: P.ink, w: P.w }); g.lines(majorL, { c: P.ink2, w: P.wMajor }); });
        if (P.angleLabels) g.layer('Angle labels', () => {
          for (let deg = 0; deg < 360 - 1e-6; deg += P.majorStep) {
            const a = toScreen(deg);
            let t = `${+deg.toFixed(1)}°`;
            if (P.angleUnit === 'rad') { const fr = deg / 180; const den = [1, 2, 3, 4, 6, 12].find(d => Math.abs(fr * d - Math.round(fr * d)) < 1e-6); t = den ? (Math.round(fr * den) === 0 ? '0' : `${Math.round(fr * den) === 1 ? '' : Math.round(fr * den)}π${den > 1 ? '/' + den : ''}`) : (deg * DEG).toFixed(2); }
            g.text(t, cx + (Rr + 3.5) * Math.cos(a), cy + (Rr + 3.5) * Math.sin(a), { size: 2.4, align: 'center', base: 'middle', c: P.ink2 });
          }
        });
        if (P.ringLabels && P.every) g.layer('Ring labels', () => majorC.forEach((q, i) => g.text(fmtNum(P.ringValue * (q[2] / (P.ring * P.every))), cx + q[2] + 0.5, cy + 2.6, { size: 2, c: P.ink2 })));
        return `${n} rings of ${fmtLen(P.ring, P)}, radial lines every ${P.step}° (${count} lines), heavy every ${P.majorStep}°.`;
      });

    function drawLogPaper(g, P, A, cx, cy) {
      // cx, cy: number of decades on x and y (0 = linear axis)
      const B = { x: A.x + 9, y: A.y + 2, w: A.w - 11, h: A.h - 9 };
      const segs = [[], [], []];
      const linear = (n, L) => { const out = []; for (let i = 0; i <= n; i++) out.push({ pos: i * L / n, kind: i % P.linEvery === 0 ? 0 : 2 }); return out; };
      const xt = cx ? logTicks(cx, B.w, P.xStart) : linear(P.linDiv, B.w);
      const yt = cy ? logTicks(cy, B.h, P.yStart) : linear(P.linDiv, B.h);
      xt.forEach(t => segs[t.kind].push([B.x + t.pos, B.y, B.x + t.pos, B.y + B.h]));
      yt.forEach(t => segs[t.kind].push([B.x, B.y + B.h - t.pos, B.x + B.w, B.y + B.h - t.pos]));
      g.layer('Fine lines', () => g.lines(segs[2], { c: P.ink, w: P.w1 }));
      g.layer('Digit lines', () => g.lines(segs[1], { c: P.ink, w: P.w2 }));
      g.layer('Decade lines', () => g.lines(segs[0], { c: P.ink2, w: P.w3 }));
      g.rect(B.x, B.y, B.w, B.h, { c: P.ink2, w: P.w3 });
      g.layer('Labels', () => {
        const lab = (t, isLog) => (isLog ? (t.val != null ? (P.labelMode === 'digits' ? String(t.m === 1 && t.kind === 0 ? 1 : t.m) : fmtNum(t.val)) : null) : null);
        xt.forEach(t => { if (cx && t.kind <= 1) { const s = P.labelMode === 'digits' ? String(Math.round(t.m)) : (t.kind === 0 ? fmtNum(t.val) : (B.w / cx > 35 ? String(Math.round(t.m)) : '')); if (s) g.text(s, B.x + t.pos, B.y + B.h + 3.4, { size: 2.1, align: 'center', c: P.ink2 }); } });
        yt.forEach(t => { if (cy && t.kind <= 1) { const s = P.labelMode === 'digits' ? String(Math.round(t.m)) : (t.kind === 0 ? fmtNum(t.val) : (B.h / cy > 35 ? String(Math.round(t.m)) : '')); if (s) g.text(s, B.x - 1.2, B.y + B.h - t.pos, { size: 2.1, align: 'right', base: 'middle', c: P.ink2 }); } });
      });
      return B;
    }
    const LOG_COMMON = [pW('w1', 'Fine line weight', 0.08), pW('w2', 'Digit line weight', 0.16), pW('w3', 'Decade line weight', 0.35),
      pSel('labelMode', 'Labels', 'values', [['values', 'Values (powers of ten)'], ['digits', 'Digits 1–9 only']])];

    defTemplate(26, 'semi-log', 'Semi-log paper', 'Maths, science & technical',
      'One axis logarithmic (each decade is the same length), the other linear: exponential growth plots as a straight line.',
      [pSel('logAxis', 'Logarithmic axis', 'y', [['y', 'Vertical'], ['x', 'Horizontal']]), pInt('cycles', 'Decades (cycles)', 3, 1, 8), pInt('start', 'First decade starts at 10^', 0, -12, 12),
        pInt('linDiv', 'Linear axis divisions', 50, 2, 400), pInt('linEvery', 'Heavy linear line every', 5, 1, 50)].concat(LOG_COMMON),
      (g, P, A) => {
        P.xStart = P.start; P.yStart = P.start;
        drawLogPaper(g, P, A, P.logAxis === 'x' ? P.cycles : 0, P.logAxis === 'y' ? P.cycles : 0);
        return `${P.cycles}-cycle semi-log: ${fmtNum(Math.pow(10, P.start))} to ${fmtNum(Math.pow(10, P.start + P.cycles))}; each decade ${fmtLen((P.logAxis === 'y' ? A.h - 9 : A.w - 11) / P.cycles, P)}.`;
      }, { page: { ink: '#e8a08a', ink2: '#b4462e' } });

    defTemplate(27, 'log-log', 'Log-log paper', 'Maths, science & technical',
      'Both axes logarithmic: power laws y = a·x^n plot as straight lines with slope n.',
      [pInt('cx', 'Horizontal decades', 3, 1, 8), pInt('cy', 'Vertical decades', 3, 1, 8), pInt('xStart', 'Horizontal starts at 10^', 0, -12, 12), pInt('yStart', 'Vertical starts at 10^', 0, -12, 12)].concat(LOG_COMMON),
      (g, P, A) => {
        P.linDiv = 10; P.linEvery = 1;
        const B = drawLogPaper(g, P, A, P.cx, P.cy);
        return `${P.cx} × ${P.cy} cycles; decade ${fmtLen(B.w / P.cx, P)} wide and ${fmtLen(B.h / P.cy, P)} tall (equal decades give true slopes when these match).`;
      }, { page: { ink: '#9cc49a', ink2: '#3e7a3c' } });

    defTemplate(28, 'probability', 'Normal probability paper', 'Maths, science & technical',
      'The probability axis is stretched so that normally distributed data plot as a straight line (cumulative percentages against values).',
      [pSel('valueAxis', 'Value axis', 'linear', [['linear', 'Linear (normal)'], ['log', 'Logarithmic (log-normal)']]), pInt('cycles', 'Decades on a log value axis', 3, 1, 6), pInt('linDiv', 'Value axis divisions', 40, 4, 200), pInt('linEvery', 'Heavy value line every', 5, 1, 50),
        pSel('probAxis', 'Probability axis', 'x', [['x', 'Horizontal'], ['y', 'Vertical']]), pSel('range', 'Probability range', 'wide', [['wide', '0.01% to 99.99%'], ['mid', '0.1% to 99.9%'], ['narrow', '1% to 99%']]),
        pW('w1', 'Fine line weight', 0.1), pW('w3', 'Heavy line weight', 0.32)],
      (g, P, A) => {
        const B = { x: A.x + 10, y: A.y + 2, w: A.w - 12, h: A.h - 10 };
        const all = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 15, 20, 30, 40, 50, 60, 70, 80, 85, 90, 95, 98, 99, 99.5, 99.8, 99.9, 99.95, 99.98, 99.99];
        const lo = P.range === 'wide' ? 0.01 : (P.range === 'mid' ? 0.1 : 1), hi = 100 - lo;
        const ps = all.filter(p => p >= lo - 1e-9 && p <= hi + 1e-9);
        const zmin = normInv(lo / 100), zmax = normInv(hi / 100);
        const horiz = P.probAxis === 'x', Lp = horiz ? B.w : B.h, Lv = horiz ? B.h : B.w;
        const posP = p => (normInv(p / 100) - zmin) / (zmax - zmin) * Lp;
        const fine = [], heavy = [];
        ps.forEach(p => { const s = posP(p), isH = [1, 10, 50, 90, 99].includes(p); const sg = horiz ? [B.x + s, B.y, B.x + s, B.y + B.h] : [B.x, B.y + B.h - s, B.x + B.w, B.y + B.h - s]; (isH ? heavy : fine).push(sg); });
        const vt = P.valueAxis === 'log' ? logTicks(P.cycles, Lv, 0) : Array.from({ length: P.linDiv + 1 }, (_, i) => ({ pos: i * Lv / P.linDiv, kind: i % P.linEvery ? 2 : 0 }));
        vt.forEach(t => { const sg = horiz ? [B.x, B.y + B.h - t.pos, B.x + B.w, B.y + B.h - t.pos] : [B.x + t.pos, B.y, B.x + t.pos, B.y + B.h]; (t.kind === 0 ? heavy : fine).push(sg); });
        g.layer('Fine lines', () => g.lines(fine, { c: P.ink, w: P.w1 }));
        g.layer('Heavy lines', () => g.lines(heavy, { c: P.ink2, w: P.w3 }));
        g.rect(B.x, B.y, B.w, B.h, { c: P.ink2, w: P.w3 });
        g.layer('Labels', () => {
          ps.forEach(p => { const s = posP(p); if (horiz) g.text(String(p), B.x + s, B.y + B.h + 3.4, { size: 1.9, align: 'center', c: P.ink2 }); else g.text(String(p), B.x - 1, B.y + B.h - s, { size: 1.9, align: 'right', base: 'middle', c: P.ink2 }); });
          const t = 'Cumulative percentage (%)';
          if (horiz) g.text(t, B.x + B.w / 2, B.y + B.h + 7.2, { size: 2.4, align: 'center', c: P.ink2 }); else g.text(t, B.x - 8.5, B.y + B.h / 2, { size: 2.4, align: 'center', rot: -90, c: P.ink2 });
        });
        return `Probability axis spans z = ${zmin.toFixed(2)} to ${zmax.toFixed(2)} standard deviations; the 50% line is the mean and 15.9% / 84.1% mark ±1σ.`;
      }, { page: { orient: 'landscape', ink: '#b2a6d6', ink2: '#5a4a96' } });

    defTemplate(29, 'ternary', 'Ternary (triangular coordinate) paper', 'Maths, science & technical',
      'An equilateral triangle for plotting mixtures of three parts that add up to 100% (soils, alloys, glazes, colour mixes).',
      [pInt('div', 'Divisions per side', 10, 2, 100), pInt('every', 'Heavy line every', 5, 0, 50), pText('aName', 'Top corner', 'A'), pText('bName', 'Bottom left corner', 'B'), pText('cName', 'Bottom right corner', 'C'),
        pBool('labels', 'Percentage labels', true), pW('w', 'Line weight', 0.12), pW('wMajor', 'Heavy line weight', 0.3), pBool('arrows', 'Direction notes', true)],
      (g, P, A) => {
        const side = Math.min(A.w - 24, (A.h - 22) / (SQRT3 / 2));
        const h = side * SQRT3 / 2, x0 = A.x + (A.w - side) / 2, y0 = A.y + (A.h - h) / 2 + 4;
        const T = [x0 + side / 2, y0], L = [x0, y0 + h], Rr = [x0 + side, y0 + h];
        const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
        const minor = [], major = [];
        for (let i = 1; i < P.div; i++) {
          const t = i / P.div, isM = P.every && i % P.every === 0;
          const segs = [[...lerp(L, T, t), ...lerp(Rr, T, t)], [...lerp(T, L, t), ...lerp(Rr, L, t)], [...lerp(T, Rr, t), ...lerp(L, Rr, t)]];
          (isM ? major : minor).push(...segs);
        }
        g.layer('Grid', () => { g.lines(minor, { c: P.ink, w: P.w }); g.lines(major, { c: P.ink2, w: P.wMajor }); });
        g.poly([T, L, Rr], { c: P.ink2, w: P.wMajor * 1.5, join: 'round' }, true);
        g.layer('Labels', () => {
          g.text(P.aName, T[0], T[1] - 3, { size: 4, bold: true, align: 'center' });
          g.text(P.bName, L[0] - 2, L[1] + 4.5, { size: 4, bold: true, align: 'right' });
          g.text(P.cName, Rr[0] + 2, Rr[1] + 4.5, { size: 4, bold: true });
          if (P.labels) {
            const st = P.every || 1;
            for (let i = st; i < P.div; i += st) {
              const v = Math.round(i / P.div * 100);
              const pa = lerp(L, T, i / P.div); g.text(String(v), pa[0] - 1.5, pa[1], { size: 2.2, align: 'right', base: 'middle', c: P.ink2 });
              const pc = lerp(Rr, L, i / P.div); g.text(String(v), pc[0], pc[1] + 3.5, { size: 2.2, align: 'center', c: P.ink2 });
              const pb = lerp(T, Rr, i / P.div); g.text(String(v), pb[0] + 1.5, pb[1], { size: 2.2, base: 'middle', c: P.ink2 });
            }
          }
          if (P.arrows) g.text(`% ${P.aName} rises toward the top; % ${P.bName} toward bottom left; % ${P.cName} toward bottom right`, A.x + A.w / 2, y0 + h + 10, { size: 2.3, align: 'center', italic: true, c: P.ink2 });
        });
        return `Triangle side ${fmtLen(side, P)}, ${P.div} divisions of ${+(100 / P.div).toFixed(2)}% each.`;
      }, { page: { orient: 'landscape' } });

    defTemplate(30, 'smith-chart', 'Smith chart', 'Maths, science & technical',
      'The reflection-coefficient plane with circles of constant normalised resistance and arcs of constant reactance, for radio-frequency impedance matching.',
      [pSel('detail', 'Detail', 'standard', [['basic', 'Basic'], ['standard', 'Standard'], ['fine', 'Fine']]), pBool('admittance', 'Overlay the admittance chart', false), pBool('angleScale', 'Reflection angle scale', true),
        pBool('wavelength', 'Wavelengths toward generator scale', true), pW('w', 'Line weight', 0.12), pW('wMajor', 'Main circle weight', 0.4), pCol('admCol', 'Admittance colour', '#c46b6b')],
      (g, P, A) => {
        const pad = (P.angleScale ? 7 : 1) + (P.wavelength ? 6 : 0);
        const R = Math.min(A.w, A.h) / 2 - pad, cx = A.x + A.w / 2, cy = A.y + A.h / 2;
        const vals = P.detail === 'basic' ? [0.2, 0.5, 1, 2, 5] : (P.detail === 'standard' ? [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1, 1.5, 2, 3, 4, 5, 10, 20] : [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.2, 1.4, 1.6, 1.8, 2, 2.5, 3, 4, 5, 7, 10, 20, 50]);
        const labels = [0.2, 0.5, 1, 2, 5];
        const drawFamily = (sign, col) => {
          g.clipCircle(cx, cy, R, () => {
            const rc = vals.map(r => [cx + sign * R * r / (1 + r), cy, R / (1 + r)]);
            g.circles(rc, { c: col, w: P.w });
            const xc = [];
            vals.forEach(x => { [-1, 1].forEach(s => xc.push([cx + sign * R, cy + s * R / x, R / x])); });
            g.circles(xc, { c: col, w: P.w });
            g.line(cx - R, cy, cx + R, cy, { c: col, w: P.w * 1.5 });
          });
        };
        g.layer('Impedance', () => drawFamily(1, P.ink));
        if (P.admittance) g.layer('Admittance', () => drawFamily(-1, P.admCol));
        g.circle(cx, cy, R, { c: P.ink2, w: P.wMajor });
        g.layer('Labels', () => {
          labels.forEach(r => g.text(String(r), cx + R * (r - 1) / (r + 1) + 0.6, cy - 0.8, { size: 2, c: P.ink2 }));
          labels.forEach(x => [-1, 1].forEach(s => {
            const gr = [(x * x - 1) / (x * x + 1), 2 * x / (x * x + 1)]; // Γ for z = j·x
            const px = cx + R * gr[0], py = cy - s * R * gr[1];
            g.text(`${s > 0 ? '+' : '−'}j${x}`, px + (px - cx) / R * 3, py + (py - cy) / R * 3, { size: 2, align: 'center', base: 'middle', c: P.ink2 });
          }));
        });
        if (P.angleScale) g.layer('Angle scale', () => {
          const segs = [];
          for (let d = 0; d < 360; d += 2) { const a = -d * DEG, t = d % 10 === 0 ? 2 : 1; segs.push([cx + R * Math.cos(a), cy + R * Math.sin(a), cx + (R + t) * Math.cos(a), cy + (R + t) * Math.sin(a)]); }
          g.lines(segs, { c: P.ink2, w: 0.12 });
          for (let d = 0; d < 360; d += 30) { const a = -d * DEG, lab = d > 180 ? d - 360 : d; g.text(`${lab}°`, cx + (R + 4.5) * Math.cos(a), cy + (R + 4.5) * Math.sin(a), { size: 2, align: 'center', base: 'middle', c: P.ink2 }); }
        });
        if (P.wavelength) g.layer('Wavelength scale', () => {
          const Rw = R + (P.angleScale ? 7 : 1), segs = [];
          g.circle(cx, cy, Rw, { c: P.ink2, w: 0.15 });
          for (let i = 0; i < 100; i++) { const a = Math.PI + i / 100 * TAU, t = i % 10 === 0 ? 1.6 : 0.8; segs.push([cx + Rw * Math.cos(a), cy + Rw * Math.sin(a), cx + (Rw + t) * Math.cos(a), cy + (Rw + t) * Math.sin(a)]); }
          g.lines(segs, { c: P.ink2, w: 0.1 });
          for (let i = 0; i < 50; i += 5) { const a = Math.PI + i / 50 * TAU; g.text((i / 100).toFixed(2), cx + (Rw + 3.6) * Math.cos(a), cy + (Rw + 3.6) * Math.sin(a), { size: 1.7, align: 'center', base: 'middle', c: P.ink2 }); }
          g.text('WAVELENGTHS TOWARD GENERATOR →', cx, cy - Rw - 3, { size: 2, align: 'center', c: P.ink2 });
        });
        return `Chart radius ${fmtLen(R, P)} = |Γ| of 1. Resistance circles centre (r/(1+r), 0), radius 1/(1+r); reactance arcs centre (1, ±1/x), radius 1/x.`;
      }, { page: { ink: '#7f9fc0', ink2: '#2f4f7f' } });

    defTemplate(31, 'nomograph', 'Nomograph paper', 'Maths, science & technical',
      'Parallel scales for solving a sum or a product with a straightedge: lay a ruler across two values and read the answer on the middle scale.',
      [pSel('kind', 'Type', 'product', [['product', 'Product C = A × B (log scales)'], ['sum', 'Sum C = A + B (linear scales)'], ['blank', 'Blank parallel scales']]),
        pInt('cycles', 'Product: decades on A and B', 2, 1, 4), pNum('sumMax', 'Sum: A and B run from 0 to', 100, 1, 10000, 1), pInt('nScales', 'Blank: number of scales', 3, 2, 8), pInt('ticks', 'Blank: ticks per scale', 50, 5, 200),
        pText('aName', 'Left scale name', 'A'), pText('bName', 'Right scale name', 'B'), pText('cName', 'Middle scale name', 'C'), pW('w', 'Scale weight', 0.35)],
      (g, P, A) => {
        const top = A.y + 10, bot = A.y + A.h - 8, L = bot - top;
        const tick = (x, y, len, lab, side) => { g.line(x, y, x + side * len, y, { c: P.ink2, w: 0.15 }); if (lab != null) g.text(lab, x + side * (len + 0.8), y, { size: 2, base: 'middle', align: side > 0 ? 'left' : 'right', c: P.textCol }); };
        if (P.kind === 'blank') {
          const n = P.nScales;
          for (let i = 0; i < n; i++) {
            const x = A.x + 15 + i * (A.w - 30) / (n - 1);
            g.line(x, top, x, bot, { c: P.ink2, w: P.w });
            for (let t = 0; t <= P.ticks; t++) tick(x, bot - t * L / P.ticks, t % 10 === 0 ? 3 : (t % 5 === 0 ? 2 : 1), null, 1);
            g.text(String.fromCharCode(65 + i), x, top - 3, { size: 3.5, bold: true, align: 'center' });
          }
          return `${n} blank parallel scales, ${fmtLen(L, P)} long, ${P.ticks} divisions each.`;
        }
        const xa = A.x + 20, xb = A.x + A.w - 20, xc = (xa + xb) / 2;
        [[xa, P.aName], [xb, P.bName], [xc, P.cName]].forEach(([x, nm]) => { g.line(x, top, x, bot, { c: P.ink2, w: P.w }); g.text(nm, x, top - 3.5, { size: 3.5, bold: true, align: 'center' }); });
        if (P.kind === 'product') {
          const n = P.cycles;
          logTicks(n, L, 0).forEach(t => {
            const y = bot - t.pos, len = t.kind === 0 ? 3 : (t.kind === 1 ? 2 : 1), lab = t.kind <= 1 ? fmtNum(t.m * Math.pow(10, Math.floor((t.pos + 1e-6) / (L / n)))) : null;
            tick(xa, y, len, lab, -1); tick(xb, y, len, lab, 1);
          });
          logTicks(2 * n, L, 0).forEach(t => { const y = bot - t.pos, len = t.kind === 0 ? 3 : (t.kind === 1 ? 2 : 1); tick(xc, y, len, t.kind === 0 || (t.kind === 1 && L / (2 * n) > 30) ? fmtNum(t.m * Math.pow(10, Math.floor((t.pos + 1e-6) / (L / (2 * n))))) : null, 1); });
          return `A and B: 1 to ${fmtNum(Math.pow(10, n))} on log scales of modulus ${fmtLen(L / n, P)} per decade; C (halfway, half the modulus) reads 1 to ${fmtNum(Math.pow(10, 2 * n))}.`;
        }
        const M = P.sumMax, step = Math.pow(10, Math.floor(Math.log10(M / 10)));
        for (let v = 0; v <= M + 1e-9; v += step / 2) { const y = bot - v / M * L, maj = Math.abs(v / step - Math.round(v / step)) < 1e-6; tick(xa, y, maj ? 2.5 : 1.2, maj ? fmtNum(v) : null, -1); tick(xb, y, maj ? 2.5 : 1.2, maj ? fmtNum(v) : null, 1); }
        for (let v = 0; v <= 2 * M + 1e-9; v += step) { const y = bot - v / (2 * M) * L, maj = Math.abs(v / (2 * step) - Math.round(v / (2 * step))) < 1e-6; tick(xc, y, maj ? 2.5 : 1.2, maj ? fmtNum(v) : null, 1); }
        return `A and B run 0–${M} over ${fmtLen(L, P)}; C runs 0–${2 * M} at half the modulus, on the line halfway between.`;
      });

    defTemplate(32, 'schematic', 'Circuit / schematic paper', 'Maths, science & technical',
      'A fine grid (0.1 in to match component leads) with a drawing border, zone references and a title block.',
      [pLen('cell', 'Grid pitch', 2.54, 1, 10), pSel('style', 'Grid style', 'dots', [['dots', 'Dots'], ['lines', 'Lines']]), pInt('every', 'Heavy every (lines)', 10, 0, 20), pBool('zones', 'Zone letters and numbers', true),
        pInt('zonesX', 'Zones across', 6, 1, 20), pInt('zonesY', 'Zones down', 4, 1, 20), pBool('titleBlock', 'Title block', true),
        pText('company', 'Title block: organisation', ''), pText('drawn', 'Title block: drawn by', ''), pNum('dotD', 'Dot diameter', 0.35, 0.1, 2, 0.05, 'mm')],
      (g, P, A) => {
        const zb = P.zones ? 5 : 0;
        g.rect(A.x, A.y, A.w, A.h, { c: P.ink2, w: 0.5 });
        const I = { x: A.x + zb, y: A.y + zb, w: A.w - 2 * zb, h: A.h - 2 * zb };
        if (P.zones) g.layer('Zones', () => {
          g.rect(I.x, I.y, I.w, I.h, { c: P.ink2, w: 0.35 });
          const zx = I.w / P.zonesX, zy = I.h / P.zonesY, segs = [];
          for (let i = 0; i < P.zonesX; i++) { const x = I.x + (i + 0.5) * zx; g.text(String(i + 1), x, A.y + zb / 2, { size: 2.5, align: 'center', base: 'middle' }); g.text(String(i + 1), x, A.y + A.h - zb / 2, { size: 2.5, align: 'center', base: 'middle' }); if (i) segs.push([I.x + i * zx, A.y, I.x + i * zx, I.y], [I.x + i * zx, I.y + I.h, I.x + i * zx, A.y + A.h]); }
          for (let j = 0; j < P.zonesY; j++) { const y = I.y + (j + 0.5) * zy, t = String.fromCharCode(65 + (P.zonesY - 1 - j) % 26); g.text(t, A.x + zb / 2, y, { size: 2.5, align: 'center', base: 'middle' }); g.text(t, A.x + A.w - zb / 2, y, { size: 2.5, align: 'center', base: 'middle' }); if (j) segs.push([A.x, I.y + j * zy, I.x, I.y + j * zy], [I.x + I.w, I.y + j * zy, A.x + A.w, I.y + j * zy]); }
          g.lines(segs, { c: P.ink2, w: 0.25 });
        });
        const tbW = Math.min(110, I.w * 0.6), tbH = 26;
        const G = { x: I.x + 2, y: I.y + 2, w: I.w - 4, h: I.h - 4 };
        let r;
        if (P.style === 'dots') r = g.dotGrid(G, P.cell, P.cell, P.dotD / 2, P.ink);
        else r = g.grid(G, P.cell, P.cell, { minor: { c: P.ink, w: 0.08 }, major: { c: P.ink, w: 0.18 }, every: P.every });
        if (P.titleBlock) g.layer('Title block', () => {
          const x = I.x + I.w - tbW, y = I.y + I.h - tbH;
          g.rect(x, y, tbW, tbH, { c: P.ink2, w: 0.4 }, P.fillPaper ? P.paper : '#ffffff');
          const rowsH = [8, 6, 6, 6];
          let yy = y;
          rowsH.forEach((hh, i) => { if (i) g.hline(x, x + tbW, yy, { c: P.ink2, w: 0.25 }); yy += hh; });
          g.text('TITLE', x + 1.2, y + 2.4, { size: 1.8, c: P.ink2 }); if (P.company) g.text(P.company, x + tbW - 1.2, y + 2.4, { size: 1.8, align: 'right', c: P.ink2 });
          const cells = [['DRAWN BY', 0.4, P.drawn], ['DATE', 0.3], ['REV', 0.3]], cells2 = [['SIZE', 0.2, P.page], ['DOCUMENT NUMBER', 0.55], ['SHEET', 0.25, '   OF']], cells3 = [['CHECKED', 0.5], ['APPROVED', 0.5]];
          [[cells, y + 8], [cells2, y + 14], [cells3, y + 20]].forEach(([row, ry]) => {
            let cx = x;
            row.forEach(([lab, f, val], i) => { if (i) g.vline(cx, ry, ry + 6, { c: P.ink2, w: 0.25 }); g.text(lab, cx + 1, ry + 2, { size: 1.6, c: P.ink2 }); if (val) g.text(val, cx + 1, ry + 5, { size: 2.2 }); cx += tbW * f; });
          });
        });
        return `Grid pitch ${fmtLen(P.cell, P)} (${(IN_MM / P.cell).toFixed(1)} per inch); ${r.nx} × ${r.ny} cells.`;
      }, { page: { orient: 'landscape', ink: '#9fb7cf', ink2: '#2d4a6b', mt: 8, mb: 8, ml: 8, mr: 8 } });

    const ARCH_SCALES = [
      ['1/16', '1/16 in = 1 ft (1:192)', IN_MM / 16, 'ft'], ['1/8', '1/8 in = 1 ft (1:96)', IN_MM / 8, 'ft'], ['3/16', '3/16 in = 1 ft (1:64)', IN_MM * 3 / 16, 'ft'],
      ['1/4', '1/4 in = 1 ft (1:48)', IN_MM / 4, 'ft'], ['3/8', '3/8 in = 1 ft (1:32)', IN_MM * 3 / 8, 'ft'], ['1/2', '1/2 in = 1 ft (1:24)', IN_MM / 2, 'ft'],
      ['3/4', '3/4 in = 1 ft (1:16)', IN_MM * 3 / 4, 'ft'], ['1', '1 in = 1 ft (1:12)', IN_MM, 'ft'],
      ['1:20', '1:20 (metric)', 1000 / 20, 'm'], ['1:50', '1:50 (metric)', 1000 / 50, 'm'], ['1:100', '1:100 (metric)', 1000 / 100, 'm'], ['1:200', '1:200 (metric)', 1000 / 200, 'm']
    ];
    defTemplate(33, 'arch-scale', 'Architectural scale paper', 'Maths, science & technical',
      'A grid tied to a drawing scale (for example ¼ in = 1 ft): every square is a real foot or metre, with a graphic scale bar.',
      [pSel('scale', 'Drawing scale', '1/4', ARCH_SCALES.map(s => [s[0], s[1]])), pInt('sub', 'Divisions per real unit', 1, 1, 12), pInt('every', 'Heavy line every (real units)', 5, 1, 20),
        pBool('dims', 'Number the edges in real units', true), pBool('scaleBar', 'Graphic scale bar', true), pW('w', 'Line weight', 0.12), pW('wMajor', 'Heavy line weight', 0.3)],
      (g, P, A) => {
        const sc = ARCH_SCALES.find(s => s[0] === P.scale) || ARCH_SCALES[3];
        const unit = sc[2], d = unit / P.sub;
        const B = { x: A.x + (P.dims ? 7 : 0), y: A.y + (P.dims ? 5 : 0), w: A.w - (P.dims ? 7 : 0), h: A.h - (P.dims ? 5 : 0) - (P.scaleBar ? 12 : 0) };
        const r = g.grid(B, d, d, { minor: { c: P.ink, w: P.w }, major: { c: P.ink2, w: P.wMajor }, every: P.sub * P.every, align: 'start' });
        const lab = v => (sc[3] === 'ft' ? `${v}'` : `${v} m`);
        if (P.dims) g.layer('Dimensions', () => {
          for (let i = 0; i <= r.nx; i += P.sub * P.every) g.text(lab(i / P.sub), r.x0 + i * d, r.y0 - 1.5, { size: 2, align: 'center', c: P.ink2 });
          for (let j = 0; j <= r.ny; j += P.sub * P.every) g.text(lab(j / P.sub), r.x0 - 1.2, r.y0 + j * d, { size: 2, align: 'right', base: 'middle', c: P.ink2 });
        });
        if (P.scaleBar) g.layer('Scale bar', () => {
          const y = B.y + B.h + 5, n = sc[3] === 'ft' ? 10 : 5, step = sc[3] === 'ft' ? 1 : 1;
          for (let i = 0; i < n; i++) g.rect(B.x + i * unit * step, y, unit * step, 2, { c: '#222222', w: 0.15 }, i % 2 ? '#ffffff' : '#222222');
          for (let i = 0; i <= n; i += (n > 5 ? 2 : 1)) g.text(lab(i * step), B.x + i * unit * step, y + 5.5, { size: 2, align: 'center', c: '#222222' });
          g.text(`SCALE ${sc[1]}`, B.x + n * unit * step + 4, y + 2, { size: 2.4, base: 'middle', bold: true, c: '#222222' });
        });
        const real = (r.nx / P.sub), realY = r.ny / P.sub;
        return `${sc[1]}: one real ${sc[3] === 'ft' ? 'foot' : 'metre'} = ${fmtLen(unit, P)}. The grid covers ${+real.toFixed(2)} × ${+realY.toFixed(2)} ${sc[3]}.`;
      }, { page: { page: 'Tabloid', orient: 'landscape', units: 'in' } });

    defTemplate(34, 'lab-notebook', 'Lab notebook page', 'Maths, science & technical',
      'A numbered grid page with fields for project, date, signature and witness, as used for records of research.',
      [pInt('startPage', 'First page number', 1, 1, 9999), pLen('cell', 'Grid square', 5, 2, 10), pBool('lines', 'Grid as lines (off = dots)', true), pText('project', 'Project', ''), pBool('continued', 'Continued from / to fields', true)],
      (g, P, A, i, ctx) => {
        const pageNo = P.startPage + (ctx ? ctx.pageIdx : 0);
        g.layer('Fields', () => {
          g.box(A.x + A.w - 26, A.y, 26, 10, 'PAGE No.', { size: 2.2 });
          g.text(String(pageNo), A.x + A.w - 13, A.y + 8.3, { size: 4.2, bold: true, align: 'center' });
          g.field(A.x, A.y + 4.5, A.w - 32, 'Project:  ' + (P.project || ''), { size: 3 });
          if (P.continued) { g.field(A.x, A.y + 10, (A.w - 32) * 0.48, 'Continued from page', { size: 2.6 }); }
        });
        const fy = A.y + A.h - 22;
        const G = { x: A.x, y: A.y + 14, w: A.w, h: fy - A.y - 16 };
        const r = P.lines ? g.grid(G, P.cell, P.cell, { minor: { c: P.ink, w: 0.12 }, every: 0, border: true, major: { c: P.ink, w: 0.12 } }) : g.dotGrid(G, P.cell, P.cell, 0.25, P.ink);
        g.layer('Signatures', () => {
          if (P.continued) g.field(A.x + A.w * 0.55, fy + 2, A.w * 0.45, 'Continued to page', { size: 2.6 });
          g.field(A.x, fy + 9, A.w * 0.62, 'Signature', { size: 2.8 }); g.field(A.x + A.w * 0.66, fy + 9, A.w * 0.34, 'Date', { size: 2.8 });
          g.field(A.x, fy + 17, A.w * 0.62, 'Witnessed & understood by', { size: 2.8 }); g.field(A.x + A.w * 0.66, fy + 17, A.w * 0.34, 'Date', { size: 2.8 });
        });
        return `Page ${pageNo}; ${r.nx} × ${r.ny} grid of ${fmtLen(P.cell, P)}. Set "Pages in the PDF" to print a numbered run.`;
      }, { page: { page: 'Letter', ink: '#9cc0d8', ink2: '#2c5a80', footer: false } });

    defTemplate(35, 'field-book', 'Field / survey notebook page', 'Maths, science & technical',
      'Columns for readings on one side, a grid with a centre line for sketches on the other, as in surveyors’ level books.',
      [pSel('layout', 'Layout', 'colsLeft', [['colsLeft', 'Columns left, grid right'], ['gridLeft', 'Grid left, columns right'], ['cols', 'Columns only'], ['grid', 'Grid only']]),
        pText('cols', 'Column headings (comma separated)', 'STA., B.S., H.I., F.S., ELEV., REMARKS'), pLen('row', 'Row height', 6.35, 3, 15), pLen('cell', 'Grid square', 6.35 / 2, 1, 15),
        pBool('centre', 'Red centre line on the grid', true), pNum('split', 'Columns share of width', 50, 20, 80, 1, '%')],
      (g, P, A) => {
        const cols = String(P.cols).split(',').map(s => s.trim()).filter(Boolean);
        const hasC = P.layout !== 'grid', hasG = P.layout !== 'cols';
        const wC = hasC && hasG ? A.w * P.split / 100 - 2 : A.w;
        const xC = P.layout === 'gridLeft' ? A.x + A.w - wC : A.x;
        const wG = hasC && hasG ? A.w - wC - 4 : A.w, xG = P.layout === 'gridLeft' || !hasC ? A.x : A.x + wC + 4;
        let info = '';
        if (hasC) {
          const t = g.table({ x: xC, y: A.y, w: wC, h: A.h }, cols.map((l, i) => ({ label: l, w: i === cols.length - 1 ? 2 : 1 })), P.row, 8, { rowLine: { c: P.ink, w: 0.15 } });
          info += `${t.nRows} rows of ${fmtLen(P.row, P)}. `;
        }
        if (hasG) {
          const r = g.grid({ x: xG, y: A.y, w: wG, h: A.h }, P.cell, P.cell, { minor: { c: P.ink, w: 0.1 }, major: { c: P.ink, w: 0.25 }, every: 4, align: 'start' });
          if (P.centre) g.vline(r.x0 + Math.round(r.nx / 2) * P.cell, r.y0, r.y0 + r.h, { c: '#c03a3a', w: 0.35 });
          info += `Grid ${r.nx} × ${r.ny} of ${fmtLen(P.cell, P)}.`;
        }
        return info;
      }, { page: { page: 'Custom', cw: 120.65, ch: 190.5, units: 'in', ml: 6, mr: 6, mt: 6, mb: 6, ink: '#9fbfa8', ink2: '#3c6b4a' } });

    defTemplate(36, 'number-line', 'Number lines / hundreds chart', 'Maths, science & technical',
      'Practice sheets for early maths: blank or numbered number lines, or a hundreds chart.',
      [pSel('kind', 'Sheet', 'lines', [['lines', 'Number lines'], ['hundred', 'Hundreds chart 1–100'], ['hundred0', 'Hundreds chart 0–99'], ['120', '120 chart']]),
        pNum('from', 'Number lines: from', 0, -1000, 1000, 1), pNum('to', 'Number lines: to', 20, -1000, 10000, 1), pNum('step', 'Number lines: tick every', 1, 0.01, 1000, 0.01), pInt('labelEvery', 'Number every (ticks)', 1, 1, 50),
        pInt('count', 'Number lines per page', 8, 1, 30), pBool('numbers', 'Print the numbers', true), pBool('arrows', 'Arrowheads', true), pW('w', 'Line weight', 0.35)],
      (g, P, A) => {
        if (P.kind !== 'lines') {
          const n = P.kind === '120' ? 120 : 100, cols = 10, rows = n / cols, start = P.kind === 'hundred0' ? 0 : 1;
          const s = Math.min(A.w / cols, A.h / rows), B = centredBox(A, s * cols, s * rows);
          const r = g.grid(B, s, s, { minor: { c: P.ink2, w: 0.3 }, align: 'start', border: true, major: { c: P.ink2, w: 0.6 } });
          if (P.numbers) for (let k = 0; k < n; k++) g.text(String(start + k), B.x + (k % cols + 0.5) * s, B.y + (Math.floor(k / cols) + 0.5) * s, { size: s * 0.38, align: 'center', base: 'middle' });
          return `${n} squares of ${fmtLen(s, P)}${P.numbers ? '' : ' (blank, to fill in)'}.`;
        }
        const lo = Math.min(P.from, P.to), hi = Math.max(P.from, P.to, lo + P.step);
        let step = P.step, note = '';
        while ((hi - lo) / step > 400) { step *= 10; note = ` (tick step raised to ${fmtNum(step)} to keep ticks readable)`; }
        const nT = Math.max(1, Math.round((hi - lo) / step));
        const gap = A.h / P.count, x0 = A.x + 6, x1 = A.x + A.w - 6, L = x1 - x0;
        for (let i = 0; i < P.count; i++) {
          const y = A.y + gap * (i + 0.6);
          g.line(x0 - 3, y, x1 + 3, y, { c: P.textCol, w: P.w });
          if (P.arrows) { g.poly([[x0 - 5, y], [x0 - 2.5, y - 1.2], [x0 - 2.5, y + 1.2]], null, true, P.textCol); g.poly([[x1 + 5, y], [x1 + 2.5, y - 1.2], [x1 + 2.5, y + 1.2]], null, true, P.textCol); }
          const segs = [];
          for (let t = 0; t <= nT; t++) { const x = x0 + t / nT * L, big = t % P.labelEvery === 0; segs.push([x, y - (big ? 2 : 1.2), x, y + (big ? 2 : 1.2)]); if (P.numbers && big) g.text(fmtNum(lo + t * step), x, y + 5, { size: 2.6, align: 'center' }); }
          g.lines(segs, { c: P.textCol, w: P.w * 0.7 });
        }
        return `${P.count} lines from ${fmtNum(lo)} to ${fmtNum(lo + nT * step)}, ticks every ${fmtNum(step)} (${fmtLen(L / nT, P)} apart)${note}.`;
      }, { page: { ink2: '#333333' } });

    const ELEMENTS = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');
    function elementCell(z) {
      // returns [row, col] in the 18-column layout; f-block in rows 8, 9 (0-based 7, 8)
      if (z >= 57 && z <= 71) return [8, z - 57 + 3];
      if (z >= 89 && z <= 103) return [9, z - 89 + 3];
      if (z === 1) return [0, 0]; if (z === 2) return [0, 17];
      if (z <= 10) return [1, z <= 4 ? z - 3 : z - 10 + 17];
      if (z <= 18) return [2, z <= 12 ? z - 11 : z - 18 + 17];
      if (z <= 36) return [3, z - 19];
      if (z <= 54) return [4, z - 37];
      if (z <= 86) return [5, z <= 56 ? z - 55 : (z <= 71 ? 2 : z - 86 + 17)];
      return [6, z <= 88 ? z - 87 : (z <= 103 ? 2 : z - 118 + 17)];
    }
    defTemplate(37, 'periodic-table', 'Periodic table grid', 'Maths, science & technical',
      'The 18-column periodic table layout with the f-block below, blank for study or for designing your own table.',
      [pSel('fill', 'Fill', 'symbols', [['blank', 'Blank cells'], ['numbers', 'Atomic numbers only'], ['symbols', 'Numbers and symbols']]), pBool('fields', 'Lines for name and mass in each cell', true),
        pBool('groups', 'Group and period numbers', true), pNum('gapF', 'Gap above the f-block (cells)', 0.4, 0, 2, 0.1)],
      (g, P, A) => {
        const cols = 18, rows = 9 + P.gapF;
        const s = Math.min((A.w - 6) / cols, (A.h - 6) / rows), x0 = A.x + (A.w - s * cols) / 2 + 2, y0 = A.y + (A.h - s * rows) / 2 + 3;
        for (let z = 1; z <= 118; z++) {
          const [r, c] = elementCell(z);
          const y = y0 + (r >= 8 ? (r - 1 + P.gapF) : r) * s, x = x0 + c * s;
          g.rect(x, y, s, s, { c: P.ink2, w: 0.25 });
          if (P.fill !== 'blank') g.text(String(z), x + 0.8, y + s * 0.2, { size: s * 0.17, c: P.textCol });
          if (P.fill === 'symbols') g.text(ELEMENTS[z - 1], x + s / 2, y + s * 0.55, { free: true, size: s * 0.32, bold: true, align: 'center', base: 'middle' });
          if (P.fields) g.lines([[x + s * 0.12, y + s * 0.78, x + s * 0.88, y + s * 0.78], [x + s * 0.12, y + s * 0.92, x + s * 0.88, y + s * 0.92]], { c: P.ink, w: 0.1 });
        }
        if (P.groups) {
          for (let c = 0; c < 18; c++) g.text(String(c + 1), x0 + (c + 0.5) * s, y0 - 1, { size: 2.2, align: 'center', c: P.ink2 });
          for (let r = 0; r < 7; r++) g.text(String(r + 1), x0 - 1, y0 + (r + 0.5) * s, { size: 2.2, align: 'right', base: 'middle', c: P.ink2 });
          g.text('Lanthanides', x0 + 2.8 * s, y0 + (7 + P.gapF + 0.5) * s, { size: 2, align: 'right', base: 'middle', c: P.ink2 });
          g.text('Actinides', x0 + 2.8 * s, y0 + (8 + P.gapF + 0.5) * s, { size: 2, align: 'right', base: 'middle', c: P.ink2 });
        }
        return `118 cells of ${fmtLen(s, P)}; 7 periods, 18 groups, with the 15-element lanthanide and actinide rows below.`;
      }, { page: { orient: 'landscape', ink: '#9ab', ink2: '#345' } });

    const VENN_COLS = ['#e07a7a', '#6aa0d8', '#7cc07c', '#d8b25a', '#a77cd0', '#4fb8b0', '#e08ac0', '#8a8f9a'];
    defTemplate(38, 'venn', 'Venn diagram sheet', 'Maths, science & technical',
      'Overlapping sets inside a universe rectangle. Choose 2 to 8 circles, how far they overlap, their size and arrangement, or the classic four-ellipse diagram.',
      [pSel('shape', 'Shapes', 'circles', [['circles', 'Circles'], ['ellipses4', 'Four ellipses (true 4-set Venn)']]),
        pInt('sets', 'Number of circles', 3, 2, 8),
        pNum('ovl', 'Overlap (0 = touching, 0.95 = almost on top)', 0.5, 0, 0.95, 0.01),
        pSel('layout', 'Arrangement', 'ring', [['ring', 'Ring (all round the centre)'], ['row', 'Row (a chain, side by side)']]),
        pNum('size', 'Circle size', 1, 0.3, 1, 0.01, '×'), pDeg('rot', 'Turn the ring by', 0, -180, 180, 1),
        pInt('perPage', 'Diagrams per page', 1, 1, 6),
        pText('names', 'Set names (comma separated; blanks become letters)', 'A, B, C, D'), pBool('universe', 'Universe rectangle', true),
        pW('w', 'Line weight', 0.4), pBool('tint', 'Tint the sets', true), pNum('tintA', 'Tint strength', 0.13, 0.03, 0.5, 0.01)],
      (g, P, A) => {
        const given = String(P.names).split(',').map(s => s.trim());
        const name = i => given[i] || String.fromCharCode(65 + i);
        const cells = fitCells(A, P.perPage, 1.25, 6);
        const fill = i => (P.tint ? VENN_COLS[i % 8] : null);
        const fo = { fa: P.tintA };
        let info = '';
        cells.forEach(cl => {
          const cx = cl.x + cl.w / 2, cy = cl.y + cl.h / 2;
          if (P.universe) { g.rect(cl.x, cl.y, cl.w, cl.h, { c: P.textCol, w: P.w * 0.8 }); g.text('U', cl.x + 2, cl.y + 5, { size: 3.5, italic: true, serif: true }); }
          if (P.shape === 'ellipses4') {
            const rx = cl.w * 0.3 * P.size, ry = cl.h * 0.17 * P.size, off = cl.w * 0.09 * (1.2 - P.ovl) * P.size;
            [[-off * 1.6, 0.05, -45], [-off * 0.55, -0.06, -45], [off * 0.55, -0.06, 45], [off * 1.6, 0.05, 45]].forEach((e, i) => {
              g.ellipse(cx + e[0], cy + e[1] * cl.h, rx, ry, e[2] * DEG, { c: VENN_COLS[i], w: P.w, fa: P.tintA }, fill(i));
              g.text(name(i), cx + e[0] * 2.4, cl.y + cl.h * 0.14, { size: 3.5, bold: true, align: 'center', c: VENN_COLS[i] });
            });
            info = 'Four ellipses: every one of the 16 combinations of sets has its own region.';
            return;
          }
          const n = P.sets, ov = P.ovl;
          const room = Math.min(cl.w, cl.h) * 0.42 * P.size;
          let centres, r;
          if (P.layout === 'row') {
            r = Math.min(cl.w * 0.44 * P.size / (1 + (n - 1) * (1 - ov)), cl.h * 0.38);
            const d = 2 * r * (1 - ov), x0 = cx - (n - 1) * d / 2;
            centres = Array.from({ length: n }, (_, i) => [x0 + i * d, cy]);
          } else {
            const k = (1 - ov) / Math.sin(Math.PI / n); // ring radius per unit circle radius
            r = room / (1 + k);
            const Rc = r * k;
            centres = Array.from({ length: n }, (_, i) => { const a = (P.rot - 90 + 360 * i / n) * DEG; return [cx + Rc * Math.cos(a), cy + Rc * Math.sin(a)]; });
            info = Rc < r - 1e-6 ? `All ${n} circles share a central region.` : `The circles do not all meet in the middle: raise the overlap to above ${(1 - Math.sin(Math.PI / n)).toFixed(2)} to give them a common centre region.`;
            if (n > 3) info += ' (With more than three circles not every combination of sets can have its own region; use the four ellipses for a complete 4-set diagram.)';
          }
          if (P.layout === 'row') info = `${n} circles in a chain; each overlaps only its neighbours.`;
          centres.forEach((q, i) => g.circle(q[0], q[1], r, { c: VENN_COLS[i % 8], w: P.w, fa: P.tintA }, fill(i)));
          centres.forEach((q, i) => {
            const dx = q[0] - cx, dy = q[1] - cy, L = Math.hypot(dx, dy);
            const [lx, ly] = P.layout === 'row' || L < 1e-6 ? [q[0], q[1] - r - 2.5] : [q[0] + dx / L * r * 0.55, q[1] + dy / L * r * 0.55];
            g.text(name(i), lx, ly, { size: Math.min(4, Math.max(2.4, r * 0.18)), bold: true, align: 'center', base: 'middle', c: VENN_COLS[i % 8] });
          });
          info = `Circle radius ${fmtLen(r, P)}; centres ${fmtLen(2 * r * (1 - ov), P)} apart (overlap ${Math.round(ov * 100)}% of the diameter). ` + info;
        });
        return info;
      }, { page: { orient: 'landscape' } });

    defTemplate(39, 'star-chart', 'Star chart / sky map template', 'Maths, science & technical',
      'A polar sky grid centred on a celestial pole: circles of declination and hour lines of right ascension.',
      [pSel('hemi', 'Hemisphere', 'N', [['N', 'Northern (north pole centre)'], ['S', 'Southern (south pole centre)']]), pDeg('limit', 'Map to declination', -30, -60, 30, 5), pDeg('decStep', 'Declination circles every', 10, 5, 30, 5),
        pSel('raStep', 'Hour lines every', '1', [['0.5', '30 min'], ['1', '1 hour'], ['2', '2 hours']]), pSel('proj', 'Projection', 'equidistant', [['equidistant', 'Polar equidistant'], ['stereo', 'Stereographic']]),
        pBool('labels', 'Labels', true), pBool('ecliptic', 'Ecliptic (dashed)', true), pBool('dateRing', 'Month ring', true), pW('w', 'Line weight', 0.15)],
      (g, P, A) => {
        const pad = P.dateRing ? 14 : 7, R = Math.min(A.w, A.h) / 2 - pad, cx = A.x + A.w / 2, cy = A.y + A.h / 2;
        const s = P.hemi === 'N' ? 1 : -1;
        const pd = dec => 90 - s * dec; // polar distance
        const pdMax = pd(s > 0 ? P.limit : -P.limit);
        const rad = dec => { const p = pd(dec); return P.proj === 'stereo' ? R * Math.tan(p * DEG / 2) / Math.tan(pdMax * DEG / 2) : R * p / pdMax; };
        const ang = ra => (s > 0 ? -1 : 1) * (ra * 15) * DEG + Math.PI / 2; // RA increases anticlockwise seen from inside (north)
        const circles = [];
        const lim = s > 0 ? P.limit : -P.limit;
        for (let dec = s > 0 ? 90 - P.decStep : -90 + P.decStep; s > 0 ? dec >= lim - 1e-6 : dec <= lim + 1e-6; dec -= s * P.decStep) circles.push([cx, cy, rad(dec), dec]);
        g.layer('Declination', () => { g.circles(circles.map(q => q.slice(0, 3)), { c: P.ink, w: P.w }); g.circle(cx, cy, R, { c: P.ink2, w: P.w * 3 }); });
        const hrs = [], st = +P.raStep;
        for (let ra = 0; ra < 24 - 1e-6; ra += st) { const a = ang(ra), r0 = Math.abs(ra % 6) < 1e-6 ? 0 : rad(s * (90 - P.decStep)); hrs.push([cx + r0 * Math.cos(a), cy + r0 * Math.sin(a), cx + R * Math.cos(a), cy + R * Math.sin(a)]); }
        g.layer('Right ascension', () => g.lines(hrs, { c: P.ink, w: P.w }));
        if (P.ecliptic) {
          const pts = [];
          for (let l = 0; l <= 360; l += 2) { const L = l * DEG, eps = 23.44 * DEG; const ra = Math.atan2(Math.sin(L) * Math.cos(eps), Math.cos(L)), dec = Math.asin(Math.sin(L) * Math.sin(eps)) / DEG; if (s * dec < s * lim) { if (pts.length) pts.push(null); continue; } const r = rad(dec), a = ang(((ra / DEG + 360) % 360) / 15); pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
          const runs = [[]]; pts.forEach(p => { if (p) runs[runs.length - 1].push(p); else if (runs[runs.length - 1].length) runs.push([]); });
          g.layer('Ecliptic', () => g.polys(runs.filter(r => r.length > 1), { c: '#c08030', w: P.w * 1.5, dash: [2, 1.5] }));
        }
        if (P.labels) g.layer('Labels', () => {
          for (let ra = 0; ra < 24; ra += Math.max(1, st)) { const a = ang(ra); g.text(`${ra}h`, cx + (R + 3.5) * Math.cos(a), cy + (R + 3.5) * Math.sin(a), { size: 2.6, align: 'center', base: 'middle', c: P.ink2, bold: true }); }
          circles.forEach(q => g.text(`${q[3] > 0 ? '+' : ''}${q[3]}°`, cx + 0.8, cy - q[2] - 0.6, { size: 2, c: P.ink2 }));
          g.text(s > 0 ? 'NCP' : 'SCP', cx + 1, cy - 1, { size: 2.2, c: P.ink2, bold: true });
        });
        if (P.dateRing) g.layer('Month ring', () => {
          // Midnight meridian: the Sun is at RA 0h near 21 March, so at local midnight the meridian RA ≈ 12h + 2h per month after March
          const Rm = R + 8, segs = [];
          g.circle(cx, cy, Rm + 4, { c: P.ink2, w: 0.2 });
          for (let d = 0; d < 365; d++) { const ra = (12 + (d / 365.25) * 24) % 24, a = ang(ra); const t = d % 5 === 0 ? 1.8 : 0.8; segs.push([cx + (Rm + 4) * Math.cos(a), cy + (Rm + 4) * Math.sin(a), cx + (Rm + 4 - t) * Math.cos(a), cy + (Rm + 4 - t) * Math.sin(a)]); }
          g.lines(segs, { c: P.ink2, w: 0.1 });
          const mStart = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
          mStart.forEach((d0, m) => { const dd = (d0 + 15 - 80 + 365) % 365; const ra = (12 + dd / 365.25 * 24) % 24, a = ang(ra); g.text(MONTH_NAMES[m].slice(0, 3), cx + (Rm + 1) * Math.cos(a), cy + (Rm + 1) * Math.sin(a), { size: 2, align: 'center', base: 'middle', c: P.ink2 }); });
        });
        return `Pole at the centre; edge at declination ${lim}°. Month ring marks the hour line on the meridian at local midnight.`;
      }, { page: { ink: '#8aa0c8', ink2: '#2a3a68' } });

    defTemplate(40, 'weather-log', 'Weather log sheet', 'Maths, science & technical',
      'Columns for daily weather observations.',
      [pText('cols', 'Columns (comma separated)', 'Date, Time, Temp °C, High, Low, Pressure hPa, Humidity %, Wind dir., Wind speed, Precip. mm, Sky / cloud, Notes'),
        pLen('row', 'Row height', 7, 4, 20), pLen('headH', 'Header row height', 10, 5, 25), pBool('zebra', 'Shade alternate rows', true), pText('notesW', 'Width of the last column (relative)', '3')],
      (g, P, A) => {
        const cols = String(P.cols).split(',').map(s => s.trim()).filter(Boolean);
        const t = g.table(A, cols.map((l, i) => ({ label: l, w: i === cols.length - 1 ? (+P.notesW || 1) : 1 })), P.row, P.headH, { zebra: P.zebra ? '#f2f6fa' : null, size: 2.3, headFill: '#e8eef5' });
        return `${cols.length} columns × ${t.nRows} rows of ${fmtLen(P.row, P)}.`;
      }, { page: { orient: 'landscape', header: 'title', title: 'Weather log' } });

    defTemplate(41, 'hex-chemistry', 'Hexagonal chemistry paper', 'Maths, science & technical',
      'A faint hexagon lattice for drawing benzene rings and skeletal formulas with true 120° bond angles.',
      [pLen('bond', 'Bond length (hexagon side)', 6, 2, 20), pSel('cellOrient', 'Orientation', 'pointy', [['pointy', 'Rings point up'], ['flat', 'Rings flat on top']]), pSel('style', 'Style', 'both', [['lines', 'Lines'], ['dots', 'Atom dots'], ['both', 'Lines and dots']]),
        pW('w', 'Line weight', 0.12), pNum('a', 'Line strength', 0.6, 0.1, 1, 0.05)],
      (g, P, A) => {
        const r = P.bond, pointy = P.cellOrient === 'pointy';
        const cs = hexCentres({ x: A.x - r * 2, y: A.y - r * 2, w: A.w + r * 4, h: A.h + r * 4 }, r, pointy, false);
        g.clip(A.x, A.y, A.w, A.h, () => {
          if (P.style !== 'dots') g.layer('Bonds', () => g.polys(cs.map(q => { const p = hexPoints(q.x, q.y, r, pointy); p.push(p[0]); return p; }), { c: P.ink, w: P.w, a: P.a }));
          if (P.style !== 'lines') {
            const seen = new Set(), pts = [];
            cs.forEach(q => hexPoints(q.x, q.y, r, pointy).forEach(p => { const key = `${Math.round(p[0] * 20)},${Math.round(p[1] * 20)}`; if (!seen.has(key)) { seen.add(key); pts.push(p); } }));
            g.layer('Atoms', () => g.dots(pts, 0.35, P.ink2));
          }
        });
        return `Bond length ${fmtLen(r, P)}; bond angles 120°; ring width ${fmtLen(r * SQRT3, P)} across flats.`;
      }, { page: { ink: '#8fa8bf', ink2: '#4a6a88' } });

    defTemplate(42, 'stereonet', 'Stereonet (Wulff / Schmidt net)', 'Maths, science & technical',
      'A projection of the lower hemisphere with great circles and small circles, for plotting planes and lines in structural geology and crystallography.',
      [pSel('net', 'Net', 'schmidt', [['wulff', 'Wulff (equal angle)'], ['schmidt', 'Schmidt (equal area)']]), pDeg('interval', 'Fine interval', 2, 1, 10, 1), pDeg('major', 'Heavy interval', 10, 2, 30, 1),
        pBool('ticks', 'Degree ticks round the edge', true), pBool('polar', 'Polar net instead (equatorial pole)', false), pW('w', 'Fine weight', 0.08), pW('wMajor', 'Heavy weight', 0.22)],
      (g, P, A) => {
        const R = Math.min(A.w, A.h) / 2 - (P.ticks ? 8 : 2), cx = A.x + A.w / 2, cy = A.y + A.h / 2;
        const proj = v => { // v: unit vector, x east, y north, z up; lower hemisphere
          const z = Math.min(1, Math.max(-1, -v[2])), th = Math.acos(z), h = Math.hypot(v[0], v[1]);
          const r = P.net === 'wulff' ? R * Math.tan(th / 2) : R * SQRT2 * Math.sin(th / 2);
          return h < 1e-12 ? [cx, cy] : [cx + r * v[0] / h, cy - r * v[1] / h];
        };
        const fine = [], heavy = [];
        const isMaj = d => Math.abs(d / P.major - Math.round(d / P.major)) < 1e-6;
        if (!P.polar) {
          for (let d = P.interval; d < 180 - 1e-6; d += P.interval) { // great circles through N and S
            const pts = []; const c = Math.cos(d * DEG), s = Math.sin(d * DEG);
            for (let t = 0; t <= 180; t += 1) { const ct = Math.cos(t * DEG), st = Math.sin(t * DEG); pts.push(proj([st * c, ct, -st * s])); }
            (isMaj(d) ? heavy : fine).push(pts);
          }
          for (let a = P.interval; a < 180 - 1e-6; a += P.interval) { // small circles about the N–S axis
            if (Math.abs(a - 90) < 1e-6) continue;
            const pts = []; const ca = Math.cos(a * DEG), sa = Math.sin(a * DEG);
            for (let t = 0; t <= 180; t += 1) pts.push(proj([sa * Math.cos(t * DEG), ca, -sa * Math.sin(t * DEG)]));
            (isMaj(a) ? heavy : fine).push(pts);
          }
          heavy.push([[cx - R, cy], [cx + R, cy]], [[cx, cy - R], [cx, cy + R]]);
        } else {
          for (let d = P.interval; d < 90 - 1e-6; d += P.interval) { const v = [Math.sin(d * DEG), 0, -Math.cos(d * DEG)]; const r = Math.hypot(proj(v)[0] - cx, proj(v)[1] - cy); (isMaj(d) ? heavy : fine).push(Array.from({ length: 181 }, (_, i) => [cx + r * Math.cos(i * TAU / 180), cy + r * Math.sin(i * TAU / 180)])); }
          for (let az = 0; az < 360; az += P.interval) { const a = (az - 90) * DEG; (isMaj(az) ? heavy : fine).push([[cx, cy], [cx + R * Math.cos(a), cy + R * Math.sin(a)]]); }
        }
        g.clipCircle(cx, cy, R, () => { g.layer('Fine circles', () => g.polys(fine, { c: P.ink, w: P.w })); g.layer('Heavy circles', () => g.polys(heavy, { c: P.ink2, w: P.wMajor })); });
        g.circle(cx, cy, R, { c: P.ink2, w: P.wMajor * 1.8 });
        if (P.ticks) g.layer('Ticks', () => {
          const segs = [];
          for (let d = 0; d < 360; d += 2) { const a = (d - 90) * DEG, t = d % 10 === 0 ? 2.2 : 1; segs.push([cx + R * Math.cos(a), cy + R * Math.sin(a), cx + (R + t) * Math.cos(a), cy + (R + t) * Math.sin(a)]); }
          g.lines(segs, { c: P.ink2, w: 0.12 });
          for (let d = 0; d < 360; d += 30) { const a = (d - 90) * DEG; g.text(d === 0 ? 'N' : (d === 90 ? 'E' : (d === 180 ? 'S' : (d === 270 ? 'W' : String(d)))), cx + (R + 5) * Math.cos(a), cy + (R + 5) * Math.sin(a), { size: d % 90 === 0 ? 3.2 : 2.2, bold: d % 90 === 0, align: 'center', base: 'middle', c: P.ink2 }); }
        });
        g.crosses([[cx, cy]], 2, { c: '#b03030', w: 0.3 });
        return `${P.net === 'wulff' ? 'Wulff equal-angle net: r = R·tan(θ/2)' : 'Schmidt equal-area net: r = R·√2·sin(θ/2)'}; radius ${fmtLen(R, P)}, ${P.interval}° fine and ${P.major}° heavy circles.`;
      }, { page: { ink: '#8c9cb0', ink2: '#2c3c50' } });

    defTemplate(43, 'psychrometric', 'Psychrometric chart (blank)', 'Maths, science & technical',
      'Dry-bulb temperature against humidity ratio, with the saturation curve, relative-humidity curves and enthalpy lines computed for the chosen air pressure.',
      [pNum('tMin', 'Dry bulb from (°C)', -10, -40, 20, 1), pNum('tMax', 'Dry bulb to (°C)', 50, 20, 60, 1), pNum('wMax', 'Humidity ratio top (g/kg)', 30, 5, 60, 1), pNum('press', 'Air pressure (kPa)', 101.325, 60, 110, 0.1),
        pInt('rhStep', 'Relative humidity curves every (%)', 10, 5, 50), pBool('enthalpy', 'Enthalpy lines (≈ wet-bulb lines)', true), pBool('volume', 'Specific volume lines', true), pW('w', 'Line weight', 0.14)],
      (g, P, A) => {
        const B = { x: A.x + 4, y: A.y + 6, w: A.w - 18, h: A.h - 14 };
        const pws = T => 0.61094 * Math.exp(17.625 * T / (T + 243.04)); // kPa (Magnus)
        const Wof = (T, phi) => { const pw = phi * pws(T); return 621.945 * pw / (P.press - pw); }; // g/kg
        const X = T => B.x + (T - P.tMin) / (P.tMax - P.tMin) * B.w, Y = W => B.y + B.h - W / P.wMax * B.h;
        const within = (T, W) => T >= P.tMin - 1e-6 && T <= P.tMax + 1e-6 && W >= 0 && W <= P.wMax + 1e-6;
        const curve = phi => { const pts = []; for (let T = P.tMin; T <= P.tMax + 1e-6; T += 0.25) { const W = Wof(T, phi); if (W > P.wMax) break; pts.push([X(T), Y(W)]); } return pts; };
        const sat = curve(1);
        // clip everything above saturation by drawing grid lines only up to it
        const vSegs = [], hSegs = [];
        for (let T = Math.ceil(P.tMin); T <= P.tMax; T++) { const top = Math.min(P.wMax, Wof(T, 1)); vSegs.push([X(T), Y(0), X(T), Y(top), T % 5 === 0]); }
        for (let W = 0; W <= P.wMax + 1e-6; W += 1) { const Ts = (() => { let lo = -60, hi = 80; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (Wof(m, 1) < W) lo = m; else hi = m; } return lo; })(); const x0 = Math.max(B.x, X(Ts)); if (x0 < B.x + B.w) hSegs.push([x0, Y(W), B.x + B.w, Y(W), W % 5 === 0]); }
        g.layer('Dry bulb & humidity ratio', () => {
          g.lines(vSegs.filter(s => !s[4]).map(s => s.slice(0, 4)), { c: P.ink, w: P.w * 0.6 }); g.lines(vSegs.filter(s => s[4]).map(s => s.slice(0, 4)), { c: P.ink, w: P.w * 1.4 });
          g.lines(hSegs.filter(s => !s[4]).map(s => s.slice(0, 4)), { c: P.ink, w: P.w * 0.6 }); g.lines(hSegs.filter(s => s[4]).map(s => s.slice(0, 4)), { c: P.ink, w: P.w * 1.4 });
        });
        g.layer('Relative humidity', () => { const list = []; for (let rh = P.rhStep; rh < 100; rh += P.rhStep) list.push(curve(rh / 100)); g.polys(list.filter(l => l.length > 1), { c: '#3a7fc0', w: P.w }); });
        g.layer('Saturation', () => g.poly(sat, { c: P.ink2, w: P.w * 3 }));
        if (P.enthalpy) g.layer('Enthalpy', () => {
          const list = [];
          for (let h = -10; h <= 200; h += 5) {
            const pts = [];
            for (let T = P.tMin; T <= P.tMax; T += 0.5) { const W = (h - 1.006 * T) / (2501 + 1.86 * T) * 1000; if (W < 0) break; if (W > Wof(T, 1) + 1e-6) continue; if (within(T, W)) pts.push([X(T), Y(W)]); }
            if (pts.length > 1) { list.push(pts); if (h % 10 === 0) g.text(`${h}`, pts[0][0] - 1, pts[0][1] - 1, { size: 1.8, align: 'right', c: '#2f8f5f' }); }
          }
          g.polys(list, { c: '#2f8f5f', w: P.w * 0.8, dash: [1.5, 1] });
        });
        if (P.volume) g.layer('Specific volume', () => {
          const list = [];
          for (let v = 0.75; v <= 1.0; v += 0.01) {
            const pts = [];
            for (let W = 0; W <= P.wMax; W += 0.25) { const T = v * P.press / (0.287042 * (1 + 1.607858 * W / 1000)) - 273.15; if (T > P.tMax || T < P.tMin || W > Wof(T, 1)) continue; pts.push([X(T), Y(W)]); }
            if (pts.length > 1) { list.push(pts); g.text(v.toFixed(2), pts[0][0] + 0.6, pts[0][1] - 0.8, { size: 1.7, c: '#9a6a2a' }); }
          }
          g.polys(list, { c: '#9a6a2a', w: P.w * 0.7 });
        });
        g.layer('Axes & labels', () => {
          g.line(B.x, Y(0), B.x + B.w, Y(0), { c: P.ink2, w: 0.4 }); g.line(B.x + B.w, Y(0), B.x + B.w, B.y, { c: P.ink2, w: 0.4 });
          for (let T = Math.ceil(P.tMin / 5) * 5; T <= P.tMax; T += 5) g.text(String(T), X(T), Y(0) + 3.5, { size: 2.2, align: 'center', c: P.ink2 });
          for (let W = 0; W <= P.wMax; W += 5) g.text(String(W), B.x + B.w + 1.2, Y(W), { size: 2.2, base: 'middle', c: P.ink2 });
          g.text('DRY-BULB TEMPERATURE °C', B.x + B.w / 2, Y(0) + 7.5, { size: 2.5, align: 'center', bold: true, c: P.ink2 });
          g.text('HUMIDITY RATIO g/kg dry air', B.x + B.w + 8, B.y + B.h / 2, { size: 2.5, align: 'center', rot: 90, bold: true, c: P.ink2 });
          for (let rh = P.rhStep; rh < 100; rh += P.rhStep * 2) { const T = P.tMin + (P.tMax - P.tMin) * 0.78; const W = Wof(T, rh / 100); if (W < P.wMax) g.text(`${rh}%`, X(T) + 1, Y(W) - 0.8, { size: 1.9, c: '#3a7fc0' }); }
          g.text(`Pressure ${P.press} kPa`, B.x + 2, B.y + 3, { size: 2.2, c: P.ink2 });
        });
        return `Saturation pressure by the Magnus formula; W = 0.622·pw/(p − pw); h = 1.006·t + W(2501 + 1.86·t) kJ/kg. Lines are computed for ${P.press} kPa.`;
      }, { page: { orient: 'landscape', ink: '#a8b8c8', ink2: '#203850' } });

    defTemplate(44, 'bode', 'Bode plot paper', 'Maths, science & technical',
      'Two semi-log panels sharing a logarithmic frequency axis: gain in decibels above, phase in degrees below.',
      [pInt('decades', 'Frequency decades', 5, 1, 8), pInt('fStart', 'Start frequency 10^ (Hz)', 0, -3, 9), pNum('dbMin', 'Gain from (dB)', -60, -200, 0, 10), pNum('dbMax', 'Gain to (dB)', 20, -100, 200, 10), pNum('dbStep', 'Gain step (dB)', 10, 1, 50, 1),
        pNum('phMin', 'Phase from (°)', -180, -720, 0, 15), pNum('phMax', 'Phase to (°)', 0, -360, 360, 15), pNum('phStep', 'Phase step (°)', 45, 5, 90, 5), pSel('unit', 'Frequency unit', 'Hz', [['Hz', 'Hz'], ['rad/s', 'rad/s']]), pW('w', 'Line weight', 0.12)],
      (g, P, A) => {
        const gap = 10, ph = (A.h - gap - 12) / 2;
        const panels = [{ y: A.y + 2, min: P.dbMin, max: P.dbMax, step: P.dbStep, name: 'GAIN (dB)' }, { y: A.y + 2 + ph + gap, min: P.phMin, max: P.phMax, step: P.phStep, name: 'PHASE (°)' }];
        const x0 = A.x + 12, W = A.w - 14;
        panels.forEach((pn, pi) => {
          if (!(pn.max > pn.min)) return;
          const segs = [[], [], []];
          logTicks(P.decades, W, P.fStart).forEach(t => segs[t.kind].push([x0 + t.pos, pn.y, x0 + t.pos, pn.y + ph]));
          const n = Math.round((pn.max - pn.min) / pn.step);
          for (let i = 0; i <= n; i++) { const y = pn.y + ph - i / n * ph; segs[pn.min + i * pn.step === 0 ? 0 : 1].push([x0, y, x0 + W, y]); g.text(String(pn.min + i * pn.step), x0 - 1, y, { size: 2, align: 'right', base: 'middle', c: P.ink2 }); }
          g.layer(`${pi ? 'Phase' : 'Gain'} grid`, () => { g.lines(segs[2], { c: P.ink, w: P.w * 0.6 }); g.lines(segs[1], { c: P.ink, w: P.w }); g.lines(segs[0], { c: P.ink2, w: P.w * 2.2 }); });
          g.rect(x0, pn.y, W, ph, { c: P.ink2, w: 0.35 });
          g.text(pn.name, A.x + 2.5, pn.y + ph / 2, { size: 2.5, rot: -90, align: 'center', bold: true, c: P.ink2 });
          logTicks(P.decades, W, P.fStart).filter(t => t.kind === 0).forEach(t => g.text(`${fmtNum(t.val)}`, x0 + t.pos, pn.y + ph + 3.2, { size: 2, align: 'center', c: P.ink2 }));
        });
        g.text(`FREQUENCY (${P.unit}, logarithmic)`, x0 + W / 2, A.y + A.h - 2, { size: 2.5, align: 'center', bold: true, c: P.ink2 });
        return `${P.decades} decades from ${fmtNum(Math.pow(10, P.fStart))} ${P.unit}; each decade ${fmtLen(W / P.decades, P)}. A slope of −20 dB/decade is one pole.`;
      }, { page: { orient: 'landscape', ink: '#9fb5c9', ink2: '#2b4a66' } });

    defTemplate(45, 'field-dots', 'Contour-plot / vector-field dot paper', 'Maths, science & technical',
      'A dot lattice with optional axes and faint crosses, for sketching vector fields, gradients and contour lines.',
      [pLen('s', 'Dot spacing', 8, 3, 30), pNum('r', 'Dot diameter', 0.6, 0.1, 3, 0.05, 'mm'), pBool('axes', 'x and y axes through the centre', true), pBool('crosses', 'Faint crosses between dots', false),
        pSel('lattice', 'Lattice', 'square', [['square', 'Square'], ['tri', 'Triangular (60°)']]), pBool('labels', 'Number the axes (in spacings)', true)],
      (g, P, A) => {
        const cx = A.x + A.w / 2, cy = A.y + A.h / 2, pts = [];
        const vs = P.lattice === 'tri' ? P.s * SQRT3 / 2 : P.s;
        const ni = Math.floor(A.w / 2 / P.s), nj = Math.floor(A.h / 2 / vs);
        for (let j = -nj; j <= nj; j++) for (let i = -ni - 1; i <= ni; i++) { const x = cx + (i + (P.lattice === 'tri' && j % 2 ? 0.5 : 0)) * P.s, y = cy + j * vs; if (x >= A.x - 1e-6 && x <= A.x + A.w + 1e-6) pts.push([x, y]); }
        g.layer('Dots', () => g.dots(pts, P.r / 2, P.ink2));
        if (P.crosses) g.layer('Crosses', () => g.crosses(pts.map(p => [p[0] + P.s / 2, p[1] + vs / 2]).filter(p => p[0] < A.x + A.w && p[1] < A.y + A.h), 0.6, { c: P.ink, w: 0.1 }));
        if (P.axes) g.layer('Axes', () => {
          g.line(A.x, cy, A.x + A.w, cy, { c: P.textCol, w: 0.3 }); g.line(cx, A.y, cx, A.y + A.h, { c: P.textCol, w: 0.3 });
          if (P.labels) { for (let i = -ni; i <= ni; i++) if (i && i % 2 === 0) g.text(String(i), cx + i * P.s, cy + 3.2, { size: 2, align: 'center' }); for (let j = -nj; j <= nj; j++) if (j && j % 2 === 0 && P.lattice === 'square') g.text(String(-j), cx - 1.2, cy + j * vs, { size: 2, align: 'right', base: 'middle' }); }
        });
        return `${pts.length} dots, spacing ${fmtLen(P.s, P)}${P.lattice === 'tri' ? ', rows ' + fmtLen(vs, P) + ' apart' : ''}.`;
      }, { page: { ink: '#b0b0b0', ink2: '#555555' } });
