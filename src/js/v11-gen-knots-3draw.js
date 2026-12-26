    /**
     * ============================================================================
     * V11 CELTIC KNOT DESIGNER, the drawing and the generator
     *
     * ckdPaths(made)    the outlines of all visible pieces of rope as lines and smooth curves in units, made once for each figure:
     *                   [{ strand, closed, left, right, start, end }], left and right as ckdPath gives them, right runs backwards
     * ckdTrack          puts one of these on the canvas
     * ckdRopes          fills and outlines all ropes: used by the drawing, the small pictures in the panel and nothing else
     * The tools, the panel and the app's own SVG files: v11-ui-knots.js
     * ============================================================================
     */
    const ckdBack = path => path.map((q, i) => { const from = path[i + 1], to = q.slice(-2); return !from ? null : from.length === 6 ? [from[2], from[3], from[0], from[1], to[0], to[1]] : to; }).slice(0, -1).reverse();
    // The same path from its end to its beginning
    const ckdTurned = path => [path[path.length - 1].slice(-2)].concat(ckdBack(path));
    function ckdPaths(made) {
      if (made.paths) return made.paths;
      return (made.paths = made.f.bands.map(b => {
        const left = ckdPath(b.left, b.closed), right = ckdPath(b.right, b.closed); if (!b.closed) return { strand: b.strand, closed: false, left, right: ckdTurned(right), start: b.start, end: b.end };
        // one side is outside: both run in opposite ways, so that the space between them is filled and the middle stays open
        const plus = pts => pts.reduce((sum, p, i) => sum + ckdX(p, pts[(i + 1) % pts.length]), 0) > 0; return { strand: b.strand, closed: true, left, right: plus(b.left) === plus(b.right) ? ckdTurned(right) : right };
      }));
    }
    // go: 'M' begins a new line, 'L' goes on with a straight line to where this one begins
    function ckdTrack(c, path, X, Y, go) { path.forEach((q, i) => { if (!i) { if (go === 'L') c.lineTo(X(q[0]), Y(q[1])); else c.moveTo(X(q[0]), Y(q[1])); } else if (q.length === 6) c.bezierCurveTo(X(q[0]), Y(q[1]), X(q[2]), Y(q[3]), X(q[4]), Y(q[5])); else c.lineTo(X(q[0]), Y(q[1])); }); }
    // k: signs on the canvas for one unit; at: the point of the knot that lies at 0, 0. cols: a colour for each strand, or null. caps: outlines close where a rope goes under
    function ckdRopes(c, made, k, at, cols, ink, wide, caps, dash) {
      const X = x => (x - at[0]) * k, Y = y => (y - at[1]) * k, list = ckdPaths(made);
      const shape = b => { ckdTrack(c, b.left, X, Y, 'M'); if (b.closed) { c.closePath(); ckdTrack(c, b.right, X, Y, 'M'); } else { c.lineTo(X(b.end[0]), Y(b.end[1])); ckdTrack(c, b.right, X, Y, 'L'); c.lineTo(X(b.start[0]), Y(b.start[1])); } c.closePath(); };
      if (cols) list.slice().sort((a, b) => a.strand - b.strand).forEach(b => { c.fillStyle = cols[b.strand]; c.beginPath(); shape(b); c.fill(); });
      if (!(wide > 0)) return;
      c.strokeStyle = ink; c.lineWidth = wide; c.lineJoin = 'miter'; c.lineCap = 'butt'; c.setLineDash(dash || []); c.beginPath();
      list.forEach(b => { if (caps) { shape(b); return; } ckdTrack(c, b.left, X, Y, 'M'); if (b.closed) c.closePath(); ckdTrack(c, b.right, X, Y, 'M'); if (b.closed) c.closePath(); }); c.stroke(); c.setLineDash([]);
    }
    // One sentence about the knot, for the line under the drawing
    function ckdSay(f) {
      const n = f.strands.length, all = ckdCount(f); if (!n) return I18N.T('An empty grid. Choose "Add or remove squares" or "Add rope" and click in the drawing.');
      const parts = [n === 1 ? (all.loose ? I18N.T('One rope, {1} crossings.', all.all) : I18N.T('One endless strand, {1} crossings.', all.all)) : I18N.T('{1} strands, {2} crossings.', n, all.all)];
      if (all.loose) parts.push(all.loose === 1 ? I18N.T('One strand has loose ends.') : I18N.T('{1} strands have loose ends.', all.loose)); if (all.odd) parts.push(all.odd === 1 ? I18N.T('One crossing differs from the weave.') : I18N.T('{1} crossings differ from the weave.', all.odd)); return I18N.mark(parts.join(' '));
    }
    const ckdInk = P => (P.lineCol ? String(P.lineCol) : state.inkColor);

    defGen({
      id: CKD_ID, group: 'Pattern generators', lib: 'Knots, Gothic and labyrinths', name: 'Celtic Knot Designer',
      subtitle: 'Design a woven knot rope by rope: cross, turn, cut, add, twist and colour every strand',
      blurb: 'Start from a pattern, then click on the knot to change it: every rope, every crossing and every colour. This tool comes from Celtic Knots, an app by Guy, and opens its SVG files.',
      params: CKD_PARAMS,
      steps: [
        ['The grid', 'Draw the grid of squares. Mark the middle of every side between two squares: there two strands meet.'],
        ['The plain plait', 'Join the marks inside each square with slanting lines. Two lines cross at every mark. At the rim they turn back.'],
        ['Where strands turn away', 'Thick lines show the marks where the strands do not cross: both turn back from the line. This changes a plait into a knot.'],
        ['Follow the strands', 'Draw each strand as one smooth line until it comes back to its beginning, or to a loose end. Each colour is one strand.'],
        ['Weave the rope', 'Give the lines their width. Then go along each strand and pass over and under by the rule of the weave.']
      ],
      summary: P => { const f = ckdMake(P).f, n = f.strands.length; return n === 1 ? I18N.T('One strand, {1} crossings', ckdCount(f).all) : I18N.T('{1} strands, {2} crossings', n, ckdCount(f).all); },
      exact: P => { const f = ckdMake(P).f, own = f.d.extras.length > 0; return [cwrOk('The strands run along the diagonals of a grid of squares.'), P.corners === '2' ? cwrOk('The turns are straight lines at right angles and half right angles.') : cwrFree('How round the turns are is a free choice.')].concat(own ? [cwrFree('Added rope lies where you laid it.')] : []); },
      draw(h, P, st) {
        const made = ckdMake(P), f = made.f, d = f.d, v = ckdView(P, h.R), at = p => [(p[0] - v.cx) * v.u, (p[1] - v.cy) * v.u], note = ckdSay(f), c = h.c, places = ckdPlaces(d).filter(([x, y]) => ckdOpen(d, x, y));
        const seg = (x0, y0, x1, y1) => at([x0, y0]).concat(at([x1, y1])), dot = Math.max(0.22, 0.09 * v.u), box = pts => pts.map(at);
        if (P.back) { const a = f.area, r = at([a[0], a[1]]); c.save(); c.globalAlpha = 1; c.fillStyle = String(P.back); c.fillRect(r[0] * h.s, r[1] * h.s, (a[2] - a[0]) * v.u * h.s, (a[3] - a[1]) * v.u * h.s); c.restore(); }
        if (st < 3 || !f.strands.length) {
          const all = [], rim = []; for (let i = 0; i <= d.W; i++) all.push(seg(2 * i, 0, 2 * i, 2 * d.H)); for (let i = 0; i <= d.H; i++) all.push(seg(0, 2 * i, 2 * d.W, 2 * i)); h.guide(st === 0 || !f.strands.length ? 1 : 0.6, []).lines(all);
          for (let r = 0; r < d.H; r++) for (let q = 0; q < d.W; q++) { if (!ckdHas(d, q, r)) continue; const x = 2 * q, y = 2 * r; if (!ckdHas(d, q, r - 1)) rim.push(seg(x, y, x + 2, y)); if (!ckdHas(d, q, r + 1)) rim.push(seg(x, y + 2, x + 2, y + 2)); if (!ckdHas(d, q - 1, r)) rim.push(seg(x, y, x, y + 2)); if (!ckdHas(d, q + 1, r)) rim.push(seg(x + 2, y, x + 2, y + 2)); }
          if (rim.length) h.ink(1.3).lines(rim); if (!f.strands.length || st === 0) { if (places.length) h.dots(places.map(at), dot); return note; }
        }
        if (st === 1 || st === 2) {
          const all = []; for (let r = 0; r < d.H; r++) for (let q = 0; q < d.W; q++) if (ckdHas(d, q, r)) CKD_STARTS.forEach((s, p) => { if (!d.cuts[4 * (q + r * d.W) + p]) { const x = 2 * q + 1 + s[0], y = 2 * r + 1 + s[1]; all.push(seg(x, y, x + s[2], y + s[3])); } });
          if (st === 1) h.ink(1.1).lines(all); else { h.thin(0.35).lines(all); const walls = places.filter(([x, y]) => d.me[ckdAt(d, x, y)] !== 0); if (walls.length) h.ink(3).lines(walls.map(([x, y]) => (d.me[ckdAt(d, x, y)] === 1 ? seg(x, y - 1, x, y + 1) : seg(x - 1, y, x + 1, y)))); }
          const cross = st === 1 ? places : places.filter(([x, y]) => d.me[ckdAt(d, x, y)] === 0); if (cross.length) h.dots(cross.map(at), dot); if (d.extras.length) { h.thin(0.8); d.extras.forEach(e => h.poly(box(e.pts), e.closed)); } return note;
        }
        const cols = ckdColours(P, f.strands);
        if (st === 3) { const one = new Set(cols).size < 2 && cols.length > 1 ? cols.map((q, i) => ckdCss(CKD_PALETTE[i % CKD_PALETTE.length])) : cols; f.courses.forEach((q, i) => { h.colour(one[i], 2.2).poly(box(q.pts), q.closed); }); return note; }
        const wide = (P.line > 0 ? d.line * v.u * h.s : P.colour === 'none' ? 1 : 0) * GEN_LOOK.w; c.save(); c.globalAlpha = 1; ckdRopes(c, made, v.u * h.s, [v.cx, v.cy], P.colour === 'none' ? null : cols, ckdInk(P), wide, P.caps, GEN_LOOK.dash ? lookDash(1.6) : []); c.restore(); return note;
      }
    });
