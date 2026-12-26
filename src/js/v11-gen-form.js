    /**
     * ============================================================================
     * V11 STAR PATTERN WITH A CHANGING ANGLE (idea 8)
     * Hankin's method with another contact angle at every edge of the tiling. The tilings come from islamic.js, and the rays are made
     * by its rule. An edge belongs to two tiles: its angle depends only on where its middle lies, so both tiles use the same one, and the
     * line goes straight on from tile to tile. In a tile each ray ends where it meets its neighbour, so all lines still meet.
     * One difficulty: at every corner there is a pair of angles with which the two rays run side by side (for a square, when they add up
     * to 90 degrees). Two different angles near that would meet far away or never. There the pair goes over to the mean of both angles,
     * with which they always meet as in the plain pattern; the line then bends a little at the edge.
     * With one angle everywhere it is the pattern of ISLAMIC.hankin (tools/tests/form.js checks that).
     * ============================================================================
     */
    // How a change grows from 0 to 1 over a way t from 0 to 1
    const formEase = (kind, t, times) => { const v = Math.max(0, Math.min(1, t)); return kind === 'soft' ? v * v * (3 - 2 * v) : kind === 'late' ? v * v : kind === 'early' ? 1 - (1 - v) * (1 - v) : kind === 'back' ? 0.5 - 0.5 * Math.cos(TAU * v * times) : v; };

    /**
     * tiles: [{ pts: [{x, y}] }] in edge lengths, counterclockwise as ISLAMIC gives them. at(x, y) -> { angle in degrees, delta } for the middle of an edge.
     * -> { rays: [[x1, y1, x2, y2]], stars: [[[x, y]]], gaps: [...], slits: [...], failed }
     */
    function formRays(tiles, at) {
      const out = { rays: [], stars: [], gaps: [], slits: [], failed: 0 };
      const meet = (p, d, q, e) => { const den = d[0] * e[1] - d[1] * e[0]; if (Math.abs(den) < 1e-12) return null; const wx = q[0] - p[0], wy = q[1] - p[1]; return { t: (wx * e[1] - wy * e[0]) / den, u: (wx * d[1] - wy * d[0]) / den }; };
      const far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), clean = pts => { const keep = []; pts.forEach(p => { if (!keep.length || far(p, keep[keep.length - 1]) > 1e-9) keep.push(p); }); while (keep.length > 1 && far(keep[0], keep[keep.length - 1]) < 1e-9) keep.pop(); return keep; };
      const within = (pts, p, tol) => { let odd = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j]; if ((a.y > p[1]) !== (b.y > p[1]) && p[0] < (b.x - a.x) * (p[1] - a.y) / (b.y - a.y) + a.x) odd = !odd; if (mkSegDist(p[0], p[1], a.x, a.y, b.x, b.y) < tol) return true; } return odd; };
      tiles.forEach(tile => {
        const pts = tile.pts, n = pts.length, ray = (e, way, angle) => { const ct = Math.cos(angle * DEG), st = Math.sin(angle * DEG); return [way * e.ex * ct - e.ey * st, way * e.ey * ct + e.ex * st]; };
        const edges = pts.map((a, i) => {
          const b = pts[(i + 1) % n], L = Math.hypot(b.x - a.x, b.y - a.y), ex = (b.x - a.x) / L, ey = (b.y - a.y) / L, M = [(a.x + b.x) / 2, (a.y + b.y) / 2], { angle, delta } = at(M[0], M[1]), ct = Math.cos(angle * DEG), st = Math.sin(angle * DEG);
          const sN = [M[0] - ex * delta * L, M[1] - ey * delta * L], sP = [M[0] + ex * delta * L, M[1] + ey * delta * L], dN = [ex * ct - ey * st, ey * ct + ex * st], dP = [-ex * ct - ey * st, -ey * ct + ex * st]; let X = M;
          if (delta > 1e-6) { const hit = meet(sN, dN, sP, dP); if (hit) X = [sN[0] + dN[0] * hit.t, sN[1] + dN[1] * hit.t]; }
          return { b: [b.x, b.y], L, ex, ey, angle, sN, sP, dN, dP, X, delta };
        });
        const tol = 1e-6 + 0.02 * Math.min(...edges.map(e => e.L)), tips = edges.map((one, i) => {
          const two = edges[(i + 1) % n], apart = Math.abs(one.angle - two.angle); let d1 = one.dN, d2 = two.dP, tip = null;
          if (apart > 1e-9) {
            const bend = Math.acos(Math.max(-1, Math.min(1, one.ex * two.ex + one.ey * two.ey))) / DEG, far0 = Math.abs(one.angle + two.angle - bend) / apart, own = formEase('soft', (far0 - 3) / 6), mean = (one.angle + two.angle) / 2;
            d1 = ray(one, 1, mean + (one.angle - mean) * own); d2 = ray(two, -1, mean + (two.angle - mean) * own);
          }
          const hit = meet(one.sN, d1, two.sP, d2);
          if (hit) { if (hit.t > -1e-9 && hit.u > -1e-9) tip = [one.sN[0] + d1[0] * Math.max(0, hit.t), one.sN[1] + d1[1] * Math.max(0, hit.t)]; }
          else { const wx = two.sP[0] - one.sN[0], wy = two.sP[1] - one.sN[1]; if (Math.abs(wx * d1[1] - wy * d1[0]) < 1e-7 && wx * d1[0] + wy * d1[1] > 0) tip = [(one.sN[0] + two.sP[0]) / 2, (one.sN[1] + two.sP[1]) / 2]; }
          const ok = tip && within(pts, tip, tol); if (!ok) { out.failed++; tip = one.b; }   // as in islamic.js: a pair that would meet outside the tile goes to the corner they share
          if (far(tip, one.sN) > 1e-9) out.rays.push([...one.sN, ...tip]); if (far(tip, two.sP) > 1e-9) out.rays.push([...two.sP, ...tip]);
          return { tip, ok };
        });
        out.stars.push(clean(edges.flatMap((e, i) => [e.X, tips[i].tip])));
        edges.forEach((one, i) => {
          const two = edges[(i + 1) % n]; if (one.delta > 1e-6) out.slits.push([one.X, one.sP, one.sN]);
          if (tips[i].ok) out.gaps.push(clean([one.X, tips[i].tip, two.X, two.sP, one.b, one.sN]));
        });
      });
      return out;
    }

    defGen({
      id: 'star-drift', group: 'Pattern generators', lib: 'Star patterns on tilings', name: 'Star Pattern with a Changing Angle', subtitle: 'The contact angle grows across the page, and the lines still meet',
      blurb: 'In Hankin’s method two lines cross in the middle of every tile edge, at the contact angle. Here that angle is different from edge to edge: blunt stars on one side slowly become sharp ones on the other. Both tiles at an edge use the same angle, so the lines go straight on; only where two of them would run side by side do they bend a little, to meet.',
      params: [
        gS('tiling', 'Tiling', '4.8.8', Object.keys(ISLAMIC.TILINGS).map(name => [name, ISLAMIC.TILINGS[name].name || name]), { tip: 'The polygons under the pattern. Every polygon gets a star with as many points as it has sides.' }),
        gR('from', 'Contact angle at the start (°)', 25, 10, 85, 0.5, { tip: 'The angle between the lines and the tile edge where the change begins. Low gives blunt stars, high gives sharp points.' }),
        gR('to', 'Contact angle at the end (°)', 75, 10, 85, 0.5, { tip: 'The angle where the change is complete.' }),
        gS('dir', 'It changes', 'lr', [['lr', 'From left to right'], ['tb', 'From top to bottom'], ['own', 'In a direction of my own'], ['out', 'From the middle outwards'], ['round', 'Round the middle']], { tip: 'Where the change begins and where it is complete. Round the middle it goes there and back again.' }),
        gR('edge', 'Tile edge (mm)', 7.5, 4, 30, 0.5, { tip: 'The size of the tiles. Smaller tiles make the change smoother.' }),
        gS('fill', 'Colour', 'star', [['none', 'None'], ['star', 'The stars'], ['all', 'Stars and the shapes between'], ['angle', 'By angle, light to dark']], { tip: 'What is coloured. The colours are those chosen for the whole atelier.' }),
        gS('ease', 'How it grows', 'even', [['even', 'Evenly'], ['soft', 'Slowly at both ends'], ['late', 'Slowly at first'], ['early', 'Quickly at first'], ['back', 'There and back again']], { adv: true, tip: 'Whether the change comes evenly, early or late, or goes back again.' }),
        gR('times', 'How often there and back', 1, 1, 6, 1, { adv: true, on: P => P.ease === 'back' || P.dir === 'round', tip: 'How many times the angle goes to its end value and back.' }),
        gR('angle', 'My own direction (°)', 45, -180, 180, 1, { adv: true, on: P => P.dir === 'own', tip: '0 goes from left to right, 90 from top to bottom.' }),
        gB('dual', 'Use the dual tiling', false, { adv: true, tip: 'Uses the tiling you get by joining the centres of neighbouring tiles.' }),
        gR('d0', 'Lines split apart at the start', 0, 0, 0.4, 0.01, { adv: true, tip: 'Starts the two lines at each edge a little apart, which makes a double line. Measured in tile edges.' }),
        gR('d1', 'Lines split apart at the end', 0, 0, 0.4, 0.01, { adv: true, tip: 'The same where the change is complete. The two can differ, so that single lines slowly open.' }),
        gR('line', 'Thickness of the lines', 1.4, 0.4, 5, 0.1, { adv: true, tip: 'How thick the star lines are.' }),
        gB('tiles', 'Keep the tiling faintly', false, { adv: true, tip: 'Leaves the tiles visible as faint lines under the pattern.' }),
        gS('shape', 'Outline', 'circle', [['circle', 'Circle'], ['square', 'Square']], { adv: true, tip: 'Whether the pattern stands in a circle or in a square.' }),
        gB('frame', 'Frame', true, { adv: true, tip: 'Draws a line round the pattern.' }),
        gR('mx', 'Move the pattern to the side (%)', 0, -150, 150, 5, { adv: true, tip: 'Slides the tiling under its frame, measured in tile edges. The change stays where it is.' }),
        gR('my', 'Move the pattern down (%)', 0, -150, 150, 5, { adv: true, tip: 'Slides the tiling under its frame, measured in tile edges. The change stays where it is.' })
      ],
      steps: [
        ['1. The tiling', 'Draw the tiling. It will be rubbed out at the end.'],
        ['2. The middle of every edge', 'Mark the middle of each tile edge, and there the angle for that place: short strokes show it.'],
        ['3. The lines set out', 'From every middle two lines go into each tile at that angle. The next tile uses the same angle, so the lines cross in the middle of the edge.'],
        ['4. Until they meet', 'Stop each line where it meets its neighbour in the same tile.'],
        ['5. The star pattern', 'Rub out the tiling, colour the stars and ink the lines.']
      ],
      summary: P => `${P.tiling}${P.dual ? ' dual' : ''}, θ ${P.from}° to ${P.to}°`,
      draw(h, P, st) {
        const def = ISLAMIC.TILINGS[P.tiling]; if (!def) return 'Unknown tiling.';
        const R = h.R, square = P.shape === 'square', half = square ? R * 0.98 : R, e = Math.max(4, P.edge), ox = P.mx / 100, oy = P.my / 100, cover = (square ? half * 1.4143 : half) / e + 3 + Math.hypot(ox, oy);
        let polys = ISLAMIC.latticeTiles(def, cover + (P.dual ? 3 : 0)); if (P.dual) polys = ISLAMIC.dualTiles(polys, cover);
        const tiles = polys.map(pts => ({ pts })), axis = (P.dir === 'tb' ? 90 : P.dir === 'own' ? P.angle : 0) * DEG, ca = Math.cos(axis), sa = Math.sin(axis);
        const share = (x, y) => { const px = (x + ox) * e, py = (y + oy) * e; if (P.dir === 'round') return 0.5 - 0.5 * Math.cos(Math.atan2(py, px) * P.times); return formEase(P.ease, P.dir === 'out' ? Math.hypot(px, py) / half : ((px * ca + py * sa) / half + 1) / 2, P.times); };
        const at = (x, y) => { const v = share(x, y); return { angle: P.from + (P.to - P.from) * v, delta: P.d0 + (P.d1 - P.d0) * v }; };
        const mm = p => [(p[0] + ox) * e, (p[1] + oy) * e], tileMM = tiles.map(t => t.pts.map(p => mm([p.x, p.y]))), c = h.c;
        const clip = () => { if (square) h.clipRect(half, half); else h.clipCircle(half); }, rim = () => { if (square) h.poly([[-half, -half], [half, -half], [half, half], [-half, half]], true); else h.circle(0, 0, half); };
        c.save(); clip();
        if (st < 4 || P.tiles) { h.guide(st < 4 ? 0.6 : 0.3, st < 4 ? null : [2, 2]); h.polys(tileMM, true); }
        if (st === 1 || st === 2) {
          const strokes = [], mids = [], long = st === 1 ? 0.13 : 0.26;
          tiles.forEach(t => t.pts.forEach((p, i) => { const q = t.pts[(i + 1) % t.pts.length], L = Math.hypot(q.x - p.x, q.y - p.y), ex = (q.x - p.x) / L, ey = (q.y - p.y) / L, mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2, v = at(mx, my), co = Math.cos(v.angle * DEG), si = Math.sin(v.angle * DEG); mids.push(mm([mx, my])); [[1, v.delta], [-1, v.delta]].forEach(([way, d]) => { const sx = mx - way * ex * d * L, sy = my - way * ey * d * L; strokes.push([...mm([sx, sy]), ...mm([sx + (way * ex * co - ey * si) * long, sy + (way * ey * co + ex * si) * long])]); }); }));
          h.colour('#1f4e8c', st === 1 ? 0.9 : 1.2).lines(strokes); h.dots(mids, 0.45, '#9c2f1e');
        }
        let made = null;
        if (st >= 3) {
          made = formRays(tiles, at);
          if (st >= 4 && P.fill !== 'none') {
            if (P.fill === 'all') { made.gaps.forEach(pts => h.fillPoly(pts.map(mm), h.fill(1))); made.slits.forEach(pts => h.fillPoly(pts.map(mm), h.fill(2))); }
            const top = Math.max(...tiles.map(t => t.pts.length)), dark = parseColour(h.fill(0));
            made.stars.forEach((pts, i) => {
              if (pts.length < 3) return;
              if (P.fill !== 'angle') { h.fillPoly(pts.map(mm), h.fill(tiles[i].pts.length === top || P.fill === 'star' ? 0 : 2)); return; }
              const mid = tiles[i].pts.reduce((sum, p) => [sum[0] + p.x / tiles[i].pts.length, sum[1] + p.y / tiles[i].pts.length], [0, 0]), v = share(mid[0], mid[1]), mix = [dark.r, dark.g, dark.b].map(part => Math.round(248 + (part * 0.7 - 248) * (0.08 + 0.92 * v)));
              h.fillPoly(pts.map(mm), `rgb(${mix.join(',')})`);
            });
          }
          if (st >= 4) h.ink(P.line); else h.colour('#1f4e8c', 1.1);
          h.lines(made.rays.map(r => [...mm([r[0], r[1]]), ...mm([r[2], r[3]])]));
        }
        c.restore();
        if (st < 4) { h.guide(0.5, [6, 4]); rim(); } else if (P.frame) { h.ink(1.2); rim(); }
        return made ? `${tiles.length} tiles, ${made.rays.length} lines, contact angle from ${P.from}° to ${P.to}°.` : `${tiles.length} tiles.`;
      }
    });
