    /**
     * ============================================================================
     * PATTERN GENERATORS — every control changes the drawing, and the five
     * stages show the construction in order. All shapes are vector paths.
     * Coordinates are mm from the centre; `scale` is px per mm.
     * ============================================================================
     */
    const GEN_CACHE = {};
    function memo(name, key, fn) {
      const c = GEN_CACHE[name];
      if (c && c.key === key) return c.val;
      const val = fn();
      GEN_CACHE[name] = { key, val };
      return val;
    }

    function genGuide(c, alpha, dash) {
      c.strokeStyle = GUIDE_COLOR;
      c.globalAlpha = Math.max(0.15, state.guideOpacity) * (alpha || 0.6);
      c.lineWidth = 1;
      c.setLineDash(dash || [4, 3]);
    }
    function genInk(c, w) {
      c.globalAlpha = 1;
      c.setLineDash([]);
      c.strokeStyle = state.inkColor;
      c.lineWidth = w || 1.6;
      c.lineJoin = 'round';
      c.lineCap = 'round';
    }
    function polyPath(c, pts, scale, closed) {
      pts.forEach((p, i) => (i ? c.lineTo(p.x * scale, p.y * scale) : c.moveTo(p.x * scale, p.y * scale)));
      if (closed) c.closePath();
    }
    function circlePath(c, x, y, r) {
      c.moveTo(x + r, y);
      c.arc(x, y, r, 0, TAU);
    }
    function toFraction(k) {
      for (let q = 1; q <= 12; q++) {
        const p = Math.round(k * q);
        if (Math.abs(p / q - k) < 1e-6) { const g = gcd(p, q); return { p: p / g, q: q / g }; }
      }
      return { p: Math.round(k), q: 1 };
    }

    function renderGeneratorsLab(c, cx, cy, scale) {
      const id = state.generators.activeId;
      c.save();
      c.translate(cx, cy);
      if (id === 'rose-trochoid') genRose(c, scale, false);
      else if (id === 'maurer-star') genRose(c, scale, true);
      else if (id === 'celtic-knots') genCeltic(c, scale);
      else if (id === 'truchet-tiles') genTruchet(c, scale);
      else if (id === 'penrose-girih') genPenrose(c, scale);
      else if (id === 'chladni-nodal') genChladni(c, scale);
      else if (id === 'phyllotaxis') genPhyllo(c, scale);
      else if (GX[id]) gxDraw(c, scale);
      else genKaleido(c, scale);
      c.restore();
    }

    /* ---------------- G1 / G2: roses, trochoids, Maurer roses ---------------- */
    function roseData(forceMaurer) {
      const r = state.generators.rose, R = 45;
      const kind = forceMaurer ? 'maurer' : r.kind;
      return memo('rose', JSON.stringify([kind, r.k, r.dDeg]), () => {
        const out = { kind, pts: [], sym: 1, under: null, fixed: null, roll: null, note: '' };
        if (kind === 'rose') {
          const { p, q } = toFraction(r.k);
          const period = (p * q) % 2 ? q * Math.PI : 2 * q * Math.PI;
          const n = 3000 * q;
          for (let i = 0; i <= n; i++) {
            const th = period * i / n, rr = R * 0.95 * Math.cos(r.k * th);
            out.pts.push({ x: rr * Math.cos(th), y: rr * Math.sin(th) });
          }
          out.sym = (p * q) % 2 ? p : 2 * p;
          out.note = `k = ${p}/${q}: ${out.sym} petals, closes after ${(p * q) % 2 ? q : 2 * q}π`;
        } else if (kind === 'hypotrochoid' || kind === 'epitrochoid') {
          const k = Math.max(1.5, r.k);
          const { p, q } = toFraction(k);
          const pen = r.dDeg / 100;
          const hypo = kind === 'hypotrochoid';
          const Rf = R * 0.95 / (hypo ? (1 - q / p + (q / p) * pen) : (1 + q / p + (q / p) * pen));
          const rr = Rf * q / p, d = rr * pen;
          const n = 2400 * q;
          for (let i = 0; i <= n; i++) {
            const t = TAU * q * i / n;
            if (hypo) out.pts.push({ x: (Rf - rr) * Math.cos(t) + d * Math.cos((Rf - rr) * t / rr), y: (Rf - rr) * Math.sin(t) - d * Math.sin((Rf - rr) * t / rr) });
            else out.pts.push({ x: (Rf + rr) * Math.cos(t) - d * Math.cos((Rf + rr) * t / rr), y: (Rf + rr) * Math.sin(t) - d * Math.sin((Rf + rr) * t / rr) });
          }
          out.sym = p;
          out.fixed = Rf;
          out.roll = { cx: hypo ? Rf - rr : Rf + rr, r: rr, pen: { x: hypo ? Rf - rr + d : Rf + rr - d, y: 0 } };
          out.note = `R : r = ${p} : ${q}, pen ${Math.round(pen * 100)}% of r, closes after ${q} turn${q > 1 ? 's' : ''}`;
        } else {
          const n = Math.max(1, Math.round(r.k)), d = Math.round(r.dDeg);
          const under = [];
          for (let i = 0; i <= 720; i++) {
            const th = Math.PI * 2 * i / 720, rr = R * 0.95 * Math.sin(n * th);
            under.push({ x: rr * Math.cos(th), y: rr * Math.sin(th) });
          }
          for (let i = 0; i <= 360; i++) {
            const th = i * d * DEG, rr = R * 0.95 * Math.sin(n * th);
            out.pts.push({ x: rr * Math.cos(th), y: rr * Math.sin(th) });
          }
          out.under = under;
          out.sym = n % 2 ? n : 2 * n;
          out.note = `n = ${n}, d = ${d}°: 361 points joined in order`;
        }
        return out;
      });
    }

    function genRose(c, scale, forceMaurer) {
      const st = state.generators.stepIndex, R = 45;
      const D = roseData(forceMaurer);
      const copies = Math.max(1, state.generators.rose.loops || 1);
      c.save();
      genGuide(c, 0.7);
      c.beginPath(); circlePath(c, 0, 0, R * scale); c.stroke();
      if (st >= 1) {
        genGuide(c, 0.45, [2, 4]);
        c.beginPath();
        for (let i = 0; i < D.sym; i++) {
          const a = TAU * i / D.sym;
          c.moveTo(0, 0); c.lineTo(R * scale * Math.cos(a), R * scale * Math.sin(a));
        }
        circlePath(c, 0, 0, R * scale / 3); circlePath(c, 0, 0, R * scale * 2 / 3);
        c.stroke();
      }
      if (st >= 2) {
        if (D.fixed) {
          c.globalAlpha = 0.85; c.setLineDash([]); c.strokeStyle = 'rgba(176, 132, 48, 0.9)'; c.lineWidth = 1.3;
          c.beginPath(); circlePath(c, 0, 0, D.fixed * scale); c.stroke();
          c.beginPath(); circlePath(c, D.roll.cx * scale, 0, D.roll.r * scale); c.stroke();
          c.beginPath(); c.moveTo(D.roll.cx * scale, 0); c.lineTo(D.roll.pen.x * scale, 0); c.stroke();
          c.fillStyle = '#a8322b';
          c.beginPath(); circlePath(c, D.roll.pen.x * scale, 0, 3); c.fill();
        } else if (D.under) {
          genGuide(c, 0.8, []);
          c.strokeStyle = 'rgba(168, 50, 43, 0.6)';
          c.beginPath(); polyPath(c, D.under, scale); c.stroke();
        } else {
          genGuide(c, 0.6, [1, 3]);
          c.beginPath(); circlePath(c, 0, 0, R * 0.95 * scale); c.stroke();
        }
      }
      if (st >= 3) {
        const n = st >= 4 ? copies : 1;
        genInk(c, st >= 4 ? 1.4 : 1.2);
        for (let j = 0; j < n; j++) {
          c.save();
          c.rotate(TAU * j / (D.sym * n));
          c.beginPath(); polyPath(c, D.pts, scale); c.stroke();
          c.restore();
        }
      }
      c.restore();
      GEN_CACHE.roseNote = D.note;
    }

    /* ---------------- G3: Celtic knots (plait with break-lines) ---------------- */
    const CELTIC_BREAKS = ['none', 'frame', 'cross', 'scatter'];
    function celticData() {
      const C = state.generators.celtic;
      const cols = C.cols, rows = C.rows, mode = CELTIC_BREAKS[Math.max(0, Math.min(3, C.strands - 1))];
      return memo('celtic', JSON.stringify([cols, rows, mode]), () => {
        const W = 2 * cols, H = 2 * rows;
        const isCross = (x, y) => x >= 1 && x <= W - 1 && y >= 1 && y <= H - 1 && (x + y) % 2 === 1;
        const breaks = new Map();
        const rng = makeRng(rows * 131 + cols * 17 + 5);
        for (let x = 1; x < W; x++) for (let y = 1; y < H; y++) {
          if (!isCross(x, y)) continue;
          if (mode === 'frame' && (y === 1 || y === H - 1) && x % 2 === 0 && x > 1 && x < W - 1) breaks.set(`${x},${y}`, 'h');
          if (mode === 'frame' && (x === 1 || x === W - 1) && y % 2 === 0 && y > 1 && y < H - 1) breaks.set(`${x},${y}`, 'v');
          if (mode === 'cross' && x === cols && y % 4 !== rows % 4 && Math.abs(y - rows) > 1) breaks.set(`${x},${y}`, 'v');
          if (mode === 'cross' && y === rows && x % 4 !== cols % 4 && Math.abs(x - cols) > 1) breaks.set(`${x},${y}`, 'h');
          if (mode === 'scatter' && rng() < 0.22) breaks.set(`${x},${y}`, rng() < 0.5 ? 'h' : 'v');
        }
        const visited = new Set();
        const armKey = (x, y, dx, dy) => `${x},${y},${dx},${dy}`;
        const strands = [];
        const dirs = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
        for (let x = 1; x < W; x++) for (let y = 1; y < H; y++) {
          if (!isCross(x, y) || breaks.has(`${x},${y}`)) continue;
          for (const [sx, sy] of dirs) {
            if (visited.has(armKey(x, y, sx, sy))) continue;
            const pts = [{ x, y, t: 'X', fam: sx * sy > 0 ? 'A' : 'B' }];
            visited.add(armKey(x, y, sx, sy));
            let px = x, py = y, dx = sx, dy = sy, guard = 0;
            while (guard++ < 20000) {
              const qx = px + dx, qy = py + dy;
              if (qx === 0 || qx === W || qy === 0 || qy === H) {
                if (qx === 0 || qx === W) dx = -dx;
                if (qy === 0 || qy === H) dy = -dy;
                pts.push({ x: qx, y: qy, t: 'B' });
                px = qx; py = qy; continue;
              }
              const b = breaks.get(`${qx},${qy}`);
              if (b) {
                if (b === 'h') dy = -dy; else dx = -dx;
                pts.push({ x: qx, y: qy, t: 'B' });
                px = qx; py = qy; continue;
              }
              visited.add(armKey(qx, qy, -dx, -dy));
              if (qx === x && qy === y && dx === sx && dy === sy) break;
              pts.push({ x: qx, y: qy, t: 'X', fam: dx * dy > 0 ? 'A' : 'B' });
              visited.add(armKey(qx, qy, dx, dy));
              px = qx; py = qy;
            }
            strands.push(pts);
          }
        }
        return { W, H, breaks, strands, isCross };
      });
    }

    function genCeltic(c, scale) {
      const st = state.generators.stepIndex;
      const D = celticData();
      const u = 88 / Math.max(D.W, D.H);
      const ox = -D.W / 2, oy = -D.H / 2;
      const P = (x, y) => ({ x: (x + ox) * u * scale, y: (y + oy) * u * scale });
      c.save();
      // stage 0: panel and dots
      genGuide(c, 0.7, [4, 3]);
      const a = P(0, 0), b = P(D.W, D.H);
      c.beginPath(); c.rect(a.x, a.y, b.x - a.x, b.y - a.y); c.stroke();
      c.globalAlpha = Math.max(0.3, state.guideOpacity);
      c.fillStyle = GUIDE_COLOR;
      c.beginPath();
      for (let x = 0; x <= D.W; x++) for (let y = 0; y <= D.H; y++) {
        if ((x + y) % 2) continue;
        const p = P(x, y); circlePath(c, p.x, p.y, 1.6);
      }
      c.fill();
      if (st >= 1 && st < 4) {
        c.strokeStyle = '#1f5f8b'; c.setLineDash([]); c.globalAlpha = 0.6;
        c.beginPath();
        for (let x = 1; x < D.W; x++) for (let y = 1; y < D.H; y++) {
          if (!D.isCross(x, y)) continue;
          const p = P(x, y); circlePath(c, p.x, p.y, 2.4);
        }
        c.stroke();
      }
      if (st >= 2 && st < 4) {
        c.globalAlpha = 0.9; c.strokeStyle = '#a8322b'; c.lineWidth = 2; c.setLineDash([]);
        c.beginPath();
        c.rect(a.x, a.y, b.x - a.x, b.y - a.y);
        D.breaks.forEach((dir, k) => {
          const [x, y] = k.split(',').map(Number);
          const p = dir === 'v' ? P(x, y - 1) : P(x - 1, y), q = dir === 'v' ? P(x, y + 1) : P(x + 1, y);
          c.moveTo(p.x, p.y); c.lineTo(q.x, q.y);
        });
        c.stroke();
      }
      const trace = pts => {
        const n = pts.length;
        const pp = pts.map(p => P(p.x, p.y));
        c.moveTo(pp[0].x, pp[0].y);
        for (let i = 1; i <= n; i++) {
          const cur = pts[i % n], p = pp[i % n];
          if (cur.t === 'X') { c.lineTo(p.x, p.y); continue; }
          const prev = pp[(i - 1) % n], next = pp[(i + 1) % n];
          c.lineTo((prev.x + p.x) / 2, (prev.y + p.y) / 2);
          c.quadraticCurveTo(p.x, p.y, (p.x + next.x) / 2, (p.y + next.y) / 2);
        }
        c.closePath();
      };
      if (st === 3 || (st >= 4 && !state.generators.celtic.weave)) {
        genInk(c, st >= 4 ? 2 : 1.4);
        c.beginPath(); D.strands.forEach(trace); c.stroke();
      }
      if (st >= 4 && state.generators.celtic.weave) {
        const wpx = Math.max(3, u * scale * 0.38), out = Math.max(0.9, wpx * 0.2);
        const pal = PALETTES[state.illumination];
        const colours = pal ? [pal.primary, pal.secondary, pal.accent] : ['#f8efd8'];
        c.globalAlpha = 1; c.setLineDash([]); c.lineJoin = 'round'; c.lineCap = 'round';
        D.strands.forEach((s, i) => {
          c.beginPath(); trace(s);
          c.strokeStyle = state.inkColor; c.lineWidth = wpx + out * 2; c.stroke();
          c.strokeStyle = colours[i % colours.length]; c.lineWidth = wpx; c.stroke();
        });
        // over pieces at every crossing
        const L = u * scale * 0.42;
        D.strands.forEach((s, i) => {
          s.forEach(p => {
            if (p.t !== 'X') return;
            const famA = p.x % 2 === 1;      // family A (↘ ↖) is over when x is odd
            if ((p.fam === 'A') !== famA) return;
            const q = P(p.x, p.y);
            const ux = Math.SQRT1_2, uy = p.fam === 'A' ? Math.SQRT1_2 : -Math.SQRT1_2;
            const h = wpx / 2 + out / 2;
            c.lineCap = 'butt';
            c.beginPath(); c.moveTo(q.x - ux * L, q.y - uy * L); c.lineTo(q.x + ux * L, q.y + uy * L);
            c.strokeStyle = colours[i % colours.length]; c.lineWidth = wpx + 0.6; c.stroke();
            c.beginPath();
            c.moveTo(q.x - ux * L - uy * h, q.y - uy * L + ux * h); c.lineTo(q.x + ux * L - uy * h, q.y + uy * L + ux * h);
            c.moveTo(q.x - ux * L + uy * h, q.y - uy * L - ux * h); c.lineTo(q.x + ux * L + uy * h, q.y + uy * L - ux * h);
            c.strokeStyle = state.inkColor; c.lineWidth = out; c.stroke();
          });
        });
      }
      c.restore();
      GEN_CACHE.celticNote = `${D.strands.length} strand${D.strands.length === 1 ? '' : 's'}, ${D.breaks.size} break${D.breaks.size === 1 ? '' : 's'}`;
    }

    /* ---------------- G4: Truchet tiles ---------------- */
    function genTruchet(c, scale) {
      const T = state.generators.truchet, st = state.generators.stepIndex;
      const n = T.grid, side = 90, cs = side / n, x0 = -side / 2, y0 = -side / 2;
      const rng = makeRng(T.seed * 7 + 3);
      const cells = [];
      const add = (x, y, s, level) => {
        if (T.mode === 'multiscale' && level < 2 && rng() < (level === 0 ? 0.38 : 0.3)) {
          const h = s / 2;
          add(x, y, h, level + 1); add(x + h, y, h, level + 1); add(x, y + h, h, level + 1); add(x + h, y + h, h, level + 1);
          cells.push({ x, y, s, level, parent: true, o: 0 });
          return;
        }
        cells.push({ x, y, s, level, o: T.mode === 'diagonals' ? Math.floor(rng() * 4) : (rng() < 0.5 ? 0 : 1) });
      };
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) add(x0 + i * cs, y0 + j * cs, cs, 0);
      const S = v => v * scale;
      const leaves = cells.filter(t => !t.parent);
      c.save();
      // stage 0: grid
      genGuide(c, 0.6);
      c.beginPath();
      (T.mode === 'multiscale' && st >= 1 ? leaves : leaves.filter(t => t.level === 0).concat(cells.filter(t => t.parent && t.level === 0))).forEach(t => c.rect(S(t.x), S(t.y), S(t.s), S(t.s)));
      c.stroke();
      const arcsOf = t => t.o === 0 ? [[t.x, t.y, 0, Math.PI / 2], [t.x + t.s, t.y + t.s, Math.PI, Math.PI * 1.5]] : [[t.x + t.s, t.y, Math.PI / 2, Math.PI], [t.x, t.y + t.s, Math.PI * 1.5, TAU]];
      if (st >= 1) {
        c.fillStyle = '#a8322b'; c.globalAlpha = 0.7;
        c.beginPath();
        leaves.forEach(t => {
          if (T.mode === 'diagonals') {
            const corners = [[t.x, t.y], [t.x + t.s, t.y], [t.x + t.s, t.y + t.s], [t.x, t.y + t.s]];
            const [cx, cy] = corners[t.o];
            circlePath(c, S(cx + (t.x + t.s / 2 - cx) * 0.4), S(cy + (t.y + t.s / 2 - cy) * 0.4), 1.8);
          } else {
            arcsOf(t).forEach(([ax, ay]) => circlePath(c, S(ax + (t.x + t.s / 2 - ax) * 0.25), S(ay + (t.y + t.s / 2 - ay) * 0.25), 1.6));
          }
        });
        c.fill();
      }
      const fg = state.inkColor, bg = '#f4e8cc';
      if (st >= 4 && T.mode !== 'arcs') {
        c.globalAlpha = 1;
        const byLevel = [0, 1, 2].map(L => cells.filter(t => t.level === L));
        if (T.mode === 'diagonals') {
          c.fillStyle = fg;
          c.beginPath();
          leaves.forEach(t => {
            const pts = [[t.x, t.y], [t.x + t.s, t.y], [t.x + t.s, t.y + t.s], [t.x, t.y + t.s]];
            const a = pts[t.o], b = pts[(t.o + 1) % 4], d = pts[(t.o + 3) % 4];
            c.moveTo(S(a[0]), S(a[1])); c.lineTo(S(b[0]), S(b[1])); c.lineTo(S(d[0]), S(d[1])); c.closePath();
          });
          c.fill();
        } else if (T.mode === 'smith') {
          leaves.forEach(t => {
            const gi = Math.round((t.x - x0) / cs), gj = Math.round((t.y - y0) / cs);
            const cornerDark = (ci, cj) => ((gi + ci + gj + cj) % 2 === 0);
            const arcCorners = t.o === 0 ? [[0, 0], [1, 1]] : [[1, 0], [0, 1]];
            const bandDark = !cornerDark(arcCorners[0][0], arcCorners[0][1]);
            c.fillStyle = bandDark ? fg : bg;
            c.fillRect(S(t.x), S(t.y), S(t.s), S(t.s));
            arcCorners.forEach(([ci, cj]) => {
              c.fillStyle = cornerDark(ci, cj) ? fg : bg;
              const ax = t.x + ci * t.s, ay = t.y + cj * t.s;
              const a0 = ci === 0 && cj === 0 ? 0 : (ci === 1 && cj === 1 ? Math.PI : (ci === 1 ? Math.PI / 2 : Math.PI * 1.5));
              c.beginPath(); c.moveTo(S(ax), S(ay)); c.arc(S(ax), S(ay), S(t.s / 2), a0, a0 + Math.PI / 2); c.closePath(); c.fill();
            });
          });
        } else {
          // multi-scale winged tiles (after C. Carlson): colours swap at each smaller level
          byLevel.forEach((list, L) => {
            const F = L % 2 ? bg : fg, B = L % 2 ? fg : bg;
            list.forEach(t => { c.fillStyle = B; c.fillRect(S(t.x), S(t.y), S(t.s), S(t.s)); });
            list.forEach(t => {
              if (t.parent) return;
              c.fillStyle = F;
              arcsOf(t).forEach(([ax, ay, s0, s1]) => {
                c.beginPath();
                c.arc(S(ax), S(ay), S(t.s * 2 / 3), s0, s1);
                c.arc(S(ax), S(ay), S(t.s / 3), s1, s0, true);
                c.closePath(); c.fill();
              });
              c.beginPath();
              [[t.x, t.y], [t.x + t.s, t.y], [t.x, t.y + t.s], [t.x + t.s, t.y + t.s]].forEach(([wx, wy]) => circlePath(c, S(wx), S(wy), S(t.s / 6)));
              c.fill();
            });
          });
        }
      }
      if (st >= 2 && T.mode !== 'diagonals' && !(st >= 4 && T.mode !== 'arcs')) {
        genInk(c, st >= 3 ? Math.max(1.6, S(cs) * 0.09) : 1);
        c.beginPath();
        leaves.forEach(t => arcsOf(t).forEach(([ax, ay, s0, s1]) => {
          c.moveTo(S(ax + t.s / 2 * Math.cos(s0)), S(ay + t.s / 2 * Math.sin(s0)));
          c.arc(S(ax), S(ay), S(t.s / 2), s0, s1);
        }));
        c.stroke();
      }
      if (st >= 2 && T.mode === 'diagonals' && st < 4) {
        genInk(c, st >= 3 ? 1.8 : 1);
        c.beginPath();
        leaves.forEach(t => {
          const pts = [[t.x, t.y], [t.x + t.s, t.y], [t.x + t.s, t.y + t.s], [t.x, t.y + t.s]];
          const b = pts[(t.o + 1) % 4], d = pts[(t.o + 3) % 4];
          c.moveTo(S(b[0]), S(b[1])); c.lineTo(S(d[0]), S(d[1]));
        });
        c.stroke();
      }
      genInk(c, 1.2);
      c.beginPath(); c.rect(S(x0), S(y0), S(side), S(side)); c.stroke();
      c.restore();
    }

    /* ---------------- G5: Penrose tilings ---------------- */
    function genPenrose(c, scale) {
      const Pz = state.generators.penrose, st = state.generators.stepIndex, R = 45;
      const kind = Pz.kind === 'kitedart' ? 'P2' : 'P3';
      const depth = Pz.iterations + 1, W = R * 1.3;
      const D = memo('penrose', `${kind}${depth}`, () => {
        const tris0 = ISLAMIC.penroseTriangles(kind, 0, W);
        const tris = ISLAMIC.penroseTriangles(kind, depth, W);
        const tiles = ISLAMIC.penroseTiles(kind, depth, W, false);
        const hk = ISLAMIC.hankin(ISLAMIC.penroseTiles(kind, depth, W, kind === 'P2'), kind === 'P3' ? 54 : 36, 0);
        return { tris0, tris, tiles, rays: hk.rays };
      });
      const S = v => v * scale;
      c.save();
      c.beginPath(); c.arc(0, 0, S(R), 0, TAU); c.clip();
      const triPath = list => { c.beginPath(); list.forEach(([, A, B, C]) => polyPath(c, [A, B, C], scale, true)); };
      if (st === 0) { genInk(c, 1.4); triPath(D.tris0); c.stroke(); }
      if (st === 1) { genGuide(c, 0.5, []); triPath(D.tris0); c.stroke(); genInk(c, 0.9); triPath(D.tris); c.stroke(); }
      if (st >= 2) {
        const pal = PALETTES[state.illumination];
        if (st >= 4 || (st >= 3 && !Pz.girih)) {
          const cols = pal ? [pal.primary, pal.secondary] : ['rgba(176, 132, 48, 0.55)', 'rgba(31, 95, 139, 0.35)'];
          [0, 1].forEach(k => {
            c.beginPath();
            D.tiles.filter(t => t.cls === k).forEach(t => polyPath(c, t.pts, scale, true));
            c.fillStyle = cols[k]; c.fill();
          });
        }
        if (st >= 3 && Pz.girih) genGuide(c, 0.55, []); else genInk(c, 1.1);
        c.beginPath(); D.tiles.forEach(t => polyPath(c, t.pts, scale, true)); c.stroke();
        if (st >= 3 && Pz.girih) {
          genInk(c, st >= 4 ? 1.8 : 1.3);
          c.beginPath();
          D.rays.forEach(r => { c.moveTo(S(r.s.x), S(r.s.y)); c.lineTo(S(r.e.x), S(r.e.y)); });
          c.stroke();
        }
      }
      c.restore();
      genInk(c, 1.2);
      c.beginPath(); c.arc(0, 0, S(R), 0, TAU); c.stroke();
    }

    /* ---------------- G6: Chladni figures ---------------- */
    function besselJ(n, x) {
      // J_n(x) = (1/π) ∫₀^π cos(nτ − x sin τ) dτ, Simpson's rule
      const N = 64;
      let s = 0;
      for (let i = 0; i <= N; i++) {
        const t = Math.PI * i / N;
        const w = i === 0 || i === N ? 1 : (i % 2 ? 4 : 2);
        s += w * Math.cos(n * t - x * Math.sin(t));
      }
      return s * (Math.PI / N) / 3 / Math.PI;
    }
    function besselZero(n, m) {
      let prev = besselJ(n, 0.05), x = 0.05, found = 0;
      while (x < 80) {
        const nx = x + 0.05, v = besselJ(n, nx);
        if (prev === 0 || prev * v < 0) {
          let lo = x, hi = nx, flo = prev;
          for (let i = 0; i < 40; i++) {
            const mid = (lo + hi) / 2, fm = besselJ(n, mid);
            if (flo * fm <= 0) hi = mid; else { lo = mid; flo = fm; }
          }
          found++;
          if (found === m) return (lo + hi) / 2;
        }
        prev = v; x = nx;
      }
      return 10;
    }
    function chladniData() {
      const Ch = state.generators.chladni;
      return memo('chladni', JSON.stringify([Ch.m, Ch.n, Ch.shape]), () => {
        const m = Ch.m, n = Ch.n, shape = Ch.shape;
        const N = 160;
        const sq = (x, y) => {
          const X = (x + 1) / 2, Y = (y + 1) / 2;
          const a = Math.cos(n * Math.PI * X) * Math.cos(m * Math.PI * Y), b = Math.cos(m * Math.PI * X) * Math.cos(n * Math.PI * Y);
          return m === n ? a + b : a - b;
        };
        let f, inside, note;
        if (shape === 'circle') {
          const order = n - 1, z = besselZero(order, m);
          const table = [];
          for (let i = 0; i <= 800; i++) table.push(besselJ(order, z * i / 800));
          const J = r => { const t = Math.min(800, r * 800), i = Math.floor(t), fr = t - i; return table[i] * (1 - fr) + (table[Math.min(800, i + 1)] || 0) * fr; };
          f = (x, y) => J(Math.hypot(x, y)) * Math.cos(order * Math.atan2(y, x));
          inside = (x, y) => x * x + y * y <= 1;
          note = `circular membrane: J${order}(${z.toFixed(3)}·r)·cos(${order}θ), ${order} diameters and ${m} ring${m > 1 ? 's' : ''}`;
        } else if (shape === 'octagon') {
          const c45 = Math.SQRT1_2;
          f = (x, y) => sq(x, y) + sq(c45 * (x - y), c45 * (x + y));
          inside = (x, y) => Math.abs(x) <= 1 && Math.abs(y) <= 1 && Math.abs(x) + Math.abs(y) <= Math.SQRT2;
          note = 'octagon: two square modes at 45° added (an approximation, not an exact plate solution)';
        } else {
          f = sq;
          inside = () => true;
          note = m === n ? 'square plate, m = n: the + combination is used (the − one vanishes)' : `square plate: cos(${n}πx)cos(${m}πy) − cos(${m}πx)cos(${n}πy)`;
        }
        const vals = new Float64Array((N + 1) * (N + 1));
        let mx = 1e-12;
        for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
          const x = -1 + 2 * i / N, y = -1 + 2 * j / N;
          const v = f(x, y);
          vals[j * (N + 1) + i] = v;
          if (inside(x, y)) mx = Math.max(mx, Math.abs(v));
        }
        // nodal lines by marching squares
        const segs = [];
        const V = (i, j) => vals[j * (N + 1) + i];
        const lerpP = (x1, y1, v1, x2, y2, v2) => { const t = v1 / (v1 - v2); return { x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t }; };
        for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
          const x = -1 + 2 * i / N, y = -1 + 2 * j / N, h = 2 / N;
          if (!inside(x + h / 2, y + h / 2)) continue;
          const c = [V(i, j), V(i + 1, j), V(i + 1, j + 1), V(i, j + 1)];
          const P = [[x, y], [x + h, y], [x + h, y + h], [x, y + h]];
          const pts = [];
          for (let k = 0; k < 4; k++) {
            const a = c[k], b = c[(k + 1) % 4];
            if ((a < 0) !== (b < 0)) pts.push(lerpP(P[k][0], P[k][1], a, P[(k + 1) % 4][0], P[(k + 1) % 4][1], b));
          }
          if (pts.length === 2) segs.push(pts);
          else if (pts.length === 4) { segs.push([pts[0], pts[1]]); segs.push([pts[2], pts[3]]); }
        }
        return { N, vals, mx, inside, segs, note };
      });
    }
    function genChladni(c, scale) {
      const Ch = state.generators.chladni, st = state.generators.stepIndex, R = 45;
      const D = chladniData();
      const S = v => v * R * scale;
      const outline = () => {
        c.beginPath();
        if (Ch.shape === 'circle') c.arc(0, 0, S(1), 0, TAU);
        else if (Ch.shape === 'octagon') polyPath(c, ISLAMIC.regPoly(0, 0, 8, 1 / Math.cos(Math.PI / 8), 22.5), R * scale, true);
        else c.rect(S(-1), S(-1), S(2), S(2));
      };
      c.save();
      if (st >= 2) {
        c.save(); outline(); c.clip();
        if (st === 2) {
          const G = 64;
          for (let j = 0; j < G; j++) {
            let runStart = 0, runKey = null;
            const flush = (iEnd) => {
              if (runKey == null || runKey === 0) return;
              const lvl = Math.abs(runKey);
              c.fillStyle = runKey > 0 ? `rgba(168, 50, 43, ${0.12 * lvl})` : `rgba(31, 95, 139, ${0.12 * lvl})`;
              c.fillRect(S(-1 + 2 * runStart / G), S(-1 + 2 * j / G), S(2 * (iEnd - runStart) / G) + 0.5, S(2 / G) + 0.5);
            };
            for (let i = 0; i <= G; i++) {
              let key = null;
              if (i < G) {
                const ii = Math.round((i + 0.5) / G * D.N), jj = Math.round((j + 0.5) / G * D.N);
                const v = D.vals[jj * (D.N + 1) + ii] / D.mx;
                key = Math.sign(v) * Math.min(5, Math.ceil(Math.abs(v) * 5));
              }
              if (key !== runKey) { flush(i); runStart = i; runKey = key; }
            }
          }
        } else {
          // sand where the plate barely moves
          c.fillStyle = st >= 4 ? 'rgba(122, 88, 40, 0.55)' : 'rgba(122, 88, 40, 0.85)';
          c.beginPath();
          const thr = Ch.sharpness * D.mx, N = D.N;
          for (let j = 0; j < N; j++) {
            let start = -1;
            for (let i = 0; i <= N; i++) {
              const ok = i < N && Math.abs(D.vals[j * (N + 1) + i]) < thr;
              if (ok && start < 0) start = i;
              if (!ok && start >= 0) { c.rect(S(-1 + 2 * start / N), S(-1 + 2 * j / N), S(2 * (i - start) / N) + 0.4, S(2 / N) + 0.4); start = -1; }
            }
          }
          c.fill();
        }
        if (st >= 4) {
          genInk(c, 1.5);
          c.beginPath();
          D.segs.forEach(([a, b]) => { c.moveTo(S(a.x), S(a.y)); c.lineTo(S(b.x), S(b.y)); });
          c.stroke();
        }
        c.restore();
      }
      genInk(c, 1.6);
      outline(); c.stroke();
      if (st >= 1) {
        c.fillStyle = '#5a4128';
        c.font = 'italic 11px Georgia, serif';
        c.textAlign = 'center';
        c.fillText(Ch.shape === 'circle' ? `n = ${Ch.n - 1} diameters, m = ${Ch.m} rings` : `m = ${Ch.m}, n = ${Ch.n}`, 0, S(1) + 16);
      }
      c.restore();
      GEN_CACHE.chladniNote = D.note;
    }

    /* ---------------- G7: Phyllotaxis ---------------- */
    function genPhyllo(c, scale) {
      const Ph = state.generators.phyllo, st = state.generators.stepIndex, R = 45;
      const N = Ph.count, alpha = Ph.angleDeg * DEG, cc = R * 0.93 / Math.sqrt(N);
      const pts = [];
      for (let i = 1; i <= N; i++) pts.push({ x: cc * Math.sqrt(i) * Math.cos(i * alpha), y: cc * Math.sqrt(i) * Math.sin(i * alpha) });
      const fam = memo('phyllo', `${N}|${Ph.angleDeg}`, () => {
        const tally = {};
        for (let i = Math.floor(N * 0.6); i < N; i++) {
          const ds = [];
          for (let d = 1; d <= Math.min(240, N - 1); d++) {
            const j = i - d;
            if (j < 0) break;
            ds.push([Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y), d]);
          }
          ds.sort((a, b) => a[0] - b[0]);
          ds.slice(0, 2).forEach(([, d]) => { tally[d] = (tally[d] || 0) + 1; });
        }
        return Object.entries(tally).sort((a, b) => b[1] - a[1]).slice(0, 2).map(e => +e[0]).sort((a, b) => a - b);
      });
      const S = v => v * scale;
      c.save();
      genGuide(c, 0.7);
      c.beginPath(); circlePath(c, 0, 0, S(R)); c.stroke();
      if (st >= 1) {
        genGuide(c, 0.9, []);
        c.strokeStyle = '#a8322b';
        c.beginPath();
        for (let i = 1; i <= 4; i++) { c.moveTo(0, 0); c.lineTo(S(pts[i - 1].x * 4 / Math.sqrt(i)), S(pts[i - 1].y * 4 / Math.sqrt(i))); }
        c.stroke();
        c.beginPath(); c.arc(0, 0, S(cc * 2.2), 0, alpha); c.stroke();
        c.fillStyle = '#a8322b'; c.globalAlpha = 1;
        c.font = 'italic 11px Georgia, serif';
        c.fillText(`α = ${Ph.angleDeg.toFixed(3)}°`, S(cc * 2.6), S(-cc * 0.6));
      }
      if (st >= 3 && Ph.spirals && fam.length) {
        const cols = ['rgba(31, 95, 139, 0.75)', 'rgba(168, 50, 43, 0.7)'];
        fam.forEach((d, k) => {
          c.globalAlpha = 1; c.setLineDash([]); c.strokeStyle = cols[k]; c.lineWidth = 1;
          c.beginPath();
          for (let i = d; i < N; i++) { const a = pts[i], b = pts[i - d]; c.moveTo(S(a.x), S(a.y)); c.lineTo(S(b.x), S(b.y)); }
          c.stroke();
        });
      }
      if (st >= 2) {
        c.globalAlpha = 1;
        const pal = PALETTES[state.illumination];
        c.fillStyle = st >= 4 ? (pal ? pal.primary : state.inkColor) : 'rgba(36, 31, 28, 0.75)';
        c.beginPath();
        pts.forEach((p, i) => circlePath(c, S(p.x), S(p.y), Math.max(1, S(cc * (st >= 4 ? 0.42 : 0.28)) * (st >= 4 ? 0.6 + 0.4 * Math.sqrt((i + 1) / N) : 1))));
        c.fill();
      }
      c.restore();
      GEN_CACHE.phylloNote = fam.length === 2 ? `parastichies ${fam[0]} and ${fam[1]}` : '';
    }

    /* ---------------- G8: Kaleidoscope (Dn) & p4m wallpaper ---------------- */
    function kaleidoMotif(domainPoint, count, seed) {
      const rng = makeRng(seed);
      const strokes = [];
      for (let i = 0; i < count; i++) {
        const a = domainPoint(rng), b = domainPoint(rng), m = domainPoint(rng);
        strokes.push({ type: 'curve', a, b, m });
        if (rng() < 0.5) {
          const p = domainPoint(rng);
          strokes.push({ type: 'dot', p, r: 0.6 + rng() * 1.6 });
        }
      }
      return strokes;
    }
    function genKaleido(c, scale) {
      const K = state.generators.kaleido, st = state.generators.stepIndex, R = 45;
      const S = v => v * scale;
      const wall = K.mode === 'wallpaper';
      const n = K.n;
      const cell = 30;
      let motif;
      if (wall) {
        // fundamental triangle of p4m: 0 ≤ y ≤ x ≤ cell/2
        motif = memo('kal', `w${K.complexity}`, () => kaleidoMotif(rng => { const x = rng() * cell / 2, y = rng() * x; return { x, y }; }, K.complexity, 977 + K.complexity * 31));
      } else {
        const wedge = Math.PI / n;
        motif = memo('kal', `d${n}|${K.complexity}`, () => kaleidoMotif(rng => { const r = R * (0.12 + 0.85 * Math.sqrt(rng())), a = rng() * wedge; return { x: r * Math.cos(a), y: r * Math.sin(a) }; }, K.complexity, 4111 + K.complexity * 53 + n));
      }
      const drawMotif = (tf) => {
        motif.forEach(s => {
          if (s.type === 'curve') {
            const a = tf(s.a), b = tf(s.b), m = tf(s.m);
            c.moveTo(S(a.x), S(a.y)); c.quadraticCurveTo(S(m.x), S(m.y), S(b.x), S(b.y));
          }
        });
      };
      const drawDots = (tf) => {
        motif.forEach(s => { if (s.type === 'dot') { const p = tf(s.p); circlePath(c, S(p.x), S(p.y), S(s.r)); } });
      };
      const images = [];
      if (wall) {
        const k = Math.ceil(R / cell) + 1;
        for (let gx = -k; gx <= k; gx++) for (let gy = -k; gy <= k; gy++) {
          [[1, 1, false], [-1, 1, false], [1, -1, false], [-1, -1, false], [1, 1, true], [-1, 1, true], [1, -1, true], [-1, -1, true]].forEach(([sx, sy, sw]) => {
            images.push(p => { const x = sw ? p.y : p.x, y = sw ? p.x : p.y; return { x: gx * cell + sx * x, y: gy * cell + sy * y }; });
          });
        }
      } else {
        for (let k = 0; k < n; k++) {
          const a = TAU * k / n, ca = Math.cos(a), sa = Math.sin(a);
          images.push(p => ({ x: p.x * ca - p.y * sa, y: p.x * sa + p.y * ca }));
          images.push(p => ({ x: p.x * ca + p.y * sa, y: p.x * sa - p.y * ca }));
        }
      }
      c.save();
      c.beginPath(); c.arc(0, 0, S(R), 0, TAU); c.clip();
      const mirrors = () => {
        c.beginPath();
        if (wall) {
          const k = Math.ceil(R / cell) + 1;
          for (let g = -k; g <= k; g++) {
            const v = g * cell, h = g * cell + cell / 2;
            c.moveTo(S(v), S(-R)); c.lineTo(S(v), S(R)); c.moveTo(S(-R), S(v)); c.lineTo(S(R), S(v));
            c.moveTo(S(h), S(-R)); c.lineTo(S(h), S(R)); c.moveTo(S(-R), S(h)); c.lineTo(S(R), S(h));
            c.moveTo(S(v - 2 * R), S(-2 * R)); c.lineTo(S(v + 2 * R), S(2 * R));
            c.moveTo(S(v - 2 * R), S(2 * R)); c.lineTo(S(v + 2 * R), S(-2 * R));
          }
        } else {
          for (let k = 0; k < n; k++) {
            const a = Math.PI * k / n;
            c.moveTo(S(-R * Math.cos(a)), S(-R * Math.sin(a))); c.lineTo(S(R * Math.cos(a)), S(R * Math.sin(a)));
          }
        }
      };
      if (st >= 1 && (st < 4 || K.showLines)) {
        genGuide(c, 0.7, [3, 3]);
        c.strokeStyle = '#1f5f8b';
        mirrors(); c.stroke();
      }
      if (st >= 2) {
        c.globalAlpha = 0.25; c.fillStyle = '#b8862b'; c.setLineDash([]);
        c.beginPath();
        if (wall) { c.moveTo(0, 0); c.lineTo(S(cell / 2), 0); c.lineTo(S(cell / 2), S(cell / 2)); c.closePath(); }
        else { c.moveTo(0, 0); c.arc(0, 0, S(R), 0, Math.PI / n); c.closePath(); }
        if (st === 2) c.fill();
        genInk(c, 1.4);
        c.beginPath(); drawMotif(p => p); c.stroke();
        c.fillStyle = state.inkColor; c.beginPath(); drawDots(p => p); c.fill();
      }
      if (st >= 3) {
        genInk(c, st >= 4 ? 1.5 : 0.9);
        c.beginPath(); images.forEach(tf => drawMotif(tf)); c.stroke();
        const pal = PALETTES[state.illumination];
        c.fillStyle = st >= 4 && pal ? pal.secondary : state.inkColor;
        c.beginPath(); images.forEach(tf => drawDots(tf)); c.fill();
      }
      c.restore();
      genInk(c, 1.2);
      c.beginPath(); c.arc(0, 0, S(R), 0, TAU); c.stroke();
    }
