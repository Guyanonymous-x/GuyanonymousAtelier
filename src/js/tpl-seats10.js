    /**
     * V10: shared desks and tables for the seating chart (306, in tpl-class.js): 24 kinds at their true sizes in inches,
     * placed in the room by the code, with a name at every seat. The front of the room is at the top (y runs down).
     */
    const SEATS10 = (() => {
      const cos = a => Math.cos(a * DEG), sin = a => Math.sin(a * DEG);
      const box = (w, h, x, y) => { x = x || 0; y = y || 0; return [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]]; };
      const ngon = (r, n, first) => Array.from({ length: n }, (_, i) => [r * cos((first || 0) + 360 * i / n), r * sin((first || 0) + 360 * i / n)]);
      const arc = (r, from, to, n, x, y) => Array.from({ length: (n || 40) + 1 }, (_, i) => [(x || 0) + r * cos(from + (to - from) * i / (n || 40)), (y || 0) + r * sin(from + (to - from) * i / (n || 40))]);
      // a seat is [x, y, out x, out y]: a point on the edge and the way out from it
      const onEdge = (a, b, n) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy); return Array.from({ length: n }, (_, i) => [a[0] + dx * (i + 0.5) / n, a[1] + dy * (i + 0.5) / n, dy / d, -dx / d]); };
      const onSides = (pts, counts) => [].concat(...counts.map((n, i) => (n ? onEdge(pts[i], pts[(i + 1) % pts.length], n) : [])));
      const onRing = (r, n, first, sweep, x, y) => Array.from({ length: n }, (_, i) => { const a = first == null ? -90 + 360 * i / n : first + sweep * (i + 0.5) / n; return [(x || 0) + r * cos(a), (y || 0) + r * sin(a), cos(a), sin(a)]; });
      const turned = (list, a, x, y) => list.map(p => { const q = [p[0] * cos(a) - p[1] * sin(a) + (x || 0), p[0] * sin(a) + p[1] * cos(a) + (y || 0)]; return p.length > 2 ? q.concat([p[2] * cos(a) - p[3] * sin(a), p[2] * sin(a) + p[3] * cos(a)]) : q; });
      const TRAP = [[-30, -13], [30, -13], [15, 13], [-15, 13]], RING = 30 * Math.sqrt(3) * 0.75, wedge = (n, big, small) => Array.from({ length: n }, (_, i) => { const a = -90 + 360 * (i - 0.5) / n, b = -90 + 360 * (i + 0.5) / n; return [[big * cos(a), big * sin(a)], [big * cos(b), big * sin(b)], [small * cos(b), small * sin(b)], [small * cos(a), small * sin(a)]]; });
      const flower = (n, far, near) => Array.from({ length: 120 }, (_, i) => { const a = i * 3, r = near + (far - near) * Math.pow(0.5 + 0.5 * Math.cos(n * a * DEG), 0.7); return [r * cos(a - 90), r * sin(a - 90)]; });
      const oblong = (w, h) => ({ shapes: [box(w, h)], seats: (n, P) => { const ends = P.ends && n > 4 ? (n % 2 ? 1 : 2) : 0, side = n - ends; return onSides(box(w, h), [Math.ceil(side / 2), ends > 0 ? 1 : 0, Math.floor(side / 2), ends > 1 ? 1 : 0]); } });
      const squareOf = s => ({ shapes: [box(s, s)], seats: n => onSides(box(s, s), [0, 1, 2, 3].map(i => Math.floor(n / 4) + ([0, 2, 1, 3].indexOf(i) < n % 4 ? 1 : 0))) }), roundOf = r => ({ shapes: [arc(r, 0, 354, 59)], seats: n => onRing(r, n) }), pod = (n, big, small) => ({ shapes: wedge(n, big, small), seats: m => wedge(n, big, small).filter((q, i) => m >= n || i < m).map(q => onEdge(q[0], q[1], 1)[0]), part: true });
      // name, seats at first, fewest, most, shapes, seats(n, P), mid: where the label goes, top: the names go on the desk itself, lead: the teacher's place
      const KINDS = {
        single: ['Single desk', 1, 1, 1, { shapes: [box(24, 18)], seats: () => [[0, 0, 0, 0]], top: true }],
        double: ['Two-student desk', 2, 2, 2, { shapes: [box(48, 20)], seats: () => [[-12, 0, 0, 0], [12, 0, 0, 0]], top: true, cut: [[0, -10, 0, 10]] }],
        doubleface: ['Two-student desks, face to face', 4, 4, 4, { shapes: [box(48, 20, 0, -10), box(48, 20, 0, 10)], seats: () => [[-12, -10, 0, 0], [12, -10, 0, 0], [-12, 10, 0, 0], [12, 10, 0, 0]], top: true, cut: [[0, -20, 0, 20]] }],
        hexdesks: ['Six angled desks in a hexagon', 6, 3, 6, pod(6, 36, 9)],
        octdesks: ['Eight angled desks in an octagon', 8, 4, 8, pod(8, 42, 14)],
        square: ['Square table, small', 4, 1, 8, squareOf(36)],
        squarelarge: ['Square table, large', 8, 1, 8, squareOf(48)],
        rect: ['Rectangle table', 6, 1, 10, oblong(60, 30)],
        library: ['Library table', 8, 1, 10, oblong(72, 36)],
        hexagon: ['Hexagon table', 6, 1, 6, { shapes: [ngon(24, 6)], seats: n => onSides(ngon(24, 6), Array(6).fill(1)).slice(0, n) }],
        octagon: ['Octagon table', 8, 1, 8, { shapes: [ngon(26, 8, 22.5)], seats: n => onSides(ngon(26, 8, 22.5), Array(8).fill(1)).slice(0, n) }],
        bench: ['Science bench or computer table', 3, 1, 8, { shapes: [box(72, 24)], seats: n => onSides(box(72, 24), [Math.max(0, n - 4), 0, Math.min(4, n), 0]) }],
        trap: ['Trapezoid table', 5, 1, 5, { shapes: [TRAP], seats: n => { const long = Math.min(3, Math.ceil(n * 0.6)); return onSides(TRAP, [long, 0, n - long, 0]); } }],
        trap2: ['Two trapezoids, long sides together', 6, 6, 6, { shapes: [turned(TRAP, 180, 0, -13), turned(TRAP, 0, 0, 13)], seats: () => turned(onSides(TRAP, [0, 1, 1, 1]), 180, 0, -13).concat(turned(onSides(TRAP, [0, 1, 1, 1]), 0, 0, 13)) }],
        trap6: ['Six trapezoids in a large hexagon', 12, 6, 30, { shapes: [0, 1, 2, 3, 4, 5].map(i => turned(TRAP, i * 60, RING * sin(i * 60), -RING * cos(i * 60))), seats: n => { const each = Math.round(n / 6), out = Math.min(3, each >= 3 ? Math.ceil(each * 0.6) : each), one = onSides(TRAP, [out, 0, Math.max(0, each - out), 0]); return [].concat(...[0, 1, 2, 3, 4, 5].map(i => turned(one, i * 60, RING * sin(i * 60), -RING * cos(i * 60)))); } }],
        round42: ['Round table, 42 in', 4, 1, 6, roundOf(21)],
        round48: ['Round table, 48 in', 6, 1, 8, roundOf(24)],
        round60: ['Round table, 60 in', 8, 1, 10, roundOf(30)],
        rainbow: ['Rainbow table', 3, 1, 5, { shapes: [arc(36, 180, 360).concat(arc(15, 360, 180))], seats: n => onRing(36, n, 180, 180), mid: [0, -25.5], lead: [0, -3] }],
        halfmoon: ['Half-moon table', 3, 1, 7, { shapes: [arc(24, 180, 360)], seats: n => { const flat = Math.max(0, n - 5); return onRing(24, n - flat, 180, 180).concat(onEdge([24, 0], [-24, 0], flat)); }, mid: [0, -10] }],
        kidney: ['Kidney table', 6, 1, 7, { shapes: [arc(36, 180, 360).concat(arc(12, 0, 180, 20, 24, 0), arc(12, 360, 180), arc(12, 0, 180, 20, -24, 0))], seats: n => onRing(36, n, 172, 196), mid: [0, -24], lead: [0, 6] }],
        horseshoe: ['Horseshoe table', 8, 1, 9, { shapes: [arc(30, 180, 360, 40, 0, -18).concat([[30, 18], [12, 18]], arc(12, 360, 180, 30, 0, -18), [[-12, 18], [-30, 18]])], seats: n => { const leg = n > 7 ? 2 : n > 5 ? 1 : 0; return onEdge([-30, 18], [-30, -18], leg).concat(onRing(30, n - leg * 2, 180, 180, 0, -18), onEdge([30, -18], [30, 18], leg)); }, mid: [0, -39], lead: [0, 8] }],
        clover: ['Clover table', 4, 1, 4, { shapes: [flower(4, 25, 16)], seats: n => onRing(25, n > 2 ? 4 : n).slice(0, n) }],
        flower: ['Flower table', 6, 1, 6, { shapes: [flower(6, 30, 23)], seats: n => onRing(30, 6).slice(0, n) }],
      };
      const LINES = [1, 2, 3, 4, 5], tables = P => P.layout === 'tables', kindOpts = first => (first ? [] : [['none', 'None']]).concat(Object.keys(KINDS).map(k => [k, KINDS[k][0]]));
      const COLOURS = [['Red', '#f6c5bf'], ['Blue', '#c3dbf4'], ['Green', '#c8e6c4'], ['Yellow', '#fbedb2'], ['Orange', '#fbd5b0'], ['Purple', '#dccbee'], ['Pink', '#f8d0df'], ['Brown', '#e2d0bd'], ['Grey', '#dde1e6'], ['White', '#ffffff']];
      const PARAMS = [].concat(...LINES.map(i => {
        const used = P => tables(P) && P['t' + i] !== 'none';
        return [Object.assign(pSel('t' + i, ['Tables', 'Second kind', 'Third kind', 'Fourth kind', 'Fifth kind'][i - 1], i === 1 ? 'round48' : 'none', kindOpts(i === 1)), { show: tables, rebuild: true }),
          Object.assign(pInt('n' + i, 'How many', i === 1 ? 6 : 1, 1, 40), { show: used }), Object.assign(pInt('s' + i, 'Seats at each (0 = the usual number)', i === 1 ? 4 : 0, 0, 30), { show: used }), Object.assign(pSel('r' + i, 'Turned', '0', [['0', '0°'], ['30', '30°'], ['45', '45°'], ['60', '60°'], ['90', '90°'], ['180', '180°']]), { show: used })];
      }), [Object.assign(pBool('ends', 'Seats at the ends of long tables', true), { show: tables }), Object.assign(pBool('lead', 'Teacher’s place at rainbow, kidney and horseshoe tables', true), { show: tables }),
        Object.assign(pSel('tLabel', 'Table labels', 'number', [['none', 'None'], ['number', 'Numbers'], ['colour', 'Colours'], ['own', 'My own names']]), { show: tables, rebuild: true }), Object.assign(pText('tNames', 'Table names, separated by commas', 'Table 1, Table 2, Table 3'), { show: P => tables(P) && P.tLabel === 'own' })]);

      function listOfTables(P) {
        const out = []; LINES.forEach(i => { const K = KINDS[P['t' + i]]; if (!K) return; const n = P['s' + i] ? Math.max(K[2], Math.min(K[3], P['s' + i])) : K[1], turn = +P['r' + i] || 0, D = K[4]; for (let q = 0; q < P['n' + i]; q++) out.push({ D, shapes: D.shapes.filter((s, j) => !D.part || j < n).map(s => turned(s, turn)), seats: turned(D.seats(n, P), turn), mid: turned([D.mid || [0, 0]], turn)[0], lead: D.lead && P.lead ? turned([D.lead], turn)[0] : null, cut: (D.cut || []).map(c => [].concat(...turned([[c[0], c[1]], [c[2], c[3]]], turn))) }); }); return out;
      }
      const inside = (p, poly) => { let on = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) on = !on; } return on; };
      // one table at k mm to the inch with name places tw × th: its box and the middle of every place, or null where two places would touch
      function plan(T, k, tw, th) {
        const at = T.seats.map(s => { if (T.D.top) return [s[0] * k, s[1] * k]; const far = Math.min(Math.abs(s[2]) > 1e-6 ? tw / 2 / Math.abs(s[2]) : 1e9, Math.abs(s[3]) > 1e-6 ? th / 2 / Math.abs(s[3]) : 1e9), round = Math.abs(s[2]) * tw / 2 + Math.abs(s[3]) * th / 2, d = Math.max(far, round * 0.92) + 0.7; return [s[0] * k + s[2] * d, s[1] * k + s[3] * d]; });
        let fits = true; for (let i = 0; i < at.length && fits; i++) { for (let j = 0; j < i; j++) if (Math.abs(at[i][0] - at[j][0]) < tw + 0.4 && Math.abs(at[i][1] - at[j][1]) < th + 0.4) { fits = false; break; } if (T.D.top && ![[-1, -1], [1, -1], [1, 1], [-1, 1]].every(c => T.shapes.some(s => inside([(at[i][0] + c[0] * tw / 2) / k, (at[i][1] + c[1] * th / 2) / k], s)))) fits = false; if (!T.D.top && T.shapes.some(s => inside([at[i][0] / k, at[i][1] / k], s))) fits = false; }
        const xs = [].concat(...T.shapes.map(s => s.map(p => p[0] * k)), ...(T.D.top ? [] : at.map(p => [p[0] - tw / 2, p[0] + tw / 2]))), ys = [].concat(...T.shapes.map(s => s.map(p => p[1] * k)), ...(T.D.top ? [] : at.map(p => [p[1] - th / 2, p[1] + th / 2])));
        return { at, fits, x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
      }
      // rows of tables from the front to the back; the largest scale at which all of them fit in w × h
      function arrange(list, w, h, tw, th) {
        let best = null;
        for (const aisle of [36, 24, 12, 5]) { for (let k = 1.15; k > 0.1; k *= 0.965) {
          const plans = new Map(), key = T => JSON.stringify([T.shapes[0][0], T.shapes.length, T.seats]), parts = list.map(T => { const q = key(T); if (!plans.has(q)) plans.set(q, plan(T, k, tw, th)); return plans.get(q); }); if (parts.some(p => !p.fits)) break; if (parts.some(p => p.w > w || p.h > h)) continue;
          const gap = Math.max(2, aisle * k), rows = [[]]; let used = 0; parts.forEach((p, i) => { if (used && used + gap + p.w > w) { rows.push([]); used = 0; } rows[rows.length - 1].push(i); used += (used ? gap : 0) + p.w; });
          // even rows: where the same tables fit in as many rows with fewer in each, they are spread out
          if (new Set(parts).size === 1 && rows.length > 1) { const each = Math.ceil(list.length / rows.length); rows.length = 0; for (let i = 0; i < list.length; i += each) rows.push(parts.map((p, j) => j).slice(i, i + each)); }
          const tall = rows.map(r => Math.max(...r.map(i => parts[i].h))), sum = tall.reduce((t, v) => t + v, 0); if (sum + gap * (rows.length - 1) > h) continue;
          const free = Math.min((h - sum) / rows.length, gap * 2.2), spots = []; let y = (h - sum - free * (rows.length - 1)) / 2; if (rows.length < 3) y = Math.min(y, free);
          rows.forEach((r, q) => { const wide = r.reduce((t, i) => t + parts[i].w, 0), space = r.length > 1 ? Math.min((w - wide) / (r.length - 1), gap * 2.2) : 0; let x = (w - wide - space * (r.length - 1)) / 2; r.forEach(i => { const p = parts[i]; spots[i] = [x - p.x, y + (tall[q] - p.h) / 2 - p.y]; x += p.w + space; }); y += tall[q] + free; });
          best = { k, parts, spots, aisle }; break;
        } if (best) break; }
        return best;
      }
      function draw(g, P, R, all, names) { // names: in the order of the seats; returns what the line under the sheet says
        const list = listOfTables(P), seats = list.reduce((t, T) => t + T.seats.length, 0), given = names.slice(0, seats), short = s => { const q = String(s).split(' '); return q.length > 1 ? q[0] + ' ' + q[q.length - 1][0] + '.' : s; }, first = s => String(s).split(' ')[0];
        const wide = (words, z) => Math.max(8, ...words.map(s => pdfTextWidth(s) * z / 1000 + 1.6)), tries = [], area = Object.assign({}, R); let made = null, words = given, z = 3.2, key = false;
        if (given.length) [given, given.map(short), given.map(first)].forEach((w, i) => { if (i < 2 || new Set(w).size === w.length) [3.9, 3.5, 3.1, 2.8, 2.5].forEach(s => tries.push([w, s, wide(w, s), s * 1.45])); }); else [[24, 7], [20, 6], [16, 5.5], [13, 5], [10, 4.5], [8, 4]].forEach(q => tries.push([[], 3, q[0], q[1]]));
        for (const t of tries) { made = arrange(list, area.w, area.h, t[2], t[3]); if (made) { [words, z] = t; made.tw = t[2]; made.th = t[3]; break; } }
        if (!made) { // numbers at the seats and a list of names beside the plan
          key = given.length > 0; words = given.map((s, i) => String(i + 1)); const per = Math.floor((R.h - 2) / 4), cols = Math.ceil(given.length / per), cw = Math.min(46, Math.max(18, ...given.map((s, i) => pdfTextWidth(i + 1 + '. ' + s) * 2.8 / 1000 + 3))); if (key) area.w -= cols * cw + 3;
          for (const s of [3, 2.5, 2, 1.5]) { made = arrange(list, area.w, area.h, s * 1.7 + 0.4, s * 1.4); if (made) { z = s; made.tw = s * 1.7 + 0.4; made.th = s * 1.4; break; } }
          if (key) given.forEach((s, i) => g.text(i + 1 + '. ' + s, R.x + R.w - cols * cw + Math.floor(i / per) * cw, R.y + 3.5 + (i % per) * 4, { size: Math.min(2.8, 2.8 * (cw - 2) / (pdfTextWidth(i + 1 + '. ' + s) * 2.8 / 1000)), c: P.textCol, free: true }));
        }
        if (!made) { const s = 'These tables do not fit on the page. Choose fewer tables or larger paper.'; g.text(s, R.x + R.w / 2, R.y + R.h / 2, { size: 4, align: 'center', c: P.textCol }); return s; }
        const o = { c: P.ink2, w: 0.35 }, own = String(P.tNames || '').split(',').map(s => s.trim()).filter(Boolean); let seat = 0;
        g.layer('Desks', () => list.forEach((T, i) => {
          const [x, y] = made.spots[i], X = area.x + x, Y = area.y + y, k = made.k, paint = P.tLabel === 'colour' ? COLOURS[i % COLOURS.length] : null, at = made.parts[i].at;
          T.shapes.forEach(s => g.poly(s.map(p => [X + p[0] * k, Y + p[1] * k]), o, true, paint ? paint[1] : T.D.top ? '#ffffff' : '#eef2f7')); if (T.cut.length) g.lines(T.cut.map(c => [X + c[0] * k, Y + c[1] * k, X + c[2] * k, Y + c[3] * k]), { c: P.ink, w: 0.2, dash: [1.2, 1] });
          if (T.lead) g.circle(X + T.lead[0] * k, Y + T.lead[1] * k, 5 * k, o, '#d5dbe4');
          at.forEach(q => { const s = words[seat++], cx = X + q[0], cy = Y + q[1]; if (!T.D.top) g.poly(KIT.round(cx - made.tw / 2, cy - made.th / 2, made.tw, made.th, Math.min(1.2, made.th * 0.3)), { c: P.ink, w: 0.22 }, true, '#ffffff'); if (s) g.text(s, cx, cy, { size: z, align: 'center', base: 'middle', c: P.textCol, free: true }); });
          const label = P.tLabel === 'number' ? String(i + 1) : paint ? TX(paint[0]) : P.tLabel === 'own' ? own[i] || '' : ''; if (!label) return;
          if (T.D.top) { const s = T.shapes[0], px = Math.min(...s.map(p => p[0])), py = Math.min(...s.map(p => p[1])), most = Math.min(2.2, 4 * k); g.text(label, X + px * k + 0.8, Y + py * k + most, { size: most, c: P.ink2, free: true }); return; }
          const band = T.D.lead ? 17 : T.D.mid ? 26 : T.shapes.length === 6 && T.D.shapes[0] === T.shapes[0] ? 40 : 28, big = Math.min(P.tLabel === 'number' ? 7 : 5, band * k * 0.6, 5 * band * k * 0.85 / Math.max(0.1, pdfTextWidth(label) * 5 / 1000)); g.text(label, X + T.mid[0] * k, Y + T.mid[1] * k, { size: big, bold: true, align: 'center', base: 'middle', c: P.ink2, free: true });
        }));
        const extra = names.length - seats, say = [all ? TX('{1} seats at {2} tables for {3} students.', seats, list.length, all) : TX('{1} seats at {2} tables.', seats, list.length)]; if (extra > 0) say.push(TX('{1} names did not fit, so add seats.', extra)); if (key) say.push(TX('The names are in the list beside the plan.')); if (list.some(T => T.lead)) say.push(TX('The grey circle is the teacher’s place.')); return say.join(' ');
      }
      return { PARAMS, draw, KINDS };
    })();
