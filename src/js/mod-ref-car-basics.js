    // V10.1, reference sheet 37 of 50 (1145): car basics and warning lights. Every page here was opened on 2026-12-22: caaquebec.com (dashboard warning lights), consumerreports.org (dashboard warning lights), ontario.ca (Driver's Handbook: dealing with emergencies, maintaining your vehicle, driving at night and in bad weather), tc.canada.ca (preparing your vehicle for winter, using winter tires, defects and recalls), quebec.ca (requirements for winter tires), gov.bc.ca (about winter tires, winter tire and chain-up routes), nhtsa.gov (tires, recalls), nhs.uk (carbon monoxide), gov.uk (Highway Code, annex 6), ready.gov (car), weather.gov (caught in a winter storm, flood safety), Opened on 2026-12-23: which.co.uk (jump start), ownersmanual.kia.com (jump starting), us.haynes.com and halfords.com (fluid levels), sia.toyota.com (cooling fan), codot.gov (traction and chain laws), texasattorneygeneral.gov (car repair tips). wikiHow (Change a Tire, Jump Start a Car, Check Your Oil, Respond When Your Car's Oil Light Goes On, Check Tire Tread), Wikipedia (Tell-tale, Tire code), bcaa.com and cluballiance.aaa.com (roadside number). Google image searches, several pictures compared before drawing: dashboard symbols, under the hood, jumper cable order, wheel nut order.
    // i18n-skip-start
    const CAR_ART = (() => {
      const fix = v => +(+v).toFixed(2), DARK = '#111';
      const fit = (wideU, tallU, x, y, wide, tall) => { const s = Math.min(wide / wideU, tall / tallU); return { s, ox: x + (wide - wideU * s) / 2, oy: y + (tall - tallU * s) / 2 }; };
      // a picture in its own units; marks are numbers set on it: [words, x, y]
      const art = (wideU, tallU, pen, body, marks) => (say, size) => (x, y, wide, tall) => {
        const f = fit(wideU, tallU, x, y, wide, tall);
        return `<g transform="translate(${fix(f.ox)} ${fix(f.oy)}) scale(${f.s.toFixed(4)})" fill="none" stroke="${DARK}" stroke-width="${pen}" stroke-linecap="round" stroke-linejoin="round">${body}</g>`
          + (marks || []).map(([words, mx, my]) => { const px = f.ox + mx * f.s, py = f.oy + my * f.s, r = size * 0.72; return `<circle cx="${fix(px)}" cy="${fix(py)}" r="${fix(r)}" fill="#fff" stroke="${DARK}" stroke-width="0.35"/>` + say(words, px, py + size * 0.35, size, 700, 'middle'); }).join('');
      };
      const path = (d, more) => `<path d="${d}" ${more || ''}/>`;
      const ring = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill || 'none'}"/>`;
      const rect = (x, y, w, h, r, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r || 0}" fill="${fill || 'none'}"/>`;
      const bang = (x, y, h) => path(`M${x} ${y}V${y + h * 0.62}`, 'stroke-width="2.6"') + ring(x, y + h, 0.9, DARK);
      const icon = body => art(60, 40, 1.9, body)(null, 1);

      const icons = {
        oil: icon(path('M15 18H37L33 31H15Z') + path('M36.4 21L51 13L54 16L34.6 27') + path('M26 18V13M20 13H32') + path('M15 21L7 17L9 12L15 16') + path('M54.5 21Q51.6 25.4 54.5 27Q57.4 25.4 54.5 21Z', `fill="${DARK}"`)),
        coolant: icon(path('M30 4V22', 'stroke-width="3"') + ring(30, 25, 3.6, DARK) + path('M30 6H38M30 12H38M30 18H38') + path('M9 27q4 -4 8 0t8 0M35 27q4 -4 8 0t8 0') + path('M9 35q5.25 -4 10.5 0t10.5 0t10.5 0t10.5 0')),
        battery: icon(rect(10, 12, 40, 22) + rect(15, 7, 8, 5) + rect(37, 7, 8, 5) + path('M15 22H24M36 22H45M40.5 17.5V26.5', 'stroke-width="2.4"')),
        brake: icon(ring(30, 20, 11) + bang(30, 14, 11) + path('M18.6 8.6A16 16 0 0 0 18.6 31.4M41.4 8.6A16 16 0 0 1 41.4 31.4')),
        belt: icon(ring(30, 8, 4.4, DARK) + path('M21 36V22Q21 15 28 15H32Q39 15 39 22V36Z') + path('M23.5 17L38.4 32', 'stroke-width="3.4"')),
        airbag: icon(ring(20, 8, 4.2, DARK) + path('M18 16L22 28H34L39 37', 'stroke-width="5"') + ring(39, 16, 8.5) + path('M12 14L18 32')),
        steering: icon(ring(24, 20, 14) + ring(24, 20, 4) + path('M10 20H20M28 20H38M24 24V34') + bang(49, 10, 18)),
        door: icon(rect(22, 3, 16, 34, 5) + path('M24 12Q30 9 36 12M24 29Q30 31 36 29') + path('M22 15L10 22M38 15L50 22', 'stroke-width="2.6"')),
        engine: icon(path('M19 14H25L28 10H39L43 15H47V20H50V15H54V32H50V27H47L43 34H25L20 29H15V14Z') + path('M27 5H40M33.5 5V10') + path('M9 15V28M9 21.5H15')),
        tire: icon(path('M21 5Q12 19 21 31H39Q48 19 39 5') + path('M22 31V35.5M27.4 31V35.5M32.7 31V35.5M38 31V35.5') + bang(30, 9, 16)),
        abs: icon(ring(30, 20, 12) + path('M17.6 7.6A17 17 0 0 0 17.6 32.4M42.4 7.6A17 17 0 0 1 42.4 32.4') + path('M20.6 24L23.4 16L26.2 24M21.6 21.4H25.2M28 16V24H30.4Q32.6 24 32.6 22Q32.6 20 30.4 20H28M30.2 20Q32 20 32 18Q32 16 30 16H28M39 17Q36.6 15 35.4 17.2Q34.8 19.4 37 20Q39.6 20.6 39 22.8Q37.6 25 34.8 23', 'stroke-width="1.4"')),
        skid: icon(path('M19 13L22 5H38L41 13') + rect(16, 13, 28, 9, 2) + path('M20 22V26M40 22V26', 'stroke-width="4"') + path('M22 28.5q-5 2.4 0 4.8t0 4.8M40 28.5q-5 2.4 0 4.8t0 4.8')),
        fuel: icon(rect(17, 5, 18, 30, 2) + rect(21, 9, 10, 8) + path('M13 36H39') + path('M35 19H38Q40 19 40 21V28Q40 31 43 31Q46 31 46 28V14L40 8')),
        washer: icon(path('M9 15Q30 5 51 15L45 32H15Z') + path('M30 37V21', 'stroke-dasharray="2.4 3.2"') + path('M30 18Q29 11 21 13M30 18Q31 11 39 13', 'stroke-dasharray="2.4 3.2"')),
        snow: icon([0, 60, 120].map(turn => `<g transform="rotate(${turn} 30 20)">${path('M30 4V36M26 7L30 11L34 7M26 33L30 29L34 33')}</g>`).join('')),
        beam: icon(path('M34 7Q50 7 50 20Q50 33 34 33Q29 20 34 7Z') + path('M10 9H28M10 14.5H27M10 20H27M10 25.5H27M10 31H28')),
        signal: icon(path('M5 20L16 10V16H27V24H16V30ZM55 20L44 10V16H33V24H44V30Z')),
        fog: icon(path('M34 7Q50 7 50 20Q50 33 34 33Q29 20 34 7Z') + path('M12 13L28 9M12 22L27 18M12 31L28 27') + path('M20 5q-4 5 0 10t0 10t0 10')),
      };

      // the front of the car is at the bottom, the windshield at the top
      const hood = art(170, 92, 0.7, path('M8 12Q85 -4 162 12L166 70Q160 88 130 90H40Q10 88 4 70Z') + path('M20 16Q85 2 150 16', 'stroke-width="0.4"')
        + rect(48, 28, 62, 40, 4) + [54, 68, 82, 96].map(x => rect(x, 33, 9, 22, 2)).join('') + ring(62, 61.5, 4) + ring(62, 61.5, 2)
        + ring(96, 72, 2.6) + path('M96 69.4V60', 'stroke-width="1.2"')
        + rect(120, 42, 32, 22, 2) + rect(125, 38, 6, 4) + rect(141, 38, 6, 4) + path('M125.5 47H130.5M141.5 47H146.5M144 44.5V49.5', 'stroke-width="1"')
        + rect(14, 30, 24, 20, 5) + rect(21, 25.5, 10, 4.5, 1) + path('M31 36H38M31 44H38')
        + rect(122, 18, 18, 13, 3) + ring(131, 24.5, 4)
        + ring(24, 66, 6) + path('M20.6 65Q24 62.6 27.4 65L26.4 68.6H21.6Z', 'stroke-width="0.5"')
        + rect(46, 78, 78, 7, 1) + Array.from({ length: 18 }, (none, at) => path(`M${50 + at * 4.1} 78V85`, 'stroke-width="0.3"')).join(''),
        [['1', 74, 61.5], ['2', 104, 73], ['3', 157, 53], ['4', 20, 40], ['5', 116, 24.5], ['6', 36, 66], ['7', 40, 81.5]]);

      const dipstick = art(150, 26, 0.8, ring(12, 13, 7) + ring(12, 13, 4) + path('M19 13H60') + path('M60 9H142Q146 13 142 17H60Z') + `<path d="M84 9.4H142Q145.4 13 142 16.6H84Z" fill="#b9bec9" stroke="none"/>` + path('M60 9H142Q146 13 142 17H60Z') + path('M78 6V20M118 6V20', 'stroke-width="1.2"'), [['1', 78, 2.6], ['2', 118, 2.6]]);

      const tread = level => art(80, 40, 0.8, path('M4 36H76V30H4Z', 'fill="#e4e7ee"') + [4, 24, 44, 64].map(x => rect(x, 30 - level, 12, level, 0, '#e4e7ee')).join('') + [16, 36, 56].map(x => rect(x, 24, 8, 6, 0, '#fff') + path(`M${x + 1} 29L${x + 7} 25`, 'stroke-width="0.4"')).join(''))(null, 1);

      const nuts = art(60, 60, 0.8, (() => {
        const spot = at => [30 + 13 * Math.sin(at * Math.PI * 0.4), 30 - 13 * Math.cos(at * Math.PI * 0.4)], order = [0, 2, 4, 1, 3];
        return ring(30, 30, 28) + ring(30, 30, 20) + path('M' + order.map(at => spot(at).map(fix).join(' ')).join('L') + 'Z', 'stroke-dasharray="1.6 1.4"');
      })(), [0, 2, 4, 1, 3].map((at, turn) => [String(turn + 1), 30 + 13 * Math.sin(at * Math.PI * 0.4), 30 - 13 * Math.cos(at * Math.PI * 0.4)]));

      const jack = art(120, 60, 0.8, path('M4 54H116', 'stroke-width="0.5"') + path('M4 38V28Q4 24 12 23L30 21L44 8H86L102 22Q114 24 114 32V38H104A12 12 0 0 0 80 38H42A12 12 0 0 0 18 38Z', 'fill="#fff"') + path('M36 21L47 11H63V21ZM67 11H84L94 21H67Z') + ring(30, 42, 11.4, '#fff') + ring(30, 42, 6) + ring(92, 42, 11.4, '#fff') + ring(92, 42, 6)
        + path('M50 54H66M58 39L51 46.5L58 54L65 46.5ZM54 38.6H62', 'stroke-width="1.2"') + path('M104 54L112 54L112 47Z', `fill="${DARK}"`) + path('M80 54L72 54L72 47Z', `fill="${DARK}"`), [['1', 58, 31], ['2', 112, 42]]);

      const cell = (x, y) => rect(x, y, 44, 26, 2, '#fff') + rect(x + 6, y - 5, 8, 5) + rect(x + 30, y - 5, 8, 5) + path(`M${x + 7} ${y + 8}H${x + 13}M${x + 10} ${y + 5}V${y + 11}M${x + 31} ${y + 8}H${x + 37}`, 'stroke-width="1.4"');
      const cables = art(170, 66, 0.8, cell(12, 26) + cell(106, 26) + rect(66, 48, 22, 12, 2, '#fff') + ring(77, 54, 3.4)
        + path('M22 21C22 -2 116 -2 116 21', 'stroke-width="2.2"') + path('M140 21C140 5 160 5 160 24V53C160 61 156 63 149 63H104C94 63 94 54 80.6 54', 'stroke-width="1.6" stroke-dasharray="3.4 2.4"'),
        [['1', 22, 17], ['2', 116, 17], ['3', 140, 17], ['4', 77, 54]]);
      return { icons, hood, dipstick, tread, nuts, jack, cables };
    })();
    // i18n-skip-end
    REF11.make(1145, 'ref-car-basics', 'Car basics and warning lights',
      'What the lights on the dashboard mean, checks you can do yourself, a flat tire, a dead battery, trouble on the road, and a page for your own car.',
      { web: 'drawn', group: 'home', grades: '1012' },
      [['lights', 'Warning lights'], ['checks', 'Checks you can do yourself'], ['flat', 'A flat tire'], ['boost', 'A dead battery'], ['trouble', 'Trouble on the road'], ['winter', 'Winter and the car kit'], ['mine', 'My car and its repairs, to fill in', false]],
      [pSel('country', 'Rules and phone numbers for', 'canada', [['canada', 'Canada'], ['states', 'United States']])],
      (K, get) => {
        const canada = get('country') === 'canada', art = CAR_ART, mark = 4, light = key => ({ pic: art.icons[key], tall: 9.5 });
        return {
          lights: ['Warning lights on the dashboard',
            ['table', ['Colour of the light', 'What it says', 'What you should do'], [3, 4, 5], [
              ['Red', 'Danger, or a serious fault', 'Stop as soon as it is safe. Do not drive on until you know why.'],
              ['Yellow or orange', 'Something needs attention', 'You can usually drive a short way. Have it checked soon.'],
              ['Green, blue or white', 'Something is switched on', 'Nothing is wrong.'],
            ]],
            ['p', 'When you start the car, many lights come on for a moment and then go out. That is a test. A light that stays on, or comes on while you drive, is a message. Symbols and colours differ a little from car to car: the owner’s manual has the exact list.'],
            ['h', 'Lights that mean: stop safely'],
            ['table', ['Symbol', 'Name of the light', 'What it means', 'What you should do'], [1.7, 2.6, 4.7, 6.2], [
              [light('oil'), 'Oil pressure', 'Too little oil pressure. The engine can be ruined within minutes.', 'Stop in a safe place at once and turn the engine off. When it has cooled, check the oil. If the light stays on after you add oil, have the car towed.'],
              [light('coolant'), 'Engine temperature', 'The engine is too hot. In some cars a blue one only means that it is still cold.', 'Stop safely, turn the engine off and let it cool. **Never open the radiator cap while it is hot.**'],
              [light('battery'), 'Battery and charging', 'The battery is not being charged. The car may lose its power.', 'Turn off the heater, the radio and the air conditioning. Stop in a safe place and call for help.'],
              [light('brake'), 'Brakes', 'The parking brake is on, the brake fluid is low, or the brakes have failed.', 'Release the parking brake. If the light stays on, stop and do not drive on. Have the car towed.'],
            ], { bold: false, size: 0.93 }],
            ['h', 'Lights that mean: do something soon'],
            ['table', ['Symbol', 'Name of the light', 'What it means', 'What you should do'], [1.7, 2.6, 4.7, 6.2], [
              [light('belt'), 'Seat belt', 'Somebody is not buckled up.', 'Everybody buckles up before you drive.'],
              [light('airbag'), 'Airbag', 'A fault in the airbags or the seat belts. In a crash they may not work.', 'Go to a repair shop as soon as you can.'],
              [light('engine'), 'Check engine', 'A fault in the engine or in the system that cleans the exhaust.', '**Steady:** close the gas cap until it clicks. If the light stays on, go to a repair shop soon. **Flashing:** stop in a safe place and have the car towed.'],
              [light('tire'), 'Tire pressure', 'One tire or more is low on air.', 'Slow down. Check all the tires and add air as soon as you can. If the light comes back, look for a leak.'],
              [light('abs'), 'Anti-lock brakes', 'The normal brakes work, but the wheels can lock when you brake hard.', 'Leave more room, brake gently, and go to a repair shop.'],
              [light('steering'), 'Power steering', 'The help for the steering has a fault. The wheel can become very hard to turn. Red in some cars.', 'Slow down, stop in a safe place and call for help.'],
              [light('skid'), 'Stability control', '**Flashing:** the wheels are slipping and the car is helping you. **Steady:** it is off, or it has a fault.', '**Flashing:** ease off the gas pedal. **Steady:** switch it back on, or have it checked.'],
              [light('door'), 'Door, trunk or hood open', 'Something is not closed all the way.', 'Stop in a safe place and close it well.'],
              [light('snow'), 'Ice is possible', 'It is close to freezing outside.', 'Slow down and leave more room. Bridges and shady places freeze first.'],
            ], { bold: false, size: 0.93 }],
            ['h', 'Lights that only inform you'],
            ['pics', 5, 11, [[art.icons.fuel, 'Low fuel'], [art.icons.washer, 'Low washer fluid'], [art.icons.beam, 'High beams on'], [art.icons.signal, 'Turn signals on'], [art.icons.fog, 'Front fog lights on']]],
          ],
          checks: ['Checks you can do yourself',
            ['p', 'Park on level ground, turn the engine off and let it cool. Read the pages about it in the owner’s manual first. Electric and hybrid cars are different: touch nothing under the hood that the manual does not mention.'],
            ['h', 'Under the hood'],
            ['draw', 72, art.hood(K.say, mark)],
            ['small', 'The windshield is at the top, the front of the car at the bottom. This is only an example: in your car the parts may be in other places. Look for the symbols on the caps.'],
            ['table', ['On the drawing', 'Part', 'What you check'], [1.8, 3.4, 8.6], [
              ['1', 'Oil cap', 'New oil goes in here, only the kind named in the manual.'],
              ['2', 'Dipstick', 'Pull it out to see how much oil there is.'],
              ['3', 'Battery', 'The clamps are clean and tight. Nothing leaks.'],
              ['4', 'Coolant tank', 'With a cold engine the level is between the two lines. Never open it hot.'],
              ['5', 'Brake fluid', 'Between the two lines. If it is low, have the brakes checked.'],
              ['6', 'Washer tank', 'Fill it up with washer fluid.'],
              ['7', 'Radiator', 'It cools the engine. Keep your hands away: a fan can start by itself.'],
            ]],
            ['page'],
            ['h', 'How to check the oil'],
            ['draw', 18, art.dipstick(K.say, mark)],
            ['steps', ['Turn the engine off and wait at least 10 minutes.', 'Pull out the dipstick and wipe it clean with a rag.', 'Push it all the way back in, then pull it out again.', 'Look where the oil ends. Near line 2 there is enough. At line 1 or lower, add oil.', 'Add a little at a time, wait, and check again. Too much is not good either.']],
            ['h', 'How to check the tires'],
            ['steps', ['The right pressure is on a label at the driver’s door. The number on the tire itself is the most it can hold.', 'Check when the tires are cold: the car has not been driven for three hours.', 'Take the cap off the valve, press the gauge on it and read the number.', 'Add air, or let some out, until it matches the label. Do the spare tire too.']],
            ['pics', 2, 17, [
              [art.tread(20), 'Still good', 'The grooves are much deeper than the small bars in them.'],
              [art.tread(6), 'Worn out', canada ? 'The rubber is level with the bars, about 2 mm deep. Replace the tire.' : 'The rubber is level with the bars, 2/32 of an inch deep. Replace the tire.'],
            ]],
            canada ? ['p', 'For snow, a tire needs at least 4 mm of tread. A tread gauge from a car parts store measures it.'] : ['p', 'The coin test: put a penny upside down in a groove. If you can see all of Lincoln’s head, the tire is worn out. With a quarter, if you can see all of Washington’s head, start looking for new tires.'],
            ['h', 'When to look'],
            ['table', ['When', 'What to look at'], [4, 9], [
              ['Each time you drive', 'Flat tires, puddles under the car, clean windows and lights, warning lights'],
              ['Every month, and before a long trip', 'Tire pressure and tread, oil, coolant, washer fluid, wipers, all the lights'],
              ['Before winter', 'Battery, tires, brakes, heater, coolant, winter washer fluid'],
              ['When the manual says so', 'Oil and filter change, brakes, belts, air filter, moving the tires from front to back'],
            ]],
          ],
          flat: ['A flat tire',
            ['warn', 'Change a tire only on firm, level ground, away from traffic. On a busy road, or if you are not sure, stay safe and call for help. **Never put any part of your body under a car that stands on a jack.**'],
            ['p', 'You need the spare tire, the jack, the wheel wrench and the owner’s manual. They are often under the floor of the trunk. Some cars have a repair kit instead of a spare.'],
            ['pics', 2, 44, [
              [art.jack(K.say, mark), 'Where things go', '1 is the jack, at the place that the manual shows. 2 is a block or a stone on both sides of a wheel that stays on the ground.'],
              [art.nuts(K.say, mark), 'In which order to tighten', 'Always go across, not around. With five nuts you draw a star.'],
            ]],
            ['steps', [
              'Turn on the hazard lights, put the car in park or in gear, and set the parking brake. Everybody gets out and stays away from the road.',
              'Block a wheel at the other end of the car.',
              'With the tire still on the ground, loosen each nut a little, to the left. Do not take them off yet.',
              'Put the jack at the place that the manual shows, and lift until the tire is off the ground.',
              'Take the nuts off and keep them together. Pull the wheel straight toward you.',
              'Put the spare on. Turn all the nuts on by hand.',
              'Let the car down, take the jack away, and tighten the nuts hard, in the order of the star. Go round twice.',
              'Check the pressure of the spare soon. Have the nuts and the flat tire looked at in a repair shop.',
            ]],
            ['note', canada ? 'A small spare tire is only for a short trip: not faster than 80 km/h, and about 80 km at most. Read what is written on it.' : 'A small spare tire is only for a short trip: not faster than 50 miles per hour, and about 50 miles at most. Read what is written on it.'],
          ],
          boost: ['A dead battery',
            ['p', 'The engine only clicks and the lights are weak: the battery may be empty. Another car and jumper cables can start it. Read both manuals first: some cars, above all electric and hybrid ones, must not be used for this.'],
            ['warn', 'A battery can give off a gas that explodes. No flames, no smoking. Do not try it with a battery that is damaged, leaking or frozen. The two batteries must have the same voltage, usually 12 volts. Never let the clamps touch each other.'],
            ['draw', 54, art.cables(K.say, mark)],
            ['small', 'On the left the dead battery, on the right the good one. The solid line is the red cable, the broken line is the black cable. Number 4 is bare metal on the engine of the car that does not start.'],
            ['h', 'Connect in this order'],
            ['steps', ['Red clamp on the plus (+) of the dead battery.', 'Other red clamp on the plus (+) of the good battery.', 'Black clamp on the minus (−) of the good battery.', 'Other black clamp on bare metal on the engine of the dead car, away from the battery.']],
            ['h', 'Start and disconnect'],
            ['dots', ['Before you connect: the cars are close but do not touch, both are switched off, and both parking brakes are on.', 'Start the good car and let it run for a few minutes. Then try the other one.', 'If it does not start after a few tries, stop and call for help.', 'When it runs, take the clamps off in the opposite order: 4, 3, 2, 1.', 'Let the engine run for at least 20 minutes. Have the battery tested soon.']],
            ['h', 'Why did it happen?'],
            ['p', 'A light left on, many short trips, very cold weather, an old battery, or a fault in the charging system. If it happens twice, have it checked.'],
          ],
          trouble: ['Trouble on the road',
            ['table', ['What goes wrong', 'What you should do'], [3.4, 10], [
              ['The car is breaking down', 'Hazard lights on. Pull over to the shoulder, never stop in a driving lane. Get out on the side away from traffic. If it is safer to stay in, keep your belt on. Call for help.'],
              ['The engine is too hot', 'Pull over and turn the engine off. Let it cool by itself. Only then open the cap and add coolant or water.'],
              ['A tire bursts', 'Hold the wheel firmly and steer straight. Foot off the gas. Slow down gently and stop off the road.'],
              ['The brakes fail', 'Pump the pedal. If that does not help, use the parking brake gently but firmly. Once you have stopped, do not drive on.'],
              ['The gas pedal sticks', 'Try to lift it with your foot, never with your hand. If it stays stuck: shift to neutral, stop off the road, engine off.'],
              ['The car skids', 'Foot off the gas. Look and steer where you want to go. With anti-lock brakes, press the brake steadily and do not pump.'],
              ['Smoke or fire', 'Stop, engine off, everybody out and far away. Call 911. Do not open the hood: air makes the fire bigger.'],
              ['Water on the road', 'Turn around. Water 30 cm (12 inches) deep that flows fast can carry a car away.'],
            ]],
            ['h', 'After a crash'],
            ['steps', ['Stop and stay there. Turn the engines off and the hazard lights on.', 'Call 911 if anybody is hurt, if there is a fire, if fuel is leaking, or if the road is blocked.', 'Do not move people who are hurt, unless there is a fire or another danger.', 'Nobody hurt, and the cars can drive? Move them off the road.', 'Write down the names, phone numbers, licence plates and insurance of the other drivers. Take photos.', 'Tell your insurance company. Ask the police if you must make a report.']],
            ['h', 'Numbers to know'],
            ['table', null, [6, 6], [
              [canada ? 'CAA, help on the road, for members' : 'AAA, help on the road, for members', '**1-800-222-4357**'],
              canada ? ['Is there a recall for my car?', 'Transport Canada: **tc.canada.ca**, look for “recalls”'] : ['Is there a recall for my car?', 'NHTSA: **nhtsa.gov/recalls**, or 1-888-327-4236'],
            ], { bold: false }],
          ],
          winter: ['Winter, and what to keep in the car',
            ['h', 'Winter tires'],
            ['dots', ['Look for the mountain with a snowflake on the side of the tire. It passed a test in snow.', canada ? 'Below 7 °C, summer and all-season tires get harder and hold the road less well.' : 'Below 45 °F (7 °C), summer and all-season tires get harder and hold the road less well.', 'Put on four of the same kind, never only two.', 'Cold air lowers the pressure. Check it more often.']],
            canada ? ['note', 'In Quebec, winter tires are the law from December 1 to March 15 for cars registered there. In British Columbia, winter tires must be on the car wherever a road sign says so, from October 1 to April 30 (on some highways to March 31). Look up the rules before you travel to another province.'] : ['note', 'In some states, winter tires or chains are required on certain roads in bad weather. Look up the rules before you travel.'],
            ['h', 'If you are stuck in the snow'],
            ['dots', ['**Stay with the car.** People get lost very quickly in blowing snow.', '**Clear the snow from the exhaust pipe first, and again and again.** Otherwise a deadly gas that you cannot smell gets into the car.', 'Run the engine for about 10 minutes in each hour, with a window open a little.', 'Tie a bright cloth to the car, and turn on the inside light at night while the engine runs.', 'Do not wear yourself out with digging.']],
            ['h', 'In the car all year'],
            ['ticks', ['Phone charger', 'Jumper cables', 'First aid kit', 'Flashlight', 'Reflective triangle or flares', 'Tire gauge', 'Spare tire, jack and wrench', 'Owner’s manual', 'Registration and insurance', 'Water and a snack', 'Paper map', 'Gloves and a rag'], 3],
            ['h', 'More for winter'],
            ['ticks', ['Snow brush and ice scraper', 'Small shovel', 'Sand or cat litter', 'Blanket', 'Warm clothes and boots', 'Extra washer fluid'], 3],
            ['note', 'Never leave a child or a pet alone in a car, not even for a few minutes. Never let an engine run in a garage, not even with the door open.'],
          ],
          mine: ['My car',
            ['fields', 2, ['Make and model:', 'Model year:', 'Licence plate:', 'Colour of the car:', 'Tire size:', 'Tire pressure, front:', 'Kind of oil:', 'Tire pressure, back:', 'Insurance company:', 'Policy number:']],
            ['fields', 1, ['Vehicle identification number (VIN):']],
            ['small', 'The vehicle identification number has 17 letters and digits. It is at the bottom of the windshield on the driver’s side, and on the registration. You need it to look up a recall.'],
            ['h', 'What was done'],
            ['table', ['Date', 'Distance on the meter', 'Work done', 'Cost', 'Next time'], [2.2, 2.6, 5, 1.8, 2.4], Array.from({ length: 5 }, () => [0, 1, 2, 3, 4].map(() => ({ pic: () => '', tall: 6.4 }))), { size: 0.95 }],
            ['h', 'Reasons to go to the repair shop soon'],
            ['dots', ['Squealing or grinding when you brake', 'The car pulls to one side when you brake', 'A smell of gas or of burning: stop at once', 'The brake pedal feels soft or different', 'A new noise from the engine', 'The car keeps bouncing after a bump'], 2],
            ['h', 'Questions for the repair shop'],
            ['ticks', ['What is wrong, and can you show me?', 'What must be done now, and what can wait?', 'Is it safe to drive until then?', 'Can I have the price in writing first?', 'Will you call me before you do more work?', 'How long is the guarantee on parts and work?', 'Can I have the old parts back?', 'What should I watch for afterwards?'], 2],
          ],
        };
      });
