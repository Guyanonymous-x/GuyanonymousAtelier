    /**
     * ============================================================================
     * V11 3D PRINT, THE SHEETS THAT ARE FOLDED, part 2: litre cube and centimetre cubes (409), base-ten blocks (425), number rods (412), sundial (207),
     * Ames room (814), zoetrope (809), hollow-face dragon (815), paper stage (989), knitting spool (882). The function that makes the bodies: p3bBuild in v11-ui-print3d-6boxes.js
     * ============================================================================
     */
    const P3B_SMALL = { text: 'Small parts: not for children under 3, who may choke on them.', kind: 'warn' };
    // US 16 CFR 1501.4: what fits into a cylinder 31.75 mm wide and 25.4 to 57.15 mm deep is a small part (https://www.law.cornell.edu/cfr/text/16/1501.4)
    const p3bIsSmall = (a, b, c) => { const list = [a, b, c].sort((p, q) => p - q); return Math.hypot(list[0], list[1]) < 31.75 && list[2] < 57.15; };

    /* A block of nx x ny x nz units at (x, y), with grooves between the units on the top and on the sides. no: its body */
    function p3bBlock(x, y, nx, ny, nz, unit, less, groove, no) {
      const w = nx * unit - less, d = ny * unit - less, h = nz * unit - (nz > 1 ? less : 0), out = [{ rings: [p3bRect(x, y, w, d)], fill: p3bFill([0, h, no]) }], wide = 0.6, deep = 0.4; if (!groove) return { shapes: out, w, d, h };
      const at = i => i * unit - less / 2 - wide / 2, tops = [];
      for (let i = 1; i < nx; i++) tops.push(p3bRect(x + at(i), y, wide, d)); for (let i = 1; i < ny; i++) tops.push(p3bRect(x, y + at(i), w, wide)); if (tops.length) out.push({ rings: tops, fill: p3bSink(deep) });
      if (nz > 1) out.push({ rings: [p3bRect(x, y, w, d), p3bHole(p3bRect(x + deep, y + deep, w - 2 * deep, d - 2 * deep))], fill: (was, px, py) => { let now = was; for (let i = 1; i < nz; i++) now = p3bCut(at(i), at(i) + wide)(now, px, py); return now; } });
      const notch = []; for (let i = 1; i < nx; i++) notch.push(p3bRect(x + at(i), y - 1, wide, 1 + deep), p3bRect(x + at(i), y + d - deep, wide, 1 + deep)); for (let i = 1; i < ny; i++) notch.push(p3bRect(x - 1, y + at(i), 1 + deep, wide), p3bRect(x + w - deep, y + at(i), 1 + deep, wide));
      if (notch.length) out.push({ rings: notch, fill: p3bFill() }); return { shapes: out, w, d, h };
    }

    /* ======================== 409: the litre cube and centimetre cubes ======================== */
    P3D_SHEETS['metric-tools'] = {
      size: 'Length of 1 decimetre (mm)', keep: true, span: [20, 200], loose: true, wide: () => 100,
      kinds: [['sheet', 'The cube that the sheet shows'], ['litre', '1 litre cube'], ['cubes', 'Centimetre cubes']],
      isCubes: (P, V) => V.kind === 'cubes' || (V.kind === 'sheet' && P.mTool === 'cubes'),
      settings: [
        p3bWallSet(2, 'The walls lie outside the litre: the inside stays exactly 1 decimetre each way.'), p3bFloorSet(2),
        { k: 'bx_grid', label: 'Square centimetres on the outside', t: 'bool', def: true, tip: 'Fine grooves: each side shows its 100 square centimetres. Inside, a line at every 100 millilitres.' },
        { k: 'bx_many', label: 'Number of small cubes', t: 'range', def: 10, min: 1, max: 100, step: 1, tip: 'How many centimetre cubes are printed at once. It does not change the litre cube.' },
        { k: 'bx_less', label: 'Small cubes smaller by (mm)', t: 'range', def: 0.1, min: 0, max: 0.5, step: 0.05, adv: true, tip: 'Plastic swells a little. Made this much smaller, ten cubes in a row measure 10 centimetres.' }
      ],
      make(P, V, width) {
        const k = width / 100, notes = [], exact = Math.abs(k - 1) < 1e-6;
        if (!exact) notes.push({ text: 'Set the length of 1 decimetre to 100 mm for the true size.', kind: 'warn' });
        if (this.isCubes(P, V)) {
          const unit = (+P.mCube === 2 ? 20 : 10) * k, less = +V.bx_less, many = Math.round(+V.bx_many), across = Math.min(many, Math.max(Math.ceil(Math.sqrt(many)), 1)), shapes = []; for (let i = 0; i < many; i++) shapes.push(...p3bBlock((i % across) * (unit + 4), Math.floor(i / across) * (unit + 4), 1, 1, 1, unit, less, false, 0).shapes.map(one => Object.assign(one, { fill: p3bFill([0, unit - less, 0]) })));
          const mL = (unit / 10) ** 3; notes.unshift(`Each cube is ${p3dMm(unit)} mm along each edge, less ${p3dMm(less)} mm of play. Its volume: ${p3dMm(mL)} cm³.`); if (p3bIsSmall(unit, unit, unit)) notes.push(P3B_SMALL);
          return p3bDone(p3bBuild(shapes, [['Centimetre cubes', P3B_COL2]], V.tol), { notes, loose: true, wall: unit - less, info: { unit, less, many } });
        }
        const inner = 100 * k, wall = p3bLeast(V, notes)(+V.bx_wall), floor = Math.max(V.thin, +V.bx_floor), high = floor + inner, deep = Math.min(0.4, (wall - V.thin) / 2, (floor - V.thin)), full = inner + 2 * wall, line = 0.6, shapes = [{ rings: [p3bRect(-wall, -wall, full, full)], fill: p3bFill([0, high, 0]) }, { rings: [p3bRect(0, 0, inner, inner)], fill: p3bFill([0, floor, 0]) }], grid = V.bx_grid && deep >= 0.15;
        if (grid) {
          const cm = inner / 10, rows = Array.from({ length: 9 }, (_, i) => (i + 1) * cm - line / 2), cut = wide => (was, x, y) => rows.reduce((now, z, i) => p3bCut(floor + z - (i === 4 ? wide : 0), floor + z + line + (i === 4 ? wide : 0))(now, x, y), was);
          shapes.push({ rings: [p3bRect(-wall, -wall, full, full), p3bHole(p3bRect(-wall + deep, -wall + deep, full - 2 * deep, full - 2 * deep))], fill: cut(0) });
          shapes.push({ rings: [p3bRect(-deep, -deep, inner + 2 * deep, inner + 2 * deep), p3bHole(p3bRect(0, 0, inner, inner))], fill: cut(0.3) });      // the line at 500 mL is wider
          shapes.push({ rings: rows.flatMap(at => [p3bRect(at, -wall - 1, line, 1 + deep), p3bRect(at, inner + wall - deep, line, 1 + deep), p3bRect(-wall - 1, at, 1 + deep, line), p3bRect(inner + wall - deep, at, 1 + deep, line)]), fill: p3bFill() });
          shapes.push({ rings: rows.flatMap(at => [p3bRect(at, 0, line, inner), p3bRect(0, at, inner, line)]), fill: p3bSink(deep) });
        } else if (V.bx_grid) notes.push('The walls are too thin for the lines.');
        notes.unshift(s => `Inside: ${p3dMm(inner * s.x)} × ${p3dMm(inner * s.y)} × ${p3dMm(inner * s.z)} mm. Full to the brim it holds ${I18N.num(+(inner ** 3 * s.x * s.y * s.z / 1e6).toFixed(3))} litre.`, 'Prints without supports: it stands on its bottom, open at the top.', ...(grid ? ['The lines inside stand at every 100 millilitres, the wide one at 500.'] : []));
        notes.push('A print can leak. Fill it with rice or sand, or with water after printing it with 4 or more walls. Not for drinking.');
        return p3bDone(p3bBuild(shapes, [['Litre cube', P3B_COL2]], V.tol), { notes, wall: wall - (grid ? 2 * deep : 0), info: { inner, wall, floor, deep: grid ? deep : 0 } });
      }
    };

    /* ======================== 425: base-ten blocks ======================== */
    const p3bLessSet = { k: 'bx_less', label: 'Blocks smaller by (mm)', t: 'range', def: 0.1, min: 0, max: 0.5, step: 0.05, adv: true, tip: 'Plastic swells a little. Made this much smaller, ten units still fit beside a rod.' };
    P3D_SHEETS['base-ten-blocks'] = {
      size: 'Length of a rod of ten (mm)', keep: true, span: [30, 210], loose: true, wide: P => 10 * (+P.btSize || 10),
      kinds: [['sheet', 'The pieces of the sheet'], ['cube', 'A thousand cube']],
      settings: [
        { k: 'bx_flats', label: 'Flats (hundreds)', t: 'range', def: 1, min: 0, max: 4, step: 1, on: V => V.kind === 'sheet', tip: 'How many flats, when the sheet shows a mix or flats.' },
        { k: 'bx_rods', label: 'Rods (tens)', t: 'range', def: 8, min: 0, max: 30, step: 1, on: V => V.kind === 'sheet', tip: 'How many rods, when the sheet shows a mix or rods.' },
        { k: 'bx_units', label: 'Units (ones)', t: 'range', def: 15, min: 0, max: 100, step: 1, on: V => V.kind === 'sheet', tip: 'How many units, when the sheet shows a mix or units.' },
        p3bLessSet
      ],
      make(P, V, width) {
        const unit = width / 10, less = +V.bx_less, cells = P.btCells !== false && unit >= 5, notes = [], names = [['Base-ten blocks', /^#/.test(P.btCol || '') ? P.btCol : P3B_COL2]];
        if (V.kind === 'cube') { const one = p3bBlock(0, 0, 10, 10, 10, unit, less, cells, 0); notes.push(`A cube of ten flats: ${p3dMm(one.w)} mm along each edge.`, 'In the slicer, 5 to 10% infill is enough.'); return p3bDone(p3bBuild(one.shapes, names, V.tol), { notes, wall: unit, info: { unit, less, one } }); }
        const all = P.btPieces || 'mix', items = [], add = (n, nx, ny) => { for (let i = 0; i < Math.round(n); i++) items.push({ nx, ny, w: nx * unit, d: ny * unit }); };
        if (all === 'mix' || all === 'flats') add(all === 'flats' ? Math.max(1, V.bx_flats) : V.bx_flats, 10, 10); if (all === 'mix' || all === 'rods') add(all === 'rods' ? Math.max(1, V.bx_rods) : V.bx_rods, 1, 10); if (all === 'mix' || all === 'units') add(all === 'units' ? Math.max(1, V.bx_units) : V.bx_units, 1, 1);
        if (!items.length) add(1, 1, 1); const most = 21 * unit < 140 ? 200 : Math.max(210, 10 * unit), shapes = (p3bShelf(items, most, 3.2), items).flatMap(one => p3bBlock(one.x, one.y, one.nx, one.ny, 1, unit, less, cells, 0).shapes), count = [10, 1].map(nx => items.filter(one => one.nx === nx && one.ny === 10).length), units = items.filter(one => one.ny === 1).length;
        notes.push(`Flats: ${count[0]}, rods: ${count[1]}, units: ${units}. A unit is ${p3dMm(unit)} mm along each edge.`); if (units && p3bIsSmall(unit, unit, unit)) notes.push(P3B_SMALL);
        return p3bDone(p3bBuild(shapes, names, V.tol), { notes, loose: true, wall: unit - less, info: { unit, less, items } });
      }
    };

    /* ======================== 412: number rods ======================== */
    P3D_SHEETS['number-rods'] = {
      size: 'Length of a rod of ten (mm)', keep: true, span: [30, 210], loose: true, wide: P => 10 * (+P.oUnit || 10), kinds: [['sheet', 'The rods of the sheet']],
      cols: ['#ffffff', '#e0262b', '#7cc242', '#9b3d97', '#ffd60a', '#16733a', '#262626', '#8a5a2b', '#1f5fbf', '#f58a1f'],      // as RODS of the sheet
      settings: [
        { k: 'bx_many', label: 'Rods or sets', t: 'range', def: 1, min: 1, max: 30, step: 1, tip: 'How many full sets, or how many rods when the sheet shows one length.' },
        { k: 'bx_deep', label: 'Depth of the numbers (mm)', t: 'range', def: 0.6, min: 0.2, max: 1.5, step: 0.1, on: () => true, tip: 'How deep the numbers are sunk into the rods. Switch the numbers off on the sheet for plain rods.' }, p3bLessSet
      ],
      make(P, V, width) {
        const unit = width / 10, less = +V.bx_less, sets = Math.round(+V.bx_many), full = !(+P.oSet > 0), list = full ? Array.from({ length: 10 }, (_, i) => 10 - i) : [+P.oSet], items = [], notes = [], shapes = [], names = [], bed = Math.max(205, 10 * unit), rows = [];
        for (let i = 0; i < sets; i++) list.forEach(n => items.push({ n, w: n * unit })); items.sort((p, q) => q.n - p.n);
        items.forEach(one => { let row = rows.find(r => r.w + 3.2 + one.w <= bed); if (!row) rows.push(row = { w: -3.2 }); one.x = row.w + 3.2; one.y = rows.indexOf(row) * (unit + 3.2); row.w = one.x + one.w; });
        items.forEach(one => {
          let no = names.findIndex(name => name[2] === one.n); if (no < 0) { no = names.length; names.push([`Rod of ${one.n}`, this.cols[one.n - 1], one.n]); }
          shapes.push(...p3bBlock(one.x, one.y, one.n, 1, 1, unit, less, !!P.oMarks && unit >= 5, no).shapes);
          if (P.oNums !== false) { const even = one.n % 2 === 0 && P.oMarks; shapes.push({ rings: p3sText(String(one.n), 0.6 * unit, { x: one.x + (one.w - less) / 2 + (even ? unit / 2 : 0), y: one.y + (unit - less) / 2, thin: Math.min(V.thin, 0.08 * unit), tol: V.tol, most: 0.8 * unit }).loops, fill: was => was.map(([a, , b]) => [a, unit - +V.bx_deep, b]) }); }
        });
        notes.push(full ? `Full sets of rods: ${sets}. A unit is ${p3dMm(unit)} mm.` : `Rods: ${sets}. A unit is ${p3dMm(unit)} mm.`); if (full) notes.push('Ten colours need ten filaments. With fewer, print one length at a time: choose it on the sheet.'); if (list.some(n => p3bIsSmall(unit, unit, n * unit))) notes.push(P3B_SMALL);
        return p3bDone(p3bBuild(shapes, names, V.tol), { notes, loose: true, wall: unit - less, info: { unit, less, items } });
      }
    };

    /* ======================== 207: sundial ======================== */
    // Angle of an hour line from the noon line, seen from above, for minutes after midnight on the clock; as the sheet does it. sun: hour angle of the sun
    const p3bHour = (P, minutes) => { const sun = (minutes - 720 + (+P.lonCorr || 0)) / 4 * DEG, ang = Math.atan2(Math.sin(+P.lat * DEG) * Math.sin(sun), Math.cos(sun)); return { sun, ang, way: P.hemi === 'S' ? -1 : 1 }; };
    P3D_SHEETS.sundial = {
      size: 'Width of the dial (mm)', wide: () => 150,
      kinds: [['sunk', 'Hour lines sunk into the plate'], ['colours', 'Hour lines in a second colour']],
      settings: [
        { k: 'bx_plate', label: 'Thickness of the plate (mm)', t: 'range', def: 4, min: 1.6, max: 12, step: 0.2, tip: 'How thick the round plate is. A thick one stays flat.' },
        { k: 'bx_style', label: 'Thickness of the gnomon (mm)', t: 'range', def: 4, min: 1.2, max: 10, step: 0.2, tip: 'The gnomon is the slanting part that throws the shadow. The hour lines leave room for its thickness, so the time stays right.' },
        { k: 'bx_deep', label: 'Depth of the lines (mm)', t: 'range', def: 0.6, min: 0.2, max: 2, step: 0.1, tip: 'How deep the lines and numbers are sunk. In a second colour they are flush and this thick.' },
        { k: 'bx_line', label: 'Width of the lines (mm)', t: 'range', def: 1, min: 0.4, max: 3, step: 0.1, tip: 'How wide the hour lines are. The middle of each line is the exact time.' }
      ],
      make(P, V, width) {
        const notes = [], R = width / 2, T = Math.max(V.thin, +V.bx_plate), deep = Math.min(+V.bx_deep, T - V.thin), g = Math.max(V.thin, +V.bx_style), tan = Math.tan(+P.lat * DEG), foot = -Math.round(320 * R) / 1000, band = 0.2 * R, ring = R - band, line = Math.min(+V.bx_line, 0.03 * R), long = Math.min(0.62 * R, 0.95 * R / tan), sink = [], hours = [], spots = [];
        // from a place on the edge of the gnomon along a direction to a circle round the middle of the plate
        const reach = (x, y, dx, dy, r) => { const b = x * dx + y * dy, c = x * x + y * y - r * r; return -b + Math.sqrt(Math.max(0, b * b - c)); }; let least = 1;
        for (let m = 300; m <= 1140; m += P.halfHours ? 30 : 60) { const one = p3bHour(P, m); if (Math.abs(one.ang) > Math.PI * 0.55) continue; if (hours.length) least = Math.min(least, Math.abs(one.ang - hours[hours.length - 1].ang)); hours.push(Object.assign(one, { m, full: m % 60 === 0 })); }
        hours.forEach(one => {
          // before noon the shadow is bounded by the edge of the gnomon on its own side, after noon by the other one; before 6 and after 18 o'clock (sun time) it is the edge across
          const noon = Math.abs(one.sun) < 1e-9, side = Math.sign(one.sun) * (Math.abs(one.sun) > Math.PI / 2 + 1e-9 ? -1 : 1), dx = one.way * Math.sin(one.ang), dy = Math.cos(one.ang), edges = noon ? [-1, 1] : [side * one.way]; one.lines = edges.map(e => {
            const x = e * g / 2, end = reach(x, foot, dx, dy, ring), start = one.full ? Math.min(0.6 * end, Math.max(0.16 * R, 2 * line / Math.max(0.01, least))) : end - 0.16 * R; sink.push(...p3bStroke([[x + start * dx, foot + start * dy], [x + end * dx, foot + end * dy]], line, V.tol)); return { x, dx, dy, start, end };
          });
          if (one.full) { const x = noon ? 0 : edges[0] * g / 2, far = reach(x, foot, dx, dy, R - 0.52 * band); one.at = [x + far * dx, foot + far * dy]; }
        });
        // the numbers, the most needed first; one without room is left out
        const words = (text, x, y, high) => p3sText(text, high, { x, y, thin: Math.max(V.thin, 0.6), tol: V.tol }), high = 0.5 * band; hours.filter(one => one.full).sort((p, q) => { const rank = one => { const h = one.m / 60; return h === 12 ? 0 : h % 3 === 0 ? 1 : h % 2 === 0 ? 2 : 3; }; return rank(p) - rank(q); }).forEach(one => { const h = one.m / 60, text = String(h > 12 ? h - 12 : h), made = words(text, one.at[0], one.at[1], high), { w } = made; if (spots.some(two => Math.abs(two.at[0] - one.at[0]) < (two.w + w) / 2 + 0.45 * high && Math.abs(two.at[1] - one.at[1]) < high + 1)) { one.at = null; return; } spots.push({ at: one.at, w }); one.text = text; sink.push(...made.loops); });
        // which way it is turned, and the latitude it is made for
        const pole = P.hemi === 'S' ? 'S' : 'N', big = 0.13 * R, stroke = Math.max(0.8, V.thin, 0.13 * big); sink.push(...p3bStroke([[0, -0.62 * R], [0, -0.44 * R]], stroke, V.tol), ...p3bStroke([[-0.045 * R, -0.5 * R], [0, -0.44 * R], [0.045 * R, -0.5 * R]], stroke, V.tol), ...words(pole, 0, -0.71 * R, big).loops, ...words(I18N.withLang(V.lang || I18N.lang, () => I18N.num(+(+P.lat).toFixed(1))) + '°', 0, -0.87 * R, 0.085 * R).loops);
        const colour = V.kind === 'colours', shapes = [{ rings: [p3dCircle(0, 0, R, V.tol)], fill: p3bFill([0, T, 0]) }, { rings: sink, fill: p3bSink(deep, colour ? 1 : null) }, { rings: [p3bRect(-g / 2, foot, g, long)], fill: p3bFill([0, [0, tan, T - foot * tan], 0]) }];
        notes.push(P.hemi === 'S' ? 'Put it level, in the sun, with the arrow S to true south. The gnomon then rises to the south.' : 'Put it level, in the sun, with the arrow N to true north. The gnomon then rises to the north.', `It is right for the latitude ${I18N.num(+(+P.lat).toFixed(1))}° only: the gnomon leans at that angle. Do not stretch it in one direction.`, 'It shows sun time. That differs from the clock by up to 16 minutes in the course of the year. In summer time, add 1 hour.', 'Prints without supports. In the sun PLA goes soft: PETG or ASA lasts longer outdoors.');
        return p3bDone(p3bBuild(shapes, [['Dial', '#d8c8a0']].concat(colour ? [['Lines and numbers', '#3b3026']] : []), V.tol), { notes, wall: Math.min(g, T - deep), info: { R, T, g, foot, long, hours, deep, line } });
      }
    };

    /* ======================== 814: Ames room ======================== */
    /*
     * The sheet moves every point p of an ordinary room (x -60 to 60, y 100 to 190 from the eye, z -40 to 40) to p / (1 + x / 180): the eye at 0 sees the same. All planes stay planes,
     * and the walls stay upright: x' runs from -90 to 45, the back wall is y' = 190 (1 - x' / 180), a height c becomes c (1 - x' / 180). Here x', y' and the heights are in units of k mm.
     */
    P3D_SHEETS['ames-room'] = {
      size: 'Width of the room inside (mm)', wide: () => 100, loose: true,
      kinds: [['sunk', 'Room with its peep hole, floor squares sunk'], ['colours', 'Room with its peep hole, floor squares in a second colour']],
      settings: [
        p3bWallSet(2, 'The walls lie outside the room, so its inside keeps the measures that the trick needs.'),
        { k: 'bx_hole', label: 'Width of the peep hole (mm)', t: 'range', def: 5, min: 2, max: 12, step: 0.5, tip: 'A small hole keeps your eye in the right place. A larger one lets in a camera.' }, p3bPlaySet(),
        { k: 'bx_deep', label: 'Depth of the floor squares (mm)', t: 'range', def: 0.6, min: 0.2, max: 2, step: 0.1, adv: true, tip: 'How deep the dark squares are sunk. In a second colour they are flush and this thick.' }
      ],
      make(P, V, width) {
        const k = width / 135, notes = [], w = p3bLeast(V, notes)(+V.bx_wall), colour = V.kind === 'colours', n = 1 / 180, deep = +V.bx_deep, F = Math.max(V.thin + deep, 1.6), up = 60 * k + F, back = +V.bx_play;
        const spot = (x, y) => { const s = k / (1 + n * x); return [x * s, y * s]; }, level = c => [-c * n, 0, c * k + up], yAt = (c, x) => c * k - c * n * x;      // the line on the ground of the plane at distance c, and the plane at height c
        const xl = -90 * k, xr = 45 * k, slope = Math.sqrt(1 + (190 * n) ** 2), front = 100, wideAt = x => yAt(190, x), shapes = [], names = [['Room', /^#/.test(P.c2 || '') ? P.c2 : '#f2e3c0']], rail = Math.max(2.4, V.thin), hole = Math.min(+V.bx_hole, 14 * k), wallHigh = up + hole / 2 + Math.max(4, 6 * k), half = 20 * k;
        // the tongue from the peep wall to the room, the peep wall and its two buttresses
        shapes.push({ rings: [[[-half, -rail], [half, -rail], [half, yAt(front, half) + w], [-half, yAt(front, -half) + w]]], fill: p3bFill([0, F, 0]) }, { rings: [p3bRect(-half, -rail, 2 * half, rail)], fill: p3bFill([0, wallHigh, 0]) }, { rings: [p3bRect(-hole / 2, -rail - 1, hole, rail + 1)], fill: p3bCut(up - hole / 2, up + hole / 2) });
        const lean = 0.62 * wallHigh, foot = 20 * k; [-half, half - rail].forEach(x => shapes.push({ rings: [p3bRect(x, 0, rail, foot)], fill: p3bFill([0, [0, -(lean - F) / foot, lean], 0]) }));
        shapes.push({ rings: [[[xl - w, yAt(front, xl - w)], [xr + w, yAt(front, xr + w)], [xr + w, wideAt(xr + w) + w * slope], [xl - w, wideAt(xl - w) + w * slope]]], fill: p3bFill([0, level(40), 0]) });
        shapes.push({ rings: [[[xl, yAt(front, xl) - 1], [xr, yAt(front, xr) - 1], [xr, wideAt(xr)], [xl, wideAt(xl)]]], fill: p3bFill([0, level(-40), 0]) });
        // floor: 8 x 6 squares as the eye sees them; each a hair smaller, so that two corners never meet
        const dark = []; for (let j = 0; j < 6; j++) for (let i = 0; i < 8; i++) if ((i + j) % 2 === 0) { const x0 = -60 + 15 * i, y0 = 190 - 15 * j, ring = [spot(x0, y0 - 15), spot(x0 + 15, y0 - 15), spot(x0 + 15, y0), spot(x0, y0)], mid = [0, 1].map(a => ring.reduce((sum, p) => sum + p[a], 0) / 4); dark.push(ring.map(p => p.map((v, a) => v + (mid[a] - v) * 0.1 / Math.max(1, Math.hypot(p[0] - mid[0], p[1] - mid[1]))))); }
        if (colour) names.push(['Floor squares', /^#/.test(P.c1 || '') ? P.c1 : '#2c2c2c']); const figure = names.length; names.push(['Two figures', /^#/.test(P.c3 || '') ? P.c3 : '#c0392b']);
        shapes.push({ rings: dark, fill: p3bSink(deep, colour ? 1 : null) });
        // the window of the sheet in the back wall, as four panes sunk into it
        const pane = Math.min(0.8, w - V.thin); if (pane > 0.2) [[-18, -1.5], [1.5, 18]].forEach(([a, b]) => { const p = spot(a, 190)[0], q = spot(b, 190)[0]; shapes.push({ rings: [[[p, wideAt(p)], [q, wideAt(q)], [q, wideAt(q) + pane * slope], [p, wideAt(p) + pane * slope]]], fill: (was, x, y) => p3bCut(level(-4), level(8.5))(p3bCut(level(11.5), level(24))(was, x, y), x, y) }); });
        // two equal figures, each in a level hole in a back corner
        const tall = 33 * k, body = 0.15 * tall, hollow = body + back, places = [spot(-41, 168), spot(41, 168)], steep = 40 * n, foot2 = steep * hollow + deep + 1.4 * k, holes = places.map(p => ({ p, low: p3bAt(level(-40), p[0], p[1]) - foot2 }));
        holes.forEach(({ p, low }) => shapes.push({ rings: [p3dCircle(p[0], p[1], hollow, V.tol)], fill: p3bFill([0, Math.max(0.6, low), 0]) }));
        const made = p3bBuild(shapes, names.slice(0, figure), V.tol); if (!made) return { none: P3S_FAIL };
        const r = 0.17 * tall, neck = 0.55 * r, headAt = foot2 + tall - r, from = Math.asin(neck / r), turned = (x, y) => p3bTurned([[0, 0], [body, 0], [body, foot2 + 0.1 * tall], [0.62 * body, foot2 + 0.55 * tall], [neck, headAt - r * Math.cos(from)], ...Array.from({ length: 24 }, (_, i) => { const a = from + (Math.PI - from) * (i + 1) / 25; return [r * Math.sin(a), headAt - r * Math.cos(a)]; }), [0, headAt + r]], x, y, V.tol);
        // they are printed in front of the room, where it stands far back
        const men = [0, 1].map(i => turned(-made.shift[0] + xl + body + 1 + i * (2 * body + 5), -made.shift[1] + 30 * k)), people = p3sJoin(men), single = p3sJoin([made.single, ...men]); if (!p3dClosed(single.pts, single.tri)) return { none: P3S_FAIL };
        const bodies = made.bodies.concat([{ name: names[figure][0], col: names[figure][1], mesh: people }]), facts = p3dFacts(single); bodies.forEach((one, i) => { one.part = i < figure ? 0 : 1; });
        notes.unshift('Prints without supports. Put a figure in the hole in each back corner. They are equally tall.', 'Close one eye and look through the hole in the small wall: the room looks square, one figure like a giant and the other tiny. A phone camera sees it too.');
        if (colour) notes.push('The floor squares take a second filament only in the floor.'); notes.push('Keep the proportions when you change the size, or the trick is lost.');
        return { W: facts.W, D: facts.D, H: facts.H, volume: facts.volume, bodies, single, notes, loose: true, wall: Math.min(w - (pane > 0.2 ? pane : 0), rail), info: { k, w, F, up, holes, body, tall, hollow, foot2, shift: made.shift, men } };
      }
    };

    /* ======================== 809: zoetrope ======================== */
    P3D_SHEETS.zoetrope = {
      size: 'Width of the drum inside (mm)', keep: true, span: [40, 200], loose: true, wide: P => (+P.zoC || 300) / Math.PI,
      kinds: [['set', 'Drum and stand'], ['drum', 'Only the drum'], ['stand', 'Only the stand']],
      settings: [
        p3bWallSet(1.6, 'The walls lie outside: the picture strip of the sheet fits inside exactly.'), p3bPlaySet(),
        { k: 'bx_slit', label: 'Width of the slits (mm)', t: 'range', def: 2.2, min: 1, max: 6, step: 0.1, tip: 'As on the sheet. Narrower slits give a sharper but darker picture.' },
        { k: 'bx_pin', label: 'Thickness of the pin (mm)', t: 'range', def: 6, min: 3, max: 12, step: 0.5, adv: true, tip: 'The drum turns on this pin of the stand.' }
      ],
      make(P, V, width) {
        const notes = [], n = Math.round(+P.zoN) || 12, k = width / this.wide(P), C = (+P.zoC || 300) * k, R = C / TAU, w = p3bLeast(V, notes)(+V.bx_wall), F = Math.max(V.thin, 2), fw = C / n, high = Math.min(60 * k, fw * 1.6 + 40 * k), slit = Math.min(+V.bx_slit, fw * 0.4), pin = +V.bx_pin / 2, bore = pin + +V.bx_play, hub = bore + Math.max(3, V.thin), boss = 10, shapes = [], names = [], drum = V.kind !== 'stand', stand = V.kind !== 'drum', top = F + high, low = top - 3 * k - high * 0.45, foot = Math.max(22, 0.55 * R), step = pin + 3;
        if (drum) {
          names.push(['Drum', '#2b2b2b']); const ring = (r, fill) => shapes.push({ rings: [p3dCircle(0, 0, r, V.tol)], fill }); ring(R + w, p3bFill([0, top, 0])); ring(R, p3bFill([0, F, 0])); ring(hub, p3bFill([0, boss, 0])); ring(bore, p3bFill());
          for (let i = 0; i < n; i++) { const a = i * TAU / n, co = Math.cos(a), si = Math.sin(a), at = (u, v) => [u * co - v * si, u * si + v * co], out = R + w + 1, inn = R * 0.97; shapes.push({ rings: [[at(inn, -slit / 2), at(out, -slit / 2), at(out, slit / 2), at(inn, slit / 2)]], fill: p3bCut(low, top - 3 * k) }); }
        }
        const x = drum ? R + w + foot + 4 : 0, no = names.length, column = 14; if (stand) { names.push(['Stand with its pin', P3B_COL]); [[foot, 3.2], [step, column], [pin, column + boss + 6]].forEach(([r, z]) => shapes.push({ rings: [p3dCircle(x, 0, r, V.tol)], fill: p3bFill([0, z, no]) })); }
        if (drum) notes.push(s => `The drum measures ${p3dMm(Math.round(10 * C * s.x) / 10)} mm round the inside, as long as the picture strip, and has ${n} slits.`, 'Prints without supports. Each slit is closed at the top by a short bridge.'); if (drum && stand) notes.push('Put the drum on the pin of the stand and spin it with a finger. A drop of oil helps.');
        if (drum) notes.push('Print the strip of page 2 on paper and lay it inside, at the bottom, pictures inwards. Black filament makes the pictures clearest.');
        return p3bDone(p3bBuild(shapes, names, V.tol), { notes, loose: true, wall: w, info: { R, w, F, high, low, top, slit, n, pin, bore, boss, column, C, x } });
      }
    };

    /* ======================== 815: hollow-face dragon ======================== */
    P3D_SHEETS['hollow-dragon'] = {
      size: 'Width of the dragon (mm)', wide: () => 100,
      kinds: [['sunk', 'Standing, face sunk in one colour'], ['colours', 'Standing, eyes and lines in colour']],
      settings: [
        { k: 'bx_wall', label: 'Thickness of the walls (mm)', t: 'range', def: 2.4, min: 0.8, max: 6, step: 0.2, tip: 'How thick the folded face is. The front keeps the shape of the paper dragon.' },
        { k: 'bx_deep', label: 'Depth of the eyes and lines (mm)', t: 'range', def: 0.8, min: 0.2, max: 2, step: 0.1, tip: 'How deep the face is cut. In colour, the parts are flush and this thick.' }
      ],
      make(P, V, width) {
        // the folded paper seen from above: the net of the sheet is 150 wide, folded at 35, 75 and 115. The face is a V of 90 degrees that points away, the flaps go back
        const half = Math.SQRT1_2, flap = 0.36, notes = [], legs = [[0, 35, [flap, -Math.sqrt(1 - flap * flap)]], [35, 75, [half, half]], [75, 115, [half, -half]], [115, 150, [flap, Math.sqrt(1 - flap * flap)]]], across = legs.reduce((sum, [a, b, d]) => sum + (b - a) * d[0], 0);
        const k = width / across, w = p3bLeast(V, notes)(+V.bx_wall), deep = Math.min(+V.bx_deep, w - V.thin), colour = V.kind === 'colours', corners = [[0, 0]]; legs.forEach(([a, b, d]) => { const p = corners[corners.length - 1]; corners.push([p[0] + (b - a) * k * d[0], p[1] + (b - a) * k * d[1]]); });
        const left = d => [-d[1], d[0]], tips = corners.map((_, i) => { const one = legs[Math.max(0, i - 1)][2], two = legs[Math.min(3, i)][2], p = left(one), q = left(two), dot = 1 + p[0] * q[0] + p[1] * q[1]; return [(p[0] + q[0]) / dot, (p[1] + q[1]) / dot]; });      // into the wall, away from who looks
        // a place on the ground: u on the net, d into the wall
        const place = no => (u, d) => { const [a, b, way] = legs[no], c = corners[no], n = left(way); if (Math.abs(u - a) < 2e-4) return [c[0] + tips[no][0] * d, c[1] + tips[no][1] * d]; if (Math.abs(u - b) < 2e-4) { const e = corners[no + 1]; return [e[0] + tips[no + 1][0] * d, e[1] + tips[no + 1][1] * d]; } return [c[0] + (u - a) * k * way[0] + n[0] * d, c[1] + (u - a) * k * way[1] + n[1] * d]; };
        const edge = [[0, 30], [35, 25], [42, 2], [52, 22], [75, 18], [98, 22], [108, 2], [115, 25], [150, 30]], shapes = [], names = [['Dragon', /^#/.test(P.c1 || '') ? P.c1 : '#4caf50']], topAt = u => { for (let i = 1; i < edge.length; i++) if (u <= edge[i][0]) { const [p, q] = [edge[i - 1], edge[i]]; return p[1] + (q[1] - p[1]) * (u - p[0]) / (q[0] - p[0]); } return 30; };
        // the walls: a column for each straight piece of the upper edge
        legs.forEach(([a, b, way], no) => { const at = place(no), cuts = [a, ...edge.map(p => p[0]).filter(u => u > a && u < b), b]; for (let i = 1; i < cuts.length; i++) { const [u, v] = [cuts[i - 1], cuts[i]], g = -(topAt(v) - topAt(u)) / (v - u), c = corners[no], z = (100 - topAt(u)) * k - g * (u - a) * k; shapes.push({ rings: [[at(u, 0), at(v, 0), at(v, w), at(u, w)]], fill: p3bFill([0, [g * way[0], g * way[1], z - g * (c[0] * way[0] + c[1] * way[1])], 0]) }); } });
        const circle = (cx, cy, rx, ry, many) => Array.from({ length: many }, (_, i) => { const t = (i + 0.5) * TAU / many; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]; }), stroke = (line, thick) => { const upper = [], lower = []; line.forEach((p, i) => { const q = line[Math.max(0, i - 1)], r = line[Math.min(line.length - 1, i + 1)], len = Math.hypot(r[0] - q[0], r[1] - q[1]), n = [-(r[1] - q[1]) / len * thick / 2, (r[0] - q[0]) / len * thick / 2]; upper.push([p[0] + n[0], p[1] + n[1]]); lower.push([p[0] - n[0], p[1] - n[1]]); }); return upper.concat(lower.reverse()); };
        const thick = Math.max(1, V.thin * 1.2) / k, eyes = [], darks = [], mouth = Array.from({ length: 28 }, (_, i) => { const u = 48.5 + i * 53 / 27; return [u, 82 + 8 * Math.sqrt(Math.max(0, 1 - ((u - 75) / 27.5) ** 2))]; });
        [-1, 1].forEach(s => { const ex = 75 + s * 15; eyes.push([circle(ex, 44, 9, 6, 40), circle(ex, 44, 2.2, 5, 24)]); darks.push(circle(ex, 44, 2.2, 5, 24), circle(75 + s * 6, 70, 2.4, 1.6, 20)); const brow = [[ex - s * 12, 33], [ex + s * 2, 30], [ex + s * 11, 35]]; darks.push(stroke(s > 0 ? brow : brow.reverse(), 1.5 * thick)); });
        darks.push(stroke(mouth.filter(p => p[0] <= 75).concat([[75, 90]]).filter((p, i, all) => !i || p[0] - all[i - 1][0] > 0.05), 1.2 * thick), stroke([[75, 90]].concat(mouth.filter(p => p[0] > 75.05)), 1.2 * thick));
        for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) { const x = 4 + i * 16 + (j % 2) * 8, y = 38 + j * 8.6; if ((x > 30 && x < 120) || x < 5 || x > 145) continue; darks.push(stroke(Array.from({ length: 13 }, (_, m) => [x - 3.2 * Math.cos(Math.PI * (m + 0.35) / 12.7), y + 3.2 * Math.sin(Math.PI * (m + 0.35) / 12.7)]), thick)); }
        // on the walls: the net is measured downwards from its upper edge, the wall upwards from the bed. Each part keeps clear of the folds
        const lay = (rings, no) => { const all = mkBox(rings), leg = legs.findIndex(([a, b]) => (all.x0 + all.x1) / 2 < b), [a, b] = legs[leg], keep = v => (v === a || v === b ? v : Math.min(b - 0.3 / k, Math.max(a + 0.3 / k, v))), at = place(leg); shapes.push(...p3bOnWall(rings.map(ring => ring.map(([u, v]) => [(keep(u) - a) * k, (100 - v) * k])), corners[leg], legs[leg][2], 1, deep, no, (u, d) => at(a + u / k, d))); };
        // sunk in one colour: the pupil stays standing in the eye
        if (colour) { names.push(['Eyes', /^#/.test(P.c2 || '') ? P.c2 : '#fdd835'], ['Pupils, mouth and scales', '#1d1d1d']); eyes.forEach(one => lay(one, 1)); darks.forEach(one => lay([one], 2)); } else { eyes.forEach(one => lay(one, null)); darks.forEach((one, i) => { if (i % 3 !== 0 || i > 5) lay([one], null); }); }
        notes.push('Prints without supports: it stands on its lower edge, as the folded paper does. A brim in the slicer holds it.', 'The face is hollow. Put it on a table, step back, close one eye and move slowly from side to side: it seems to turn and follow you.', 'Even light from the front works best.');
        return p3bDone(p3bBuild(shapes, names, V.tol), { notes, wall: w - deep, info: { k, w, deep, corners } });
      }
    };

    /* ======================== 989: the paper stage ======================== */
    P3D_SHEETS['puppet-stage'] = {
      size: 'Width of the stage (mm)', wide: () => 168, keep: true, span: [80, 300],      // STAGE of the sheet: 168 wide, 186 high, 66 deep; opening 124 x 118, 46 below the top
      kinds: [['front', 'The front with its curtains'], ['rest', 'Two sides and the floor'], ['frontc', 'The front with coloured curtains']],
      settings: [
        { k: 'bx_wall', label: 'Thickness of the plates (mm)', t: 'range', def: 3, min: 2, max: 6, step: 0.2, tip: 'All four plates are this thick. The parts fit together only when each is printed with the same setting.' }, p3bPlaySet(),
        { k: 'bx_rise', label: 'Height of the curtains (mm)', t: 'range', def: 1, min: 0.4, max: 3, step: 0.2, on: V => V.kind !== 'rest', tip: 'How far the curtains and the gold band stand out from the front.' }
      ],
      make(P, V, width) {
        const k = width / 168, t = Math.max(+V.bx_wall, 2 * V.thin + 0.4), play = +V.bx_play, W = 168 * k, H = 186 * k, D = 66 * k, notes = [], shapes = [], side = V.kind === 'rest', low = 22 * k, skin = Math.max(1, V.thin), tab = t - skin - 0.3, long = 16 * k, atX = 7 * k, sills = [0.2 * H, 0.8 * H], floorAt = low - t - 2.5 * k, info = { t, play, tab, long, low, floorAt, atX, skin, W, H, D };
        if (!side) {
          const colour = V.kind === 'frontc', rise = +V.bx_rise, r = colour ? 1 : 0, gold = colour ? 2 : 0, names = [['Stage front', '#e9d3a6']].concat(colour ? [['Curtains', '#b3262e'], ['Gold band', '#e0a92e']] : []), box = (x0, y0, x1, y1) => p3bRect(x0 * k, y0 * k, (x1 - x0) * k, (y1 - y0) * k), left = 22, right = 146, add = (rings, z, no) => shapes.push({ rings, fill: p3bFill([0, t, 0], [t, t + z, no]) });
          shapes.push({ rings: [p3bRect(0, 0, W, H, 3 * k, V.tol)], fill: p3bFill([0, t, 0]) });
          [[5, left], [right, 163]].forEach(([a, b]) => { const folds = [1, 2].map(i => a + (b - a) * i / 3); [a, ...folds].forEach((x, i, all) => add([box(x + (i ? 0.6 : 0), 14, all[i + 1] == null ? b : all[i + 1] - 0.6, 146)], rise, r)); add([box(a - 0.8, 66, b, 71)], rise * 1.5, gold); });
          shapes.push({ rings: [box(left, 22, right, 140)], fill: p3bFill() });
          const swag = [[5, 164]]; for (let i = 0; i < 5; i++) for (let j = i ? 1 : 0; j <= 12; j++) swag.push([5 + 158 * (i + j / 12) / 5, 146 - 9 * Math.sin(Math.PI * j / 12)]); swag.push([163, 164]); add([swag.map(([x, y]) => [x * k, y * k])].map(ring => (mkArea(ring) > 0 ? ring : p3bHole(ring))), rise * 1.5, r);
          add([[[5, 164.8], [163, 164.8], [163, 178], ...Array.from({ length: 23 }, (_, i) => [163 - 158 * (i + 1) / 24, 178 + 5 * Math.sin(Math.PI * (i + 1) / 24)]), [5, 178]].map(([x, y]) => [x * k, y * k])], rise * 1.5, gold); add(Array.from({ length: 9 }, (_, i) => p3dCircle((168 * (i + 0.5) / 9) * k, 7 * k, 3.4 * k, V.tol)), rise, gold);
          // blind slots in the back, which lies on the bed: for the tabs of the sides and of the floor
          const slots = [atX, W - atX].flatMap(x => sills.map(y => p3bRect(x - t / 2 - play, y - long / 2 - play, t + 2 * play, long + 2 * play))).concat([0.3, 0.7].map(x => p3bRect(x * W - long / 2 - play, floorAt - play, long + 2 * play, t + 2 * play))); shapes.push({ rings: slots, fill: (was, x, y) => p3bCut(0, t - skin)(was, x, y) });
          notes.push('Print the front lying on its back. The slots for the other parts are in the back.', 'The sides and the floor are a print of their own: choose them in the list above.', 'The scenery and the puppets stay paper: they are the pictures of the sheet.');
          return p3bDone(p3bBuild(shapes, names, V.tol), { notes, wall: skin, info: Object.assign(info, { slots }) });
        }
        // a side lies flat: x is its depth, the edge with the tabs towards the front at the left; y is its height
        const plate = no => { const x = no * (D + tab + 4) + tab, ring = p3bRect(x, 0, D, H); shapes.push({ rings: [ring], fill: p3bFill([0, t, no]) }, { rings: sills.map(y => p3bRect(x - tab, y - long / 2, tab + 0.5, long)), fill: p3bFill([0, t, no]) }, { rings: [p3bRect(x + 14 * k, low + 1.5 * k, 40 * k, 108 * k, 2 * k, V.tol)], fill: p3bFill() }, { rings: [0.5].map(m => p3bRect(x + m * D - long / 2 - play, floorAt - play, long + 2 * play, t + 2 * play)), fill: p3bFill() }); return x; };
        const at = [plate(0), plate(1)], inner = W - 2 * atX - t - 2 * 0.2, fx = at[1] + D + 4 + t, fy = 0;
        // the floor stands between the sides; it lies turned by a quarter: x is its depth, y the width of the stage
        shapes.push({ rings: [p3bRect(fx, fy + t, D, inner)], fill: p3bFill([0, t, 2]) }, { rings: [0.5].flatMap(m => [p3bRect(fx + m * D - long / 2, fy, long, t + 0.5), p3bRect(fx + m * D - long / 2, fy + t + inner - 0.5, long, t + 0.5)]), fill: p3bFill([0, t, 2]) }, { rings: [0.3, 0.7].map(m => p3bRect(fx - tab, fy + t + (m * W - atX - t / 2 - 0.2) - long / 2, tab + 0.5, long)), fill: p3bFill([0, t, 2]) });
        notes.push('Put the tabs of the floor into the slots of the two sides, then push the front onto all the tabs. A drop of glue makes it lasting.', 'Clip the scenery to the open back edges.');
        return p3bDone(p3bBuild(shapes, [['First side', '#e9d3a6'], ['Second side', '#e9d3a6'], ['Stage floor', '#d9b27c']], V.tol), { notes, loose: true, wall: t, info: Object.assign(info, { inner, at, fx, fy }) });
      }
    };

    /* ======================== 882: knitting spool ======================== */
    P3D_SHEETS['learn-spool-knitting'] = {
      size: 'Width of the hole (mm)', keep: true, span: [12, 120], wide: () => 40, kinds: [['spool', 'Knitting spool']],
      settings: [
        { k: 'bx_pegs', label: 'Number of pegs', t: 'range', def: 5, min: 3, max: 24, step: 1, tip: 'The sheet uses 5 sticks. More pegs give a closer, wider cord.' },
        { k: 'bx_peg', label: 'Height of the pegs (mm)', t: 'range', def: 20, min: 8, max: 30, step: 1, tip: 'How far the pegs stand above the rim: 2 cm on the sheet. Shorter ones are stronger.' },
        { k: 'bx_tube', label: 'Height of the tube (mm)', t: 'range', def: 50, min: 15, max: 120, step: 1, tip: 'The part that you hold.' },
        { k: 'bx_wall', label: 'Thickness of the walls (mm)', t: 'range', def: 4, min: 2, max: 8, step: 0.2, tip: 'Of the tube and of the pegs. Pegs under 3 mm break easily.' }
      ],
      make(P, V, width) {
        const notes = [], R = width / 2, w = p3bLeast(V, notes)(+V.bx_wall), n = Math.round(Math.min(+V.bx_pegs, Math.max(3, Math.floor(TAU * (R + w / 2) / (2.2 * Math.max(3, w)))))), tube = +V.bx_tube, top = tube + +V.bx_peg, across = Math.max(3, Math.min(8, w * 1.5)), shapes = [{ rings: [p3dCircle(0, 0, R + w, V.tol)], fill: p3bFill([0, tube, 0]) }], lip = Math.min(1, w / 3), groove = Math.max(1.2, 0.3 * across), deep = Math.min(1.2, w / 3);
        for (let i = 0; i < n; i++) {
          const a = i * TAU / n, co = Math.cos(a), si = Math.sin(a), at = (u, v) => [u * co - v * si, u * si + v * co], far = Math.sqrt((R + w) ** 2 - across * across / 4) - 0.02, near = R + 0.02, rect = (u0, u1, half) => [at(u0, -half), at(u1, -half), at(u1, half), at(u0, half)], slant = (z, u) => [co, si, z - u];
          // a peg, a lip on its outside that keeps the loops on (45 degrees underneath), and a groove for the needle
          shapes.push({ rings: [rect(near, far, across / 2)], fill: p3bFill([0, top, 0]) }, { rings: [rect(far, far + lip, across / 2)], fill: was => was.filter(part => part[1] <= tube).concat([[slant(top - 0.6 - lip, far), top, 0]]) }, { rings: [rect(far - deep, far + lip + 1, groove / 2)], fill: (was, x, y) => p3bCut(tube, top + 1)(was, x, y) });
        }
        shapes.push({ rings: [p3dCircle(0, 0, R, V.tol)], fill: p3bFill() });
        notes.push('Prints standing, without supports. The pegs hold best with 4 walls and a slow print.', 'The groove on the outside of each peg lets the needle under the loop. The small lip keeps the loops on.', 'Follow the pictures of the sheet: the pegs are its craft sticks.'); if (n < +V.bx_pegs) notes.push(`Only ${n} pegs have room.`);
        return p3bDone(p3bBuild(shapes, [['Knitting spool', P3B_COL]], V.tol), { notes, wall: Math.min(w - deep, across), info: { R, w, n, tube, top, across, lip, groove, deep } });
      }
    };

    // The window keeps every setting by its key, also when another sheet is opened. So each of these sheets has keys of its own: a thin wall chosen for a box does not make the pegs of the spool thin
    ['box-nets', 'gift-wrap-bag', 'metric-tools', 'base-ten-blocks', 'number-rods', 'sundial', 'ames-room', 'zoetrope', 'hollow-dragon', 'puppet-stage', 'learn-spool-knitting'].forEach(id => {
      const R = P3D_SHEETS[id], own = key => `${key}_${id}`, plain = V => { const out = Object.assign({}, V); R.settings.forEach(one => { out[one.k] = V[own(one.k)]; }); return out; };
      P3D_SHEETS[id] = Object.assign({}, R, { settings: R.settings.map(one => Object.assign({}, one, { k: own(one.k) }, one.on ? { on: V => one.on(plain(V)) } : {})), wide: (P, V) => R.wide(P, V && plain(V)), make: (P, V, width) => R.make(P, plain(V), width) });
    });
