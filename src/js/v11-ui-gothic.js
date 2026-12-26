    /**
     * ============================================================================
     * V11 LAYING OUT A LABYRINTH (idea 47): a tab of the window Make real things
     * The labyrinth on screen (Labyrinth Designer) with real measurements, for a floor, a garden or a beach, on printed pages:
     *   gtsPlan(P, size)     all numbers in the unit of size: circles, wall pieces with their ends in degrees and in distance, straight
     *                        walls, the way of the path, lengths. No text.
     *   gtsPages(...)        the pages, each a recording: the plan, how to do it with rope and stakes, the tables
     * All measurements go to the MIDDLE of a wall or of the path. Angles are counted from the middle of the entrance side round the
     * middle, clockwise, or the other way when the labyrinth is mirrored.
     * Names that start with gts are for this file only.
     * ============================================================================
     */
    function gtsPlan(P, size) {
      const lab = gtlMake(P), wide = lab.box[2] - lab.box[0], high = lab.box[3] - lab.box[1], k = size / Math.max(wide, high), med = lab.kind === 'medieval', deg = a => a / DEG;
      const len = pts => { let sum = 0; for (let i = 1; i < pts.length; i++) sum += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return sum * k; };
      const out = { lab, k, med, wide: wide * k, high: high * k, path: (lab.pitch - lab.w) * k, wall: lab.w * k, pitch: lab.pitch * k, long: lab.long * k, walls: lab.walls.reduce((sum, wall) => sum + len(wall.pts), 0) };
      const quarter = lab.shape === 'round' ? Math.PI / 2 : lab.shape === 'square' ? 2 : 4 * Math.tan(Math.PI / 8);   // a quarter of the way round, for radius 1
      if (med) {
        out.middle = (lab.Rc - lab.w / 2) * 2 * k;
        out.rings = lab.rings.map((r, m) => ({ m, r: r * k }));
        out.mids = lab.mids.map((r, i) => ({ ring: i + 1, r: r * k }));
        const side = off => off * k;
        out.arcs = lab.walls.filter(wall => wall.kind === 'ring').map(wall => ({ m: wall.m, r: wall.r * k, whole: !!wall.whole, from: deg(wall.a0), to: deg(wall.a1), axis0: wall.k0, axis1: wall.k1, off0: side(wall.off0 || 0), off1: side(wall.off1 || 0), long: len(wall.pts) }));
        out.lines = lab.walls.filter(wall => wall.kind === 'line').map(wall => ({ axis: wall.k, off: side(wall.off), r0: wall.r0 * k, r1: wall.r1 * k, long: len(wall.pts) })).sort((a, b) => a.axis - b.axis || a.off - b.off || b.r1 - a.r1);
        let axis = 0; out.way = lab.way.map(([ring, quarters]) => { const from = axis; axis += quarters; return { ring, r: lab.mids[ring - 1] * k, from: gtlMod(from), to: gtlMod(axis), quarters, long: Math.abs(quarters) * quarter * lab.mids[ring - 1] * k }; });
      } else {
        out.points = lab.centres.map(([name, x, y]) => ({ name, right: x * k, up: -y * k }));
        const names = new Map(lab.centres.map(([name, x, y]) => [x + ',' + y, name]));
        // directions seen from the point: 0 = towards the entrance, 90 = to the left, and so on, clockwise
        const look = a => { const v = (deg(a) - 90) % 360; return Math.round((v < -0.01 ? v + 360 : v) * 10) / 10; };
        out.curves = lab.walls.filter(wall => wall.kind === 'curve').map(wall => ({ wall: wall.k, long: len(wall.pts), parts: wall.parts.map(part => ({ point: names.get(part.c.join(',')), r: part.r * k, from: look(part.a0), to: look(part.a1), long: Math.abs(part.a1 - part.a0) / (Math.PI / 2) * quarter * part.r * k })) }));
        out.seedLines = lab.seed.map(pts => ({ pts: pts.map(p => [p[0] * k, -p[1] * k]), long: len(pts) }));
        out.order = lab.order;
      }
      return out;
    }

    // A length in words: 3.42 m, or 11 ft 3 1/2 in
    function gtsLong(v, unit) {
      if (unit === 'm') return I18N.T('{1} m', v.toFixed(2));
      let half = Math.round(v * 24); const minus = half < 0; half = Math.abs(half); const ft = Math.floor(half / 24), inch = (half % 24) / 2, words = (Math.floor(inch) || inch < 0.4 ? String(Math.floor(inch)) : '') + (inch % 1 ? '½' : '');
      return (minus ? '-' : '') + (ft === 1 ? I18N.T('1 ft {1} in', words) : ft ? I18N.T('{1} ft {2} in', ft, words) : I18N.T('{1} in', words));
    }

    /* ---------------- the pages ---------------- */
    function gtsPages(P, size, unit, paper) {
      const plan = gtsPlan(P, size), lab = plan.lab, ppm = state.pxPerMM, W = paper.w, H = paper.h, mg = 15, pages = [], long = v => gtsLong(v, unit), T = I18N.T; let rec = null, y = 0;
      const INK = '#1d1712', RED = '#a8322b';
      const font = (mm, bold) => { rec.font = (bold ? 'bold ' : '') + '10px Helvetica, Arial, sans-serif'.replace('10', mm * ppm); };
      const text = (str, x, at, mm, opts) => { opts = opts || {}; font(mm, opts.bold); rec.fillStyle = opts.col || INK; rec.textAlign = opts.align || 'left'; rec.textBaseline = 'alphabetic'; rec.fillText(I18N.mark(String(str)), x * ppm, at * ppm); };
      const width = (str, mm, bold) => pdfTextWidth(String(str), bold) * mm / 1000;
      const wrap = (str, room, mm, bold) => { const out = []; let line = ''; String(str).split(' ').forEach(word => { const more = line ? line + ' ' + word : word; if (line && width(more, mm, bold) > room) { out.push(line); line = word; } else line = more; }); if (line) out.push(line); return out; };
      const page = () => { rec = new VectorRecorder(); rec.lineCap = 'round'; rec.lineJoin = 'round'; pages.push({ rec, wPx: W * ppm, hPx: H * ppm }); y = mg + 5; };
      const need = room => { if (y + room > H - mg - 6) page(); };
      const say = (str, mm, opts) => { opts = opts || {}; wrap(str, W - 2 * mg - (opts.left || 0), mm, opts.bold).forEach(line => { need(mm * 1.4); text(line, mg + (opts.left || 0), y, mm, opts); y += mm * 1.42; }); y += opts.after == null ? 1.5 : opts.after; };
      const head = str => { need(16); y += 3; say(str, 4.6, { bold: true, after: 1 }); };
      const stroke = (pts, col, lw, closed) => { rec.strokeStyle = col; rec.lineWidth = lw * ppm; rec.globalAlpha = 1; rec.setLineDash([]); rec.beginPath(); pts.forEach((p, i) => (i ? rec.lineTo(p[0] * ppm, p[1] * ppm) : rec.moveTo(p[0] * ppm, p[1] * ppm))); if (closed) rec.closePath(); rec.stroke(); };
      // a table: columns [{ name, w (share) }], rows of texts; the head comes again on a new page
      const table = (cols, rows) => {
        const all = cols.reduce((sum, col) => sum + col.w, 0), room = W - 2 * mg, mm = 3.1, at = []; let x = mg; cols.forEach(col => { at.push(x); x += col.w / all * room; });
        const top = () => { const heads = cols.map(col => wrap(col.name, col.w / all * room - 2, mm, true)), n = Math.max(...heads.map(list => list.length)); need(n * mm * 1.35 + 12); heads.forEach((list, i) => list.forEach((line, j) => text(line, at[i], y + (n - list.length + j) * mm * 1.35, mm, { bold: true }))); y += n * mm * 1.35 - mm + 1.2; stroke([[mg, y], [W - mg, y]], INK, 0.35); y += mm + 1.6; };
        top();
        rows.forEach(row => {
          const cells = row.map((cell, i) => wrap(String(cell), cols[i].w / all * room - 2, mm)), n = Math.max(1, ...cells.map(list => list.length));
          if (y + n * mm * 1.35 > H - mg - 6) { page(); top(); }
          cells.forEach((list, i) => list.forEach((line, j) => text(line, at[i], y + j * mm * 1.35, mm))); y += n * mm * 1.35 + 0.7; stroke([[mg, y - mm + 0.4], [W - mg, y - mm + 0.4]], '#c9c2b4', 0.12);
        });
        y += 3;
      };

      /* page 1: the plan and the main measurements */
      page();
      say(T('Laying out a labyrinth'), 7, { bold: true, after: 0.5 });
      say(plan.med ? T('Medieval kind, {1} circuits', lab.n) : T('Classical kind, {1} circuits', lab.n), 4.2, { after: 3 });
      const room = Math.min(W - 2 * mg - 16, H * 0.52), place = gtlPlace(lab, P, room / 1.94), cx = W / 2, cy = y + room / 2 + 5, put = pts => pts.map(p => { const q = place.T(p); return [cx + q[0], cy + q[1]]; });
      rec.fillStyle = '#e6dcc3'; rec.beginPath(); put(lab.solid).forEach((p, i) => (i ? rec.lineTo(p[0] * ppm, p[1] * ppm) : rec.moveTo(p[0] * ppm, p[1] * ppm))); rec.closePath(); rec.fill();
      lab.walls.forEach(wall => stroke(put(wall.pts), INK, 0.35, wall.whole)); stroke(put(lab.path), RED, 0.25);
      if (plan.med) for (let axis = 0; axis < 4; axis++) { const p = put([gtlOn(axis, 1.075, axis ? 0 : -0.06)])[0]; text(String(axis + 1), p[0], p[1] + 1.4, 4, { bold: true, align: 'center', col: RED }); }
      else plan.lab.centres.forEach(([name, px, py]) => { const p = put([[px, py]])[0]; rec.fillStyle = RED; rec.beginPath(); rec.arc(p[0] * ppm, p[1] * ppm, 0.7 * ppm, 0, TAU); rec.fill(); text(name, p[0] + 1.4, p[1] - 1, 3.4, { bold: true, col: RED }); });
      y = cy + room / 2 + (plan.med ? 11 : 6);
      say(plan.med ? T('Black: the middle of the walls. Red: the middle of the path. The red numbers name the four axes; axis 1 is the entrance.') : T('Black: the middle of the walls. Red: the middle of the path, and the five points round which the curves are drawn.'), 3.2, { after: 3 });
      const facts = [[T('Size over all'), `${long(plan.wide)} × ${long(plan.high)}`], [T('Width of the path'), long(plan.path)], [T('Width of the walls'), long(plan.wall)], [T('From the middle of one wall to the next'), long(plan.pitch)]];
      if (plan.med) facts.push([T('Free space in the middle, across'), long(plan.middle)]);
      facts.push([T('Length of the path, one way'), long(plan.long)], [T('Length of all walls together'), long(plan.walls)]);
      facts.forEach(([name, val]) => { need(6); text(name, mg, y, 3.6); text(val, W - mg, y, 3.6, { bold: true, align: 'right' }); y += 5.6; });

      /* how it is done */
      page();
      head(T('With rope and stakes'));
      const round = lab.shape === 'round', times = lab.shape === 'square' ? '1.414' : '1.082', step = (() => { let n = 0; return str => { n++; need(9); text(n + '.', mg, y, 3.7, { bold: true }); say(str, 3.7, { left: 7, after: 1.8 }); }; })();
      say(T('You need: a rope or chain that does not stretch, a long measuring tape, stakes, a hammer, string, and chalk, sand, flour or small flags for marking.'), 3.7, { after: 3 });
      if (plan.med) {
        step(T('Drive a stake where the middle will be. Tie the rope to it with a loose loop, so that it can turn freely.'));
        step(T('Stretch a string over the stake for axis 1 and axis 3: axis 1 lies on the entrance side. Make axis 2 and axis 4 square to it. A triangle with sides of 3, 4 and 5 equal lengths has a right angle between the two shorter sides.'));
        step(T('Mark on the rope, from the stake outwards, the distances of table A.'));
        if (round) step(T('Walk round with the rope stretched and mark all circles lightly.'));
        else step(T('Here the walls are straight. Mark the distances of table A on lines square to the sides. The corners lie {1} times as far from the middle, halfway between the sides.', times));
        step(T('Mark where the walls begin and end, with tables B and C. Measure the distance beside an axis square to it, not along the curve. "After" means further round in the direction in which the angles are counted, "before" the other side.'));
        step(T('Draw the straight walls of table C. Then go over the circles of table B from mark to mark. What lies between the marks stays open.'));
      } else {
        step(T('Mark a small square grid with {1} by {1} points, {2} apart. Its lower side lies towards the entrance. Draw the seed in it: the cross, the angles and the four corner dots, as in the plan.', 2 * lab.g + 1, long(plan.pitch)));
        step(T('Drive five stakes at the points T, A, B, C and D of table A. T lies on the upper side, half a step to the right of the cross.'));
        step(T('Wall 1 is a half circle round T. It joins the upper end of the cross with the next end to its right.'));
        step(T('Go on with table B: each wall joins the next free end on the left with the next free end on the right. Large walls consist of several arcs. Where one arc ends, move the rope to the next point and change its length; the wall goes on smoothly.'));
        if (!round) step(T('Here the walls are straight. The distances of table B lead to the middle of each side; the corners lie {1} times as far from the point.', times));
      }
      step(T('Walk the path once from beginning to end before you build. If you come to every part and never have a choice, all walls are right.'));
      step(T('All measurements go to the middle of a wall. Half of its width lies on each side.'));
      if (P.mirror) say(plan.med ? T('This labyrinth is mirrored: angles are counted anticlockwise.') : T('This labyrinth is mirrored: read left for right and right for left in all steps and tables. Angles are counted anticlockwise.'), 3.7, { bold: true });

      /* the tables */
      page();
      const no = a => String(a + 1), degree = a => T('{1}°', (Math.round(a * 10) / 10).toFixed(1)), beside = (off, axis) => (Math.abs(off) < 1e-9 ? T('on axis {1}', no(axis)) : off > 0 ? T('{1} after axis {2}', long(off), no(axis)) : T('{1} before axis {2}', long(-off), no(axis)));
      if (plan.med) {
        head(T(round ? 'Table A. Circles of the walls and of the path' : 'Table A. Distances of the walls and of the path from the middle'));
        const rows = []; plan.rings.forEach((ring, m) => { rows.push([T('wall {1}', m), long(ring.r), '']); if (m < plan.mids.length) rows.push([T('path, circuit {1}', m + 1), '', long(plan.mids[m].r)]); });
        table([{ name: T('From outside to inside'), w: 3 }, { name: T('Radius of the wall'), w: 2 }, { name: T('Radius of the path'), w: 2 }], rows);
        head(T('Table B. Walls on the circles'));
        say(P.mirror ? T('Angles are counted anticlockwise from axis 1.') : T('Angles are counted clockwise from axis 1.'), 3.2);
        table([{ name: T('Wall'), w: 1 }, { name: T('Radius'), w: 1.6 }, { name: T('From'), w: 1.2 }, { name: T('Begins at'), w: 2.8 }, { name: T('To'), w: 1.2 }, { name: T('Ends at'), w: 2.8 }, { name: T('Length'), w: 1.6 }], plan.arcs.map(arc => (arc.whole ? [arc.m, long(arc.r), '', T('all round, no opening'), '', '', long(arc.long)] : [arc.m, long(arc.r), degree(arc.from), beside(arc.off0, arc.axis0), degree(arc.to), beside(arc.off1, arc.axis1), long(arc.long)])));
        head(T('Table C. Straight walls along the axes'));
        say(T('The distances are measured from the middle along the axis.'), 3.2);
        table([{ name: T('Where it lies'), w: 3 }, { name: T('From the middle'), w: 2 }, { name: T('To'), w: 2 }, { name: T('Length'), w: 1.6 }], plan.lines.map(line => [beside(line.off, line.axis), long(line.r0), long(line.r1), long(line.long)]));
        head(T('Table D. The way of the path'));
        table([{ name: T('Part no.'), w: 1 }, { name: T('Circuit'), w: 1 }, { name: T('Radius'), w: 1.6 }, { name: T('Which way'), w: 2 }, { name: T('From axis'), w: 1.3 }, { name: T('To axis'), w: 1.3 }, { name: T('Quarters'), w: 1.2 }, { name: T('Length, about'), w: 1.8 }], plan.way.map((one, i) => [i + 1, one.ring, long(one.r), (one.quarters > 0) !== !!P.mirror ? T('clockwise') : T('anticlockwise'), no(one.from), no(one.to), Math.abs(one.quarters), long(one.long)]));
      } else {
        head(T('Table A. The five points'));
        say(T('Measured from the middle of the cross. Up means away from the entrance.'), 3.2);
        table([{ name: T('Point'), w: 1 }, { name: T('To the side'), w: 3 }, { name: T('Up or down'), w: 3 }], plan.points.map(one => [one.name, one.right > 0 ? T('{1} to the right', long(one.right)) : T('{1} to the left', long(-one.right)), one.up > 0 ? T('{1} up', long(one.up)) : T('{1} down', long(-one.up))]));
        head(T('Table B. The walls, from left to right'));
        say(P.mirror ? T('Directions are seen from the point: 0° is towards the entrance, and they are counted anticlockwise.') : T('Directions are seen from the point: 0° is towards the entrance, and they are counted clockwise.'), 3.2);
        const rows = []; plan.curves.forEach(curve => curve.parts.forEach((part, i) => rows.push([i ? '' : curve.wall, part.point, long(part.r), degree(part.from), degree(part.to), long(part.long), i ? '' : long(curve.long)])));
        table([{ name: T('Wall'), w: 1 }, { name: T('Round point'), w: 1.4 }, { name: T('Radius'), w: 1.7 }, { name: T('From'), w: 1.3 }, { name: T('To'), w: 1.3 }, { name: T(round ? 'Length of the arc' : 'Length of this part'), w: 1.8 }, { name: T('Length of the wall'), w: 1.8 }], rows);
        head(T('The way of the path'));
        say(T('The circuits are numbered from the inside: 1 lies next to the goal. The path runs through them in this order: {1}.', plan.order.join(', ')), 3.7);
      }
      pages.forEach((one, i) => { rec = one.rec; text(T('Page {1} of {2}', i + 1, pages.length), W - mg, H - mg + 4, 2.8, { align: 'right', col: '#6b6257' }); text(T("Guy's Atelier: laying out a labyrinth, {1} wide", long(plan.wide)), mg, H - mg + 4, 2.8, { col: '#6b6257' }); });
      return { pages, plan, ppm };   // ppm: the pixels per mm of these pages; it changes with the size of the screen
    }

    const gtsState = { page: 0, count: 1 };
    const GTS_SETTINGS = [
      gS('unit', 'Measure in', 'm', [['m', 'Metres'], ['ft', 'Feet and inches']], { tip: 'The unit of all measurements. Feet and inches are rounded to half an inch, metres to a centimetre.' }),
      gR('metres', 'Total size (m)', 13, 1, 40, 0.1, { on: P => P.unit === 'm', tip: 'The largest width of the finished labyrinth, over the outer walls. The labyrinth in the floor of Chartres Cathedral is a little under 13 m wide.' }),
      gR('feet', 'Total size (ft)', 43, 4, 130, 0.5, { on: P => P.unit === 'ft', tip: 'The largest width of the finished labyrinth, over the outer walls.' }),
      gP('Page shown', [
        { label: 'Page before', get set() { return { page: Math.max(0, gtsState.page - 1) }; } }, { label: 'Page after', get set() { return { page: Math.min(gtsState.count - 1, gtsState.page + 1) }; } }
      ], { tip: 'Shows the pages of the sheet one after the other. The PDF holds all of them.' }),
      gD('page', 0)
    ];
    makeTab({
      id: 'layout', name: 'Lay out a labyrinth', order: 47, needs: ['paper'],
      build(host, ctx) {
        const intro = document.createElement('p'); intro.className = 'text-xs text-amber-100/85'; host.appendChild(intro);
        if (state.mode !== 'generators' || state.generators.activeId !== GTL_ID) {
          intro.textContent = 'This tab gives the measurements for laying out a labyrinth on the ground. Open the Labyrinth Designer first (Library, Knots, Gothic and labyrinths), then come back here.';
          ctx.show(210, 297, () => {}, { back: 'white' }); ctx.saves([]); ctx.setResult({ text: 'There is no labyrinth on screen.', kind: 'warn' }); return;
        }
        intro.textContent = 'All measurements of the labyrinth on screen, for a floor, a garden or a beach: circles, the ends of every wall, the length of the path, and how to do it with a rope and stakes.';
        const lab = gxParams(GTL_ID); let made = null; const size = () => (vals.unit === 'm' ? vals.metres : vals.feet);
        const picture = () => {
          gtsState.count = made.pages.length; gtsState.page = Math.max(0, Math.min(made.pages.length - 1, vals.page || 0)); const paper = ctx.paper(), one = made.pages[gtsState.page];
          ctx.show(paper.w, paper.h, (c, k) => { makeReplay(one.rec.ops, c, 1 / made.ppm, 0, 0); c.strokeStyle = '#b9b2a4'; c.lineWidth = 1 / k; c.strokeRect(0, 0, paper.w, paper.h); }, { back: 'white' });
          const plan = made.plan, foot = vals.unit === 'm' ? plan.path : plan.path * 0.3048, say = [I18N.T('Page {1} of {2}', gtsState.page + 1, made.pages.length), I18N.T('Path {1} wide and {2} long, walls {3} wide.', gtsLong(plan.path, vals.unit), gtsLong(plan.long, vals.unit), gtsLong(plan.wall, vals.unit))];
          if (foot < 0.3) say.push({ text: 'The path is less than 30 cm (1 ft) wide: narrow for walking. Choose a larger size, fewer circuits or narrower walls.', kind: 'warn' });
          ctx.setResult(say);
          ctx.saves([{ label: 'Save PDF', title: 'All pages of the sheet, for printing', async run() { if (made.ppm !== state.pxPerMM) make(); const name = ctx.fileName('layout') + '.pdf', count = await savePagesPDF(made.pages, { title: I18N.T('Laying out a labyrinth'), subtitle: '', params: '', stamp: new Date().toLocaleString() }, name); showToast(`Saved the sheet as a PDF with ${count} pages.`); } }]);
        };
        const make = () => { made = gtsPages(lab, size(), vals.unit, ctx.paper()); picture(); };
        const vals = ctx.panel(GTS_SETTINGS, keys => { if (made && keys.every(key => key === 'page')) picture(); else ctx.later(make); }, host);
        ctx.onPaper(make); make();
      }
    });
