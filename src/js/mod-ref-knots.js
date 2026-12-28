    // V10.1, reference sheet 34 of 50: knots and what each is for. Pages opened on 2026-12-22: animatedknots.com (square knot, bowline, clove hitch, sheet bend, figure 8 knot, two half hitches), en.wikipedia.org (Taut-line hitch, Reef knot, Overhand knot, Bowline); Google image searches compared for the bowline (Rope Rescue Training, 101Knots), sheet bend, taut-line hitch, two half hitches, clove hitch, figure-eight knot and reef/granny knot (101Knots, Animated Knots, NetKnots, WASBC, Wikipedia, shoeknots). Drawings made again on 2026-12-23 and compared crossing by crossing with still pictures on commons.wikimedia.org: Standard bowline vs cowboy bowline, Bowline tying; Sheet bend, Sheet Bend ABoK 1431 (US Coast Guard), EB1911 Sheet Bend; TautlineHitch ABoK 1800 (the form drawn here; Wikipedia numbers it 1856; not 1799, where the second turn crosses over the first); Knot 2 half hitches, Hitch-two half ABoK 1710; Figure 8 knot, EB1911 Figure-of-Eight; Webeleinenstek3, Knot clove; Reef knot, Platteknoop, Square knot 3787
    (() => {
      // ---- a rope drawn in black lines: points [x, y, z] (y down, z up out of the page), smoothed; where two parts cross, the higher z lies on top ----
      // i18n-skip-start
      const INKR = '#1a1a1a';
      const smooth = (P, n) => {
        const p = [P[0]].concat(P, [P[P.length - 1]]), out = [];
        for (let i = 1; i < p.length - 2; i++) {
          const a = p[i - 1], b = p[i], c = p[i + 1], d = p[i + 2];
          for (let s = 0; s < n; s++) { const t = s / n, t2 = t * t, t3 = t2 * t; out.push([0, 1, 2].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3))); }
        }
        out.push(P[P.length - 1]); return out;
      };
      const meet = (a, b, c, d) => {
        const r = [b[0] - a[0], b[1] - a[1]], q = [d[0] - c[0], d[1] - c[1]], den = r[0] * q[1] - r[1] * q[0];
        if (Math.abs(den) < 1e-9) return null;
        const t = ((c[0] - a[0]) * q[1] - (c[1] - a[1]) * q[0]) / den, u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den;
        return t >= 0 && t < 1 && u >= 0 && u < 1 ? [t, u] : null;
      };
      // ropes: [{ p: points, w: thickness, fill }]; o.stick: [x0, y0, x1, y1] a stick drawn in front of the parts with z < 0
      const ropeArt = (ropes, o) => (x, y, wide, tall) => {
        o = o || {};
        const R = ropes.map(r => ({ w: r.w || 2.4, fill: r.fill || '#fff', s: smooth(r.p, 10) }));
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        R.forEach(r => r.s.forEach(q => { x0 = Math.min(x0, q[0] - r.w); x1 = Math.max(x1, q[0] + r.w); y0 = Math.min(y0, q[1] - r.w); y1 = Math.max(y1, q[1] + r.w); }));
        if (o.stick) { y0 = Math.min(y0, o.stick[1]); y1 = Math.max(y1, o.stick[3]); }
        (o.words || []).forEach(one => { y0 = Math.min(y0, one[2] - 3); y1 = Math.max(y1, one[2] + 1); });
        const k = Math.min(wide / (x1 - x0), tall / (y1 - y0)), dx = x + (wide - (x1 - x0) * k) / 2 - x0 * k, dy = y + (tall - (y1 - y0) * k) / 2 - y0 * k;
        const X = v => (v * k + dx).toFixed(2), Y = v => (v * k + dy).toFixed(2);
        const run = (r, list, round) => { const d = 'M' + list.map(q => X(q[0]) + ' ' + Y(q[1])).join('L'), W = r.w * k; return `<path d="${d}" fill="none" stroke="${INKR}" stroke-width="${W.toFixed(2)}" stroke-linejoin="round" stroke-linecap="butt"/><path d="${d}" fill="none" stroke="${r.fill}" stroke-width="${Math.max(0.2, W - 0.7).toFixed(2)}" stroke-linejoin="round" stroke-linecap="${round ? 'round' : 'butt'}"/>`; };
        const cap = (r, a, b) => { const ux = b[0] - a[0], uy = b[1] - a[1], m = Math.hypot(ux, uy) || 1, h = r.w / 2; return `<line x1="${X(b[0] - uy / m * h)}" y1="${Y(b[1] + ux / m * h)}" x2="${X(b[0] + uy / m * h)}" y2="${Y(b[1] - ux / m * h)}" stroke="${INKR}" stroke-width="0.35" stroke-linecap="butt"/>`; };
        const cross = [], met = R.map(() => []);
        R.forEach((r, i) => R.forEach((t, j) => {
          if (j < i) return;
          for (let a = 0; a < r.s.length - 1; a++) for (let b = (i === j ? a + 4 : 0); b < t.s.length - 1; b++) {
            const m = meet(r.s[a], r.s[a + 1], t.s[b], t.s[b + 1]); if (!m) continue;
            const za = r.s[a][2] + (r.s[a + 1][2] - r.s[a][2]) * m[0], zb = t.s[b][2] + (t.s[b + 1][2] - t.s[b][2]) * m[1];
            met[i].push(a); met[j].push(b); cross.push(za >= zb ? { r, at: a, z: za, near: met[i] } : { r: t, at: b, z: zb, near: met[j] });
          }
        }));
        // behind the rail when z is clearly below 0; the pieces overlap a little, so that no seam shows
        const BACK = -0.4, pieces = (r, front) => { const out = [], s = r.s, is = i => (s[i][2] >= BACK) === front; for (let i = 0; i < s.length; i++) { if (!is(i)) continue; const from = i; while (i + 1 < s.length && is(i + 1)) i++; out.push(s.slice(Math.max(0, from - 2), i + 3)); } return out.filter(list => list.length > 1); };
        let svg = '';
        if (o.stick) {
          R.forEach(r => pieces(r, false).forEach(list => { svg += run(r, list, true); }));
          const [a, b, c, d] = o.stick; svg += `<rect x="${X(a)}" y="${Y(b)}" width="${((c - a) * k).toFixed(2)}" height="${((d - b) * k).toFixed(2)}" fill="#eee5d3" stroke="${INKR}" stroke-width="0.4"/>`;
          R.forEach(r => pieces(r, true).forEach(list => { svg += run(r, list, true); }));
        } else R.forEach(r => { svg += run(r, r.s); });
        cross.filter(c => !o.stick || c.z >= BACK).sort((p, q) => p.z - q.z).forEach(c => {
          const s = c.r.s, far = c.r.w * 2.2, gone = idx => Math.hypot(s[idx][0] - s[c.at][0], s[idx][1] - s[c.at][1]) >= far;
          // the upper rope is drawn once more over the crossing, but never past the middle of the way to its next crossing
          const low = Math.max(0, ...c.near.filter(n => n < c.at).map(n => (n + c.at) / 2)), high = Math.min(s.length - 1, ...c.near.filter(n => n > c.at).map(n => (n + c.at) / 2 + 1));
          let lo = c.at, hi = c.at + 1;
          while (lo > low && !gone(lo)) lo--;
          while (hi < high && !gone(hi)) hi++;
          svg += run(c.r, s.slice(lo, hi + 1), true);
        });
        R.forEach(r => { svg += cap(r, r.s[1], r.s[0]) + cap(r, r.s[r.s.length - 2], r.s[r.s.length - 1]); });
        (o.words || []).forEach(([s, wx, wy, anchor]) => { svg += o.say(s, +X(wx), +Y(wy), o.size || 3.4, 600, anchor || 'middle'); });
        return svg;
      };
      // i18n-skip-end

      // ---- the knots, drawn loose so that every crossing shows ----
      // overhand knot: over and under take turns, six times
      const OVERHAND = [[-56, -28, 0.3], [-40, -28, 0.3], [-25, -25, 0.3], [-15, -14, 0], [0, 9, 1], [14, 20, 0.5], [28, 15, 0.5], [29, 0, 0.3], [15, -12.4, 0], [0, -16, 0.5], [-14, -12.4, 1], [-29, 0, 0.5], [-28, 15, 0.5], [-14, 20, 0.3], [0.2, 8.7, 0], [15, -14, 1], [25, -25, 0.6], [40, -28, 0.3], [56, -28, 0.3]];
      // figure-eight: standing part from the left, end out at the right; over and under take turns, eight times
      const EIGHT = [[-66, 0, 0.5], [-53, 0, 0.5], [-40, 0, 1], [-20, -3, 0.5], [0, 0, 0], [16, 12, 0.3], [32, 16, 0.5], [44, 1, 1], [35, -16, 0.5], [21, -16, 0.2], [11, -10, 0], [0.2, 0.2, 1], [-16, 13, 0.5], [-32, 16, 0.3],
        [-40, 0.3, 0], [-32, -17, 0.5], [-16, -21, 0.5], [0, -18, 0.5], [11.4, -10.4, 1], [26, -1, 0.5], [44, 1.3, 0], [57, 1, 0.5], [70, 1, 0.5]];
      // square knot: two bights through each other, both short ends on the upper side
      const REEF = (() => {
        const one = [[-50, -8, 1], [-38, -8, 1], [-28, -8, 1], [-14, -10, 0.5], [0, -14, 0], [14, -20, 0.5], [25, -17, 0.8], [29, -8, 1], [29.6, 0, 1], [29, 8, 1], [25, 17, 0.8], [14, 20, 0.5], [0, 14, 0], [-14, 10, 0.5], [-28, 8, 1], [-46, 8, 1], [-72, 8, 1]];
        return [one, one.map(([x, y, z]) => [-x, y + 0.01, 1 - z])];
      })();
      // clove hitch on a rail: the rope goes up in front, down behind, slants across the front over itself, down behind again, and up under the slant
      const CLOVE = (() => {
        const half = [[-8, 62, 0.8], [-8, 42, 0.8], [-8, 22, 0.8], [-8, 6, 0.8], [-8, -12, 0.8], [-9, -19.5, 0.6], [-12.5, -22.5, 0.3], [-16, -19.5, -0.5], [-17, -12, -1], [-18, 0, -1], [-19, 12, -1], [-20, 19.5, -0.5], [-23.5, 22.5, 0.3], [-27, 19.5, 1], [-26, 13, 1.4], [-14, 5.6, 1.5]];
        return half.concat([[0, 0, 1.5]], half.map(([x, y, z]) => [-x, -y, z]).reverse());
      })();
      // the small loop of the bowline and the big loop first, then the way of the working end: up through, round behind, back down
      const BOW = [[0, -86, 0], [0, -72, 0.5], [0, -57, 1], [0, -44, 0.5], [0, -31, 0], [0, -14, 0], [2, 4, 0.3], [10, 18, 0.8], [24, 23, 1], [38, 18, 1], [46, 0, 0.5], [40, -16, 0.2], [26, -22, 0], [12, -20, 0], [0.2, -13.7, 1], [-12, 0, 0.5], [-26, 28, 0], [-34, 62, 0], [-26, 94, 0], [4, 108, 0], [38, 98, 0], [52, 72, 0], [48, 46, 0]];
      const UP = [[38, 19, 0], [33, 0, 0.5], [27, -22, 1], [21, -38, 0.5]], ROUND = [[11, -53, 0], [0, -57, 0], [-11, -53, 0.2], [-14, -43, 0.5]], DOWN = [[-9, -35, 0.8], [0, -30, 1], [11, -20, 1], [18, 0, 0.5], [23, 23, 0], [26, 40, 0], [29, 56, 0]];
      const BOWLINE = BOW.concat(UP, ROUND, DOWN);
      // rope over a rail: down in front at the left, up behind at the right; drawn from the working end to the standing part
      const railed = (left, right, way, low) => way.concat([[left, 7, 1], [left, -6, 1], [left + 2.5, -10.5, 1], [(left + right) / 2, -12.5, 1], [right - 2.5, -10.5, -1], [right, -6, -1], [right, 6, -1], [right, 12, 0.5], [right, 24, 0.5], [right, low, 0.5]]);
      const hitch = (x, y) => [[x - 18, y - 6, 0.5], [x - 14, y + 4, 0], [x - 8, y + 9, 0.5], [x, y + 10, 1], [x + 7, y + 7, 0.5], [x + 7, y - 1, 0.3], [x, y - 3, 0], [x - 8, y - 1, 0.5], [x - 14.4, y + 4.4, 1], [x - 19, y + 10, 0.5]];
      const HALVES = railed(-10, 8, [].concat(hitch(8, 24), hitch(8, 52), [[-13, 74, 0.5], [-14, 84, 0.5]]).reverse(), 88);
      const TAUT = railed(-12, 10, [[-12, 28, 0], [-9, 44, 0.3], [0, 51, 0.6], [10, 52, 1], [17, 49, 0.5], [17, 43, 0.3], [10, 41, 0], [3, 39, 0.3], [3, 35, 0.6], [10, 33, 1], [17, 30, 0.5], [17, 24, 0.3], [10, 22, 0], [0, 23, 0.5], [-12.4, 28.4, 1], [-20, 36, 0.5], [-22, 50, 0.3],
        [-18, 62, 0.2], [-12, 68, 0], [-2, 73, 0.5], [10, 74, 1], [17, 71, 0.5], [17, 65, 0.3], [10, 63, 0], [0, 64, 0.5], [-12.4, 68.6, 1], [-20, 78, 0.5], [-22, 90, 0.5]].reverse(), 92);
      // sheet bend: the thick rope makes the bight, the thin rope goes up through it, round behind both parts and under itself
      const THICK = [[-66, -12, 0.5], [-34, -12, 0.5], [16, -12, 0.5], [34, -11, 0.5], [44, -6, 0.5], [47, 0, 0.5], [44, 6, 0.5], [34, 11, 0.5], [16, 12, 0.5], [-20, 12, 0.5], [-46, 12, 0.5]];
      const THIN = [[76, 1, 0], [62, 1, 0], [47, 0.2, 0], [36, -2, 0.6], [26, 0, 1], [17, 4, 1.4], [3, 12, 1], [-7, 19, 0.5], [-15, 19, 0], [-20, 12, 0], [-22, 0, 0], [-20, -12, 0], [-14, -20, 0.3], [-5, -20, 0.7], [2, -12, 1], [9, -4, 0.6], [17.2, 4.3, 0.2], [27, 12, 1], [36, 21, 0.5], [41, 34, 0.5]];
      // standing part, bight, loop and working end on one cord
      const PARTS = [[-50, 8, 0], [-30, 8, 0], [-22, 8, 0], [-16, 4, 0], [-16, -6, 0], [-10, -12, 0], [-4, -6, 0], [-4, 4, 0], [2, 8, 0], [12, 8, -1], [20, 4, 0], [22, -4, 0], [17, -9, 0], [10, -6, 0], [10, 2, 0], [12, 8, 1], [16, 13, 0], [26, 14, 0], [36, 13, 0]];

      REF11.make(1142, 'ref-knots', 'Knots and what each is for',
        'Eight everyday knots: which one to use for which job, how to tie it, and what can go wrong.',
        { web: 'drawn', group: 'home', tags: 'class', grades: '46 79 1012' },
        [['words', 'Rope words and safety'], ['stop', 'Stopper and binding knots'], ['loops', 'A loop that does not slip'], ['hitches', 'Hitches, and joining two ropes'], ['jobs', 'Which knot for which job'], ['practice', 'Practice record']],
        [],
        (K) => {
          const say = K.say, art = (ropes, o) => ropeArt(ropes, Object.assign({ say }, o || {}));
          const pic = (ropes, tall, o) => ({ pic: art(ropes, o), tall });
          const knot = (name, ropes, tall, o, lines) => [name, lines, pic(ropes, tall, o)];
          const ends = (x1, y1, a1, x2, y2, a2) => ({ words: [['Working end', x1, y1, a1], ['Standing part', x2, y2, a2]] });
          const upright = way => way.map(([x, y, z]) => [-y, x, z]);
          const step = (...way) => art([{ p: BOW.concat(...way), w: 6 }]);
          return {
            words: ['Rope words and safety',
              ['p', 'Every knot on these pages is tied with the same few moves. Learn the names of the parts of a rope first: the steps use them.'],
              ['draw', 26, art([{ p: PARTS }], { words: [['Standing part', -36, 20], ['Bight', -10, -18], ['Loop', 16, -15], ['Working end', 30, 21]] })],
              ['table', ['Word', 'What it means'], [3, 8], [
                ['Working end', 'The end you move to tie the knot.'],
                ['Standing part', 'The long part of the rope that you do not move. It takes the pull.'],
                ['Bight', 'A U-shaped bend in the rope. The rope does not cross itself.'],
                ['Loop', 'A circle in the rope, where the rope crosses itself.'],
                ['Turn round', 'The rope goes once round a post, a ring or another rope.'],
                ['Tail', 'The short piece of the working end that sticks out of a finished knot.'],
              ], { shade: true }],
              ['h', 'Five kinds of knot'],
              ['table', ['Kind', 'What it does', 'Examples here'], [3, 5, 4], [
                ['Stopper knot', 'A lump in the rope that stops it sliding out of a hole, a bead or a pulley.', 'Overhand knot, figure-eight knot'],
                ['Binding knot', 'Holds something tightly closed: a parcel, a bag, a bundle.', 'Square knot (reef knot)'],
                ['Hitch', 'Ties a rope to a post, a rail, a ring or a tree.', 'Clove hitch, two half hitches, taut-line hitch'],
                ['Bend (a joining knot)', 'Joins two ropes end to end.', 'Sheet bend'],
                ['Loop knot', 'Makes a loop at the end of a rope that stays the same size.', 'Bowline'],
              ]],
              ['warn', 'Safety: never use these knots to climb or to hold up a person, and never put a rope or cord round anyone’s neck.'],
            ],
            stop: ['Stopper and binding knots',
              ['cards', 2, [
                knot('Overhand knot', [{ p: OVERHAND, w: 4.6 }], 34, {}, ['**For:** a quick stopper at the end of a cord or thread, so that it cannot pull out of a bead or a hole.', '**Tie it:** make a loop near the end. Push the end through the loop and pull both sides.', '**Watch out:** after a hard pull it jams and can be very hard to untie.']),
                knot('Figure-eight knot', [{ p: EIGHT, w: 4.6 }], 34, {}, ['**For:** a stopper that is still easy to untie after a hard pull, for example at the end of a rope that runs through a pulley.', '**Tie it:** make a loop, take the end round behind the standing part, then push it down through the loop from the front. It looks like the number 8.', '**Watch out:** if it is not pulled tight, it can shake loose.']),
              ]],
              ['cards', 1, [
                knot('Square knot, or reef knot', REEF.map((p, i) => ({ p, w: 5.6, fill: i ? '#c9c9c9' : '#fff' })), 34, {}, ['**For:** tying something closed with the two ends of one cord: a parcel, a bag of laundry, a bandage. With a bow at the end it is the knot of a shoelace.', '**Tie it:** right over left and under, then left over right and under. Each end comes out beside its own other part.', '**Check:** if the two ends stick out on different sides, it is a granny knot, which slips. Untie it and start the second half with the other end.', '**Watch out:** never use it to join two ropes that will take a strong pull. A hard tug on one end can make it fall apart.']),
              ]],
            ],
            loops: ['A loop that does not slip',
              ['table', null, [5, 6], [[{ pic: art([{ p: BOWLINE, w: 6 }], ends(8, 74, 'middle', 6, -78, 'start')), tall: 86 }, ['**Bowline**', '**For:** a fixed loop at the end of a rope that does not tighten or slip, to drop over a post, tie to a ring, or put round a tree.', '**Watch out:** it can work loose when nothing pulls on it. Leave a long tail, and check it before each use.']]], { bold: false }],
              ['h', 'Tying a bowline'],
              ['pics', 4, 44, [[step(), '1.'], [step(UP), '2.'], [step(UP, ROUND), '3.'], [step(UP, ROUND, DOWN), '4.']]],
              ['steps', ['Make a small loop in the standing part, with the part that goes on to the working end lying on top.', 'Decide how big the big loop must be. Push the working end up through the small loop from behind.', 'Take the working end round behind the standing part.', 'Push the working end back down through the small loop, beside itself.', 'Hold the working end and its neighbour together and pull the standing part. The knot closes.']],
              ['note', 'A rhyme to remember it: the rabbit comes up out of the hole, runs round the tree, and goes back down the hole. The hole is the small loop, the tree is the standing part, the rabbit is the working end.'],
            ],
            hitches: ['Hitches, and joining two ropes',
              ['cards', 2, [
                knot('Clove hitch', [{ p: CLOVE, w: 5.6 }], 100, Object.assign({ stick: [-44, -16, 44, 16] }, ends(12, -56, 'start', -12, 60, 'end')), ['**For:** a quick hold on a post or a rail, for example to start a lashing or hold a line for a short time.', '**Tie it:** take the rope round the post. Cross over the first turn and go round again. Push the end under the crossing.', '**Watch out:** it can slip on a smooth or turning post, and it can jam. Do not trust it alone: add two half hitches round the standing part.']),
                knot('Two half hitches', [{ p: HALVES, w: 4 }], 100, Object.assign({ stick: [-32, -6, 30, 6] }, ends(-20, 95, 'middle', 14, 95, 'middle')), ['**For:** tying a rope to a ring, a rail or a pole, for example a boat to a ring, or a rope to a tree.', '**Tie it:** take the rope round the post. Take the end round the standing part and through between them: that is one half hitch. Make a second one the same way, below the first, and pull both close to the post.', '**Watch out:** both half hitches must turn the same way. Pull them snug against the post.']),
              ]],
              ['cards', 2, [
                knot('Taut-line hitch', [{ p: TAUT, w: 4 }], 100, Object.assign({ stick: [-34, -6, 32, 6] }, ends(-24, 99, 'middle', 13, 99, 'middle')), ['**For:** a loop that you can slide to tighten or loosen a line that is pulled tight, for example the guy line of a tent or a washing line.', '**Tie it:** take the rope round the peg or the post. With the end, make two turns round the standing part, working towards the peg, inside the loop. Then make one more turn round the standing part in the same direction, on the far side of the first two, and pull it snug.', '**Use it:** slide the knot along the standing part to make the line tighter or looser. When the line pulls, the knot grips and stays put.']),
                knot('Sheet bend', [{ p: upright(THICK), w: 8, fill: '#c9c9c9' }, { p: upright(THIN), w: 4.6 }], 100, {}, ['**For:** joining two ropes, even when one is thicker than the other.', '**Tie it:** make a bight in the thicker rope. Push the end of the thinner rope up through the bight, take it round behind both parts of the bight, and tuck it under itself.', '**Check:** the two tails should come out on the same side of the knot.', '**Very different sizes:** take the thin end round the bight twice before you tuck it (a double sheet bend).']),
              ]],
            ],
            jobs: ['Which knot for which job',
              ['table', ['The job', 'Knot to use', 'Why'], [5, 3, 5], [
                ['Stop a cord from pulling out of a bead or a hole', 'Overhand knot', 'Quick and small.'],
                ['Stop a rope from running out of a pulley or a hole, and still untie it later', 'Figure-eight knot', 'Easy to untie after a hard pull.'],
                ['Tie a parcel, a bag or a bandage closed', 'Square knot (reef knot)', 'Lies flat and is easy to undo.'],
                ['Tie shoelaces or a gift ribbon', 'Bow (a square knot with two loops)', 'Comes undone with a pull on one end.'],
                ['A loop to drop over a post or to tie to a ring', 'Bowline', 'The loop does not tighten, and it unties easily afterwards.'],
                ['Start a lashing, or hold a line on a rail for a short time', 'Clove hitch', 'Fast to tie and to adjust.'],
                ['Tie a rope to a ring, a rail or a tree', 'Two half hitches', 'Simple and holds well when the rope pulls.'],
                ['Tighten the line of a tent, a tarp or a washing line', 'Taut-line hitch', 'Slides to adjust, and grips when pulled.'],
                ['Join two ropes, even of different sizes', 'Sheet bend', 'Holds where a square knot would slip.'],
              ], { shade: true }],
              ['warn', 'Climbing, rescue, lifting people and towing need special knots, ropes and training. Ask a trained instructor, a climbing gym or a Scouts or Guides leader.'],
              ['small', 'To see each knot tied step by step, look on a knot website such as animatedknots.com, or in a Scouts or Guides handbook.'],
            ],
            practice: ['Practice record',
              ['fields', 2, ['Name', 'Date started']],
              ['p', 'Tick a box each time you can tie the knot without looking at the page. Ask someone to check it against the picture.'],
              ['table', ['Knot', 'I can tie it', 'Without looking', 'Eyes closed', 'Checked by'], [4, 2, 2, 2, 3], [
                ['Overhand knot', '', '', '', ''], ['Figure-eight knot', '', '', '', ''], ['Square knot (reef knot)', '', '', '', ''], ['Bowline', '', '', '', ''],
                ['Clove hitch', '', '', '', ''], ['Two half hitches', '', '', '', ''], ['Taut-line hitch', '', '', '', ''], ['Sheet bend', '', '', '', ''],
              ]],
              ['h', 'Good habits'],
              ['dots', ['Practise with a soft rope or a thick cord, at least 1 metre long. Two colours make it easier to see which part goes where.', 'Leave a tail at least as long as your hand is wide. A very short tail can pull out.', 'Pull every part of the knot snug before you use it. A loose knot can change shape and slip.', 'Check the knot against the picture before you trust it.', 'Untie knots when you have finished, and keep rope dry and clean.'], 1],
              ['h', 'Challenges'],
              ['ticks', ['Tie a bowline round a chair leg, then round a post.', 'Join a thick rope and a thin cord with a sheet bend, and test it with a gentle pull.', 'Tie a clove hitch on a broom handle, then add two half hitches.', 'Put up a tarp or a washing line with two taut-line hitches, and tighten it by sliding the knots.', 'Tie a square knot, then a granny knot, and find the difference.'], 1],
            ],
          };
        });
    })();
