    // V10.1, reference sheet 36 of 50 (1144): simple home repairs. Every page here was opened on 2026-12-22: wikiHow (Fix a Running Toilet, Unclog a Toilet, Unclog a Kitchen Sink, Unclog a Slow-Running Bathroom Sink Drain, Fix a Leaky Faucet, Find a Stud, Caulk a Bathtub, Hang a Picture, Reset a Breaker), calgary.ca (Repairing toilets), epa.gov (Fix a Leak Week; lead; asbestos; mold guide), canada.ca (Lead-based paint; Chemical safety for renovations and DIY projects), healthlinkbc.ca (Lead paint and hazards), thisoldhouse.com (patch drywall, loose hinge holes, squeaky door), bobvila.com (turn off water, patch drywall, sticking door, shower head, window screen), familyhandyman.com (sagging or sticking doors), dummies.com (main shut-off valve, patch a screen), fortisbc.com, enbridgegas.com and sdge.com (gas shut-off), leviton.com and santeecooper.com (GFCI test), ehs.washington.edu and energized.edison.com (resetting breakers), and Google image searches for the toilet tank, the trap, the tap, the valves, the breaker and the screen, several drawings compared before drawing.
    // i18n-skip-start
    const FIX_ART = (() => {
      const fix = v => +(+v).toFixed(2), DARK = '#111';
      const fit = (wideU, tallU, x, y, wide, tall) => { const s = Math.min(wide / wideU, tall / tallU); return { s, ox: x + (wide - wideU * s) / 2, oy: y + (tall - tallU * s) / 2 }; };
      const group = (f, body) => `<g transform="translate(${fix(f.ox)} ${fix(f.oy)}) scale(${f.s.toFixed(4)})" fill="none" stroke="${DARK}" stroke-width="${fix(0.38 / f.s)}" stroke-linecap="round" stroke-linejoin="round">${body}</g>`;
      const art = (wideU, tallU, body) => Object.assign((x, y, wide, tall) => group(fit(wideU, tallU, x, y, wide, tall), body), { wideU, tallU });
      const path = (d, more) => `<path d="${d}" ${more || ''}/>`;
      const rect = (x, y, w, h, r, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r || 0}" fill="${fill || '#fff'}"/>`;
      const disc = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill || '#fff'}"/>`;
      // a pipe: a thick black line with a white one inside it
      const pipe = (d, w) => path(d, `stroke-width="${w}" stroke-linecap="butt"`) + path(d, `stroke="#fff" stroke-width="${w - 1.3}" stroke-linecap="butt"`);
      const range = (from, to, step) => { const out = []; for (let v = from; v <= to + 1e-9; v += step) out.push(+v.toFixed(3)); return out; };
      const head = (x, y, deg, size) => { const turn = deg * Math.PI / 180, z = size || 3.4, one = turn + 2.6, two = turn - 2.6; return path(`M${fix(x + z * Math.cos(one))} ${fix(y + z * Math.sin(one))}L${fix(x)} ${fix(y)}L${fix(x + z * Math.cos(two))} ${fix(y + z * Math.sin(two))}`, 'stroke-width="0.9"'); };

      const tank = art(130, 112, rect(3, 5, 114, 5, 2) + path('M8 10V80Q8 84 12 84H108Q112 84 112 80V10', 'fill="#fff"')
        + path('M9 34H112V80Q112 83.5 108 83.5H12Q8.500 83.5 8.500 80Z', 'fill="#eef1f6" stroke="none"') + path('M9 34H112', 'stroke-dasharray="2.4 1.6"')
        + path('M28 102V84', 'stroke-width="4.5" stroke-linecap="butt"') + path('M28 102V84', 'stroke="#fff" stroke-width="3" stroke-linecap="butt"')
        + rect(25, 22, 6, 62) + rect(22, 14, 12, 8, 2) + rect(19, 32, 18, 11, 3) + path('M34 17Q54 8 66 18V27', 'stroke-width="1.3"')
        + rect(63, 27, 7, 53) + rect(58, 78, 38, 5, 1) + path('M70 74Q84 64 94 76Q84 80 70 76Z', 'fill="#555"')
        + path('M85 68V22', 'stroke-width="1" stroke-dasharray="1.6 1.4"') + path('M85 21L112 19', 'stroke-width="1.8"') + rect(112, 15, 4, 8, 1) + path('M118 19L122 30', 'stroke-width="2.6"')
        + path('M66 84V94H94V84', '') + path('M2 104H20') + path('M2 98V110') + rect(20, 99, 15, 9, 2) + `<ellipse cx="42" cy="103.5" rx="3" ry="5" fill="#fff"/>` + path('M35 103.5H39'));
      const TANK = [[14, 110.500, 1], [48, 60, 2, 31, 60], [48, 44, 3, 37, 39], [54, 5, 4, 54, 13], [55, 55, 5, 63, 55], [102, 68, 6, 90, 72], [96, 46, 7, 85.5, 46], [125, 38, 8, 121, 30]];

      const trap = art(118, 104, path('M10 6H78L70 24H18Z', 'fill="#fff"') + path('M4 6H84', 'stroke-width="1.6"')
        + pipe('M44 24V60A14 14 0 0 0 72 60V56Q72 44 84 44H108', 10) + rect(37, 24, 14, 4, 1) + rect(36.5, 42, 15, 7, 1.5) + rect(64.5, 56, 15, 7, 1.5) + rect(98, 36.5, 7, 15, 1.5)
        + path('M108 26V74', 'stroke-width="1.6"') + range(28, 72, 6).map(y => path(`M108 ${y}l5 -4`)).join('')
        + path('M34 84H82L77 102H39Z', 'fill="#fff"') + path('M34 84Q58 74 82 84', 'stroke-width="0.8"'));
      const TRAP = [[28, 34, 1, 39, 34], [24, 45.5, 2, 36, 45.5], [58, 60, 3, 58, 69.3], [92, 32, 4, 90, 39], [94, 94, 5, 80, 93]];

      const tap = art(70, 120, `<ellipse cx="32" cy="6" rx="8" ry="3" fill="#fff"/>` + rect(29.5, 13, 5, 2.6, 1) + path('M32 15.600V21', 'stroke-width="1.6"')
        + path('M22 38L24 25H40L42 38Q32 42 22 38Z', 'fill="#fff"') + path('M28 26L27 39M32 26V40M36 26L37 39')
        + path('M23 47L27 44H37L41 47V51L37 54H27L23 51Z', 'fill="#fff"') + path('M28 44.500V53.500M36 44.500V53.500')
        + rect(29.5, 58, 5, 9) + rect(27, 67, 10, 12) + range(69, 77, 2).map(y => path(`M27 ${y + 0.8}L37 ${y - 0.8}`)).join('') + `<ellipse cx="32" cy="82" rx="6.500" ry="2" fill="#fff" stroke-width="1.5"/>`
        + path('M26 88V91A6 2 0 0 0 38 91V88', 'fill="#555"') + `<ellipse cx="32" cy="88" rx="6" ry="2" fill="#777"/>` + rect(30, 95, 4, 1.8, 0.6) + path('M32 96.800V100', 'stroke-width="1.3"')
        + path('M14 118V110Q14 105 22 105H50Q62 105 62 114V118H54V115Q54 112 50 112V118Z', 'fill="#fff"') + `<ellipse cx="32" cy="106.500" rx="6" ry="1.800" fill="#555"/>`);
      const TAP = [[52, 6, 1, 40, 6], [52, 17, 2, 35, 15], [54, 32, 3, 41, 32], [54, 49, 4, 41, 49], [54, 66, 5, 37, 68], [54, 81, 6, 38.5, 82], [54, 92, 7, 38.5, 90], [12, 100, 8, 26, 106]];

      const ballOpen = art(90, 46, pipe('M2 30H88', 12) + rect(32, 21, 26, 18, 3) + rect(42, 13, 6, 8) + rect(41, 9, 42, 5, 2.5) + path('M8 30H24', 'stroke-width="0.9"') + head(24, 30, 0) + path('M64 30H80', 'stroke-width="0.9"') + head(80, 30, 0));
      const ballShut = art(90, 46, pipe('M2 30H88', 12) + rect(32, 21, 26, 18, 3) + `<circle cx="45" cy="30" r="5" fill="#fff"/>` + rect(42.5, 1, 5, 32, 2.5) + path('M8 30H22', 'stroke-width="0.9"') + head(22, 30, 0) + path('M28 25V35', 'stroke-width="1.6"'));
      const wheel = art(90, 46, pipe('M2 34H88', 11) + rect(33, 25, 24, 18, 3) + rect(41, 15, 8, 10, 1) + path('M45 15V8', 'stroke-width="1.8"') + `<ellipse cx="45" cy="7" rx="17" ry="4.500" fill="#fff" stroke-width="1.400"/>` + path('M28 7H62M45 2.500V11.500') + path('M66 3Q74 9 63 15', 'stroke-width="0.9"') + head(63, 15, 155));

      const breaker = at => art(70, 46, rect(6, 9, 58, 28, 3) + rect(17, 14, 36, 18, 2, '#e3e6ec') + rect(at, 13, 13, 20, 2, '#333'));
      const outlet = art(70, 60, rect(16, 2, 38, 56, 4) + rect(22, 7, 26, 46, 2) + [9, 38].map(y => path(`M30 ${y + 2}V${y + 7}M40 ${y + 1.5}V${y + 7.5}`, 'stroke-width="1.700"') + `<path d="M33 ${y + 12}A2.200 2.200 0 0 1 37 ${y + 12}Z" fill="#111"/>`).join('') + rect(27, 24, 16, 5, 1) + rect(27, 31, 16, 5, 1, '#777'));

      const wall = (x, y, w, h) => rect(x, y, w, h);
      const small = art(100, 56, wall(4, 3, 92, 50) + disc(30, 28, 1.5, '#111') + path('M42 40L58 24L70 36L54 52Z', 'fill="#fff"') + path('M64 30L88 8', 'stroke-width="5"') + path('M64 30L88 8', 'stroke="#fff" stroke-width="3.6"') + path('M33 22Q44 16 50 22', 'stroke-width="0.8"') + `<ellipse cx="50" cy="32" rx="7" ry="4" fill="#ccd1da"/>`);
      const mesh = art(100, 56, wall(4, 3, 92, 50) + path('M44 26L48 21L54 22L58 27L55 33L48 35Z', 'fill="#555"') + rect(32, 10, 37, 36, 0, 'none') + range(35.7, 66, 3.7).map(x => path(`M${x} 10V46`, 'stroke-width="0.35"')).join('') + range(13.6, 44, 3.6).map(y => path(`M32 ${fix(y)}H69`, 'stroke-width="0.35"')).join(''));
      const board = art(100, 56, wall(4, 3, 92, 50) + rect(26, 9, 48, 38, 0, '#ccd1da') + rect(30, 3.500, 9, 49, 0) + rect(61, 3.500, 9, 49, 0) + path('M26 9H74V47H26Z', 'stroke-width="1"') + [[34.5, 14], [34.5, 28], [34.5, 42], [65.5, 14], [65.5, 28], [65.5, 42]].map(([x, y]) => disc(x, y, 1.4) + path(`M${x - 0.9} ${y}H${x + 0.9}`)).join(''));

      // studs behind a wall: 60 units between two middles
      const studs = f => group(f, rect(4, 4, 172, 40) + [20, 80, 140].map(x => rect(x, 4, 8, 40, 0, '#d9dde5')).join('') + path('M4 39H176', '') + path('M24 52H84', 'stroke-width="0.9"') + head(24, 52, 180) + head(84, 52, 0) + path('M24 46V56M84 46V56') + disc(84, 18, 1.6, '#111') + rect(100, 23, 9, 12, 1) + path('M103 26V28M106 26V28'));

      const seam = art(110, 62, path('M12 4V50H104', 'stroke-width="1.800"') + range(8, 48, 7).map(y => path(`M12 ${y}L6 ${y + 5}`)).join('') + range(18, 100, 9).map(x => path(`M${x} 50L${x - 5} 56`)).join('')
        + path('M12 36Q13 49 26 50H12Z', 'fill="#888"') + path('M20.500 41.500L30 26L36 32Z', 'fill="#fff"') + `<g transform="rotate(-45 32 30)">${rect(32, 24, 26, 12, 1)}${rect(58, 27, 5, 6, 0)}</g>`);
      const scrape = art(110, 62, path('M12 4V50H104', 'stroke-width="1.800"') + range(8, 48, 7).map(y => path(`M12 ${y}L6 ${y + 5}`)).join('') + range(18, 100, 9).map(x => path(`M${x} 50L${x - 5} 56`)).join('')
        + path('M12 34Q20 34 18 40Q26 40 26 46Q31 46 30 50H12Z', 'fill="#888"') + path('M31 49L52 37L56 43L33 50Z', 'fill="#fff"') + path('M52 35L58 45L88 28L82 18Z', 'fill="#fff"') + path('M44 26Q40 14 28 16', 'stroke-width="0.9"') + head(28, 16, 170));

      const pin = art(80, 60, rect(6, 12, 30, 44, 1) + rect(44, 12, 30, 44, 1) + [[13, 20], [28, 27], [13, 34], [28, 41], [13, 48], [52, 20], [67, 27], [52, 34], [67, 41], [52, 48]].map(([x, y]) => disc(x, y, 2.2) + path(`M${x - 1.400} ${y}H${x + 1.400}`)).join('')
        + path('M40 12V2', 'stroke-width="3.600" stroke-linecap="butt"') + rect(36, 0.5, 8, 2.5, 1, '#333') + [12, 20.800, 29.600, 38.400, 47.200].map(y => rect(35.5, y, 9, 8.800, 1)).join('') + path('M55 5Q49 5 45.500 8', 'stroke-width="0.8"') + `<path d="M58 1Q62 6 58 8Q54 6 58 1Z" fill="#555"/>`);
      const picks = art(80, 60, rect(4, 4, 72, 52, 0) + range(12, 50, 9).map(y => path(`M4 ${y}Q40 ${y + 4} 76 ${y - 1}`, 'stroke-width="0.3"')).join('') + disc(34, 34, 7, '#444') + [[31, 32], [35, 31], [33, 36], [37, 35]].map(([x, y], i) => path(`M${x} ${y}L${x + 22 + i * 4} ${y - 19 + i * 3}`, 'stroke-width="2.800"') + path(`M${x} ${y}L${x + 22 + i * 4} ${y - 19 + i * 3}`, 'stroke="#fff" stroke-width="1.600"')).join(''));
      const rub = art(80, 60, rect(14, 2, 52, 56, 0, '#d9dde5') + `<g transform="rotate(3 40 32)">${rect(19, 7, 42, 51, 0)}${disc(56, 34, 2)}</g>` + rect(15, 12, 4, 7, 0) + rect(15, 44, 4, 7, 0) + path('M70 4L64 8', 'stroke-width="1"') + head(64, 8, 146) + path('M8 15.500H13', 'stroke-width="1"') + head(13, 15.500, 0));

      // the frame of a screen, cut through: net pressed into the groove by the round cord
      const spline = art(110, 60, path('M10 52V22H40V42H58V22H96V52Z', 'fill="#d9dde5"') + path('M2 20H38Q42 20 42 26V38Q42 40.500 46 40.500H52Q56 40.500 56 38V14', 'stroke-width="1.100" stroke-dasharray="2.200 1.200"') + disc(49, 32.500, 6.400, '#333') + disc(49, 13, 11) + disc(49, 13, 1.800) + path('M49 13L70 2', 'stroke-width="3.600"') + path('M49 13L70 2', 'stroke="#fff" stroke-width="2.200"'));
      const SPLINE = [[8, 10, 1, 14, 19], [78, 34, 2, 55.5, 33], [84, 10, 3, 60, 11], [104, 44, 4, 96, 44]];

      return { fit, tank, TANK, trap, TRAP, tap, TAP, ballOpen, ballShut, wheel, on: breaker(17), tripped: breaker(28), off: breaker(40), outlet, small, mesh, board, studs, seam, scrape, pin, picks, rub, spline, SPLINE };
    })();
    // i18n-skip-end

    REF11.make(1144, 'ref-home-repairs', 'Simple home repairs',
      'Shutting off water, power and gas; toilets, drains and taps; holes in walls; doors and screens; breakers and outlets; and when to call somebody.',
      { web: 'drawn', group: 'home', tags: 'home', grades: '79 1012' },
      [['start', 'Before you start'], ['water', 'Toilets, drains and taps'], ['walls', 'Walls, doors and screens'], ['power', 'Breakers and outlets'], ['record', 'Tools and repair record', false]],
      [pSel('country', 'Safety rules for', 'canada', [['canada', 'Canada'], ['states', 'United States']])],
      (K, get) => {
        const ART = FIX_ART, canada = get('country') === 'canada', large = get('printSize') === 'large';
        // a drawing with numbers on it at the left, and what each number is at the right
        const keyed = (picture, marks, words, share) => (x, y, wide, tall) => {
          const left = wide * share, f = ART.fit(picture.wideU, picture.tallU, x, y, left - 4, tall), room = wide - left - 9, needs = z => words.reduce((t, s) => t + K.flow(s, 0, 0, room, z, 400, 1.3).rows * z * 1.3 + 1, 0);
          let size = large ? 5 : get('printSize') === 'small' ? 3.7 : 4.2; while (size > 3.1 && needs(size) > tall) size -= 0.1;
          const spot = (cx, cy, n) => `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="2.7" fill="#fff" stroke="#111" stroke-width=".35"/>` + K.say(String(n), cx, cy + 1.25, 3.5, 700, 'middle');
          const drawn = marks.map(([ux, uy, n, tx, ty]) => { const cx = f.ox + ux * f.s, cy = f.oy + uy * f.s; return (tx == null ? '' : `<line x1="${cx.toFixed(2)}" y1="${cy.toFixed(2)}" x2="${(f.ox + tx * f.s).toFixed(2)}" y2="${(f.oy + ty * f.s).toFixed(2)}" stroke="#111" stroke-width=".3"/>`) + spot(cx, cy, n); }).join('');
          const rows = words.map(s => K.flow(s, 0, 0, room, size, 400, 1.3).rows * size * 1.3), gap = Math.max(0.8, Math.min(4, (tall - rows.reduce((t, v) => t + v, 0)) / words.length));
          let at = y + Math.max(0, (tall - rows.reduce((t, v) => t + v, 0) - gap * (words.length - 1)) / 2);
          return picture(x, y, left - 4, tall) + drawn + words.map((s, i) => { const b = spot(x + left + 3, at + size * 0.65, i + 1) + K.flow(s, x + left + 9, at + size * 0.98, room, size, 400, 1.3).body; at += rows[i] + gap; return b; }).join('');
        };
        const studs = (x, y, wide, tall) => { const f = ART.fit(180, 66, x, y, wide, tall); return ART.studs(f) + K.say('Often 41 cm (16 in) from middle to middle', f.ox + 54 * f.s, f.oy + 62 * f.s, 3.6, 400, 'middle') + K.say('Studs', f.ox + 144 * f.s, f.oy + 52 * f.s, 3.6, 600, 'middle'); };
        return {
          start: ['Before you start a repair',
            ['p', 'Find the shut-offs in your home today, before you need them: almost every repair starts with one.'],
            ['pics', 3, 20, [
              [ART.ballOpen, 'Lever valve, open', 'The lever lies along the pipe. Water runs.'],
              [ART.ballShut, 'Lever valve, closed', 'A quarter turn clockwise. The lever stands across the pipe.'],
              [ART.wheel, 'Round handle', 'Turn it clockwise, several turns, until it stops. Do not force it.'],
            ]],
            ['h', 'Where to shut things off'],
            ['table', ['What', 'Where it usually is', 'What to know'], [2.2, 5, 5], [
              ['One tap or toilet', 'A small valve under the sink, or on the wall by the toilet.', 'Clockwise closes it. The rest of the home keeps its water.'],
              ['All the water', 'Often in the basement, on the street side, near the water meter. In warm places, sometimes on an outside wall.', 'Close it at once if a pipe bursts, then open the lowest tap. If it is stuck or rusty, call a plumber.'],
              ['Power to one room', 'The breaker panel, often in the basement or a utility closet.', 'Label every breaker. The large main one cuts everything.'],
              ['Gas', 'A valve near the gas meter. With a wrench, a quarter turn, until it is crosswise to the pipe.', 'Only for an emergency. Never turn it back on yourself: call the gas company or a licensed gas technician.'],
            ], { shade: true, size: 0.95 }],
            ['warn', 'If you smell gas, repair nothing and touch no switch. Get everybody out, then call 911 or the gas company from outside.'],
            ['h', 'Call somebody for these'],
            ['dots', ['Anything with gas, or inside the breaker panel', 'An outlet that is hot, burned, buzzing or wet', 'Lights that flicker, or a shock from anything', 'Several drains blocked, or sewage coming up', 'A leak you cannot find, or a ceiling that sags', 'Cracks that grow, or work up on a roof'], 2],
            ['small', 'If you rent, tell the landlord first, in writing. The landlord may have to make the repair.'],
          ],
          water: ['Toilets, drains and taps',
            ['h', 'Inside a toilet tank'],
            ['draw', large ? 100 : 68, keyed(ART.tank, ART.TANK, [
              '**Shut-off valve:** closes the water to this toilet.', '**Fill valve:** lets new water into the tank.', '**Float:** rises with the water and closes the fill valve.', '**Refill tube:** sends a little water into the overflow tube.',
              '**Overflow tube:** carries off the water if the tank gets too full.', '**Flapper:** the rubber lid that holds the water until you flush.', '**Chain:** lifts the flapper.', '**Handle:** pulls the chain.'], 0.54)],
            ['small', 'Tanks differ. Some have a ball on an arm as a float, and two-button toilets have another kind of valve.'],
            ['h', 'A toilet that keeps running'],
            ['p', 'Leak test: put a few drops of food colouring in the tank and do not flush. If colour shows in the bowl after 10 to 20 minutes, water is leaking past the flapper. Flush afterwards, so that nothing stains.'],
            ['table', ['What you see', 'What to try'], [4, 8], [
              ['Colour in the bowl', 'Clean the flapper and the ring it sits on. If the rubber is hard, bent or leaves black marks on your finger, put in a new one.'],
              ['Water runs into the overflow tube', 'The water is too high. Lower the float with its screw or clip until the water stops about 2.5 cm (1 in) below the top of the tube.'],
              ['You have to jiggle the handle', 'The chain is caught, too long or too short. Leave a little slack when the flapper is closed.'],
              ['The water never stops, although the float is up', 'The fill valve is worn. A new one comes with instructions.'],
              ['The tank fills slowly', 'Check that the shut-off valve is all the way open.'],
            ], { shade: true }],
            ['h', 'Put in a new flapper'],
            ['steps', ['Close the shut-off valve and flush, so that the tank is empty.', 'Unhook the chain. Slide the flapper off the two pins on the overflow tube.', 'Take the old flapper to the store and buy the same kind and size.', 'Wipe the ring clean. Slip the new flapper onto the pins and hook the chain at the same length as before.', 'Open the valve, let the tank fill, and do the leak test again.']],
            ['h', 'A blocked toilet'],
            ['steps', ['Do not flush again. If the bowl is about to run over, close the shut-off valve.',
              'Use a plunger with a soft flange that fits into the hole. It has to be under water and cover the hole completely.',
              'Push gently the first time, then push and pull hard, 15 to 20 times. Pull up sharply at the end.',
              'No plunger? Pour in a good squirt of dish soap and then a bucket of hot water. Never boiling water. Wait, and try again.',
              'Still blocked? Use a toilet auger, a bendy cable with a crank, or call a plumber.']],
            ['small', 'Flush only toilet paper and what comes from the body. Wipes block pipes, even those sold as flushable.'],
            ['h', 'Under the sink'],
            ['draw', large ? 78 : 58, keyed(ART.trap, ART.TRAP, [
              '**Drain pipe:** comes down from the sink.', '**Slip nuts:** hold the pieces together. On plastic pipes you turn them by hand.', '**Trap:** the bend always holds some water, which keeps the smell of the sewer out. Most things get stuck here.', '**Pipe to the wall:** takes the water away.', '**Bucket:** put it there before you open anything.'], 0.52)],
            ['h', 'A slow or blocked drain: start with the easiest'],
            ['steps', ['Bathroom sink: take out the stopper and pull out the hair. A thin plastic strip with barbs reaches deeper.',
              'Plunge it. Put a few centimetres of water in the sink, stuff a wet cloth into the overflow hole or the second drain, and pump for about 20 seconds.',
              'Open the trap. Put the bucket under it, loosen the two slip nuts, empty the trap and clean it. Put the washers back the way they were, tighten the nuts by hand, run water and look for drips.',
              'Push a drain snake into the pipe in the wall, turn it when it stops, and pull it back slowly.',
              'If nothing helps, or if other drains are slow too, call a plumber.']],
            ['warn', 'Chemical drain cleaner burns skin and eyes. If you use one, follow the label, and never mix it with anything. Do not plunge or open a pipe that has drain cleaner in it.'],
            ['h', 'A tap that drips'],
            ['draw', large ? 86 : 68, keyed(ART.tap, ART.TAP, [
              '**Cap:** pry it off gently.', '**Screw** that holds the handle.', '**Handle:** lift it off.', '**Nut:** loosen it with a wrench.', '**Stem:** turns out like a screw.', '**O-ring:** if this is worn, the tap leaks around the handle.', '**Washer:** if this is worn, the tap drips from the spout.', '**Seat:** the washer presses on it. It has to be smooth.'], 0.42)],
            ['small', 'This is the older kind of tap, with two handles that you turn several times. Most taps with one handle have a cartridge, a ball or ceramic discs inside: they are opened the same way, and you change the whole part or use a repair kit.'],
            ['steps', ['Close both valves under the sink. Open the tap to let the last water out.', 'Put the plug in the drain, so that no screw gets lost.', 'Take the tap apart, and lay the pieces in a row in the order they came off. Take a photo at each step.', 'Bring the old washer, ring or cartridge to the store, and buy exactly the same.', 'Put it together again. Open the valves slowly, let the water run for a few minutes, and look for drips.']],
            ['h', 'A shower head that sprays sideways'],
            ['p', 'Minerals from the water block the small holes. Fill a plastic bag about half full of white vinegar, tie it around the head so that the holes are covered, and leave it for 4 to 8 hours. Then run hot water and brush the holes with an old toothbrush. Read the care instructions first if the head is coloured or plated.'],
          ],
          walls: ['Walls, doors and screens',
            ['warn', canada ? 'Before you sand, scrape or drill: a home built before 1990 may have lead in the paint and asbestos in the walls, ceilings or floors. The dust is harmful, most of all for young children and during pregnancy. Have it tested first.' : 'Before you sand, scrape or drill: a home built before 1978 may have lead in the paint, and older homes may have asbestos in the walls. The dust is harmful, most of all for young children and during pregnancy. Have it tested first.'],
            ['pics', 3, 34, [
              [ART.small, 'Small: a nail hole', 'Press filler (spackle) in with a putty knife and scrape it flat. Let it dry, sand lightly, paint.'],
              [ART.mesh, 'Medium: up to about 5 cm (2 in)', 'Stick mesh tape or a patch over it, larger than the hole. Cover it with two or three thin coats of joint compound.'],
              [ART.board, 'Large: bigger than that', 'Cut a clean rectangle. Screw strips of wood behind the edges, then screw a new piece of drywall to them.'],
            ]],
            ['h', 'Patch a hole in drywall'],
            ['steps', ['Find out what is behind the wall before you cut: wires and pipes often run near outlets, switches, sinks and radiators.',
              'Cut away loose paper and crumbs. For a large hole, cut the new piece first, trace it on the wall, and cut along the line.',
              'Close the hole as shown above. Set the screws just below the surface, and put mesh tape over every seam.',
              'Spread joint compound thinly, and wider than the patch, so that the edge fades into the wall.',
              'Let it dry completely, often overnight, and sand lightly. Do this two or three times.',
              'Wipe off the dust, put on primer, then paint.']],
            ['small', 'Wear a dust mask and safety glasses when you sand. If the wall was wet, find the leak and let everything dry first.'],
            ['h', 'Hang something on the wall'],
            ['draw', 47, studs],
            ['table', ['How heavy it is', 'What holds it'], [4, 8], [
              ['Under 2.5 kg (5 lb)', 'A small nail, driven in at a slant'],
              ['About 5 kg (10 lb)', 'A picture hook'],
              ['7 kg (15 lb) and more, and every shelf', 'Screws in the studs, or wall anchors made for that weight'],
            ], { shade: true }],
            ['p', 'Studs are the upright beams inside the wall. A stud finder or a strong magnet shows them. Or knock: hollow between the studs, dull and solid on a stud.'],
            ['h', 'New sealant around a bathtub or a sink'],
            ['cards', 2, [
              ['Get the joint ready', ['Scrape out all of the old sealant. Use a plastic scraper on a plastic tub.', 'Clean away soap and mould, rinse, and let the joint dry completely.', 'Put painter’s tape above and below the joint.'], { pic: ART.scrape, tall: 21 }],
              ['Fill and smooth it', ['Use sealant for kitchens and bathrooms. Cut the tip at a slant.', 'Hold the gun at 45 degrees. Squeeze evenly and keep moving.', 'Smooth it once with a wet finger or cloth, and pull the tape off while it is wet.', 'Keep it dry for as long as the label says.'], { pic: ART.seam, tall: 21 }],
            ]],
            ['small', 'Mould comes off with dish soap and water, without bleach, and comes back until the damp is gone. For more than about 1 square metre (10 square feet), ask a professional.'],
            ['h', 'A door that squeaks, rubs or hangs loose'],
            ['pics', 3, 28, [
              [ART.pin, 'It squeaks', 'Tap the hinge pin up a little, put on a few drops of oil, and swing the door. Tap the pin down.'],
              [ART.picks, 'A screw turns and never gets tight', 'Take it out. Dip wooden toothpicks in wood glue, pack the hole, let it dry, break them off flush, and put the screw back.'],
              [ART.rub, 'It rubs at the top', 'The door is sagging. Tighten the screws of the top hinge first, with a screwdriver, not a drill.'],
            ]],
            ['h', 'A door that sticks: try these in order'],
            ['steps', ['Open the door halfway and lift it by the handle. If a hinge moves, tighten or repair its screws.',
              'Does it stick only in damp weather? Dry the air with a fan or a dehumidifier before you cut anything.',
              'In the top hinge, on the side of the frame, change a middle screw for one 7.5 cm (3 in) long. It reaches the stud and pulls the door up.',
              'Last of all: mark where it rubs, take the door off, and sand or plane it until the gap is about 3 mm (1/8 in). Paint the bare wood.']],
            ['h', 'A torn window screen'],
            ['table', ['How big it is', 'What to do'], [4, 8], [
              ['A tiny hole', 'Push the threads back into place. Close the hole with a little clear nail polish or clear silicone glue.'],
              ['A larger hole', 'Glue or sew on a patch of the same net, about 1 cm (1/2 in) larger on every side.'],
              ['A long tear', 'Put new net in the frame, as shown below.'],
            ], { shade: true }],
            ['draw', large ? 72 : 44, keyed(ART.spline, ART.SPLINE, ['**Net:** lay it over the frame, 5 cm (2 in) larger on every side.', '**Cord (spline):** presses the net into the groove. Pull the old one out and buy the same thickness.', '**Roller:** push the net in with it, then the cord, one side after the other. Keep the net flat, not stretched.', '**Frame:** cut the extra net off along the outside of the cord.'], 0.5)],
          ],
          power: ['Breakers and outlets',
            ['p', 'A breaker switches the power off when too much is plugged in or when something is wrong. It is a warning, not a fault of its own.'],
            ['pics', 4, 26, [[ART.on, 'Breaker switched on', 'The handle is all the way to the ON side.'], [ART.tripped, 'Breaker tripped', 'The handle sits in the middle, or it feels loose.'], [ART.off, 'Breaker switched off', 'All the way to the other side.'], [ART.outlet, 'Outlet with two buttons (GFCI)', 'Cuts the power at once if it could run through you.']]],
            ['h', 'Part of the home is dark: reset a breaker'],
            ['steps', ['Turn off or unplug what was running in the dark rooms, heaters and kettles most of all.',
              'Dry your hands and stand on a dry floor. If the panel is hot, wet, buzzing or smells burned, do not touch it: call an electrician.',
              'Open the door of the panel and look for the handle that is out of line with the others.',
              'Stand to one side. With one hand, push it all the way to OFF, then all the way to ON.',
              'Plug things in again one at a time. If it trips with one thing, that thing is broken; if it trips only with several, it was too much for one circuit.']],
            ['warn', 'Reset a breaker once. If it trips again, leave it off and call an electrician. Never hold it on, and never put in a larger one.'],
            ['h', 'An outlet in the bathroom, the kitchen or outside is dead'],
            ['p', 'Look for an outlet with a TEST and a RESET button, there or in another room: one of them can protect several outlets. Unplug everything and press RESET. If it will not stay in, call an electrician.'],
            ['p', 'Test these outlets every month. Plug in a lamp and press TEST: the lamp goes out. Press RESET: it comes back on. If not, stop using the outlet and have it replaced.'],
            ['small', 'Changing a light bulb: turn off the switch and let the old bulb cool. Look inside the lamp for the highest number of watts, and stay under it. Stand on a step stool, not on a chair.'],
          ],
          record: ['Tools and repair record',
            ['h', 'Tools for almost everything on these pages'],
            ['ticks', ['Screwdrivers, flat and cross', 'Adjustable wrench', 'Pliers', 'Hammer', 'Tape measure and a level', 'Utility knife', 'Putty knife', 'Sandpaper, fine and medium', 'Plunger for the toilet, plunger for sinks', 'Drain snake', 'Bucket and old towels', 'Flashlight', 'Safety glasses, gloves and a dust mask', 'Filler, wood glue, sealant and oil'], 2],
            ['h', 'In our home'],
            ['fields', 1, ['The main water valve is here:', 'The breaker panel is here:', 'The gas valve and the wrench are here:']],
            ['fields', 2, ['Plumber:', 'Phone:', 'Electrician:', 'Phone:', 'Landlord or building manager:', 'Phone:', 'Gas company:', 'Phone:']],
            ['h', 'What was repaired'],
            ['table', ['Date', 'What was wrong', 'What was done, by whom, and parts used'], [2, 4, 6], [0, 1, 2, 3].map(() => [{ pic: () => '', tall: 8 }, '', ''])],
          ],
        };
      });
