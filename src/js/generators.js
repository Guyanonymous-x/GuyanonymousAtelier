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
      c.setLineDash(lookDash(w));
      c.strokeStyle = state.inkColor;
      c.lineWidth = (w || 1.6) * GEN_LOOK.w;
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
      if (fxWanted()) return fxRender(c, cx, cy, scale, false, (rec, k) => renderGeneratorsLab(rec, 0, 0, k));
      const id = state.generators.activeId;
      c.save();
      c.translate(cx, cy);
      withLook(c, GX[id] ? gxParams(id) : classicAdv(id), k => {
        const s = scale * k;
        if (id === 'rose-trochoid') genRose(c, s, false);
        else if (id === 'maurer-star') genRose(c, s, true);
        else if (id === 'celtic-knots') genCeltic(c, s);
        else if (id === 'truchet-tiles') genTruchet(c, s);
        else if (id === 'penrose-girih') genPenrose(c, s);
        else gxDraw(c, s);
      });
      c.restore();
    }

    /* ---------------- G1 / G2: roses, trochoids, Maurer roses ---------------- */
    function roseData(forceMaurer) {
      const r = state.generators.rose, R = 45;
      const kind = forceMaurer ? 'maurer' : r.kind;
      const A = classicAdv(forceMaurer ? 'maurer-star' : 'rose-trochoid'), core = A.core || 0;
      return memo('rose', JSON.stringify([kind, r.k, r.dDeg, core, A.joins]), () => {
        const out = { kind, pts: [], sym: 1, under: null, fixed: null, roll: null, note: '' };
        if (kind === 'rose') {
          const { p, q } = toFraction(r.k);
          const half = (p * q) % 2 && !core;   // an opened centre closes only after the full round
          const period = half ? q * Math.PI : 2 * q * Math.PI;
          const n = 3000 * q;
          for (let i = 0; i <= n; i++) {
            const th = period * i / n, rr = R * 0.95 * (Math.cos(r.k * th) + core) / (1 + core);
            out.pts.push({ x: rr * Math.cos(th), y: rr * Math.sin(th) });
          }
          out.sym = core || (p * q) % 2 ? p : 2 * p;
          out.note = `k = ${p}/${q}: ${out.sym} petals, closes after ${half ? q : 2 * q}π`;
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
          for (let i = 0; i <= A.joins; i++) {
            const th = i * d * DEG, rr = R * 0.95 * Math.sin(n * th);
            out.pts.push({ x: rr * Math.cos(th), y: rr * Math.sin(th) });
          }
          out.under = under;
          out.sym = n % 2 ? n : 2 * n;
          out.note = `n = ${n}, d = ${d}°: ${A.joins + 1} points joined in order`;
        }
        return out;
      });
    }

    function genRose(c, scale, forceMaurer) {
      const st = state.generators.stepIndex, R = 45;
      const D = roseData(forceMaurer);
      const copies = Math.max(1, state.generators.rose.loops || 1);
      const A = classicAdv(forceMaurer ? 'maurer-star' : 'rose-trochoid');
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
          c.rotate(A.spread ? j * A.spread * DEG : TAU * j / (D.sym * n));
          const s = scale * Math.pow(1 - A.shrink / 100, j);
          c.beginPath(); polyPath(c, D.pts, s); c.stroke();
          if (A.keep && D.under && st >= 4) { c.beginPath(); polyPath(c, D.under, s, true); c.stroke(); }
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
      const A = classicAdv('celtic-knots');
      return memo('celtic', JSON.stringify([cols, rows, mode, A.breaks, A.seed]), () => {
        const W = 2 * cols, H = 2 * rows;
        const isCross = (x, y) => x >= 1 && x <= W - 1 && y >= 1 && y <= H - 1 && (x + y) % 2 === 1;
        const breaks = new Map();
        const rng = makeRng(rows * 131 + cols * 17 + A.seed);
        for (let x = 1; x < W; x++) for (let y = 1; y < H; y++) {
          if (!isCross(x, y)) continue;
          if (mode === 'frame' && (y === 1 || y === H - 1) && x % 2 === 0 && x > 1 && x < W - 1) breaks.set(`${x},${y}`, 'h');
          if (mode === 'frame' && (x === 1 || x === W - 1) && y % 2 === 0 && y > 1 && y < H - 1) breaks.set(`${x},${y}`, 'v');
          if (mode === 'cross' && x === cols && y % 4 !== rows % 4 && Math.abs(y - rows) > 1) breaks.set(`${x},${y}`, 'v');
          if (mode === 'cross' && y === rows && x % 4 !== cols % 4 && Math.abs(x - cols) > 1) breaks.set(`${x},${y}`, 'h');
          if (mode === 'scatter' && rng() < A.breaks / 100) breaks.set(`${x},${y}`, rng() < 0.5 ? 'h' : 'v');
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
      const D = celticData(), A = classicAdv('celtic-knots');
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
        const wpx = Math.max(3, u * scale * (A.band / 100)), out = Math.max(0.9, wpx * (A.edge / 100)) * GEN_LOOK.w;
        const pal = PALETTES[state.illumination];
        const colours = pal ? [pal.primary, pal.secondary, pal.accent] : ['#f8efd8'];
        c.globalAlpha = 1; c.setLineDash([]); c.lineJoin = 'round'; c.lineCap = 'round';
        D.strands.forEach((s, i) => {
          c.beginPath(); trace(s);
          c.strokeStyle = state.inkColor; c.lineWidth = wpx + out * 2; c.stroke();
          c.strokeStyle = colours[i % colours.length]; c.lineWidth = wpx; c.stroke();
        });
        // over pieces at every crossing
        const L = u * scale * Math.max(0.42, A.band / 100 + 0.04);
        D.strands.forEach((s, i) => {
          s.forEach(p => {
            if (p.t !== 'X') return;
            const famA = (p.x % 2 === 1) !== !!A.flip;      // family A (↘ ↖) is over when x is odd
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
      const rng = makeRng(T.seed * 7 + 3), A = classicAdv('truchet-tiles');
      const cells = [];
      const add = (x, y, s, level) => {
        if (T.mode === 'multiscale' && level < 2 && rng() < (level === 0 ? A.split / 100 : 0.3 * (A.split / 38))) {
          const h = s / 2;
          add(x, y, h, level + 1); add(x + h, y, h, level + 1); add(x, y + h, h, level + 1); add(x + h, y + h, h, level + 1);
          cells.push({ x, y, s, level, parent: true, o: 0 });
          return;
        }
        cells.push({ x, y, s, level, o: T.mode === 'diagonals' ? Math.floor(rng() * 4) : (rng() < A.lean / 100 ? 0 : 1) });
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
        genInk(c, st >= 3 ? Math.max(1.6, S(cs) * (A.line / 100)) : 1);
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
      if (A.frame) { c.beginPath(); c.rect(S(x0), S(y0), S(side), S(side)); c.stroke(); }
      c.restore();
    }

    /* ---------------- G5: Penrose tilings ---------------- */
    function genPenrose(c, scale) {
      const Pz = state.generators.penrose, st = state.generators.stepIndex, R = 45;
      const kind = Pz.kind === 'kitedart' ? 'P2' : 'P3';
      const depth = Pz.iterations + 1, W = R * 1.3;
      const A = classicAdv('penrose-girih'), theta = A.theta || (kind === 'P3' ? 54 : 36);
      const D = memo('penrose', `${kind}${depth} ${theta} ${A.split}`, () => {
        const tris0 = ISLAMIC.penroseTriangles(kind, 0, W);
        const tris = ISLAMIC.penroseTriangles(kind, depth, W);
        const tiles = ISLAMIC.penroseTiles(kind, depth, W, false);
        const hk = ISLAMIC.hankin(ISLAMIC.penroseTiles(kind, depth, W, kind === 'P2'), theta, A.split);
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
        if (A.tiles || !Pz.girih || st < 4) { c.beginPath(); D.tiles.forEach(t => polyPath(c, t.pts, scale, true)); c.stroke(); }
        if (st >= 3 && Pz.girih) {
          genInk(c, st >= 4 ? 1.8 : 1.3);
          c.beginPath();
          D.rays.forEach(r => { c.moveTo(S(r.s.x), S(r.s.y)); c.lineTo(S(r.e.x), S(r.e.y)); });
          c.stroke();
        }
      }
      c.restore();
      genInk(c, 1.2);
      if (A.frame) { c.beginPath(); c.arc(0, 0, S(R), 0, TAU); c.stroke(); }
    }

    /* ---------------- Bessel functions, for round Chladni plates (gen-labs.js) ---------------- */
    function besselJ(n, x) {
      // J_n(x) = (1/π) ∫₀^π cos(nτ − x sin τ) dτ, Simpson's rule
      const N = 128;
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
