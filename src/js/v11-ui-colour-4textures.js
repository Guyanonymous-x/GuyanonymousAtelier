    /**
     * ============================================================================
     * V11 COLOUR, PART 4: textures (the effect "Textures"): hatching, dots, bricks and others in the shapes
     * Every texture is made of real lines and filled dots that are cut to the edge of their shape by calculation, without clip paths, so they
     * can be engraved, plotted and opened in a drawing program. They stand in a layer called Textures: files print them, but they do not
     * divide the shapes when something is made from the drawing (mkRead in make.js passes over that layer).
     *   clkTexOps(got, specs, ink, col)   specs: for each shape { kind, gap, w, ang, turn, edge } or null -> { ops, wide: true when set wider apart }
     * ============================================================================
     */
    const CLK_TEX = [['hatch', 'Hatching'], ['cross', 'Cross-hatching'], ['tri', 'Three-way hatching'], ['dash', 'Broken lines'], ['stripe', 'Stripes'], ['wave', 'Waves'], ['zig', 'Zigzag lines'], ['dots', 'Dots'], ['sand', 'Sand'], ['ring', 'Small circles'], ['plus', 'Small crosses'], ['brick', 'Bricks'], ['weave', 'Basket weave'], ['scale', 'Fish scales'], ['hex', 'Honeycomb'], ['echo', 'Outlines inside'], ['ray', 'Rays'], ['solid', 'Filled in'], ['none', 'Plain']];
    // Rows of textures: kind, turned by so many degrees, distance times so much
    const CLK_TEX_SETS = {
      mixed: ['hatch', 'dots', 'cross', 'wave', 'brick', 'plus', 'stripe', 'scale', 'hex', 'sand', 'zig', 'tri'],
      lines: ['hatch', 'hatch,90', 'cross,0,1.3', 'hatch,45,0.6', 'dash,-45', 'tri', 'hatch,0,2', 'cross,45,0.7'],
      dots: ['dots', 'sand', 'ring', 'dots,0,0.6', 'plus', 'dots,45,1.7', 'sand,0,0.6', 'ring,45,0.7'],
      cloth: ['brick', 'weave', 'scale', 'hex', 'zig', 'stripe', 'wave', 'cross'],
      tone: ['hatch,0,2.2', 'hatch,0,1.2', 'cross,0,1.5', 'cross,0,0.8', 'cross,0,0.45', 'solid', 'none', 'hatch,0,3.5']
    };
    const CLK_TEX_MOST = 60000;     // pieces of line in one drawing

    const clkTexLook = kind => { const P = fxParams('texture'); return `*${kind},${P.gap},${P.w},${P.ang}`; };
    function clkTexRead(look) { if (!look) return null; const [kind, gap, w, ang] = look.slice(1).split(','), P = fxParams('texture'); return { kind: CLK_TEX.some(t => t[0] === kind) ? kind : 'none', gap: Math.max(0.5, Math.min(12, +gap || 2.2)), w: Math.max(0.05, Math.min(3, +w || 0.3)), ang: +ang || 0, turn: P.turn, edge: P.edge }; }
    function clkTexNamed(name, P) { const [kind, turn, far] = String(name).split(','); return { kind, gap: P.gap * (+far || 1), w: P.w, ang: P.ang + (+turn || 0), turn: P.turn, edge: P.edge }; }
    // A number from 0 to 1 that belongs to a place in a grid: always the same
    const clkDice = (i, j, n) => { let h = Math.imul(i | 0, 374761393) ^ Math.imul(j | 0, 668265263) ^ Math.imul(n, 2147483647); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

    // One shape: rings already moved to the middle of the texture and turned. Gives lines (lists of points) and fills (loops)
    function clkTexDraw(rings, spec, shape, out) {
      const g = spec.gap, w = spec.w, box = mkBox(rings), edges = [];
      rings.forEach(ring => ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length]; edges.push(p[0], p[1], q[0], q[1]); }));
      // the parts of straight lines y = k * step + from (after a turn) that lie inside
      const rows = (step, turn, from, each) => {
        const co = Math.cos(-turn), si = Math.sin(-turn), cuts = new Map();
        for (let i = 0; i < edges.length; i += 4) {
          const x1 = edges[i] * co - edges[i + 1] * si, y1 = (edges[i] * si + edges[i + 1] * co - from) / step, x2 = edges[i + 2] * co - edges[i + 3] * si, y2 = (edges[i + 2] * si + edges[i + 3] * co - from) / step;
          for (let k = Math.ceil(Math.min(y1, y2)); k < Math.max(y1, y2); k++) { if (!cuts.has(k)) cuts.set(k, []); cuts.get(k).push(x1 + (x2 - x1) * (k - y1) / (y2 - y1)); }
        }
        const back = (x, y) => [x * co + y * si, -x * si + y * co];
        cuts.forEach((xs, k) => { xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) if (xs[i + 1] - xs[i] > 0.02) each(xs[i], xs[i + 1], k, x => back(x, k * step + from)); });
      };
      const hatch = (step, turn, from) => rows(step, turn, from || 0, (a, b, k, at) => out.lines.push([at(a), at(b)]));
      // the parts of a line through several points that lie inside, each as one line again
      const cut = pts => {
        let run = null;
        for (let n = 1; n < pts.length; n++) {
          const a = pts[n - 1], b = pts[n], dx = b[0] - a[0], dy = b[1] - a[1], ts = [];
          if (Math.max(a[0], b[0]) < box.x0 || Math.min(a[0], b[0]) > box.x1 || Math.max(a[1], b[1]) < box.y0 || Math.min(a[1], b[1]) > box.y1) { run = null; continue; }
          for (let i = 0; i < edges.length; i += 4) {
            const s1 = dx * (edges[i + 1] - a[1]) - dy * (edges[i] - a[0]), s2 = dx * (edges[i + 3] - a[1]) - dy * (edges[i + 2] - a[0]); if ((s1 >= 0) === (s2 >= 0)) continue;
            const u = s1 / (s1 - s2), x = edges[i] + (edges[i + 2] - edges[i]) * u, y = edges[i + 1] + (edges[i + 3] - edges[i + 1]) * u; ts.push(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy));
          }
          ts.sort((p, q) => p - q); let went = false;
          for (let i = 0; i + 1 < ts.length; i += 2) {
            const t0 = Math.max(0, ts[i]), t1 = Math.min(1, ts[i + 1]); if (t1 - t0 < 1e-6) continue;
            const p = t0 === 0 ? a : [a[0] + dx * t0, a[1] + dy * t0], q = t1 === 1 ? b : [a[0] + dx * t1, a[1] + dy * t1];
            if (run && t0 === 0) run.push(q); else { run = [p, q]; out.lines.push(run); }
            went = t1 === 1; if (!went) run = null;
          }
          if (!went) run = null;
        }
      };
      // what a set of loops and the shape have in common
      const both = loops => mkRegion([loops.map(l => (mkArea(l) > 0 ? l : l.slice().reverse())), rings.map((ring, n) => ((mkArea(ring) > 0) === (n === 0) ? ring : ring.slice().reverse()))], (a, b) => a !== 0 && b !== 0, 0.002).forEach(s => { if (Math.abs(mkArea(s.pts)) > 1e-3) { out.fills.push([s.pts, false]); s.holes.forEach(h => out.fills.push([h, true])); } });
      // a round dot, cut where the edge runs through it
      const atEdge = [], dot = (x, y, r) => {
        if (x + r < box.x0 || x - r > box.x1 || y + r < box.y0 || y - r > box.y1) return;
        let cross = false, turns = false; const far = r * r;      // does the edge run through it, and is its middle inside?
        for (let i = 0; i < edges.length; i += 4) {
          const ax = edges[i], ay = edges[i + 1], dx = edges[i + 2] - ax, dy = edges[i + 3] - ay, q = dx * dx + dy * dy; let t = q > 0 ? ((x - ax) * dx + (y - ay) * dy) / q : 0; t = t < 0 ? 0 : t > 1 ? 1 : t;
          if ((ax + t * dx - x) ** 2 + (ay + t * dy - y) ** 2 < far) { cross = true; break; }
          if ((ay > y) !== (edges[i + 3] > y) && x < ax + dx * (y - ay) / dy) turns = !turns;
        }
        if (!cross && !turns) return;
        const c = [], m = r < 0.35 ? 8 : r < 0.8 ? 12 : 20; for (let i = 0; i < m; i++) c.push([x + r * Math.cos(i * TAU / m), y + r * Math.sin(i * TAU / m)]);
        if (!cross) { out.fills.push([c, false]); return; }
        atEdge.push(c);                // these are cut together at the end: much quicker for a shape with thousands of points
      };
      const cells = (sx, sy, each) => { for (let j = Math.floor(box.y0 / sy) - 1; j <= Math.ceil(box.y1 / sy) + 1; j++) for (let i = Math.floor(box.x0 / sx) - 1; i <= Math.ceil(box.x1 / sx) + 1; i++) each(i, j); };
      const curve = (step, each) => { for (let j = Math.floor(box.y0 / step) - 1; j <= Math.ceil(box.y1 / step) + 1; j++) each(j * step, j); };
      const kind = spec.kind;
      if (kind === 'hatch') hatch(g, 0);
      else if (kind === 'cross') { hatch(g * 1.25, 0); hatch(g * 1.25, Math.PI / 2); }
      else if (kind === 'tri') { hatch(g * 1.6, 0); hatch(g * 1.6, Math.PI / 3); hatch(g * 1.6, 2 * Math.PI / 3); }
      else if (kind === 'dash') rows(g, 0, 0, (a, b, k, at) => { const len = 2.6 * g, gone = 0.9 * g, from = (k & 1 ? 0.5 : 0) * len; for (let n = Math.floor((a - from) / len); from + n * len < b; n++) { const x = Math.max(a, from + n * len), y = Math.min(b, from + (n + 1) * len - gone); if (y - x > 0.05) out.lines.push([at(x), at(y)]); } });
      else if (kind === 'stripe') { const bands = []; for (let k = Math.floor(box.y0 / (2 * g)); k <= Math.ceil(box.y1 / (2 * g)); k++) { const y = 2 * k * g, band = [[box.x0 - 1, y], [box.x1 + 1, y], [box.x1 + 1, y + g], [box.x0 - 1, y + g]]; bands.push(band); }
        both(bands); }
      else if (kind === 'wave' || kind === 'zig') {
        const long = kind === 'wave' ? 4 * g : 2 * g, high = kind === 'wave' ? 0.42 * g : 0.5 * g, steps = kind === 'wave' ? 16 : 2;
        curve(g, y => { const pts = [], from = Math.floor(box.x0 / long) * long; for (let i = 0; from + (i - 1) * long / steps < box.x1; i++) { const x = from + i * long / steps; pts.push([x, y + high * (kind === 'wave' ? Math.sin(i * TAU / steps) : i & 1 ? 1 : -1)]); } cut(pts); });
      } else if (kind === 'dots') { const s = 1.5 * g, r = Math.max(w * 0.75, 0.24 * g); cells(s, s * 0.8660254, (i, j) => dot((i + (j & 1 ? 0.5 : 0)) * s, j * s * 0.8660254, r)); }
      else if (kind === 'sand') { const s = 0.85 * g; cells(s, s, (i, j) => dot((i + 0.1 + 0.8 * clkDice(i, j, 1)) * s, (j + 0.1 + 0.8 * clkDice(i, j, 2)) * s, Math.max(0.08, w * (0.45 + 0.4 * clkDice(i, j, 3))))); }
      else if (kind === 'ring') { const s = 1.9 * g, r = 0.62 * g; cells(s, s * 0.8660254, (i, j) => { const pts = []; for (let k = 0; k <= 24; k++) pts.push([(i + (j & 1 ? 0.5 : 0)) * s + r * Math.cos(k * TAU / 24), j * s * 0.8660254 + r * Math.sin(k * TAU / 24)]); cut(pts); }); }
      else if (kind === 'plus') { const s = 1.8 * g, r = 0.45 * g; cells(s, s, (i, j) => { const x = (i + (j & 1 ? 0.5 : 0)) * s, y = j * s; cut([[x - r, y], [x + r, y]]); cut([[x, y - r], [x, y + r]]); }); }
      else if (kind === 'brick') { const high = 1.5 * g, long = 3.4 * g; hatch(high, 0); cells(long, high, (i, j) => { const x = (i + (j & 1 ? 0.5 : 0)) * long; cut([[x, j * high], [x, (j + 1) * high]]); }); }
      else if (kind === 'weave') { const s = 3 * g; cells(s, s, (i, j) => { for (let k = 0; k < 3; k++) { const d = (k + 0.5) * g; cut((i + j) & 1 ? [[i * s + d, j * s + 0.12 * g], [i * s + d, (j + 1) * s - 0.12 * g]] : [[i * s + 0.12 * g, j * s + d], [(i + 1) * s - 0.12 * g, j * s + d]]); } }); }
      else if (kind === 'scale') { const r = 1.25 * g; cells(2 * r, r, (i, j) => { const pts = []; for (let k = 0; k <= 14; k++) pts.push([(2 * i + (j & 1)) * r + r * Math.cos(k * Math.PI / 14), j * r + r * Math.sin(k * Math.PI / 14)]); cut(pts); }); }
      else if (kind === 'hex') {
        const a = 1.15 * g, wide = a * Math.sqrt(3);     // rows of a zigzag with upright lines between them
        curve(1.5 * a, (y, j) => { const off = j & 1 ? wide / 2 : 0, pts = []; for (let i = Math.floor((box.x0 - off) / wide) * 2 - 1; off + i * wide / 2 < box.x1 + wide; i++) pts.push([off + i * wide / 2, y + (i & 1 ? 0 : a / 2)]); cut(pts); for (let i = Math.floor((box.x0 - off) / wide) - 1; off + i * wide < box.x1 + wide; i++) cut([[off + i * wide, y + a / 2], [off + i * wide, y + 1.5 * a]]); });
      } else if (kind === 'echo') { for (let d = g; d < shape.inR && d < 200 * g; d += g) { const loops = makeOffset(rings[0], d, { holes: rings.slice(1), minArea: 0.05 }); if (!loops.length) break; loops.forEach(loop => out.lines.push(loop.concat([loop[0]]))); } }
      else if (kind === 'ray') { const [x, y] = shape.at, far = shape.far * 2 + 1, n = Math.max(8, Math.min(180, 4 * Math.round(TAU * shape.far / g / 5))); for (let i = 0; i < n; i++) { const t = shape.dir + i * TAU / n, r = i % 4 === 0 ? 0.5 * g : i % 2 === 0 ? 1.4 * g : 2.8 * g; cut([[x + r * Math.cos(t), y + r * Math.sin(t)], [x + far * Math.cos(t), y + far * Math.sin(t)]]); } }
      else if (kind === 'solid') rings.forEach((ring, n) => out.fills.push([ring, n > 0]));
      if (atEdge.length) both(atEdge);
    }
    // About how many pieces of line a texture makes in each square of the distance
    const CLK_TEX_LOAD = { hatch: 0.3, cross: 0.5, tri: 0.6, dash: 0.4, stripe: 0.2, wave: 4, zig: 1, dots: 3, sand: 7, ring: 7, plus: 0.6, brick: 0.5, weave: 0.4, scale: 4.5, hex: 1, echo: 1, ray: 0.3, solid: 0, none: 0 };
    function clkTexOps(got, specs, ink, col) {
      let load = 0; specs.forEach((s, i) => { if (s) load += CLK_TEX_LOAD[s.kind] * got.faces[i].area / (s.gap * s.gap); });
      const wider = load > CLK_TEX_MOST ? Math.sqrt(load / CLK_TEX_MOST) : 1, mids = clkMids(got), sets = new Map();
      specs.forEach((s, i) => {
        if (!s || s.kind === 'none') return;
        const f = got.faces[i], spec = wider > 1 ? Object.assign({}, s, { gap: s.gap * wider }) : s, m = mids[i];
        const own = col && col[i], hex = ink === 'dark' && own ? clkMix(own, '#000000', 0.5) : ink === 'light' && own ? clkMix(own, '#ffffff', 0.6) : ink === 'white' ? '#ffffff' : mkHex(parseColour(state.inkColor) || { r: 0, g: 0, b: 0 }), key = hex + '|' + s.w;
        const turn = s.turn ? Math.atan2(m.y, m.x) + Math.PI / 2 + s.ang * DEG : s.ang * DEG, o = s.turn ? [m.x, m.y] : [0, 0], co = Math.cos(turn), si = Math.sin(turn);
        const parts = s.edge > 0 ? makeOffset(f.pts, s.edge, { holes: f.holes }) : [f.pts, ...f.holes.map(ring => Object.assign(ring.slice(), { hole: true }))]; if (!parts.length) return;
        const into = p => { const x = p[0] - o[0], y = p[1] - o[1]; return [x * co + y * si, -x * si + y * co]; }, back = p => [o[0] + p[0] * co - p[1] * si, o[1] + p[0] * si + p[1] * co];
        const at = f.holes.length || clkInside(f, [m.x, m.y]) ? [m.x, m.y] : f.centre, dir = Math.atan2(m.y, m.x), out = { lines: [], fills: [] };
        // when a margin has cut a shape in several, each outline comes with the holes after it
        const groups = []; parts.forEach(ring => { if (ring.hole && groups.length) groups[groups.length - 1].push(ring); else groups.push([ring]); });
        groups.forEach(rings => clkTexDraw(rings.map(ring => ring.map(into)), spec, { at: into(at), inR: f.inR, far: m.far, dir: dir - turn }, out));
        if (!sets.has(key)) sets.set(key, { hex, w: s.w, lines: [], fills: [] }); const set = sets.get(key);
        out.lines.forEach(pts => pts.forEach((p, n) => { const q = back(p); set.lines.push([n ? 'L' : 'M', q[0], q[1]]); }));
        out.fills.forEach(([ring, hole]) => clkRing(set.fills, ring.map(back), (mkArea(ring) > 0) === hole));
      });
      const ops = [];
      sets.forEach(set => { if (set.lines.length) ops.push({ t: 'stroke', d: set.lines, s: clkStyle(set.hex, 1, set.w), u: 1 }); if (set.fills.length) ops.push({ t: 'fill', d: set.fills, s: clkStyle(set.hex, 1), u: 1 }); });
      return { ops: ops.length ? [{ t: 'layer', name: 'Textures', u: 1 }, ...ops, { t: 'endlayer', u: 1 }] : [], wide: wider > 1.01 };
    }

    /* ---------------- the effect ---------------- */
    // Which row of textures each shape belongs to: { of, list: [{ hex }] }
    function clkTexRows(got, P, col) {
      const n = got.faces.length;
      if (P.by === 'one') return { of: new Int32Array(n), list: [{}] };
      if (P.by === 'kind' || P.by === 'place') { const set = P.by === 'kind' ? clkKinds(got) : clkPlaces(got), sum = new Float64Array(set.count); got.faces.forEach((f, i) => { sum[set.of[i]] += f.area; }); const order = Array.from(sum.keys()).sort((a, b) => sum[b] - sum[a] || a - b), name = new Int32Array(set.count); order.forEach((c, i) => { name[c] = i; }); return { of: Int32Array.from(set.of, c => name[c]), list: order.map(() => ({})) }; }
      const sum = new Map(); if (P.by === 'col' || P.by === 'tone') col.forEach((hex, i) => { if (hex) sum.set(hex, (sum.get(hex) || 0) + got.faces[i].area); });
      if (sum.size) { const order = [...sum.keys()].sort((a, b) => sum.get(b) - sum.get(a) || (a < b ? -1 : 1)), name = new Map(order.map((hex, i) => [hex, i])); return { of: Int32Array.from(got.faces, (f, i) => (col[i] ? name.get(col[i]) : -1)), list: order.map(hex => ({ hex })) }; }
      const few = clkFew(got, { alike: 'place', seed: 1, least: 1 }); return { of: few.of, list: Array.from({ length: few.shown }, () => ({})), few: true };
    }
    // The darker the colour, the closer the lines
    function clkTexTone(hex) { const L = clkLab(hex)[0]; return L > 0.94 ? 'none' : L > 0.55 ? ['hatch', 0, (0.6 + 5.5 * (L - 0.55)).toFixed(2)].join() : L > 0.28 ? ['cross', 0, (0.4 + 3.4 * (L - 0.28)).toFixed(2)].join() : 'solid'; }
    fxStage({
      id: 'texture', name: 'Textures', order: 70,
      tip: 'Fills the shapes with hatching, dots, bricks and other textures, cut exactly to their edges.',
      params: [
        gS('by', 'Which shapes get the same texture', 'col', [['col', 'Shapes of one colour'], ['few', 'Neighbours always differ'], ['kind', 'Matching shapes'], ['place', 'Same place in the symmetry'], ['tone', 'Darker colours, closer lines'], ['one', 'One texture everywhere']], { tip: 'How the textures are shared out. A drawing without colours gets textures that differ between neighbours.' }),
        gS('set', 'Row of textures', 'mixed', [['mixed', 'Mixed'], ['lines', 'Lines only'], ['dots', 'Dots and small marks'], ['cloth', 'Walls and cloth'], ['tone', 'From light to dark']], { hide: true, on: P => P.by !== 'one' && P.by !== 'tone', tip: 'The textures that are used, in this order. Each one can be exchanged in the list below.' }),
        gS('one', 'Texture', 'hatch', CLK_TEX.filter(t => t[0] !== 'none'), { hide: true, on: clkHas('one'), tip: 'The texture for every shape.' }),
        gR('gap', 'Distance between the lines (mm)', 2.2, 0.6, 8, 0.1, { tip: 'How far apart the lines, dots and bricks stand.' }),
        gR('w', 'Thickness of the lines (mm)', 0.3, 0.1, 1.5, 0.05, { tip: 'How thick the lines of the textures are. It also sets the smallest dots.' }),
        gR('ang', 'Direction (°)', 45, -90, 90, 5, { tip: 'The direction in which the lines of the textures run.' }),
        gB('strip', 'Take the colours away (black and white)', false, { tip: 'Leaves out all colours and shows only lines and textures, for printing in black and white.' }),
        gB('turn', 'Turn the texture with its shape', false, { adv: true, tip: 'Turns the texture round the middle of the drawing with each shape, so that a rosette stays the same all round.' }),
        gS('ink', 'Colour of the texture', 'ink', [['ink', 'The ink'], ['dark', 'Darker than the shape'], ['light', 'Lighter than the shape'], ['white', 'White']], { adv: true, tip: 'The colour of the lines and dots. A shape without a colour gets the ink.' }),
        gR('edge', 'Bare edge along the lines (mm)', 0, 0, 3, 0.1, { adv: true, tip: 'Ends the texture this far from the edge of its shape.' }),
        gD('own', '')
      ],
      run(ops, P, info) {
        const got = clkFaces(ops, info, 'texture'); if (!got) return ops;
        const C = info.clk, col = C.col || got.faces.map(f => f.col), rows = clkTexRows(got, P, col), set = CLK_TEX_SETS[P.set] || CLK_TEX_SETS.mixed, own = String(P.own || '').split(',');
        const names = rows.list.map((row, i) => (P.by === 'one' ? P.one : own[i] && P.by !== 'tone' ? own[i] : P.by === 'tone' ? (row.hex ? clkTexTone(row.hex) : CLK_TEX_SETS.tone[i % 8]) : set[i % set.length])), specs = names.map(name => clkTexNamed(name, P));
        const list = got.faces.map((f, i) => (C.tex && C.tex[i] ? clkTexRead(C.tex[i]) : rows.of[i] >= 0 ? specs[rows.of[i]] : null));
        const made = clkTexOps(got, list, P.strip && P.ink !== 'dark' ? 'ink' : P.ink, col), cut = clkUnder(ops, got);
        info.texRows = rows.list.map((row, i) => ({ hex: row.hex || '', kind: names[i].split(',')[0] }));
        clkNote(info, 'texture', made.wide ? 'So many lines would be too heavy: the textures were set wider apart.' : rows.few && P.by !== 'few' ? 'This drawing has no colours: neighbours get different textures.' : clkT('{1} textures in {2} shapes.', new Set(names.filter(name => name !== 'none')).size, got.faces.length), made.wide ? 'warn' : '');
        return [...(P.strip ? [] : cut.under), ...made.ops, ...cut.over];
      },
      panel(body) {
        const list = document.createElement('div'); list.className = 'space-y-2'; let shown = '';
        const show = () => {
          const P = fxParams('texture'), rows = state.fx.texture.on && P.by !== 'one' && P.by !== 'tone' && CLK.texRows ? CLK.texRows : [], key = JSON.stringify(rows); if (key === shown) return; shown = key; list.innerHTML = '';
          rows.slice(0, 12).forEach((row, i) => {
            const line = document.createElement('label'); line.style.cssText = 'display:flex;align-items:center;gap:6px';
            const mark = document.createElement('span'); mark.style.cssText = `flex:none;width:22px;height:18px;border-radius:4px;background:${row.hex || 'transparent'};border:1px solid rgba(231,201,124,0.6);text-align:center;font-size:11px`; if (!row.hex) mark.textContent = String(i + 1); else mark.title = clkName(row.hex);
            const pick = document.createElement('select'); pick.className = 'w-full bg-stone-950 border border-amber-500/30 rounded px-1 py-0.5 text-amber-100'; pick.title = 'The texture for these shapes'; pick.setAttribute('aria-label', row.hex ? clkT('Texture for {1}', clkName(row.hex)) : clkT('Texture {1}', i + 1));
            CLK_TEX.forEach(([id, label]) => { const o = document.createElement('option'); o.value = id; o.textContent = label; pick.appendChild(o); }); pick.value = row.kind;
            pick.addEventListener('change', () => { const own = String(fxParams('texture').own || '').split(','); while (own.length <= i) own.push(''); own[i] = pick.value; fxSet('texture', { own: own.join(',').replace(/,+$/, '') }); });
            line.append(mark, pick); list.appendChild(line);
          });
          if (rows.length) list.appendChild(clkButton('Back to the row of textures', 'Forgets the textures you exchanged in this list', () => fxSet('texture', { own: '' })));
        };
        body.append(clkNoteEl('texture'), list); FX.sync.push(show); FX.shown.push(info => { CLK.texRows = info.texRows; show(); });
      }
    });
