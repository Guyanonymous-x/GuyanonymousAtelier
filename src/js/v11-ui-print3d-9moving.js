    /**
     * ============================================================================
     * V11 3D PRINT, THINGS THAT MOVE: gears, lever and pulley of the sheet of simple machines, and spinning tops
     *
     *   lm3Turn(line, tol)     a turned body of [r, z] points, walked with the material on the left; a point with r = 0 at both ends closes it at the axis, otherwise the
     *                          line is a closed one (a ring with a bore)
     *   lm3Gear(teeth, m, play, tol)   one ring: involute teeth, pressure angle 25 degrees, tip 0.86 m above and root 1.16 m below the pitch circle, as on the sheet.
     *                          Each tooth is thinner by half the play, so that two gears at their right distance have that play between their teeth
     * Names that start with lm3 belong to this file. See -9pieces.js for lp3Own and lp3Lay, -9tools.js for lt3Cap, -9touch.js for lu3Relief.
     * ============================================================================
     */
    function lm3Turn(line, tol) {
      const U = P3D_UNIT, big = Math.max(...line.map(p => p[0])), n = 12 * Math.max(3, Math.ceil(TAU / (2 * Math.acos(Math.max(0.5, 1 - tol / big))) / 12)), pts = [], tri = [], open = line[0][0] === 0;
      const rows = line.map(([r, z]) => { const at = pts.length / 3; if (!r) { pts.push(0, 0, Math.round(z * U)); return [at]; } for (let i = 0; i < n; i++) pts.push(Math.round(r * Math.cos(TAU * i / n) * U), Math.round(r * Math.sin(TAU * i / n) * U), Math.round(z * U)); return Array.from({ length: n }, (_, i) => at + i); });
      const join = (low, top) => { for (let i = 0; i < n; i++) { const j = (i + 1) % n; if (low.length > 1) tri.push(low[i], low[j], top.length > 1 ? top[j] : top[0]); if (top.length > 1) tri.push(low.length > 1 ? low[i] : low[0], top[j], top[i]); } };
      for (let k = 1; k < rows.length; k++) join(rows[k - 1], rows[k]); if (!open) join(rows[rows.length - 1], rows[0]); return p3sGood({ pts, tri });
    }
    const LM3_PRESS = 25 * DEG, LM3_TIP = 0.86, LM3_ROOT = 1.16, LM3_COL = { 10: '#e57368', 15: '#f0b429', 20: '#7fb069', 30: '#5a9bd4' };
    function lm3Gear(teeth, m, play, tol) {
      const pitch = teeth * m / 2, base = pitch * Math.cos(LM3_PRESS), tip = pitch + LM3_TIP * m, root = pitch - LM3_ROOT * m, roll = a => Math.tan(a) - a, half = Math.PI / 2 / teeth - play / 4 / pitch, wide = far => half + roll(LM3_PRESS) - roll(Math.acos(Math.min(1, base / far))), low = Math.max(base, root), n = Math.max(6, Math.min(16, Math.ceil(1.1 * Math.sqrt(m / Math.max(tol, 0.004))))), out = [];
      // points close together near the base circle, where the curve is tight
      const side = Array.from({ length: n + 1 }, (_, i) => { const far = low + (tip - low) * (i / n) ** 1.5; return [far, wide(far)]; }); if (root < low - 1e-6) side.unshift([root, side[0][1] * 1.02]);
      for (let tooth = 0; tooth < teeth; tooth++) { const mid = tooth / teeth * TAU; side.forEach(([far, a]) => out.push([far * Math.cos(mid - a), far * Math.sin(mid - a)])); side.slice().reverse().forEach(([far, a]) => out.push([far * Math.cos(mid + a), far * Math.sin(mid + a)])); }
      return out;
    }
    const lm3Pin = (r, long, tol, name, col) => lb3Solid(lb3Turn([[r - 0.5, 0], [r, 0.5], [r, long - 0.5], [r - 0.5, long]], null, tol), name, col), LM3_PIN = { r: 3, hold: 2.4 };
    const LM3_CAP = 'Push a cap on each pin until it is firm. It must not touch the turning part. Use a drop of glue if a cap or a pin is loose.', LM3_KIND = { gear: [['all', 'Gears, board, pins and caps'], ['gears', 'Only the gears'], ['board', 'Only the board, pins and caps']], lever: [['lever', 'Balance lever with its stand']], pulley: [['pulley', 'Pulley with its frame']] };
    const lm3Topic = P => (LM3_KIND[P.topic] ? P.topic : 'gear');
    const LM3_LINES = [[10, 15, 20], [10, 20], [10, 30]];

    function lm3Gears(P, V, width, notes) {
      const T = V.tol, m = width / (30 + 2 * LM3_TIP), play = V.lp_play, high = Math.max(V.lp_high, V.thin + 1), { r, hold } = LM3_PIN, bore = r + play / 2, parts = [], gears = [], far = (one, two) => (one + two) * m / 2, floor = 6, boss = 0.8, knob = 2.6;
      if (V.kind !== 'board') {
        [30, 20, 15, 10].forEach(teeth => {
          const ring = lm3Gear(teeth, m, play, T), root = (teeth / 2 - LM3_ROOT) * m, in0 = bore + 3, out0 = root - 3, mid = (in0 + out0) / 2, room = out0 - in0, holes = [p3bHole(p3dCircle(0, 0, bore, T))], big = teeth > 10 ? Math.min(room / 2, mid * 0.36) : 0;
          if (big > 3) [30, 150, 210, 330].forEach(deg => holes.push(p3bHole(p3dCircle(mid * Math.cos(deg * DEG), mid * Math.sin(deg * DEG), big, T)))); const turn = root - knob - 2.5 > bore + 2.5 + knob; if (turn) holes.push(p3bHole(p3dCircle(0, -(root - knob - 2.5), knob, T)));
          const h = Math.min(9, 0.75 * room, 0.5 * root), ink = h > 2.5 ? lt3Num(String(teeth), h, V, { x: 0, y: mid }) : [];
          const part = lu3Relief({ outline: [ring, ...holes], high, edge: 0.3, foot: 0.3, tol: T, name: 'Gear', col: LM3_COL[teeth], steps: lu3Sunk(ink, high, 0.6) }); parts.push(part); gears.push({ teeth, ring, bore, part, turn });
        });
        if (gears.some(one => one.turn)) { parts.push(...lp3Many(lb3Peg(4.5, 9, knob - V.lt_fit, high, null, T, 'Turning knob', '#333333'), 2)); notes.push('Push a turning knob into the small hole of a gear and turn the gear with it.'); }
      }
      const pin = floor + boss + high + 0.6 + hold, board = [];
      if (V.kind !== 'gears') {
        const edge = 8, row = Math.max(17, 0.2 * 22.5 * m), W = far(10, 15) + far(15, 20) + 2 * edge, D = 3 * row + 4, shapes = [{ rings: [p3bRect(0, 0, W, D, 5, T)], fill: p3bFill([0, floor, 0]) }], ink = [];
        LM3_LINES.forEach((line, at) => { let x = edge; const y = D - 2 - (at + 0.5) * row, spots = line.map((teeth, i) => { if (i) x += far(line[i - 1], teeth); return { teeth, x, y }; }); board.push(spots); spots.forEach(one => { shapes.push({ rings: [p3dCircle(one.x, one.y, 5.4, T)], fill: p3bFill([0, floor + boss, 0]) }); const wide = one.x + 14 > W ? -1 : 1; ink.push(...lt3Num(String(one.teeth), 5, V, { x: one.x + wide * 10.5, y: one.y })); }); });
        board.flat().forEach(one => shapes.push({ rings: [p3dCircle(one.x, one.y, r + V.lt_fit, T)], fill: () => [] })); if (ink.length) shapes.push({ rings: ink, fill: p3bSink(0.6) }); parts.push(lp3Built(p3bBuild(shapes, [['Gear board', '#d9b46c']], T), 'Gear board'), ...lp3Many(lm3Pin(r, pin, T, 'Pin', '#333333'), 3), ...lp3Many(lt3Cap(LM3_PIN, V, '#333333'), 3));
      }
      notes.push('All gears fit together. The board has three lines, as on the sheet: 10, 15 and 20 teeth; 10 and 20; 10 and 30. Use one line at a time.', `The module of the teeth is ${p3dMm(m)} mm. The play between the teeth is ${p3dMm(play)} mm. Print all gears with the same play.`, 'Rub the teeth with a dry brush, and turn the gears by hand for a minute. They run better after that.'); if (V.kind !== 'gears') notes.push(LM3_CAP); if (V.kind === 'board') notes.push('The pins are as long as the thickness of the gears needs. Choose the same thickness for both.');
      return { parts, info2: { m, play, gears, board, far, bore, r } };
    }
    function lm3Lever(P, V, width, notes) {
      const T = V.tol, s = width / 176, step = 25 * s, { r, hold } = LM3_PIN, coin = Math.min(V.lm_coin, step - 1), wide = Math.max(27, coin + 3), bar = 7, lift = 12, bore = r + V.lp_play / 2, half = width / 2, shapes = [{ rings: [p3bRect(-half, 0, width, bar, 1.5, T)], fill: p3bFill([0, wide, 0]) }], ridge = (x0, x1) => [-1, 1].forEach(side => { const a = side * x0, b = side * x1; shapes.push({ rings: [p3bRect(Math.min(a, b), bar - 0.5, Math.abs(b - a), 1.7, 0, T)], fill: p3bFill([0, wide, 0]) }); }), gap = coin / 2 + 0.3;
      ridge(step - gap - 1.6, step - gap); ridge(step + gap, 2 * step - gap); ridge(2 * step + gap, 3 * step - gap); ridge(3 * step + gap, Math.min(half - 0.3, 3 * step + gap + 1.6)); const y1 = bar + lift;
      shapes.push({ rings: [[[-9, bar - 1], [9, bar - 1], [6, y1], [-6, y1]]], fill: p3bFill([0, wide, 0]) }, { rings: [p3dCircle(0, y1, 6, T)], fill: p3bFill([0, wide, 0]) }, { rings: [p3dCircle(0, y1, bore, T)], fill: () => [] });
      const ink = [-3, -2, -1, 0, 1, 2, 3].flatMap(k => lt3Num(String(Math.abs(k)), 4.6, V, { x: k * step, y: bar / 2 })); if (ink.length) shapes.push({ rings: ink, fill: p3bSink(0.6) });
      // the stand: so high that the beam can tilt by 25 degrees
      const inner = wide + 3, cheek = 4, D = inner + 2 * cheek, tall = Math.ceil(3 + half * Math.sin(25 * DEG) + y1 + 3), foot = 24, slot = 5, fall = (tall - 10) / (foot - 6 - 2), W2 = 64, stand = [{ rings: [p3bRect(-W2 / 2, 0, W2, D, 4, T)], fill: p3bFill([0, 3, 0]) }];
      [0, D - cheek].forEach(y => { [-1, 1].forEach(side => stand.push({ rings: [p3bRect(side < 0 ? -foot + 2 : 6, y, foot - 8, cheek, 0, T)], fill: p3bFill([0, [-side * fall, 0, tall + 6 * fall], 0]) })); stand.push({ rings: [p3bRect(-6, y, 12, cheek, 0, T)], fill: p3bFill([0, tall, 0]) }, { rings: [p3bRect(-r - 0.25, y - 1, 2 * r + 0.5, cheek + 2, 0, T)], fill: was => (was.length ? [[0, tall - slot, 0]] : []) }); });
      const parts = [lp3Built(p3bBuild(shapes, [['Beam', '#d9b46c']], T), 'Beam'), lp3Built(p3bBuild(stand, [['Stand', '#5a9bd4']], T), 'Stand'), lb3Peg(5, 2, r, D + 0.6 + hold, null, T, 'Pin', '#333333'), lt3Cap(LM3_PIN, V, '#333333')];
      notes.push('Put the pin through the hole of the beam and lay it into the two slots of the stand. The hole is above the coins, so the beam comes back to level by itself.', 'The numbers are the marks 1, 2 and 3 of the sheet: each mark is as far from the next as from the middle. Use coins of one kind.', `A place holds a coin of up to ${p3dMm(coin)} mm.`, 'The beam is printed on its side, so that it is strong and its hole is round. If one side is a little heavier, stick a bit of tape under the other.');
      return { parts, info2: { step, coin, wide, bore, y1, tall, slot, r, half, bar, inner } };
    }
    function lm3Pulley(P, V, width, notes) {
      const T = V.tol, R = width / 2, { r, hold } = LM3_PIN, bore = r + V.lp_play / 2, deep = Math.max(3, Math.min(8, 0.17 * R)), rim = 1.6, high = 2 * rim + 2 * deep + 1, plate = 4, boss = 0.6, up = R + 13, parts = [];
      const wheel = lb3Solid(lm3Turn([[bore + 0.4, 0], [R - 0.5, 0], [R, 0.5], [R, rim], [R - deep, rim + deep], [R - deep, rim + deep + 1], [R, high - rim], [R, high - 0.5], [R - 0.5, high], [bore + 0.4, high], [bore, high - 0.4], [bore, 0.4]], T), 'Pulley wheel', '#5a9bd4');
      const side = lp3Built(p3bBuild([{ rings: [lu3Stroke([[0, 0], [0, up]], 20, T)], fill: p3bFill([0, plate, 0]) }, { rings: [p3dCircle(0, 0, 6, T)], fill: p3bFill([0, plate + boss, 0]) }, { rings: [p3dCircle(0, 0, bore, T), p3dCircle(0, up, bore, T)], fill: () => [] }], [['Side of the frame', '#d9b46c']], T), 'Side of the frame'), space = high + 2 * boss + 0.4;
      const tube = lb3Solid(lm3Turn([[bore + 0.4, 0], [6.6, 0], [7, 0.4], [7, space - 0.4], [6.6, space], [bore + 0.4, space], [bore, space - 0.4], [bore, 0.4]], T), 'Spacer', '#d9b46c'), pin = lb3Peg(5.4, 2, r, 2 * plate + space + 0.4 + hold, null, T, 'Pin', '#333333');
      for (let i = 0; i < V.lp_many; i++) parts.push(wheel, side, side, tube, pin, pin, lt3Cap(LM3_PIN, V, '#333333'), lt3Cap(LM3_PIN, V, '#333333'));
      notes.push('Put the wheel between the two sides with a pin through all three. The second pin holds the spacer at the top. The raised rings look to the wheel.', 'Hang the pulley up with a string round the spacer. Lay the pulling string into the groove.', `The groove is ${p3dMm(deep)} mm deep. Its sides slope by 45 degrees, so that it prints without support. The wheel of the sheet has a deeper one.`, 'With two pulleys you can also build a moving one, and pull with half of the force.', 'For small weights such as coins or a toy, not for lifting anything heavy or over people.', LM3_CAP);
      return { parts, info2: { R, deep, high, bore, r, up, space } };
    }
    lp3Own('moving-machines', {
      size: 'Width of the largest part (mm)', span: [60, 214], kinds: P => LM3_KIND[lm3Topic(P)], wide: P => ({ gear: +(4.5 * (30 + 2 * LM3_TIP)).toFixed(2), lever: 176, pulley: 60 }[lm3Topic(P)]),
      settings: P => {
        const topic = lm3Topic(P), play = Object.assign(lp3Set('play', topic === 'gear' ? 0.3 : 0.4, 0.1, 0.8), { label: topic === 'gear' ? 'Play between the teeth and round the pins (mm)' : 'Play round the pins (mm)', tip: 'If the parts turn stiffly, take more. If they rattle, take less. 0.3 mm suits most printers.' });
        return [...(topic === 'gear' ? [Object.assign(lp3Set('high', 6, 4, 12), { label: 'Thickness of the gears (mm)', tip: 'Thicker gears stay together better. The pins get longer with them.' })] : topic === 'lever' ? [{ k: 'lm_coin', label: 'Width of a coin (mm)', t: 'range', def: 22, min: 15, max: 30, step: 0.5, tip: 'Measure your coin and add half a millimetre. Two small ridges keep it in its place. A longer beam has room for wider coins.' }] : [Object.assign(lp3Set('many', 1, 1, 4), { label: 'How many pulleys' })]), play, lt3Fit, lp3Set('bed')];
      },
      make(P, V, width, notes) { const topic = lm3Topic(P), got = (topic === 'gear' ? lm3Gears : topic === 'lever' ? lm3Lever : lm3Pulley)(P, V, topic === 'lever' ? Math.max(130, width) : topic === 'pulley' ? Math.min(140, width) : width, notes); if (topic === 'lever' && width < 130) notes.push('The beam is at least 130 mm long, so that coins have room.'); if (topic === 'pulley' && width > 140) notes.push('The wheel is at most 140 mm wide.'); return Object.assign(lp3Lay(got.parts, { notes, which: V.lp_bed }), { info2: got.info2 }); }
    });

    /* ======================== spinning tops ======================== */
    // The disc of a sheet: its fills in their colours, round the middle, y up
    function lm3Disc(id, P) { const cap = lp3Page(id, P, 0), ring = cap.lines.filter(one => one.closed && one.pts.length > 30).map(one => mkBox([one.pts])).filter(one => Math.abs(one.w - one.h) < 0.5).sort((one, two) => two.w - one.w)[0]; if (!ring) return null; const x = (ring.x0 + ring.x1) / 2, y = (ring.y0 + ring.y1) / 2; return { fills: cap.fills.map(one => ({ col: one.col, rings: [one.pts, ...(one.holes || [])].map(pts => pts.map(p => [p[0] - x, y - p[1]])).map((pts, i) => ((mkArea(pts) > 0) === (i === 0) ? pts : pts.reverse())) })).filter(one => mkBox(one.rings).x1 < ring.w) }; }
    function lm3Top(id, P, V, width, notes) {
      const T = V.tol, printed = V.kind === 'print', R = width / 2 + (printed ? 0 : 4), floor = printed ? Math.max(V.lp_high, V.thin + 0.8) : Math.max(1.6, V.lp_high - 0.6), high = printed ? floor : floor + 1.2, fit = V.lt_fit, r = 3, deep = 7, parts = [], names = [['Disc', printed ? '#f4f1e8' : '#d9b46c']], shapes = [{ rings: [p3dCircle(0, 0, R, T)], fill: p3bFill([0, high, 0]) }];
      if (printed) {
        const page = Object.assign({}, P, { look: 'colour', btN: 1 }), got = lm3Disc(id, page), size = got && got.fills.length ? Math.max(...got.fills.map(one => { const b = mkBox(one.rings); return Math.max(b.x1, -b.x0, b.y1, -b.y0); })) : 0; if (!size) return { none: P3S_FAIL }; const k = (R - 0.8) / size, ink = Math.min(0.6, high - V.thin);
        got.fills.forEach(one => { const col = one.col.toLowerCase(); let no = names.findIndex(name => name[1] === col); if (no < 0) { no = names.length; names.push([id === 'benham-top' ? 'Pattern' : LM3_RAINBOW[col] || 'Colour', col]); } shapes.push({ rings: one.rings.map(ring => ring.map(p => [p[0] * k, p[1] * k])), fill: p3bFill([0, high - ink, 0], [high - ink, high, no]) }); });
        notes.push(names.length > 2 ? 'The colours need the 3MF and a printer with as many filaments. With one filament, choose the top for the paper disc.' : 'The pattern needs the 3MF and two filaments, black on white. The colours are only seen in good light.');
      } else { shapes.push({ rings: [p3dCircle(0, 0, width / 2 + 2, T)], fill: p3bFill([0, floor, 0]) }); notes.push('Cut the disc out of the sheet on the dashed line and lay it into the round tray. Push the handle through the paper: it holds the disc.'); }
      shapes.push({ rings: [p3dCircle(0, 0, r + fit, T)], fill: () => [] }); parts.push(lp3Built(p3bBuild(shapes, names, T), 'Disc'));
      const tip = 1.6, tall = 16, slope = Math.atan2(12 - tip, tall - 2.4 - tip), line = [[0, deep + r + fit], [r + fit, deep], [r + fit, 0.4], [r + fit + 0.4, 0], [11.5, 0], [12, 0.5], [12, 2.4]]; for (let i = 0; i <= 5; i++) { const a = slope + (Math.PI / 2 - slope) * i / 5; line.push(i === 5 ? [0, tall] : [tip * Math.cos(a), tall - tip + tip * Math.sin(a)]); }
      parts.push(lb3Solid(lm3Turn(line, T), 'Tip', '#c0392b'), lb3Peg(6, V.lm_grip, r, floor + deep - 0.5, lb3Flower, T, 'Handle', '#c0392b'));
      notes.push('Push the handle through the disc into the tip. Both should be tight: use a drop of glue if they are not.', 'Set the top on its tip, on a smooth table, and turn the handle quickly between two fingers.'); return { parts, info2: { R, high, floor, r, fit, deep, tall } };
    }
    const LM3_RAINBOW = { '#e53935': 'Red', '#fb8c00': 'Orange', '#fdd835': 'Yellow', '#43a047': 'Green', '#1e88e5': 'Blue', '#3949ab': 'Indigo', '#8e24aa': 'Violet' };
    [['benham-top', 'btD', [['print', 'Top with the pattern in two colours'], ['paper', 'Top with a tray for the paper disc']]], ['newton-spinner', 'nsD', [['paper', 'Top with a tray for the paper disc'], ['print', 'Top with the colours printed']]]].forEach(([id, key, kinds]) => lp3Own(id, {
      size: 'Width of the disc of the sheet (mm)', span: [50, 200], kinds, wide: P => Math.max(50, Math.min(180, +P[key] || 110)),
      settings: () => [Object.assign(lp3Set('high', 2.6, 1.6, 6), { label: 'Thickness of the disc (mm)', tip: 'A heavier disc turns longer. It must lie flat: use a clean bed.' }), { k: 'lm_grip', label: 'Length of the handle (mm)', t: 'range', def: 24, min: 12, max: 45, step: 1, tip: 'The part above the disc that the fingers turn.' }, lt3Fit, lp3Set('bed')],
      make(P, V, width, notes) { const got = lm3Top(id, P, V, width, notes); return got.none ? got : Object.assign(lp3Lay(got.parts, { notes, which: V.lp_bed }), { info2: got.info2 }); }
    }));
