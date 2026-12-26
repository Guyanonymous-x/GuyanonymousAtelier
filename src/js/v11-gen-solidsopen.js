    /**
     * ============================================================================
     * V11 SOLIDS THAT OPEN (idea 44): the generator. Its geometry is in v11-gen-solids.js (SLD)
     * ============================================================================
     */
    const SLD_KEEP = [];   // the last solids with their folding plan, so that turning and opening stay quick
    const sldCuts = P => SLD.PLATONIC.includes(P.solid) && P.cut > 0;
    function sldScene(P) {
      const mirror = !!P.mirror && P.solid.startsWith('snub'), key = [P.solid, sldCuts(P) ? P.cut : 0, mirror, P.how, P.base].join();
      let hit = SLD_KEEP.find(o => o.key === key);
      if (!hit) {
        const poly = sldCuts(P) ? SLD.cut(P.solid, P.cut) : SLD.solid(P.solid, mirror);
        hit = { key, poly, tree: SLD.tree(poly, P.how, P.base) };
        SLD_KEEP.unshift(hit); SLD_KEEP.length = Math.min(SLD_KEEP.length, 4);
      }
      return hit;
    }
    const sldTint = (col, k) => { const c = parseColour(col), p = parseColour(PARCHMENT), f = k * c.a; return { r: p.r + (c.r - p.r) * f, g: p.g + (c.g - p.g) * f, b: p.b + (c.b - p.b) * f }; };
    const sldShade = (c, k) => ({ r: c.r * (1 - k) + 40 * k, g: c.g * (1 - k) + 28 * k, b: c.b * (1 - k) + 16 * k });
    const SLD_LIGHT = SLD.unit([-0.45, 0.6, 0.85]), SLD_INNER = ['#1f4e8c', '#9c2f1e'];
    // How many faces of each kind, in words
    function sldFaceWords(poly) {
      const kinds = {}; poly.F.forEach(f => { kinds[f.length] = (kinds[f.length] || 0) + 1; });
      const say = { 3: '{1} triangles', 4: poly.name ? '{1} squares' : '{1} four-sided faces', 5: '{1} pentagons', 6: '{1} hexagons', 8: '{1} octagons', 10: '{1} decagons' };
      return Object.keys(kinds).map(k => I18N.T(say[k] || '{1} faces with {2} sides', kinds[k], k)).join(', ');
    }
    const sldLongest = poly => Math.max(...poly.F.flatMap(f => f.map((v, k) => SLD.len(SLD.sub(poly.V[v], poly.V[f[(k + 1) % f.length]])))));

    defGen({
      id: 'solids', group: 'Pattern generators', lib: 'Solids: plates, nets and domes', name: 'Solids that Open', subtitle: 'Platonic and Archimedean solids to turn, cut, nest and unfold',
      blurb: 'The five Platonic and the thirteen Archimedean solids. Drag the drawing to turn the solid. Open it until it lies flat, cut its corners until it has become another solid, or put one solid inside another. For a net in its true size, over one or more pages, choose Make… and then Paper model.',
      params: [
        gS('solid', 'Solid', 'dodeca', Object.keys(SLD.NAMES).map(k => [k, SLD.NAMES[k]]), { tip: 'The first five are the Platonic solids: all faces are the same. The others, the Archimedean solids, mix two or three kinds of faces.' }),
        gR('open', 'Unfold (%)', 0, 0, 100, 1, { tip: 'Opens every fold by the same part, from the closed solid at 0 to the flat net at 100.' }),
        gR('cut', 'Cut the corners (%)', 0, 0, 100, 1, { on: P => SLD.PLATONIC.includes(P.solid), tip: 'Cuts deeper and deeper. At 25, 50, 75 and 100 another regular solid is reached exactly. Works with the Platonic solids.' }),
        gS('pat', 'Pattern on the faces', 'lines', [['none', 'None'], ['lines', 'Star lines from the middle of each edge'], ['star', 'A star with its points in the corners'], ['rosette', 'Rosette'], ['arcs', 'Arcs round the corners']], { tip: 'The lines of neighbouring faces meet on their shared edge. With a solid inside, the innermost one gets the pattern.' }),
        gR('angle', 'Angle of the star lines (°)', 54, 10, 80, 1, { on: P => P.pat === 'lines' || P.pat === 'rosette', tip: 'The angle between the lines and the edge they start from. On a face where it cannot work, a smaller angle is used.' }),
        gS('inner', 'A solid inside', 'none', [['none', 'None']].concat(SLD.PLATONIC.map(k => [k, SLD.NAMES[k]])), { tip: 'The largest one that fits inside in this position. The line under the drawing says where its corners touch.' }),
        gS('hide', 'Lines at the back', 'solid', [['solid', 'Hidden by the faces'], ['dashed', 'Dashed'], ['wire', 'Drawn like the others']], { tip: 'How the edges behind the front faces are drawn. With a solid inside, they are always dashed or drawn in full.' }),
        gB('tabs', 'Glue tabs on the flat net', true, { on: P => P.open >= 100, tip: 'Adds a flap to one of the two edges that will meet, wherever there is room. Shown when the solid is opened to 100.' }),
        gR('yaw', 'Turn left or right (°)', -27, -180, 180, 1, { adv: true, tip: 'Turns the solid round its upright axis. Dragging the drawing sideways does the same.' }),
        gR('pitch', 'Tilt (°)', 33, -90, 90, 1, { adv: true, tip: 'Tilts the solid towards you or away. Dragging the drawing up or down does the same.' }),
        gR('roll', 'Lean (°)', 0, -180, 180, 1, { adv: true, tip: 'Turns the solid round the line from your eye to its middle.' }),
        gR('core', 'Centre of the star or rosette (%)', 45, 10, 90, 1, { adv: true, on: P => P.pat === 'star' || P.pat === 'rosette', tip: 'How wide the middle of the star is, or how large the small star in the middle of the rosette is.' }),
        gS('colour', 'Colours', 'both', [['both', 'Faces and pattern'], ['faces', 'Faces only'], ['pattern', 'Pattern only'], ['none', 'None']], { adv: true, tip: 'What is filled with colour. Faces with the same number of sides have the same colour.' }),
        gR('shade', 'Shadow (%)', 35, 0, 100, 5, { adv: true, on: P => P.colour !== 'none', tip: 'Darkens the faces that are turned away from a light at the top left. The flat net has no shadow.' }),
        gS('inner2', 'A third solid, inside the second', 'none', [['none', 'None']].concat(SLD.PLATONIC.map(k => [k, SLD.NAMES[k]])), { adv: true, on: P => P.inner !== 'none', tip: 'Again the largest one that fits in this position.' }),
        gS('how', 'How it opens', 'round', [['round', 'Round one face'], ['halves', 'In two halves'], ['strip', 'In a long strip']], { adv: true, tip: 'Which faces stay joined. If a plan would make two faces of the net overlap, the next plan is taken.' }),
        gS('base', 'The face that stays in place', 'large', [['large', 'One with the most sides'], ['small', 'One with the fewest sides']], { adv: true, tip: 'The first face of the net. The others are joined to it, one after another.' }),
        gB('lie', 'Turn it flat while it opens', true, { adv: true, tip: 'Turns the solid slowly until you look straight down on the net. Without this it opens in the position you gave it.' }),
        gR('edge', 'Edge length of the paper model (mm)', 30, 5, 150, 1, { adv: true, tip: 'Used for the size of the net under the drawing, and as the first choice in Make…, Paper model. The picture stays the same size.' }),
        gB('nums', 'Number the edges that meet', false, { adv: true, on: P => P.open >= 100, tip: 'Writes the same number at both edges that are glued together.' }),
        gB('mirror', 'Mirror image of a snub solid', false, { adv: true, on: P => P.solid.startsWith('snub'), tip: 'The snub cube and the snub dodecahedron exist in a left and a right form. The other solids look the same in a mirror.' }),
        gB('name', 'Write the name under it', false, { adv: true, tip: 'Writes the name of the solid below the drawing when it is one of the regular ones.' }),
        gB('play', 'Animate: open and close', false, { adv: true, tip: 'Opens the solid slowly and closes it again on the screen.' })
      ],
      steps: stagesStd(['Frame', 'Draw the sphere round the solid, and in it the cube or the three golden rectangles that give the directions of its corners.'], ['Corners', 'Mark all the corners. They lie on the sphere at equal distances from their neighbours.'], ['Edges', 'Join every corner to its nearest neighbours. Where corners are cut off, mark the new edges.'], ['Faces', 'Close the faces, and open the folds as far as you chose.'], ['Pattern and ink', 'Draw the pattern on the faces and ink the edges. A flat net gets its glue tabs.']),
      summary: P => `${SLD.NAMES[P.solid]}, cut ${sldCuts(P) ? P.cut : 0} %, open ${P.open} %`,
      animate: P => !!P.play,
      pointer: {
        cursor: () => (sldTurns(gxParams('solids')) ? 'grab' : ''),
        down(p, P) { if (!sldTurns(P)) return false; this.from = { p, yaw: P.yaw, pitch: P.pitch, last: null }; return true; },
        move(p) {
          const f = this.from; if (!f) return;
          const wrap = v => ((Math.round(v) + 180) % 360 + 360) % 360 - 180;
          f.last = { yaw: wrap(f.yaw + (p[0] - f.p[0]) * 2), pitch: Math.max(-90, Math.min(90, Math.round(f.pitch + (p[1] - f.p[1]) * 2))) };
          state.generators.ext.solids = Object.assign({}, state.generators.ext.solids, f.last);
        },
        up() { const f = this.from; this.from = null; if (f && f.last) gxSet('solids', f.last); }
      },
      draw(h, P, st) { return sldDraw(h, P, st); }
    });
    // Turning makes no difference to a net that lies flat
    const sldTurns = P => !(P.lie && P.open >= 100 && !P.play && state.generators.stepIndex >= 3);

    function sldDraw(h, P, st) {
      const { poly, tree } = sldScene(P), T = I18N.T, R = h.R, c = h.c;
      const share = P.play ? (1 - Math.cos(h.t * 0.7)) / 2 : P.open / 100, open = st >= 3 && tree ? share : 0, lies = P.lie ? open * open * (3 - 2 * open) : 0, flatNet = open >= 1 && P.lie;
      const own = SLD.times(SLD.times(SLD.spin([1, 0, 0], P.pitch * DEG), SLD.spin([0, 1, 0], P.yaw * DEG)), SLD.spin([0, 0, 1], P.roll * DEG)), look = SLD.times(P.lie ? SLD.part(own, 1 - lies) : own, tree ? tree.turn : [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0]]);
      const moves = open ? SLD.place(poly, tree, open).map(M => SLD.times(look, M)) : poly.F.map(() => look), see = p => SLD.at(look, p);
      const spots = poly.F.map((f, i) => f.map(v => SLD.at(moves[i], poly.V[v])));
      const whole = sldCuts(P) ? SLD.solid(P.solid) : poly, long = sldLongest(poly);
      const net = flatNet ? SLD.net(poly, tree, st >= 4 && P.tabs ? { size: 0.24 * long } : null) : null;
      // the size: the sphere round the closed solid, and more and more the smallest circle round what is opened
      const ball = Math.max(...(st < 3 ? whole : poly).V.map(SLD.len)), all = net ? net.faces.flat().concat(net.flaps.flatMap(o => o.pts)) : spots.flat(), room = SLD.around(all), q = Math.min(1, open / 0.35), blend = q * q * (3 - 2 * q);
      const mid = [room.c[0] * blend, room.c[1] * blend], wide = Math.max(ball * (1 - blend) + room.r * blend, open ? Math.max(...all.map(p => Math.hypot(p[0] - mid[0], p[1] - mid[1]))) : 0), k = R * (P.name ? 0.88 : 0.96) / wide;
      const to = p => [(p[0] - mid[0]) * k, -(p[1] - mid[1]) * k], ring = pts => pts.map(to);
      const pairsOf = S => { const out = []; S.F.forEach(f => f.forEach((a, i) => { const b = f[(i + 1) % f.length]; if (a < b) out.push([S.V[a], S.V[b]]); })); return out; };
      const back = () => { h.thin(0.6); c.setLineDash([3, 3]); };

      /* ---- the frame, the corners and the edges ---- */
      if (st <= 2) {
        const icosa = SLD.FAMILY[P.solid] === 'icosa', wires = [];
        h.guide(0.5, [4, 3]).circle(0, 0, ball * k);
        if (icosa) {
          const I = SLD.nest(whole, 'icosa'), big = Math.max(...I.V.flat().map(Math.abs)), low = big / SLD.PHI;
          [[1, 2], [2, 0], [0, 1]].forEach(([a, b]) => wires.push([[1, 1], [1, -1], [-1, -1], [-1, 1]].map(s => { const p = [0, 0, 0]; p[a] = s[0] * big; p[b] = s[1] * low; return p; })));
        } else { const m = Math.max(...whole.V.flat().map(Math.abs)), C = SLD.solid('cube'); C.F.forEach(f => wires.push(f.map(i => SLD.mul(C.V[i], 2 * m)))); }
        if (st === 0) h.colour('#1f4e8c', 1); else h.guide(0.5, [2, 2]);
        wires.forEach(w => h.poly(ring(w.map(see)), true));
        if (st === 0) return icosa ? T('Three golden rectangles at right angles: their twelve corners are those of an icosahedron.') : T('The cube gives the three directions at right angles.');
      }
      if (st === 1) { whole.V.forEach(v => { const p = see(v), far = p[2] < -1e-6; h.dots([to(p)], far ? 0.55 : 0.95, far ? GUIDE_COLOR : '#9c2f1e'); }); return T('{1} corners, all on one sphere.', whole.V.length); }
      if (st === 2) {
        const F = whole.F.map(f => SLD.asFace(f.map(v => see(whole.V[v]))));
        pairsOf(whole).forEach(([a, b]) => SLD.seen(see(a), see(b), F).forEach(o => { if (o.hidden) back(); else h.ink(1.1); h.poly([to(o.a), to(o.b)]); }));
        if (whole !== poly) { h.colour('#9c2f1e', 1); pairsOf(poly).forEach(([a, b]) => { const p = see(a), w = see(b), on = v => f => Math.abs(SLD.dot(f.n, v) - f.d) < 1e-6 && f.n[2] > 0; if (F.some(f => on(p)(f) && on(w)(f))) h.poly([to(p), to(w)]); }); }
        h.dots(whole.V.map(v => to(see(v))), 0.5);
        return T('{1} edges.', pairsOf(whole).length);
      }

      /* ---- what is drawn, and what hides it ---- */
      const nested = [], say = [];
      if (P.inner !== 'none') { nested.push(SLD.nest(poly, P.inner)); if (P.inner2 !== 'none') nested.push(SLD.nest(nested[0], P.inner2)); }
      const kinds = [...new Set(poly.F.map(f => f.length))].sort((a, b) => a - b), pattern = st >= 4 && P.pat !== 'none', onFaces = P.colour === 'both' || P.colour === 'faces', onPattern = P.colour === 'both' || P.colour === 'pattern';
      const outer = spots.map((pts, i) => SLD.asFace(pts, { sides: poly.F[i].length }));
      const core = nested.length && !flatNet ? nested[nested.length - 1] : null, coreFaces = core ? core.F.map(f => SLD.asFace(f.map(v => see(core.V[v])), { sides: f.length })) : null;
      const kindOf = f => kinds.indexOf(f.sides), edgeInk = () => h.ink(st >= 4 ? 1.5 : 1.1);
      const paint = (list, kindAt, alpha) => list.forEach(f => {
        const inside = f.n[2] < 0, lit = flatNet ? 0 : P.shade / 100 * 0.6 * (1 - Math.max(0, SLD.dot(inside ? SLD.mul(f.n, -1) : f.n, SLD_LIGHT)));
        const col = inside ? sldTint('#c9b48c', 0.35) : onFaces ? sldTint(h.fill(kindAt(f)), 0.5) : null;
        if (col && P.colour !== 'none') h.fillPoly(ring(f.pts), mkHex(sldShade(col, lit)), alpha);
        if (!inside && onPattern) f.more.forEach(m => h.fillPoly(ring(m.pts), mkHex(sldShade(sldTint(h.fill(kindAt(f) + 1 + m.c), 0.85), lit)), alpha));
      });
      // the edges of a list of faces, each one once
      const edgesOf = faces => { const once = new Set(), out = []; faces.forEach(f => f.pts.forEach((p, i) => { const w = f.pts[(i + 1) % f.pts.length], key = [p, w].map(v => v.map(x => Math.round(x * 1e5) + 0).join()).sort().join('/'); if (!once.has(key)) { once.add(key); out.push([p, w]); } })); return out; };
      // the visible parts of a line in space, joined where they run on
      const trail = (pts, closed, faces) => {
        const list = closed ? pts.concat([pts[0]]) : pts, runs = []; let run = null;
        for (let i = 0; i + 1 < list.length; i++) SLD.seen(list[i], list[i + 1], faces).forEach(o => { if (o.hidden) run = null; else { if (!run) { run = [to(o.a)]; runs.push(run); } run.push(to(o.b)); } });
        const full = runs.length === 1 && closed && Math.hypot(runs[0][0][0] - runs[0][runs[0].length - 1][0], runs[0][0][1] - runs[0][runs[0].length - 1][1]) < 1e-9;
        runs.forEach(r => (full ? h.poly(r.slice(0, -1), true) : h.poly(r)));
      };

      if (flatNet) {
        const M = pattern ? SLD.motifs(poly, P) : null, root = tree.root;
        // the net is laid out with its first face round 0, 0; the pattern is turned with the solid: bring them together
        const from = SLD.at(moves[root], poly.V[poly.F[root][0]]), dx = net.faces[root][0][0] - from[0], dy = net.faces[root][0][1] - from[1], put = i => p => { const w = SLD.at(moves[i], p); return [w[0] + dx, w[1] + dy]; };
        const list = net.faces.map((pts, i) => ({ pts, n: [0, 0, 1], sides: poly.F[i].length, more: M ? M[i].fills.map(o => ({ c: o.c, pts: o.pts.map(put(i)) })) : [] }));
        paint(list, kindOf, 1);
        if (M) { h.ink(0.9); M.forEach((m, i) => m.lines.forEach(l => h.poly(ring(l.pts.map(put(i))), l.closed))); }
        h.thin(0.8); c.setLineDash([3.5, 2.5]); h.lines(net.folds.map(o => [...to(o.a), ...to(o.b)]));
        edgeInk().poly(ring(net.outline(root)), true);
        if (st >= 4 && P.nums) net.pairs.forEach((o, i) => [o.a, o.b].forEach(([f, side], which) => {
          const F = net.faces[f], a = F[side], b = F[(side + 1) % F.length], e = Math.hypot(b[0] - a[0], b[1] - a[1]), away = (o.tab === which ? 0.09 : -0.13) * e, p = to([(a[0] + b[0]) / 2 + (b[1] - a[1]) / e * away, (a[1] + b[1]) / 2 - (b[0] - a[0]) / e * away]);
          h.text(i + 1, p[0], p[1], Math.max(0.9, Math.min(3.4, 0.15 * e * k)));
        }));
      } else if (core) {
        const layers = [{ faces: outer, col: null }].concat(nested.map((S, i) => ({ faces: S === core ? coreFaces : S.F.map(f => SLD.asFace(f.map(v => see(S.V[v])))), col: SLD_INNER[i] }))), jobs = [];
        if (pattern) SLD.motifs(core, P).forEach((m, i) => { coreFaces[i].more = m.fills.map(o => ({ c: o.c, pts: o.pts.map(see) })); coreFaces[i].lines = m.lines.map(l => ({ closed: l.closed, pts: l.pts.map(see) })); });
        layers.forEach(L => edgesOf(L.faces).forEach(([a, b]) => SLD.seen(a, b, L.faces === coreFaces ? coreFaces : L.faces.concat(coreFaces)).forEach(o => jobs.push({ o, col: L.col }))));
        const line = j => { if (j.o.hidden && P.hide !== 'wire') { if (j.col) h.colour(j.col, 0.7, 0.65); else h.thin(0.6); c.setLineDash([3, 3]); } else if (j.col) h.colour(j.col, 1.3); else edgeInk(); h.poly([to(j.o.a), to(j.o.b)]); };
        // first what lies behind, then the innermost solid, then the lines before it
        jobs.filter(j => j.o.hidden).forEach(line);
        const front = coreFaces.filter(f => f.n[2] > 1e-9);
        paint(front, () => nested.length, P.hide === 'wire' ? 0.45 : 0.9);
        front.forEach(f => { if (f.lines) { h.colour(SLD_INNER[nested.length - 1], 0.8); f.lines.forEach(l => h.poly(ring(l.pts), l.closed)); } });
        jobs.filter(j => !j.o.hidden).forEach(line);
      } else {
        const closed = open === 0, wire = P.hide === 'wire', M = pattern ? SLD.motifs(poly, P) : null, lines = edgesOf(outer);
        if (M) outer.forEach((f, i) => { const go = p => SLD.at(moves[i], p); f.more = M[i].fills.map(o => ({ c: o.c, pts: o.pts.map(go) })); f.lines = M[i].lines.map(l => ({ closed: l.closed, pts: l.pts.map(go) })); });
        if (!wire) paint(closed ? outer.filter(f => f.n[2] > 1e-9) : SLD.order(outer), kindOf, P.hide === 'dashed' ? 0.5 : 1);
        if (M) { h.ink(0.9); outer.forEach(f => { if (!wire && f.n[2] <= 1e-9) return; f.lines.forEach(l => { if (closed || wire) h.poly(ring(l.pts), l.closed); else trail(l.pts, l.closed, outer); }); }); }
        const parts = lines.flatMap(([a, b]) => (wire ? [{ a, b, hidden: false }] : SLD.seen(a, b, outer)));
        if (P.hide === 'dashed') { back(); parts.filter(o => o.hidden).forEach(o => h.poly([to(o.a), to(o.b)])); }
        edgeInk(); parts.filter(o => !o.hidden).forEach(o => h.poly([to(o.a), to(o.b)]));
      }

      /* ---- in words ---- */
      if (P.name && poly.name) h.text(T(poly.name), 0, R * 0.96, Math.min(4.5, R * 0.09));
      say.push(poly.name ? T('{1}: {2} corners, {3} edges, {4} faces ({5}).', T(poly.name), poly.V.length, pairsOf(poly).length, poly.F.length, sldFaceWords(poly)) : T('Between two solids, {1} and {2}: {3}. Not all edges are equally long here.', T(SLD.NAMES[poly.from]).toLowerCase(), T(SLD.NAMES[poly.to]).toLowerCase(), sldFaceWords(poly)));
      if (!flatNet) nested.forEach(S => {
        const t = S.touch, name = T(S.name);
        say.push(t.corner ? T('{1} inside: {2} of its {3} corners stand in corners of the solid round it.', name, t.corner, t.of) : t.edge ? T('{1} inside: {2} of its {3} corners lie on edges of the solid round it.', name, t.edge, t.of) : T('{1} inside: {2} of its {3} corners lie on faces of the solid round it.', name, t.face, t.of));
      });
      if (net) {
        const b = SLD.boxOf(all), f = P.edge / long, tabs = net.flaps.length;
        say.push(T('Net: {1} × {2} mm with a longest edge of {3} mm.', Math.round((b[2] - b[0]) * f), Math.round((b[3] - b[1]) * f), P.edge));
        if (st >= 4 && P.tabs) say.push(net.left ? T('{1} glue tabs; {2} edges stand too close together for one and need tape.', tabs, net.left) : T('{1} glue tabs.', tabs));
        if (tree.way !== P.how) say.push(T('It opens in another way than you chose: parts of that net would overlap, or no face lies opposite.'));
      }
      return say.join(' ');
    }
