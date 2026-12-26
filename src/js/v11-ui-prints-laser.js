    /**
     * ============================================================================
     * V11 LASER CUTTING (idea 24, first half): a tab of the dialog Make real things
     * The lines of the drawing become bars of one width; what lies between them is cut out. So every bar stays joined to the others.
     *
     *   lzrTie(faces, least)      a part that lies loose inside a hole gets bars to what is round it: more lines, until no piece has a hole
     *   lzrMake(cap, P, width)    (the last two arguments are its own) { holes, rims, bars, W, H ... } in mm of the finished work, or { tooMany } or { none }
     *   lzrLines(data, P)         a recorder with nothing but the lines to cut, on the layers CUT_INSIDE and CUT_OUTSIDE
     * The laser burns away a little (the kerf): each line is moved by half of it into the waste, so that the bars keep their width.
     * Uses stgBase, stgHit, stgTurns and stgPieces from v11-ui-prints-glass.js. Names that start with lzr are for this file only.
     * ============================================================================
     */
    // How far along a ring each of its points lies, and last the whole way round; the nearest point of the stretch from a to b
    const lzrRound = ring => ring.reduce((all, p, i) => { const q = ring[(i + 1) % ring.length]; all.push(all[i] + Math.hypot(q[0] - p[0], q[1] - p[1])); return all; }, [0]);
    const lzrNearest = (p, a, b) => { const v = [b[0] - a[0], b[1] - a[1]], n = v[0] * v[0] + v[1] * v[1], t = n ? Math.max(0, Math.min(1, ((p[0] - a[0]) * v[0] + (p[1] - a[1]) * v[1]) / n)) : 0; return [a[0] + t * v[0], a[1] + t * v[1]]; };
    // Bars from every loose part to what is round it. least: how many for each part.
    function lzrTie(faces, least) {
      const done = [], bars = []; let todo = [];
      faces.forEach(f => (f.holes.length ? todo : done).push(f));
      for (let pass = 0; pass < 8 && todo.length; pass++) {
        const next = [];
        todo.forEach(f => {
          const rings = [f.pts, ...f.holes], lines = [];
          f.holes.forEach(ring => {
            const had = lines.length, on = q => ring.some((a, i) => { const at = lzrNearest(q, a, ring[(i + 1) % ring.length]); return Math.hypot(at[0] - q[0], at[1] - q[1]) < 1e-6; });
            // bars of its neighbours that end on it hold it too, and no bar gets a twin that runs close beside it
            const held = lines.filter(([, q]) => on(q)), by = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.3, twin = (p, q) => held.some(([a, b]) => (by(a, p) && by(b, q)) || (by(a, q) && by(b, p)));
            // from its own corners where it has them, spread evenly round it
            const b = mkBox([ring]), cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2, tips = stgTurns(ring).filter(one => !one.soft && one.turn < -STG_INSIDE), angle = p => Math.atan2(p[1] - cy, p[0] - cx);
            const far = Math.max(...tips.map(one => Math.hypot(one.p[0] - cx, one.p[1] - cy)), 0), outer = tips.filter(one => Math.hypot(one.p[0] - cx, one.p[1] - cy) > far * 0.97), n = outer.length, from = [];
            if (n >= least && n <= 2 * least + 1) outer.forEach(one => from.push(one.p));
            else for (let i = 0; i < least; i++) {
              const goal = n ? angle(outer[0].p) + TAU * i / least : -Math.PI / 2 + TAU * i / least, pool = n > 2 * least ? outer.map(one => one.p) : ring;
              from.push(pool.reduce((best, p) => (Math.abs(mkTurn(goal, angle(p))) < Math.abs(mkTurn(goal, angle(best))) - 1e-9 ? p : best)));
            }
            from.forEach(p => {
              let d = stgUnit([cx, cy], p), hit = stgHit(rings, [p[0] + d[0] * 1e-3, p[1] + d[1] * 1e-3], d);
              // the straight way out may first run through the part itself: then this bar is left out
              const mid = hit && [p[0] + d[0] * hit.t / 2, p[1] + d[1] * hit.t / 2];
              if (!hit || !mkWind([f.pts], mid[0], mid[1]) || f.holes.some(h => mkWind([h], mid[0], mid[1]))) return;
              if (!twin(p, hit.q)) lines.push([p, hit.q]);
            });
            // a curly part may have less than two of those: then the shortest ways to what is round it, well apart from each other
            if (lines.length - had + held.length < 2) {
              lines.length = had; const near = [], some = lzrRound(ring), long = some[some.length - 1];
              ring.forEach((p, i) => { let best = null; rings.forEach(one => { if (one === ring) return; one.forEach((a, j) => { const b = one[(j + 1) % one.length], q = lzrNearest(p, a, b), far = Math.hypot(q[0] - p[0], q[1] - p[1]); if (!best || far < best.far) best = { p, q, far, at: some[i] }; }); }); if (best && best.far > 1e-6) near.push(best); });
              near.sort((a, b) => a.far - b.far).forEach(one => {
                const mid = [(one.p[0] + one.q[0]) / 2, (one.p[1] + one.q[1]) / 2]; if (lines.length - had + held.length >= least || twin(one.p, one.q) || !mkWind([f.pts], mid[0], mid[1]) || f.holes.some(h => mkWind([h], mid[0], mid[1]))) return;
                if (near.some(two => two.used && Math.min(Math.abs(two.at - one.at), long - Math.abs(two.at - one.at)) < long / (least + 2))) return;
                one.used = true; lines.push([one.p, one.q]);
              });
            }
          });
          const subs = lines.length ? stgPieces(f, lines) : null;
          if (!subs) { done.push(f); return; }
          bars.push(...lines); subs.forEach(sub => (sub.holes.length ? next : done).push(sub));
        });
        todo = next;
      }
      return { faces: done.concat(todo), bars, loose: done.concat(todo).filter(f => f.holes.length).length };
    }
    function lzrMake(cap, P, width, wide0, pass) {
      const bar = +P.bar, kerf = +P.kerf, rim = Math.max(bar, +P.rim), out = rim - bar / 2, inner = wide0 || Math.max(10, width - 2 * out), base = stgBase(cap, { edge: P.edge, room: +P.room, width: inner });
      if (base.tooMany) return base; if (!base.faces.length) return { none: true };
      const { k } = base, tied = lzrTie(base.faces, +P.ties), inset = (bar / 2 + kerf / 2) / k, round = +P.round / k, holes = []; let left = 0;
      tied.faces.forEach((f, piece) => {
        let loops = makeOffset(f.pts, inset + round, { holes: f.holes, minArea: 0.001 }).filter(loop => !loop.hole);
        if (round > 0) loops = loops.flatMap(loop => makeOffset(loop, -round, { round: true })).filter(loop => !loop.hole);
        let any = false;
        loops.forEach(loop => { const big = mkBiggest([loop]); if (2 * big.r * k + kerf < +P.least) return; any = true; holes.push({ pts: loop, inR: big.r * k, piece }); });
        if (!any) left++;
      });
      const parts = mkRegion([tied.faces.map(f => f.pts)], n => n > 0, P.tidy || 0.02), wide = parts.flatMap(s => makeOffset(s.pts, -(out + kerf / 2) / k, {}).filter(loop => !loop.hole)), rims = wide.length > 1 ? mkRegion([wide], n => n > 0, P.tidy || 0.02).map(s => s.pts) : wide;
      const box = mkBox(rims), over = box.w * k - kerf - width;
      // pointed corners of the frame reach further out than its width: then once or twice again, a little smaller
      if (Math.abs(over) > 0.05 && (pass || 0) < 3 && inner - over > 10) return lzrMake(cap, P, width, inner - over, (pass || 0) + 1);
      const long = [...rims, ...holes.map(h => h.pts)].reduce((sum, ring) => sum + stgRound(ring), 0) * k, whole = rims.reduce((sum, ring) => sum + mkArea(ring), 0), open = holes.reduce((sum, h) => sum + Math.abs(mkArea(h.pts)), 0);
      return { holes, rims, box, k, W: box.w * k - kerf, H: box.h * k - kerf, long, share: open / whole, left, ties: tied.bars, loose: tied.loose, parts: rims.length, small: holes.reduce((least, h) => Math.min(least, 2 * h.inR + kerf), Infinity), bar, kerf, pad: 1 };
    }
    function lzrLines(data, P) {
      const rec = new VectorRecorder(), { k, box } = data, dx = data.pad - box.x0 * k, dy = data.pad - box.y0 * k; rec.lineJoin = 'round'; rec.lineCap = 'round'; rec.strokeStyle = P.ink || '#ff0000'; rec.lineWidth = 0.1;
      // the inside first: the sheet must still lie firmly while the small holes are cut
      rec.beginLayer('CUT_INSIDE'); data.holes.forEach(h => { stgTrace(rec, [h.pts], k, dx, dy); rec.stroke(); }); rec.endLayer();
      rec.beginLayer('CUT_OUTSIDE'); data.rims.forEach(ring => { stgTrace(rec, [ring], k, dx, dy); rec.stroke(); }); rec.endLayer();
      return { rec, W: box.w * k + 2 * data.pad, H: box.h * k + 2 * data.pad };
    }
    const LZR_SETTINGS = (unit, more) => [
      ...lpSizeFields(unit, { cm: 20, max: 200, tip: 'How wide the finished piece is, over its outer frame. The height follows from the drawing.' }),
      { k: 'bar', label: 'Width of the bars (mm)', t: 'range', def: 3, min: 0.5, max: 20, step: 0.1, tip: 'How wide the bars are that stay between the holes. Wider is stronger and leaves smaller holes.' },
      { k: 'rim', label: 'Width of the outer frame (mm)', t: 'range', def: 8, min: 0.5, max: 60, step: 0.5, tip: 'The solid edge round the whole piece. It is never narrower than the bars.' },
      { k: 'edge', label: 'Outer shape', t: 'sel', def: 'own', opts: [['own', 'As the drawing ends'], ['rect', 'A rectangle round it'], ['round', 'A circle round it']], tip: 'The shape of the outer frame. Where the drawing does not reach it, bars are added so that nothing falls out.' },
      { k: 'thick', label: 'Thickness of the sheet (mm)', t: 'range', def: 3, min: 0.5, max: 15, step: 0.5, tip: 'The thickness of your wood, card or acrylic. It is used only to warn about bars that are too thin for it.' },
      { k: 'kerf', label: 'Cut width of the laser (mm)', t: 'range', def: 0.15, min: 0, max: 0.6, step: 0.01, tip: 'How much the beam burns away. The lines are moved by half of it, so that the bars keep their width. Measure it on a test cut.' },
      ...(more ? [lpMoreField({ adv: true })] : []),
      { k: 'room', label: 'Space to the outer frame (mm)', t: 'range', def: 0, min: 0, max: 100, step: 1, adv: true, on: P => P.edge !== 'own', tip: 'How far the frame stays away from the drawing where they come closest.' },
      { k: 'least', label: 'Smallest hole (mm)', t: 'range', def: 1.5, min: 0.2, max: 15, step: 0.1, adv: true, tip: 'Holes narrower than this are not cut and stay solid.' },
      { k: 'round', label: 'Round the corners of the holes (mm)', t: 'range', def: 0, min: 0, max: 10, step: 0.1, adv: true, tip: 'Rounded corners tear less easily than sharp ones. Holes too small for the rounding disappear.' },
      { k: 'ties', label: 'Bars for each loose part', t: 'range', def: 4, min: 2, max: 12, step: 1, adv: true, tip: 'A part that touches nothing would fall out. It gets at least this many bars to what is round it.' },
      { k: 'ink', label: 'Colour of the cut lines', t: 'sel', def: '#ff0000', opts: [['#ff0000', 'Red lines'], ['#000000', 'Black lines'], ['#0000ff', 'Blue lines']], adv: true, tip: 'Many laser programs choose what to do by the colour of the line. Look in the manual of yours.' }
    ];
    function lzrWords(data, P) {
      const inch = P.unit === 'in', num = v => I18N.num(+v.toFixed(1)), say = [`Finished size: ${lpSizeWords(data.W, data.H, P.unit)}`, `Holes to cut: ${data.holes.length}`];
      say.push(`Length to cut: about ${stgLong(data.long, inch)}. About ${Math.round(data.share * 100)}% of the sheet is cut out.`);
      if (data.holes.length) say.push(`Narrowest hole: ${num(data.small)} mm`);
      if (data.ties.length) say.push(`Bars added so that no part falls out (blue): ${data.ties.length}`);
      if (data.left) say.push(`Openings too small for bars of this width, which stay solid: ${data.left}`);
      if (!data.holes.length) say.push({ text: 'With bars this wide no hole is left. Make the piece larger or the bars narrower.', kind: 'warn' });
      if (data.bar < 1) say.push({ text: 'Bars under 1 mm break or burn through very easily.', kind: 'warn' }); else if (data.bar < +P.thick * 0.999) say.push({ text: `The bars are narrower than the sheet is thick (${num(+P.thick)} mm). They may break: wider bars are safer.`, kind: 'warn' });
      if (data.loose) say.push({ text: `Holes with a loose part inside that would still fall out: ${data.loose}`, kind: 'warn' });
      if (data.parts > 1) say.push({ text: `The work falls apart into ${data.parts} pieces. A rectangle or a circle round it holds them together.`, kind: 'warn' });
      say.push('Lines of the drawing that shut in no area are left out. Make a small test cut first.');
      return say;
    }
    makeTab({
      id: 'laser', name: 'Laser cutting', order: 24.6,
      build(host, ctx) {
        const intro = document.createElement('p'); intro.className = 'text-xs text-amber-100/85'; intro.textContent = 'The lines become bars that hold together, and the spaces between them are cut out: for wood, card or acrylic.'; host.appendChild(intro);
        let data = null;
        const make = () => ctx.work(() => {
          const P = panel.vals, width = lpWidth(P), cap = stgFine(ctx, +P.tiles || 1, width, 0.02);
          data = lzrMake(cap, P, width);
          if (data.tooMany || data.none) {
            ctx.setResult({ text: data.none ? 'No closed piece was found in this drawing: its lines do not shut in any area.' : 'This drawing has too many lines to be taken apart. Larger tiles or fewer repeats in its settings help.', kind: 'warn' });
            data = null; ctx.show(1, 1, () => {}, { back: 'white' }); ctx.saves([]); return;
          }
          ctx.show(data.box.w * data.k, data.box.h * data.k, (c, k) => {
            const s = data.k, dx = -data.box.x0 * s, dy = -data.box.y0 * s, px = (window.devicePixelRatio || 1) / k;
            stgTrace(c, data.rims, s, dx, dy); c.fillStyle = '#b98a54'; c.fill();
            if (data.ties.length) { c.save(); c.clip(); c.strokeStyle = '#3f7fd0'; c.lineWidth = data.bar; c.lineCap = 'butt'; c.beginPath(); data.ties.forEach(([p, q]) => { c.moveTo(p[0] * s + dx, p[1] * s + dy); c.lineTo(q[0] * s + dx, q[1] * s + dy); }); c.stroke(); c.restore(); }
            c.fillStyle = '#f4f1ea'; data.holes.forEach(h => { stgTrace(c, [h.pts], s, dx, dy); c.fill(); });
            c.strokeStyle = '#7a1d12'; c.lineWidth = 0.8 * px; c.lineJoin = 'round'; data.holes.forEach(h => { stgTrace(c, [h.pts], s, dx, dy); c.stroke(); }); stgTrace(c, data.rims, s, dx, dy); c.stroke();
          }, { back: 'white' });
          ctx.setResult(lzrWords(data, P));
          const name = ctx.fileName('laser'), title = I18N.T(ctx.title), off = !data.holes.length;
          ctx.saves([
            { label: 'Save SVG', title: 'Only the lines to cut, in true size', off, run() { const made = lzrLines(data, panel.vals); triggerBlobDownload(new Blob([svgDocument(made.rec.ops, made.W, made.H, 1, { title, params: '' })], { type: 'image/svg+xml' }), name + '.svg'); showToast('Saved the cut lines as SVG.'); } },
            { label: 'Save DXF', title: 'Only the lines to cut, in millimetres, on the layers CUT_INSIDE and CUT_OUTSIDE', off, run() { const made = lzrLines(data, panel.vals), dxf = opsToDXF(made.rec.ops, 1, made.H); triggerBlobDownload(new Blob([dxf.text], { type: 'application/dxf' }), name + '.dxf'); showToast('Saved the cut lines as DXF.'); } },
            { label: 'Save PDF', title: 'Only the lines to cut, on one page of the full size', off, run: () => lpSavePDF([lzrLines(data, panel.vals)], ctx.title, name) }
          ]);
        });
        const panel = lpPanel(ctx, host, 'laser', unit => LZR_SETTINGS(unit, lpMore()), () => ctx.later(make));
        make();
      }
    });
