    /**
     * ============================================================================
     * V11 3D PRINT, BOARDS WITH THEIR PIECES: ten frames, geoboard, sudoku, old board games, ball maze
     *
     * A board has the size of the one on the sheet, as far as it fits on a bed of 220 mm. Boards and pegs are made by p3bBuild and lb3Turn, tiles by lp3Slab (-9pieces.js,
     * where also lp3Own, lp3Lay and lp3Set are explained). Names that start with lb3 belong to this file.
     * ============================================================================
     */
    /**
     * A piece that is turned round an upright axis, with a head of any shape: line [[r, z, shaped] ...] from below to above, the first and the last one are closed flat.
     * shape(a): how far the edge is in the direction a, 1 = r. shaped: whether that counts for this ring (the shaft stays round)
     */
    function lb3Turn(line, shape, tol) {
      const U = P3D_UNIT, big = Math.max(...line.map(p => p[0])), n = 12 * Math.max(shape ? 5 : 2, Math.ceil(TAU / (2 * Math.acos(Math.max(0.5, 1 - tol / big))) / 12)), pts = [], tri = [];
      const rows = line.map(([r, z, shaped]) => { const at = pts.length / 3; for (let i = 0; i < n; i++) { const a = TAU * i / n, far = r * (shaped && shape ? shape(a) : 1); pts.push(Math.round(far * Math.cos(a) * U), Math.round(far * Math.sin(a) * U), Math.round(z * U)); } return Array.from({ length: n }, (_, i) => at + i); });
      rows.slice(1).forEach((top, k) => rows[k].forEach((v, i) => { const j = (i + 1) % n; tri.push(v, rows[k][j], top[j], v, top[j], top[i]); }));
      return p3sFill(pts, [rows[0].slice().reverse()], [0, 0, -1], tri) && p3sFill(pts, [rows[rows.length - 1]], [0, 0, 1], tri) ? p3sGood({ pts, tri }) : null;
    }
    const lb3Solid = (mesh, name, col) => mesh && { name, bodies: [{ name, col, mesh }], single: mesh };
    const lb3Six = a => { const b = ((a % (TAU / 6)) + TAU / 6) % (TAU / 6) - TAU / 12; return Math.cos(TAU / 12) / Math.cos(b); }, lb3Flower = a => 0.86 + 0.14 * Math.cos(6 * a);
    // A peg, printed with its head down: head of radius R and height h, shaft of radius r and length long
    const lb3Peg = (R, h, r, long, shape, tol, name, col) => { const c = Math.min(0.6, h / 4, R / 6), end = Math.min(0.5, r / 4); return lb3Solid(lb3Turn([[R - c, 0, 1], [R, c, 1], [R, h - c, 1], [R - c, h, 1], [r, h], [r, h + long - end], [r - end, h + long]], shape, tol), name, col); };
    // A standing pawn, with nothing that hangs over by more than 45 degrees
    const lb3Pawn = (R, tall, shape, tol, name, col) => lb3Solid(lb3Turn([[R - 0.4, 0, 1], [R, 0.4, 1], [R, 0.12 * tall, 1], [0.5 * R, 0.4 * tall, 1], [0.42 * R, 0.55 * tall, 1], [Math.min(0.72 * R, 0.42 * R + 0.13 * tall), 0.7 * tall, 1], [Math.min(0.72 * R, 0.42 * R + 0.13 * tall), 0.86 * tall, 1], [0.4 * R, tall, 1]], shape, tol), name, col);
    const lb3Kinds = [['all', 'Board and pieces'], ['board', 'Only the board'], ['pieces', 'Only the pieces']], lb3One = [lb3Kinds[1], lb3Kinds[2], lb3Kinds[0]];

    /* ======================== ten frames ======================== */
    lp3Own('ten-frames', {
      size: 'Side of one box (mm)', span: [14, 42], wide: P => Math.max(14, Math.min(+P.cellSz || 18, (pageDims(P)[0] - P.ml - P.mr) / 5.2)), kinds: [['all', 'Frame and counters'], ['frame', 'Only the frame'], ['pieces', 'Only the counters']],
      settings: [{ k: 'lb_deep', label: 'Depth of the boxes (mm)', t: 'range', def: 2, min: 0.8, max: 6, step: 0.2, on: V => V.kind !== 'pieces', tip: 'The counters lie in the boxes and do not slide away.' }, { k: 'lb_two', label: 'Counters with two colours', t: 'bool', def: true, on: V => V.kind !== 'frame', tip: 'Red on one side, yellow on the other: to show two parts of a number, such as 6 and 4.' }, Object.assign(lp3Set('high', 4, 2, 10), { label: 'Thickness of the counters (mm)', on: V => V.kind !== 'frame', tip: 'Counters that stand well above the frame are easier to pick up.' }), Object.assign(lp3Set('edge', 'round'), { label: 'Upper edge of the counters', on: V => V.kind !== 'frame' })],
      make(P, V, width, notes) {
        const c = width, wall = Math.max(1.6, V.thin), rim = Math.max(3, wall), floor = Math.max(V.thin, 1.4), rows = P.frameKind === 'five' ? 1 : 2, blocks = P.frameKind === 'double' ? 2 : 1, high = floor + V.lb_deep, parts = [], open = c - wall, W = 5 * c + 2 * rim - wall, D = blocks * rows * c + (blocks - 1) * 0.4 * c + 2 * rim - wall, at = rim - wall / 2, spots = [];
        for (let b = 0; b < blocks; b++) for (let r = 0; r < rows; r++) for (let i = 0; i < 5; i++) spots.push([at + i * c + wall / 2, at + (r + b * rows) * c + b * 0.4 * c + wall / 2]);
        if (V.kind !== 'pieces') parts.push(lp3Built(p3bBuild([{ rings: [p3bRect(0, 0, W, D, Math.min(4, rim), V.tol)], fill: p3bFill([0, high, 0]) }, { rings: spots.map(([x, y]) => p3bRect(x, y, open, open, 1, V.tol)), fill: p3bFill([0, floor, 0]) }], [['Frame', '#5b7f9b']], V.tol), 'Frame'));
        const R = Math.min(open / 2 - 0.8, 0.42 * c); if (V.kind !== 'frame') parts.push(...lp3Many(lp3Slab([p3dCircle(0, 0, R, V.tol)], { high: V.lp_high, edge: V.lp_edge, tol: V.tol, name: 'Counter', col: '#e74c3c', under: V.lb_two ? { high: V.lp_high / 2, col: '#f1c40f' } : null }), spots.length));
        if (V.lb_two && V.kind !== 'frame') notes.push(`One side of each counter is red, the other yellow. Without the 3MF, let the printer change the filament at a height of ${p3dMm(V.lp_high / 2)} mm.`);
        return Object.assign(lp3Lay(parts, { notes }), { info2: { open, R, spots, floor, high } });
      }
    });

    /* ======================== geoboard ======================== */
    lp3Own('geoboard-dots', {
      size: 'Side of the board (mm)', span: [60, 214], kinds: [['fixed', 'Pegs printed on the board'], ['loose', 'Board with holes, and pegs to push in']],
      wide(P) { const list = lp3Page('geoboard-dots', P).fills.filter(one => one.col === '#fbf6ec').map(one => mkBox([one.pts])), side = list.length ? Math.max(...list.map(one => one.w)) : 150; return +Math.max(60, Math.min(200, side)).toFixed(1); },
      spots(P, side) {
        const m = side * 0.08, out = []; if (P.gbKind === 'circle') { const r = side / 2 - m; for (let i = 0; i < 12; i++) out.push([side / 2 + r * Math.cos(i * 30 * DEG), side / 2 + r * Math.sin(i * 30 * DEG)]); out.push([side / 2, side / 2]); return { list: out, step: 2 * r * Math.sin(15 * DEG) }; }
        if (P.gbKind === 'iso') { const d = (side - 2 * m) / 6, up = d * Math.sqrt(3) / 2, rows = Math.floor((side - 2 * m) / up + 1e-6) + 1; for (let r = 0; r < rows; r++) { const off = r % 2 ? d / 2 : 0; for (let i = 0; i * d + off <= side - 2 * m + 1e-6; i++) out.push([m + off + i * d, side - m - r * up]); } return { list: out, step: d }; }
        const n = P.gbKind === 'sq11' ? 11 : 5, d = (side - 2 * m) / (n - 1); for (let r = 0; r < n; r++) for (let i = 0; i < n; i++) out.push([m + i * d, m + r * d]); return { list: out, step: d, n };
      },
      settings: P => [{ k: 'lb_peg', label: 'Width of the pegs (mm)', t: 'range', def: 4, min: 2, max: 8, step: 0.2, tip: 'Pegs under 3 mm break easily. They are made narrower when they stand close together.' }, { k: 'lb_tall', label: 'Height of the pegs (mm)', t: 'range', def: 8, min: 4, max: 20, step: 0.5, tip: 'How far they stand above the board. Room for four or five rubber bands is enough.' }, Object.assign(lp3Set('high', 4, 1.6, 10), { label: 'Thickness of the board (mm)', tip: 'For pegs that are pushed in, 5 mm or more holds them better.' }), Object.assign(lp3Set('play', 0.15, 0, 0.6), { on: V => V.kind === 'loose', label: 'Play of the pegs in their holes (mm)', tip: 'On each side. The pegs should need a push. Try one first, as printers differ.' })].concat(P.gbLines && P.gbKind !== 'iso' ? [{ k: 'lb_lines', label: 'Lines between the pegs', t: 'bool', def: true, tip: 'Thin grooves in the board, as the grey lines of the sheet.' }] : []),
      make(P, V, width, notes) {
        const { list, step, n } = this.spots(P, width), loose = V.kind === 'loose', d = Math.max(V.thin, Math.min(V.lb_peg, 0.45 * step)), high = Math.max(V.lp_high, loose ? 3.6 : V.thin), floor = Math.max(0.8, V.thin), shapes = [{ rings: [p3bRect(0, 0, width, width, 4, V.tol)], fill: p3bFill([0, high, 0]) }], names = [['Game board', P3B_COL]], line = 0.8, m = width * 0.08;
        if (V.lb_lines) { const cut = p3bSink(Math.min(0.4, high - V.thin)); if (n) for (let i = 0; i < n; i++) shapes.push({ rings: [p3bRect(m + i * step - line / 2, m, line, width - 2 * m), p3bRect(m, m + i * step - line / 2, width - 2 * m, line)], fill: was => (was.length && was[0][1] === high ? cut(was) : was) }); else shapes.push({ rings: [p3dCircle(width / 2, width / 2, width / 2 - m + line / 2, V.tol), p3bHole(p3dCircle(width / 2, width / 2, width / 2 - m - line / 2, V.tol))], fill: cut }); }
        const pegs = r => list.map(([x, y]) => p3dCircle(x, y, r, V.tol)), hole = d / 2 + V.lp_play;
        if (loose) shapes.push({ rings: pegs(hole), fill: p3bFill([0, floor, 0]) }); else { names.push(['Peg', '#b8443a']); shapes.push({ rings: pegs(d / 2), fill: p3bFill([0, high, 0], [high, high + V.lb_tall, 1]) }); }
        const parts = [lp3Built(p3bBuild(shapes, names, V.tol), 'Game board')], deep = high - floor;
        if (loose) { const head = Math.min(0.4 * step, d / 2 + 1.4), tall = V.lb_tall; parts.push(...lp3Many(lb3Solid(lb3Turn([[head - 0.4, 0], [head, 0.4], [head, 1.6], [d / 2, 1.6 + head - d / 2], [d / 2, tall + deep - 0.6], [d / 2 - 0.4, tall + deep - 0.2]], null, V.tol), 'Peg', '#b8443a'), list.length)); notes.push('The pegs are printed upside down, head on the bed. Turn them over and push them into the board. The wide head keeps the rubber bands on.'); if (deep < 3) notes.push('The holes are not deep. With a thicker board the pegs hold better.'); }
        if (d < V.lb_peg) notes.push(`The pegs stand close together, so they are ${p3dMm(d)} mm wide.`); notes.push('Rubber bands can snap off a peg: keep the board away from the eyes.'); if (!loose && d < 3.2) notes.push({ text: 'Pegs this thin break easily. A larger board or fewer pegs gives stronger ones.', kind: 'warn' });
        return Object.assign(lp3Lay(parts, { notes }), { info2: { list, d, hole, deep, step } });
      }
    });

    /* ======================== sudoku ======================== */
    lp3Own('sudoku', {
      size: 'Side of one square (mm)', span: [14, 48], wide: P => ({ 4: 30, 6: 26, 9: 21 }[P.sdMode === 'blank' ? P.sdSize : P.sdSize] || 26), kinds: P => (+P.sdSize === 4 ? lb3Kinds : lb3One),
      settings: [lp3Set('mark', 'two'), lp3Set('deep'), Object.assign(lp3Set('high', 4, 2, 10), { label: 'Thickness of the tiles (mm)', tip: 'The tiles lie 1.6 mm deep in the board, so thicker ones are easier to pick up.', on: V => V.kind !== 'board' }), lp3Set('play'), lp3Set('edge'), { k: 'lb_box', label: 'Lines between the blocks', t: 'sel', def: 'high', opts: [['high', 'Higher than the others'], ['two', 'In a second colour'], ['same', 'Like the others']], on: V => V.kind !== 'pieces', tip: 'So that the blocks of 4, 6 or 9 squares are easy to see and to feel.' }, lp3Set('bed')],
      make(P, V, width, notes) {
        const n = +P.sdSize || 9, [bw, bh] = { 4: [2, 2], 6: [3, 2], 9: [3, 3] }[n], wall = Math.max(1.6, V.thin), rim = 3, floor = Math.max(1.4, V.thin), deep = 1.6, up = V.lb_box === 'high' ? 1 : 0, open = width - wall, all = n * width + 2 * rim - wall, at = rim - wall / 2, parts = [], tile = open - 2 * V.lp_play;
        if (V.kind !== 'pieces') {
          const cells = Array.from({ length: n * n }, (_, i) => p3bRect(at + (i % n) * width + wall / 2, at + Math.floor(i / n) * width + wall / 2, open, open)), shapes = [{ rings: [p3bRect(0, 0, all, all, 3, V.tol)], fill: p3bFill([0, floor + deep, 0]) }], names = [['Game board', '#5b7f9b']], bars = []; for (let i = 0; i <= n; i += bw) bars.push(p3bRect(at + i * width - wall / 2, at - wall / 2, wall, n * width + wall)); for (let i = 0; i <= n; i += bh) bars.push(p3bRect(at - wall / 2, at + i * width - wall / 2, n * width + wall, wall));
          if (V.lb_box !== 'same') { if (V.lb_box === 'two') names.push(['Lines between the blocks', '#222222']); shapes.push({ rings: bars, fill: V.lb_box === 'two' ? p3bFill([0, floor + deep - 0.6, 0], [floor + deep - 0.6, floor + deep, 1]) : p3bFill([0, floor + deep + up, 0]) }); } shapes.push({ rings: cells, fill: p3bFill([0, floor, 0]) });
          parts.push(lp3Built(p3bBuild(shapes, names, V.tol), 'Game board'));
        }
        if (V.kind !== 'board') {
          const kind = P.sdSym === 'shapes' && n <= 6 ? 'shapes' : P.sdSym === 'letters' ? 'letters' : 'digits', high = Math.max(V.lp_high, V.thin + 0.4), s = tile * 0.56, deepMark = Math.min(V.lp_deep, high - V.thin), mark = V.lp_mark === 'none' ? 'sunk' : V.lp_mark, cols = ['#e74c3c', '#3498db', '#2ecc71', '#f1c40f', '#e67e22', '#9b59b6'];
          const sign = v => { if (kind !== 'shapes') return lp3Word(kind === 'letters' ? String.fromCharCode(64 + v) : String(v), tile / 2, tile / 2, tile * 0.62, tile * 0.56, V); const ring = [p3dCircle(0, 0, s / 2, V.tol), [[-s / 2, -s * 0.43], [s / 2, -s * 0.43], [0, s * 0.43]], p3bRect(-s * 0.44, -s * 0.44, s * 0.88, s * 0.88), lp3Shape('star', s * 1.1, V.tol), lp3Shape('heart', s, V.tol), [[0, -s * 0.56], [s * 0.42, 0], [0, s * 0.56], [-s * 0.42, 0]]][v - 1]; return [ring.map(p => [p[0] + tile / 2, p[1] + tile / 2])]; };
          for (let v = 1; v <= n; v++) parts.push(...lp3Many(lp3Slab([p3bRect(0, 0, tile, tile, 1, V.tol)], { high, edge: V.lp_edge, tol: V.tol, name: kind === 'letters' ? String.fromCharCode(64 + v) : kind === 'digits' ? String(v) : ['Circle', 'Triangle', 'Square', 'Star', 'Heart', 'Diamond'][v - 1], col: '#f3ead6', marks: [{ loops: sign(v), mode: mark, deep: deepMark, col: kind === 'shapes' && P.sdColour !== false ? cols[v - 1] : '#222222' }] }), n));
        }
        notes.push('Lay out the numbers that a puzzle of the sheet gives you, then solve it on the board.', `Each sign is there ${n} times, as many as a full board needs.`); lp3Lost(parts, notes); return Object.assign(lp3Lay(parts, { notes, which: V.lp_bed }), { info2: { open, tile, all } });
      }
    });

    /* ======================== old board games ======================== */
    const lb3FoxIn = (i, j) => i >= 0 && j >= 0 && i < 7 && j < 7 && ((i >= 2 && i <= 4) || (j >= 2 && j <= 4));
    // Places and lines of a board of side S with its lower left corner at 0, 0
    function lb3Net(game, S) {
      const pts = [], lines = [], go = (a, b) => lines.push([a, b]);
      if (game === 'morris') { const u = S / 6; [0, 1, 2].forEach(k => { const a = k * u, b = S - a, m = S / 2; [[a, a], [m, a], [b, a], [a, m], [b, m], [a, b], [m, b], [b, b]].forEach(p => pts.push(p)); go([a, a], [b, a]); go([b, a], [b, b]); go([b, b], [a, b]); go([a, b], [a, a]); }); [[0, 1], [1, 0]].forEach(([x, y]) => [0, 4 * u].forEach(f => go([x ? f : S / 2, y ? f : S / 2], [x ? f + 2 * u : S / 2, y ? f + 2 * u : S / 2]))); return { pts, lines, step: u }; }
      if (game === 'alq') { const u = S / 4, m = 2 * u; for (let i = 0; i <= 4; i++) { go([i * u, 0], [i * u, S]); go([0, i * u], [S, i * u]); for (let j = 0; j <= 4; j++) pts.push([i * u, j * u]); } [[[0, 0], [S, S]], [[S, 0], [0, S]], [[m, 0], [S, m]], [[S, m], [m, S]], [[m, S], [0, m]], [[0, m], [m, 0]]].forEach(([a, b]) => go(a, b)); return { pts, lines, step: u }; }
      const u = S / 6; for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) { if (!lb3FoxIn(i, j)) continue; pts.push([i * u, j * u]); [[1, 0], [0, 1], ...((i + j) % 2 ? [] : [[1, 1], [-1, 1]])].forEach(([a, b]) => { if (lb3FoxIn(i + a, j + b)) go([i * u, j * u], [(i + a) * u, (j + b) * u]); }); } return { pts, lines, step: u };
    }
    const lb3Disc = (R, h, pic, V, name, col) => {        // a flat piece with a flower or a moon on it, as on the sheet
      const petals = pic === 'flower' ? Array.from({ length: 6 }, (_, i) => p3dCircle(0.42 * R * Math.cos(i * 60 * DEG), 0.42 * R * Math.sin(i * 60 * DEG), 0.17 * R, V.tol)) : null, moon = pic === 'moon' ? mkRegion([[p3dCircle(0, 0, 0.6 * R, V.tol)], [p3dCircle(0.26 * R, 0.16 * R, 0.5 * R, V.tol)]], (one, two) => one > 0 && two <= 0, 0.002).flatMap(one => [one.pts, ...one.holes]) : null;
      return lp3Slab([p3dCircle(0, 0, R, V.tol)], { high: h, edge: 'round', tol: V.tol, name, col, marks: [{ loops: petals ? [...petals, p3dCircle(0, 0, 0.15 * R, V.tol)] : moon || [], mode: 'sunk', deep: Math.min(0.8, h - V.thin) }] });
    };
    /**
     * lb3Game(game, P, V, width, notes) -> { board: () => part, pieces: () => parts, info } for a board of this width (the lines, without the margin)
     */
    function lb3Game(game, P, V, width, notes) {
      const S = width, pegs = V.lb_way === 'pegs', two = V.lb_lines === 'two', ONE = '#f3c55b', TWO = '#2f4b7c', sink = Math.min(0.8, V.lp_high - V.thin), info = { game, S };
      if (game === 'morris' || game === 'alq' || game === 'fox') {
        const { pts, lines, step } = lb3Net(game, S), pic = { morris: 10, alq: 12.5, fox: 11 }[game], R = Math.min(pic, 0.42 * step), r = Math.min(2.5, 0.4 * R), hole = r + V.lp_play, high = pegs ? Math.max(V.lp_high, 6) : V.lp_high, floor = Math.max(1, V.thin), deep = high - floor, m = Math.max(4, Math.min(R + 1, 108 - S / 2)), line = Math.max(1.6, V.thin), solo = game === 'fox' && V.lb_solo, count = { morris: [9, 9], alq: [12, 12], fox: solo ? [32, 0] : [1, 15] }[game]; Object.assign(info, { pts, R, r, hole, deep, count, step, m });
        const board = () => {
          const out = game === 'fox' ? [[2, 0], [4, 0], [4, 2], [6, 2], [6, 4], [4, 4], [4, 6], [2, 6], [2, 4], [0, 4], [0, 2], [2, 2]].map(p => [p[0] * step, p[1] * step]) : p3bRect(0, 0, S, S), shapes = [{ rings: [makeOffset(out, -m, { round: true, tol: V.tol })[0]], fill: p3bFill([0, high, 0]) }], names = [['Game board', P3B_COL]]; if (two) names.push(['Lines', '#4a2f1b']);
          const full = was => (was.length === 1 && was[0][1] === high ? p3bSink(sink, two ? 1 : null)(was) : was); lines.forEach(([a, b]) => shapes.push({ rings: p3bStroke([a, b], line, V.tol), fill: full }));
          if (pegs) shapes.push({ rings: pts.map(([x, y]) => p3dCircle(x, y, hole, V.tol)), fill: p3bFill([0, floor, 0]) }); else shapes.push({ rings: pts.map(([x, y]) => p3dCircle(x, y, Math.max(2.4, line * 1.3), V.tol)), fill: full });
          return lp3Built(p3bBuild(shapes, names, V.tol), 'Game board');
        };
        const h = pegs ? 5 : 4, shaft = deep - 0.4, make = (shape, big, name, col, art) => (pegs ? lb3Peg(big, h, r, shaft, shape, V.tol, name, col) : lb3Disc(big, h, art, V, name, col));
        const pieces = () => (game === 'fox' ? (solo ? lp3Many(make(null, R, 'Peg', '#b8443a', ''), 32) : [make(lb3Six, R, 'Fox', '#e07b39', 'moon'), ...lp3Many(make(null, R * 0.9, 'Goose', '#e3eef7', ''), 15)]) : [...lp3Many(make(lb3Flower, R, 'Flower', ONE, 'flower'), count[0]), ...lp3Many(make(null, R, 'Moon', TWO, 'moon'), count[1])]);
        if (pegs) notes.push('The pieces are printed upside down, head on the bed. The game stays in place on a journey.'); if (game === 'fox' && !solo) notes.push('For peg solitaire this board needs 32 equal pegs: choose that in the settings.'); if (solo) notes.push('Peg solitaire: fill every hole but the one in the middle. Jump over a peg to take it away. Try to end with one.');
        return { board, pieces, info };
      }
      if (game === 'tafl') {
        const t = S / 11, high = V.lp_high, line = Math.max(1, V.thin), R = Math.min(6.7, 0.38 * t), m = Math.max(3, Math.min(6, 108 - S / 2)), marks = [[0, 0], [10, 0], [0, 10], [10, 10], [5, 5]]; Object.assign(info, { R, step: t, count: [24, 12, 1], m });
        const board = () => {
          const shapes = [{ rings: [p3bRect(-m, -m, S + 2 * m, S + 2 * m, 4, V.tol)], fill: p3bFill([0, high, 0]) }], names = [['Game board', P3B_COL]], full = was => (was.length === 1 && was[0][1] === high ? p3bSink(sink, two ? 1 : null)(was) : was); if (two) names.push(['Lines', '#4a2f1b']);
          const bars = []; for (let i = 0; i <= 11; i++) bars.push(p3bRect(i * t - line / 2, -line / 2, line, S + line), p3bRect(-line / 2, i * t - line / 2, S + line, line)); marks.forEach(([i, j]) => [[0, 0, 1, 1], [1, 0, 0, 1]].forEach(([a, b, c, d]) => bars.push(...p3bStroke([[(i + a) * t, (j + b) * t], [(i + c) * t, (j + d) * t]], line, V.tol)))); shapes.push({ rings: bars, fill: full }); return lp3Built(p3bBuild(shapes, names, V.tol), 'Game board');
        };
        const pieces = () => [lb3Pawn(R * 1.12, R * 3.4, lb3Flower, V.tol, 'King', ONE), ...lp3Many(lb3Pawn(R, R * 2.2, lb3Six, V.tol, 'Defender', '#e9d3a4'), 12), ...lp3Many(lb3Pawn(R, R * 2.2, null, V.tol, 'Attacker', '#7a2f2a'), 24)];
        notes.push('24 round attackers, 12 six-sided defenders and a king with a flower-shaped crown: you can tell them apart in one colour too.'); return { board, pieces, info };
      }
      if (game === 'hex') {
        const step = S / 16, far = step / Math.sqrt(3), wall = Math.max(1, V.thin), high = Math.max(V.lp_high, 2.6), floor = Math.max(1, V.thin), at = (i, j) => [step / 2 + i * step + j * step / 2, far + j * far * 1.5], cell = (x, y, r) => Array.from({ length: 6 }, (_, k) => [x + r * Math.sin(-k * Math.PI / 3), y + r * Math.cos(-k * Math.PI / 3)]), deep = Math.min(1.8, high - floor), R = (step - wall) / 2 - V.lp_play - 0.1, spots = []; for (let j = 0; j < 11; j++) for (let i = 0; i < 11; i++) spots.push(at(i, 10 - j)); Object.assign(info, { R, spots, step, wall, count: [61, 60] });
        const board = () => {
          const body = mkRegion([spots.map(([x, y]) => cell(x, y, far))], n => n > 0, 0.004)[0].pts, rim = makeOffset(body, -3.4, { round: true, tol: V.tol })[0], c = [S / 2, far + 7.5 * far], ends = [at(0, 0), at(10, 0), at(10, 10), at(0, 10)].map(p => [c[0] + 3 * (p[0] - c[0]), c[1] + 3 * (p[1] - c[1])]), shapes = [{ rings: [rim], fill: p3bFill([0, high, 0]) }], names = [['Game board', '#efe6d2'], ['First side', '#c98a1b'], ['Second side', TWO]];
          ends.forEach((p, i) => { const ring = [c, p, ends[(i + 1) % 4]]; shapes.push({ rings: [mkArea(ring) > 0 ? ring : p3bHole(ring)], fill: was => (was.length === 1 ? (i % 2 ? [[0, high - sink, 0], [high - sink, high, 2]] : [[0, high - sink, 0], [high - sink, high + 0.8, 1]]) : was) }); });
          shapes.push({ rings: [makeOffset(body, -0.4, { tol: V.tol })[0]], fill: p3bFill([0, high, 0]) }, { rings: spots.map(([x, y]) => cell(x, y, (step - wall) / Math.sqrt(3))), fill: p3bFill([0, high - deep, 0]) }); return lp3Built(p3bBuild(shapes, names, V.tol), 'Game board');
        };
        const stone = (shape, name, col) => lb3Solid(lb3Turn([[R - 0.3, 0, 1], [R, 0.3, 1], [R, deep + 0.7, 1], [R - 0.8, deep + 1.5, 1]], shape, V.tol), name, col); notes.push('The raised edges belong to one player, the flat ones to the other. Join your two sides with a chain of stones.', 'One player has round stones, the other six-sided ones.');
        return { board, pieces: () => [...lp3Many(stone(null, 'Flower', ONE), 61), ...lp3Many(stone(lb3Six, 'Moon', TWO), 60)], info };
      }
      if (game === 'mancala') {
        const pw = S / 8, D = pw * 2.6, r = 0.4 * pw, deep = Math.min(0.75 * r, 9), high = deep + Math.max(1.6, V.thin), n = 9, bowl = (x, y, a, b) => ({ x, y, tall: b / a, line: Array.from({ length: n + 1 }, (_, i) => { const t = i / n * Math.PI / 2; return i === n ? [0, deep] : [a * Math.cos(t) ** 0.8, deep * Math.sin(t) ** 1.2]; }) }), dips = [bowl(pw / 2, D / 2, 0.38 * pw, 0.42 * D), bowl(7.5 * pw, D / 2, 0.38 * pw, 0.42 * D)]; for (let i = 1; i <= 6; i++) [0.27, 0.73].forEach(f => dips.push(bowl((i + 0.5) * pw, D * f, r, r))); const s = Math.max(2.6, Math.min(4, 0.38 * r)); Object.assign(info, { dips, deep, r, seed: s, count: [48] });
        notes.push('48 seeds: four for each of the 12 pits. Beans or small stones do as well.'); return { board: () => lp3Slab([p3bRect(0, 0, S, D, 0.4 * pw, V.tol)], { high, edge: 'round', tol: V.tol, name: 'Game board', col: '#c98d4b', dips }), pieces: () => lp3Many(lb3Solid(lb3Turn([[0.6 * s, 0], [0.94 * s, 0.35 * s], [s, 0.65 * s], [0.94 * s, 0.95 * s], [0.6 * s, 1.3 * s]], null, V.tol), 'Seed', '#6f4a2a'), 48), info };
      }
      // three in a row: nine shallow pits, three pieces for each player and two to spare
      const c = S / 3, high = Math.max(V.lp_high, 3), floor = Math.max(1.2, V.thin), R = Math.min(16, 0.38 * c), pit = R + 1, m = 4; Object.assign(info, { R, pit, step: c, count: [5, 5], m });
      const board = () => { const line = Math.max(1.6, V.thin), shapes = [{ rings: [p3bRect(-m, -m, S + 2 * m, S + 2 * m, 5, V.tol)], fill: p3bFill([0, high, 0]) }], names = [['Game board', P3B_COL]], bars = [1, 2].flatMap(i => [p3bRect(i * c - line / 2, 2, line, S - 4), p3bRect(2, i * c - line / 2, S - 4, line)]), rings = Array.from({ length: 9 }, (_, i) => p3dCircle((i % 3 + 0.5) * c, (Math.floor(i / 3) + 0.5) * c, pit, V.tol)); if (two) names.push(['Lines', '#4a2f1b']); shapes.push({ rings: bars, fill: p3bSink(sink, two ? 1 : null) }, { rings, fill: p3bFill([0, floor, 0]) }); return lp3Built(p3bBuild(shapes, names, V.tol), 'Game board'); };
      notes.push('Three pieces for each player are enough for the game of the sheet, five for noughts and crosses.'); return { board, pieces: () => [...lp3Many(lb3Disc(R, 5, 'flower', V, 'Flower', ONE), 5), ...lp3Many(lb3Disc(R, 5, 'moon', V, 'Moon', TWO), 5)], info };
    }
    const lb3Games = [['morris', 'Nine Men’s Morris'], ['alq', 'Alquerque'], ['mancala', 'Mancala'], ['tafl', 'Hnefatafl (Viking Chess)'], ['hex', 'Hex'], ['fox', 'Fox and Geese'], ['row3', 'Three in a row']];
    function lb3Entry(id, key) {
      const which = (P, V) => (lb3Games.some(one => one[0] === P[key]) ? P[key] : (V && V.lb_game) || (['easy', 'race', 'share'].includes(P[key]) ? 'row3' : 'morris')), free = P => !lb3Games.some(one => one[0] === P[key]), small = game => game === 'mancala' || game === 'hex';
      lp3Own(id, {
        size: 'Width of the board without its margin (mm)', span: [80, 210], wide: (P, V) => { const game = which(P, V), side = Math.min(pageDims(P)[0] - P.ml - P.mr, pageDims(P)[1] - P.mt - P.mb) - 6; return +(game === 'row3' ? 120 : game === 'mancala' ? Math.min(side, 200) : Math.min(side, 184)).toFixed(1); },
        kinds: P => (free(P) || small(which(P)) ? lb3Kinds : lb3One),
        settings: P => { const game = which(P), any = free(P), points = V => ['morris', 'alq', 'fox'].includes(any ? which(P, V) : game); return [
          ...(any ? [{ k: 'lb_game', label: 'Which game', t: 'sel', def: which(P), opts: lb3Games, tip: 'The sheet has several games. This chooses whose board and pieces are made.' }] : []),
          ...(any || points() ? [{ k: 'lb_way', label: 'The pieces', t: 'sel', def: 'pegs', opts: [['pegs', 'Have a peg and stand in holes'], ['flat', 'Are flat and lie on the board']], on: points, tip: 'With pegs nothing slides, also on a journey. Flat pieces show a flower or a moon, as on the sheet.' }] : []),
          ...(any || game === 'fox' ? [{ k: 'lb_solo', label: '32 equal pegs for peg solitaire', t: 'bool', def: false, on: V => (any ? which(P, V) : game) === 'fox', tip: 'The board of Fox and Geese is also that of peg solitaire. Then all pieces are the same.' }] : []),
          ...(any || !small(game) ? [{ k: 'lb_lines', label: 'Lines of the board', t: 'sel', def: 'sunk', opts: [['sunk', 'Sunk into it'], ['two', 'Level with it, in a second colour']], on: V => !small(any ? which(P, V) : game), tip: 'Sunk lines need one filament. In a second colour they are easier to see.' }] : []),
          Object.assign(lp3Set('high', 4, 2, 12), { label: 'Thickness of the board (mm)', tip: 'With holes for pegs the board is at least 6 mm thick. The pits of Mancala need their own thickness.' }), lp3Set('play', 0.25, 0, 0.8), lp3Set('bed')]; },
        make(P, V, width, notes) { const game = which(P, V), got = lb3Game(game, P, V, width, notes), parts = []; if (V.kind !== 'pieces') parts.push(got.board()); if (V.kind !== 'board') parts.push(...got.pieces()); return Object.assign(lp3Lay(parts, { notes, which: V.lp_bed }), { info2: got.info }); }
      });
    }
    lb3Entry('game-boards', 'board'); lb3Entry('board-game-rules', 'game');

    /* ======================== ball maze ======================== */
    lp3Own('maze-generator', {
      size: 'Width of the maze (mm)', span: [40, 214], kinds: [['maze', 'Maze for a small ball']], grid: P => (P.mzLevel === 'own' ? [Math.round(P.mzCols), Math.round(P.mzRows)] : { 1: [6, 8], 2: [12, 16], 3: [20, 26], 4: [30, 40] }[P.mzLevel] || [12, 16]),
      wide(P) { const [nx, ny] = this.grid(P); return +(nx * Math.min(11, 212 / Math.max(nx, ny))).toFixed(1); },
      settings: [{ k: 'lb_ball', label: 'Width of the ball (mm)', t: 'range', def: 6, min: 2, max: 16, step: 0.5, tip: 'A steel ball or a bead: 6 mm is a usual size. The paths must be a little wider than the ball.' }, { k: 'lb_wall', label: 'Thickness of the walls (mm)', t: 'range', def: 1.6, min: 0.8, max: 4, step: 0.1, tip: 'Thinner walls leave wider paths.' }, { k: 'lb_deep', label: 'Height of the walls (mm)', t: 'range', def: 5, min: 1, max: 15, step: 0.5, tip: 'About as high as the ball is wide. Low walls make a maze for a fingertip or a pencil.' }, { k: 'lb_open', label: 'Leave start and finish open', t: 'bool', def: false, tip: 'As on the sheet, the wall then has a gap at the start and at the finish. Closed, the ball stays in.' }],
      walls(P) {          // the walls of the first maze of the sheet, in squares: [x0, y0, x1, y1], y down
        const [nx, ny] = this.grid(P), got = lp3Page('maze-generator', Object.assign({}, P, { mzPer: 1 })), all = got.lines.filter(one => one.pts.length === 2 && !one.closed && (Math.abs(one.pts[0][0] - one.pts[1][0]) < 0.02 || Math.abs(one.pts[0][1] - one.pts[1][1]) < 0.02)), many = new Map(); all.forEach(one => many.set(one.w, (many.get(one.w) || 0) + 1)); const w = [...many].sort((p, q) => q[1] - p[1])[0]; if (!w) return null;
        const mine = all.filter(one => one.w === w[0]), box = mkBox(mine.map(one => one.pts)), s = box.w / nx; if (Math.abs(box.h / ny - s) > 0.05 * s) return null; return { nx, ny, list: mine.map(one => { const [p, q] = one.pts; return [(p[0] - box.x0) / s, (p[1] - box.y0) / s, (q[0] - box.x0) / s, (q[1] - box.y0) / s].map(Math.round); }) };
      },
      make(P, V, width, notes) {
        const net = this.walls(P); if (!net) return { none: 'This could not be made from this drawing.' }; const { nx, ny, list } = net, s = width / nx, D = ny * s, w = Math.max(V.thin, V.lb_wall), floor = Math.max(V.thin, 2), top = floor + V.lb_deep, path = s - w, ball = V.lb_ball, bar = (x0, y0, x1, y1) => p3bRect(Math.min(x0, x1) * s - w / 2, D - Math.max(y0, y1) * s - w / 2, Math.abs(x1 - x0) * s + w, Math.abs(y1 - y0) * s + w), rings = list.map(one => bar(...one)); if (!V.lb_open) rings.push(bar(0, 0, nx, 0), bar(0, ny, nx, ny), bar(0, 0, 0, ny), bar(nx, 0, nx, ny));
        if (path < 1.2) return { none: 'The paths would be too narrow. Make the maze larger, or choose an easier one on the sheet.' };
        const shapes = [{ rings: [p3bRect(-w / 2, -w / 2, width + w, D + w)], fill: p3bFill([0, floor, 0]) }, { rings, fill: p3bFill([0, top, 0]) }], r = Math.min(path / 2 - 0.3, 0.36 * s), start = [s / 2, D - s / 2], end = [width - s / 2, s / 2], sink = Math.min(0.8, floor - V.thin); if (r > 1) shapes.push({ rings: [p3dCircle(end[0], end[1], r, V.tol)], fill: p3bSink(sink) }, { rings: r > 2.4 ? [p3dCircle(start[0], start[1], r, V.tol), p3bHole(p3dCircle(start[0], start[1], r - 1, V.tol))] : [p3dCircle(start[0], start[1], r * 0.6, V.tol)], fill: p3bSink(Math.min(0.4, sink)) });
        notes.push(`${nx} × ${ny} squares. The paths are ${p3dMm(path)} mm wide.`, 'The ring marks the start, the hollow the finish: there the ball stays lying.'); if (path < ball + 0.6) notes.push({ text: `A ball of ${p3dMm(ball)} mm does not fit through these paths. Take a smaller ball, thinner walls or a larger maze.`, kind: 'warn' }); else notes.push('To keep the ball in, glue a sheet of clear plastic on the walls. A loose ball is a small part: not for children under 3.');
        return Object.assign(lp3Lay([lp3Built(p3bBuild(shapes, [['Maze', '#3b7fc4']], V.tol), 'Maze')], { notes }), { info2: { nx, ny, s, path, w, list } });
      }
    });
