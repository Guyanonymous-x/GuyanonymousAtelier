    /**
     * V10: a calendar to build (917): twelve months on a 12-sided ball or on a three-sided desk stand, for any year.
     * The ball's net is two flowers of six pentagons; it is folded in space by the code to find which edges meet.
     */
    (() => {
      const { INK, num, say, widthOf } = SK, RED = '#c6302c', MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const utc = (y, m, d) => { const t = new Date(Date.UTC(2000, m, d)); t.setUTCFullYear(y, m, d); return t; };
      const monthOf = (P, step) => { const t = +P.first + step; return [Math.max(1583, Math.min(9999, Math.round(P.year) || 2027)) + Math.floor(t / 12), t % 12]; };
      const dayName = d => { const s = TX(DAYS[d]).slice(0, 2); return s[0].toUpperCase() + s.slice(1); };
      function weeks(y, m, start) { const lead = (utc(y, m, 1).getUTCDay() - start + 7) % 7, many = utc(y, m + 1, 0).getUTCDate(), rows = []; for (let d = 1; d <= many; d++) { const at = lead + d - 1, r = Math.floor(at / 7); (rows[r] = rows[r] || Array(7).fill(0))[at % 7] = d; } return rows; }
      // i18n-skip-start
      // a month round 0: its title on titleY, then seven columns and up to seven rows from gridY
      function month(P, step, titleY, gridY, colW, rowH, titleSize) {
        if (P.show === 'blank') return ''; const [y, m] = monthOf(P, step), name = SK.raw(P.show === 'names' ? TX(MONTHS[m]) : TX(MONTHS[m]) + ' ' + y);
        let body = say(name, 0, titleY, Math.min(titleSize, titleSize * colW * 6.6 / widthOf(name, titleSize, 700)), 700, 'middle'); if (P.show === 'names') return body;
        const start = P.weekStart === 'monday' ? 1 : 0, z = Math.min(rowH * 0.82, colW * 0.68), at = c => (c - 3) * colW, red = c => { const d = (c + start) % 7; return P.tint !== 'none' && (d === 0 || (P.tint === 'weekend' && d === 6)) ? RED : INK; };
        for (let c = 0; c < 7; c++) { const s = SK.raw(dayName((c + start) % 7)); body += say(s, at(c), gridY + rowH * 0.8, z * 0.86, 600, 'middle', red(c)); }
        weeks(y, m, start).forEach((row, r) => row.forEach((d, c) => { if (d) body += say(String(d), at(c), gridY + rowH * (r + 1.8), z, 400, 'middle', red(c)); })); return body;
      }
      const TURN = Math.PI * 2 / 5, mirror = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], f = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy); return [2 * (a[0] + f * dx) - p[0], 2 * (a[1] + f * dy) - p[1]]; };
      const middle = pts => pts.reduce((t, p) => [t[0] + p[0] / pts.length, t[1] + p[1] / pts.length], [0, 0]), edgeOf = (f, e) => [f.points[e], f.points[(e + 1) % 5]], side = (f, a, dx, dy) => { const h = middle(f.points); return Math.sign((h[0] - a[0]) * -dy + (h[1] - a[1]) * dx); };
      function makeBall() {
        const r = 0.5 / Math.sin(Math.PI / 5), faces = [{ points: Array.from({ length: 5 }, (_, i) => [r * Math.cos(i * TURN), r * Math.sin(i * TURN)]), parent: -1 }];
        const add = (parent, edge) => { const [a, b] = edgeOf(faces[parent], edge); faces.push({ points: faces[parent].points.map(p => mirror(p, a, b)), parent, edge }); return faces.length - 1; };
        for (let e = 0; e < 5; e++) add(0, e);
        // petal 1 hangs from edge 0, so its outer edges are 2 and 3: over 2 lies the first petal of flower two, whose own inner edge is 4
        const bridge = add(1, 2), heart = add(bridge, 4); for (let e = 0; e < 5; e++) if (e !== 4) add(heart, e);
        // fold it in space: each face turns about the edge it shares with its parent
        const bend = Math.PI - Math.acos(-1 / Math.sqrt(5));
        faces.forEach(f => {
          if (f.parent < 0) f.fold = p => [p[0], p[1], 0];
          else { const [a, b] = edgeOf(f, f.edge), dx = b[0] - a[0], dy = b[1] - a[1], before = faces[f.parent], s = side(f, a, dx, dy);
            f.fold = p => { const along = (p[0] - a[0]) * dx + (p[1] - a[1]) * dy, out = ((p[0] - a[0]) * -dy + (p[1] - a[1]) * dx) * s, flat = out * Math.cos(bend) * s; return before.lift([a[0] + along * dx - dy * flat, a[1] + along * dy + dx * flat], out * Math.sin(bend)); }; }
          f.lift = (p, high) => { const base = f.fold(p), one = f.fold([p[0] + 1, p[1]]), two = f.fold([p[0], p[1] + 1]), u = one.map((v, i) => v - base[i]), w = two.map((v, i) => v - base[i]), up = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; return base.map((v, i) => v + up[i] * high); };
        });
        return faces;
      }
      function touching(one, two) { // separating-line test for two convex shapes
        for (const q of [one, two]) for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length], n = [a[1] - b[1], b[0] - a[0]], span = pts => { const v = pts.map(p => p[0] * n[0] + p[1] * n[1]); return [Math.min(...v), Math.max(...v)]; }, [l1, h1] = span(one), [l2, h2] = span(two); if (h1 <= l2 + 0.004 || h2 <= l1 + 0.004) return false; }
        return true;
      }
      const tabOn = (f, e) => { const [a, b] = edgeOf(f, e), dx = b[0] - a[0], dy = b[1] - a[1], s = side(f, a, dx, dy), at = (t, o) => [a[0] + dx * t + dy * o * s, a[1] + dy * t - dx * o * s]; return [a, at(0.29, 0.2), at(0.71, 0.2), b]; };
      const DASH = 'stroke-dasharray="1.6 1.3"'; let BALL = null;
      function ball() {
        if (BALL) return BALL; const faces = makeBall(), free = [], folds = [];
        faces.forEach((f, i) => { for (let e = 0; e < 5; e++) { const own = f.parent >= 0 && f.edge === e, child = faces.find(o => o.parent === i && o.edge === e), bridge = (i === 6 && own) || (i === 1 && e === 2); if (own) folds.push({ face: i, edge: e, bridge: i === 6 }); if ((!own && !child) || bridge) { const [a, b] = edgeOf(f, e); free.push({ face: i, edge: e, spot: f.fold([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]), bridge }); } } });
        const pairs = [], left = free.slice(); while (left.length) { const one = left.shift(), k = left.findIndex(o => Math.hypot(...o.spot.map((v, i) => v - one.spot[i])) < 1e-6); pairs.push([one, k < 0 ? null : left.splice(k, 1)[0]]); }
        return (BALL = { faces, pairs, folds });
      }
      const NETS = new Map();
      function net(W, H, split, half) { // the tabs, the edges to cut and fold, and the largest turn and size for the page
        const key = [Math.round(W * 10), Math.round(H * 10), split, half].join(); if (NETS.has(key)) return NETS.get(key);
        const { faces, pairs, folds } = ball(), keep = i => !split || (half === 0 ? i < 6 : i >= 6), shown = faces.map((f, i) => i).filter(keep), tabs = [], solid = [];
        pairs.forEach(([one, two]) => {
          if (!split && one.bridge) return; const list = [one, two].filter(Boolean);
          const pick = list.find(q => { const t = tabOn(faces[q.face], q.edge), near = i => !split || (q.face < 6) === (i < 6); return faces.every((f, i) => !near(i) || i === q.face || !touching(t, f.points)) && tabs.every(o => !near(o.face) || !touching(t, o.shape)); });
          if (pick) tabs.push({ face: pick.face, edge: pick.edge, shape: tabOn(faces[pick.face], pick.edge) }); list.forEach(q => { if (q !== pick) solid.push(q); });
        });
        const mine = tabs.filter(t => keep(t.face)), pts = [].concat(...shown.map(i => faces[i].points), ...mine.map(t => t.shape)); let best = { scale: 0 };
        for (let d = 0; d < 360; d++) { const a = d * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), xs = pts.map(p => p[0] * c - p[1] * s), ys = pts.map(p => p[0] * s + p[1] * c), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), k = Math.min((W - 18) / (x1 - x0), (H - (split ? 44 : 18)) / (y1 - y0)); if (k > best.scale + 1e-6) best = { scale: k, angle: a, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 }; }
        const r = { faces, folds, keep, shown, mine, solid, best }; if (NETS.size > 12) NETS.clear(); NETS.set(key, r); return r;
      }
      function ballPage(P, W, H, split, half, edge) {
        const N = net(W, H, split, half), { faces, best } = N, k = edge || best.scale, c = Math.cos(best.angle), s = Math.sin(best.angle), mx = W / 2 - best.cx * k, my = (split ? H / 2 + 13 : H / 2) - best.cy * k;
        const map = p => [(p[0] * c - p[1] * s) * k + mx, (p[0] * s + p[1] * c) * k + my], path = (pts, shut) => 'M' + pts.map(p => map(p).map(num).join(' ')).join('L') + (shut ? 'Z' : ''), cut = [], fold = [];
        N.solid.filter(q => N.keep(q.face)).forEach(q => cut.push(path(edgeOf(faces[q.face], q.edge)))); N.mine.forEach(t => { cut.push(path(t.shape)); fold.push(path([t.shape[0], t.shape[3]])); }); N.folds.filter(q => N.keep(q.face) && !(split && q.bridge)).forEach(q => fold.push(path(edgeOf(faces[q.face], q.edge))));
        let body = `<path d="${fold.join('')}" fill="none" stroke="${INK}" stroke-width=".3" stroke-dasharray="1.6 1.3"/><path d="${cut.join('')}" fill="none" stroke="${INK}" stroke-width=".45"/>`;
        // months: the top, then round the upper ring, round the lower ring, and last the base
        const heart = map(middle(faces[7].points)), turnOf = i => { const q = map(middle(faces[i].points)); return Math.atan2(q[1] - heart[1], q[0] - heart[0]); }, home = v => (v - turnOf(6) + Math.PI * 4) % (Math.PI * 2), ring = [6, 8, 9, 10, 11].sort((a, b) => home(turnOf(a)) - home(turnOf(b)));
        [0, 1, 2, 3, 4, 5].concat(ring, 7).forEach((i, step) => {
          if (!N.keep(i)) return; const f = faces[i], hub = map(middle(f.points)), upper = i > 0 && i < 6; let to;
          if (upper) { const [a, b] = edgeOf(f, f.edge); to = map([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); } else if (i === 7 || i === 0) to = f.points.map(map).sort((a, b) => a[1] - b[1])[0]; else to = map(f.points[((i === 6 ? 4 : f.edge) + 3) % 5]);
          body += SK.place(hub[0], hub[1], upper ? month(P, step, -0.475 * k, -0.42 * k, 0.142 * k, 0.118 * k, 0.135 * k) : month(P, step, -0.3 * k, -0.22 * k, 0.142 * k, 0.118 * k, 0.15 * k), 1, Math.atan2(to[0] - hub[0], -(to[1] - hub[1])) * 180 / Math.PI);
        });
        return { body, k, map, N };
      }
      // i18n-skip-end
      const yearsOf = P => { const a = monthOf(P, 0)[0], b = monthOf(P, 11)[0]; return a === b ? String(a) : a + '–' + b; };
      function ballSheet(P, W, H, split, half) {
        const edge = split ? Math.min(net(W, H, true, 0).best.scale, net(W, H, true, 1).best.scale) : 0, B = ballPage(P, W, H, split, half, edge), years = yearsOf(P), cutS = 'Cut on the solid lines.', foldS = 'Fold on the dashed lines.'; let body = B.body;
        if (split) { const t = TX('{1}: part {2} of 2', years, half + 1); body += say(t, 12, 18, SK.fitSize(t, 8, W - 24), 700) + say(cutS, 12, 25.5, 4.2) + say(foldS, 12 + widthOf(cutS, 4.2) + 3, 25.5, 4.2); }
        else {
          const w = Math.max(40, widthOf(cutS, 3.6), widthOf(foldS, 3.6)) + 2, h = 24, shapes = B.N.shown.map(i => B.N.faces[i].points.map(B.map)).concat(B.N.mine.map(t => t.shape.map(B.map)));
          const at = [[9, H - 9 - h], [W - 9 - w, H - 9 - h], [9, 9], [W - 9 - w, 9]].find(q => shapes.every(s => !touching(s, [q, [q[0] + w, q[1]], [q[0] + w, q[1] + h], [q[0], q[1] + h]])));
          if (at) body += say(years, at[0], at[1] + 12, Math.min(15, 15 * w / widthOf(years, 15, 700)), 700) + say(cutS, at[0], at[1] + 18, 3.6) + say(foldS, at[0], at[1] + 22.8, 3.6); else body += say(years, W / 2, H - 3.5, 4, 700, 'middle');
        }
        return { body, tall: B.k * 2.227 / 10 };
      }
      function stand(P, W, H) {
        const w = W - 24, flap = H * 0.05, tall = (H - 26 - flap) / 3, left = 12, top = 16; let fold = ''; for (let r = 1; r <= 3; r++) fold += `M${left} ${num(top + tall * r)}h${num(w)}`;
        let body = SK.draw(`M${left} ${top}h${num(w)}v${num(tall * 3)}l-6 ${num(flap)}h${num(12 - w)}l-6 ${num(-flap)}Z`) + SK.draw(fold, 0.3, 'none', DASH) + say('Cut on the solid lines. Fold on the dashed lines. Glue the flap.', left, top - 4, SK.fitSize('Cut on the solid lines. Fold on the dashed lines. Glue the flap.', 3.6, w, 400)) + say('Glue here', W / 2, top + tall * 3 + flap * 0.62, 3.4, 400, 'middle');
        const cell = w / 4, col = Math.min(cell * 0.89 / 7, tall * 0.76 / 7 * 1.6), row = Math.min(col * 1.12, tall * 0.76 / 7);
        for (let i = 0; i < 12; i++) { const y0 = (tall - row * 8.3) / 2; body += SK.place(left + cell * (i % 4 + 0.5), top + tall * Math.floor(i / 4), month(P, i, y0 + row * 0.75, y0 + row * 1.3, col, row, row * 1.05)); }
        return body;
      }
      function steps(P) {
        const st = P.shape === 'stand', big = P.shape === 'big', page = new SK.Page(st ? 'How to make the desk stand' : 'How to make the 12-sided ball', { name: false }); page.after = 3.4;
        page.head('You need').text('heavy paper or card, scissors, a ruler, an empty pen and a glue stick').gap(3);
        (st ? ['Print the calendar on heavy paper or card.', 'Cut around the outside on the solid lines.', 'Fold back on every dashed line, so that the printing stays on the outside.', 'Put glue on the flap. Press it inside the opposite edge to make a long triangle.', 'Stand it on your desk. Turn it to the next side after four months.']
          : ['Print the calendar on heavy paper or card. Printer paper works, but the ball will be softer.', 'To make neat folds, run a ruler and an empty pen along every dashed line.', big ? 'Cut out both parts on the solid lines. Keep all the tabs.' : 'Cut around the outside on the solid lines. Keep all the tabs, and cut in to each corner.', 'Fold back on every dashed line, so that the printing stays on the outside.', big ? 'Glue the tabs of each part to make two bowls. Let them dry.' : 'Glue the tabs of one half to make a bowl. Hold each one while you count to 20.', big ? 'Match the corners of the two bowls. Glue the last tabs, a few at a time.' : 'Make the second bowl. Then close the ball, and glue the last tabs a few at a time.', 'Turn the ball so that this month is on top.']).forEach((s, i) => page.ask(i + 1, s, { size: 5 }));
        page.gap(3).head(st ? 'Try it' : 'Look closely');
        (st ? ['Which months are on the same side? How many days do they have altogether?', 'Find a month with five Fridays.', 'Mark the birthdays of your family and friends.'] : ['How many sides does the shape have? How many edges? How many corners?', 'Every side is a pentagon. How many sides meet at each corner?', 'Find a month that starts on the same day of the week as this month.', 'Mark the birthdays of your family and friends.']).forEach(s => page.dot(s));
        if (!st) page.gap(8).text('For the teacher: 12 sides, 30 edges and 20 corners. Three sides meet at each corner. The shape is called a dodecahedron.', { size: 3.7 });
        return page;
      }
      const order = P => (P.shape === 'big' ? [0, 1] : [0]).concat(P.steps ? ['steps'] : []), now = new Date();
      defTemplate(917, 'calendar-ball', 'Calendar to build: 12-sided ball or desk stand', 'Planning & organising',
        'A calendar for any year to cut, fold and glue: a ball with a month on each of its 12 sides, on one page or larger on two, or a three-sided stand for a desk. With the steps and questions about the shape.',
        [pSel('shape', 'Calendar', 'ball', [['ball', '12-sided ball on one page'], ['big', 'Larger 12-sided ball on two pages'], ['stand', 'Desk stand with three sides']]), pInt('year', 'Year', now.getFullYear() + (now.getMonth() > 8 ? 1 : 0), 1583, 9998), pSel('first', 'First month', '0', MONTHS.map((m, i) => [String(i), m])),
          pSel('show', 'On each side', 'days', [['days', 'The month with its days'], ['names', 'The name of the month only, to fill in'], ['blank', 'Nothing, to draw your own']]), pSel('weekStart', 'Week starts on', 'sunday', [['sunday', 'Sunday'], ['monday', 'Monday']]), pSel('tint', 'Days in red', 'sunday', [['sunday', 'Sundays'], ['weekend', 'Saturdays and Sundays'], ['none', 'None']]), pBool('steps', 'Page that shows how to make it', true)],
        (g, P, A, pageIdx) => {
          const what = order(P)[pageIdx]; if (what === 'steps') { SK.show(g, A, () => steps(P)); return 'Use heavy paper or card.'; }
          const W = A.w + 18, H = A.h + 18; if (P.shape === 'stand') { SK.put(g, stand(P, W, H), A.x - 9, A.y - 9, 1); return 'Print on heavy paper or card. Four months show on each side.'; }
          const r = ballSheet(P, W, H, P.shape === 'big', what); SK.put(g, r.body, A.x - 9, A.y - 9, 1); return TX('Print on heavy paper or card. The finished ball is about {1} cm tall.', Math.round(r.tall));
        }, { page: { mt: 9, mb: 9, ml: 9, mr: 9 }, pages: P => order(P).length });
    })();
