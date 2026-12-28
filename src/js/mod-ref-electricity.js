    // V10.1, reference sheet 40 of 50 (1148): batteries, plugs and safe use of electricity. Every page here was opened on 2026-12-22: canada.ca (Health Canada: Button battery safety, Factsheet: Button batteries, Lithium-ion battery safety), poison.org (/battery and /battery/guideline), mayoclinic.org (Electrical shock: First aid), cdc.gov (What to Do to Protect Yourself From Electrical Hazards), ontario.ca (Fire safety guidebook: electrical fire safety), esasafe.com (Indoor Safety, Preventing Electrical Shocks), bchydro.com (Safe distance from downed power lines), torontohydro.com (Top electrical safety tips), call2recycle.ca, and Wikipedia (AA battery, AAA battery, C battery, D battery, Nine-volt battery, Button cell, List of battery sizes, NEMA connector, AC power plugs and sockets, Mains electricity by country, Residual-current device).
    // i18n-skip-start
    const ELEC_ART = (() => {
      const fix = v => +(+v).toFixed(2), DARK = '#111';
      const fit = (wideU, tallU, x, y, wide, tall) => { const s = Math.min(wide / wideU, tall / tallU); return { s, ox: x + (wide - wideU * s) / 2, oy: y + (tall - tallU * s) / 2 }; };
      const group = (f, body) => `<g transform="translate(${fix(f.ox)} ${fix(f.oy)}) scale(${f.s.toFixed(4)})" fill="none" stroke="${DARK}" stroke-width="${fix(0.35 / f.s)}" stroke-linecap="round" stroke-linejoin="round">${body}</g>`;
      const art = (wideU, tallU, body) => (x, y, wide, tall) => group(fit(wideU, tallU, x, y, wide, tall), body);
      const rect = (x, y, w, h, r, more) => `<rect x="${fix(x)}" y="${fix(y)}" width="${fix(w)}" height="${fix(h)}" rx="${fix(r || 0)}" fill="#fff" ${more || ''}/>`;
      const path = (d, more) => `<path d="${d}" ${more || ''}/>`;
      const ring = (x, y, r, more) => `<circle cx="${fix(x)}" cy="${fix(y)}" r="${fix(r)}" fill="#fff" ${more || ''}/>`;
      const plus = (x, y, z) => path(`M${fix(x - z)} ${fix(y)}H${fix(x + z)}M${fix(x)} ${fix(y - z)}V${fix(y + z)}`);
      const minus = (x, y, z) => path(`M${fix(x - z)} ${fix(y)}H${fix(x + z)}`);

      // batteries at their real size, in mm: a round cell standing up, its + end at the top
      const cell = (x, base, dia, len) => {
        const nubW = Math.min(5.5, dia * 0.4), top = base - len;
        return rect(x + (dia - nubW) / 2, top, nubW, 1.4, 0.4) + rect(x, top + 1.2, dia, len - 1.2, Math.min(1.5, dia * 0.12))
          + path(`M${fix(x)} ${fix(top + 1.2 + (len - 1.2) * 0.22)}H${fix(x + dia)}`, 'stroke-width="0.25"')
          + plus(x + dia / 2, top + 1.2 + (len - 1.2) * 0.11, Math.min(2, dia * 0.16)) + minus(x + dia / 2, base - 4, Math.min(2, dia * 0.16));
      };
      const nine = (x, base) => {
        const w = 26.5, len = 48.5, top = base - len + 2.6;
        const hex = (cx, cy, r) => path('M' + [0, 1, 2, 3, 4, 5].map(k => `${fix(cx + r * Math.cos(k * Math.PI / 3))} ${fix(cy + r * Math.sin(k * Math.PI / 3))}`).join('L') + 'Z', 'fill="#fff"');
        return rect(x, top, w, len - 2.6, 2) + rect(x + 5, top - 2.6, 4.6, 2.8, 0.8) + hex(x + 19.5, top - 1.4, 3.6) + plus(x + 7.3, top + 5, 1.6) + minus(x + 19.5, top + 5, 1.6);
      };
      const coin = (cx, cy, r) => ring(cx, cy, r) + ring(cx, cy, r * 0.82, 'stroke-width="0.25"') + plus(cx, cy, Math.min(2, r * 0.3));
      const sizes = [['AAA', 10.5, 44.5], ['AA', 14, 50.5], ['C', 26.2, 50], ['D', 33.2, 61.5], ['9 V', 26.5, 48.5], ['CR2032', 20, 0], ['LR44', 11.6, 0]];
      // the row of real-size batteries; the names under them are drawn by the sheet, so they are translated
      const row = (x, y, wide, tall, say) => {
        const room = sizes.reduce((t, s) => t + s[1], 0), gap = (wide - room) / (sizes.length - 1), base = y + tall - 8;
        let at = x, body = '';
        const names = sizes.map(([name, dia, len]) => {
          if (name === '9 V') body += nine(at, base); else if (len) body += cell(at, base, dia, len); else body += coin(at + dia / 2, base - dia / 2, dia / 2);
          const mid = at + dia / 2; at += dia + gap; return say(name, mid, base + 5.2, 3.4, 700, 'middle');
        });
        return `<g fill="none" stroke="${DARK}" stroke-width="0.35" stroke-linecap="round" stroke-linejoin="round">${body}</g>` + names.join('');
      };

      // plugs and outlets, looked at from the front
      const blade = (x, y, w, h) => rect(x, y, w, h, 0.3);
      const plugA = art(40, 50, blade(13, 4, 2, 15) + blade(24.5, 4, 3, 15) + rect(8, 18, 24, 18, 4) + path('M17 36V46M23 36V46', 'stroke-width="1.2"'));
      const plugB = art(40, 50, blade(13, 4, 2, 15) + blade(24.5, 4, 3, 15) + rect(8, 18, 24, 18, 4) + path('M17 36V46M23 36V46', 'stroke-width="1.2"') + path('M18.4 18V3.1A1.6 1.6 0 0 1 21.6 3.1V18', 'fill="#fff"'));
      const face = (cx, cy) => rect(cx - 11, cy - 8, 22, 16, 5) + rect(cx - 5.6, cy - 5, 1.2, 5, 0.3) + rect(cx + 3.8, cy - 5, 1.6, 6.2, 0.3) + path(`M${cx - 1.4} ${cy + 5.6}V${cy + 3.6}A1.4 1.4 0 0 1 ${cx + 1.4} ${cy + 3.6}V${cy + 5.6}Z`);
      const outlet = art(40, 60, rect(6, 2, 28, 56, 2) + face(20, 16) + face(20, 44) + ring(20, 30, 1.2));
      const gfci = (x, y, wide, tall, say) => {
        const f = fit(40, 60, x, y, wide, tall), at = (ux, uy) => [f.ox + ux * f.s, f.oy + uy * f.s];
        const body = group(f, rect(6, 2, 28, 56, 2) + face(20, 13) + face(20, 47) + rect(12.5, 24.5, 15, 4.6, 1) + rect(12.5, 31, 15, 4.6, 1));
        const [tx, ty] = at(20, 27.9), [rx, ry] = at(20, 34.4);
        return body + say('TEST', tx, ty, 2.5, 700, 'middle') + say('RESET', rx, ry, 2.5, 700, 'middle');
      };
      const bar = art(90, 40, rect(2, 6, 78, 20, 3) + [14, 30, 46, 62].map(cx => rect(cx - 5, 10, 10, 12, 3) + rect(cx - 3, 12, 1, 4, 0.2) + rect(cx + 2, 12, 1.4, 4.6, 0.2) + path(`M${cx - 0.9} 20.4V19.2A0.9 0.9 0 0 1 ${cx + 0.9} 19.2V20.4Z`)).join('')
        + rect(71, 11, 6, 10, 1) + path('M80 16Q86 16 86 24Q86 34 70 34H40', 'stroke-width="1.2"'));

      // a power line on the ground and how far to stay back
      const line10 = (x, y, wide, tall, say, words) => {
        const f = fit(180, 50, x, y, wide, tall), at = (ux, uy) => [f.ox + ux * f.s, f.oy + uy * f.s];
        const pole = path('M20 46V6M10 10H30M12 10V8M28 10V8', 'stroke-width="1.4"');
        const wire = path('M28 9Q36 20 30 46M30 46Q40 47 60 45', 'stroke-width="0.9"');
        const sparks = path('M58 41L61 38M60 45L64 45M58 48L61 51', 'stroke-width="0.5"');
        const ground = path('M2 46H178', 'stroke-width="0.4"');
        const ripples = [8, 16, 24].map(r => `<ellipse cx="60" cy="46" rx="${r}" ry="${fix(r * 0.18)}" fill="none" stroke-width="0.25" stroke-dasharray="1.2 1"/>`).join('');
        const person = ring(165, 22, 3) + path('M165 25V36M165 36L161 46M165 36L169 46M165 28L159 33M165 28L171 33', 'stroke-width="0.9"');
        const arrow = path('M62 14H158M62 14l3 -2M62 14l3 2M158 14l-3 -2M158 14l-3 2', 'stroke-width="0.5"');
        const [mx, my] = at(110, 11);
        return group(f, ground + ripples + pole + wire + sparks + arrow + person) + say(words, mx, my, 3.3, 700, 'middle');
      };
      return { row, plugA, plugB, outlet, gfci, bar, line10 };
    })();
    // i18n-skip-end

    REF11.make(1148, 'ref-electricity', 'Batteries, plugs and safe use of electricity',
      'Battery sizes drawn at real size, button batteries and small children, plugs, outlets and power bars, plugs in other countries, safety at home and outside, first aid for an electric shock, and a classroom page.',
      { web: 'drawn', group: 'home', tags: 'home class', grades: 'K3 46 79 1012' },
      [['batteries', 'Batteries'], ['button', 'Button batteries and small children'], ['plugs', 'Plugs, outlets and power bars'], ['safety', 'Safety at home and outside'], ['shock', 'If someone gets an electric shock'], ['class', 'Classroom page: safe or not safe?']],
      [pSel('country', 'Help lines for', 'canada', [['canada', 'Canada'], ['states', 'United States']])],
      (K, get) => {
        const ART = ELEC_ART, canada = get('country') === 'canada';
        const real = (x, y, wide, tall) => ART.row(x, y, wide, tall, K.say);
        return {
          batteries: ['Batteries: sizes and safe use',
            ['p', 'The everyday sizes, drawn at their real size when the page is printed at 100%. The coin and button batteries are drawn from above.'],
            ['draw', 72, real],
            ['table', ['Size', 'Volts', 'Size in mm', 'Often found in'], [3, 2, 3, 6], [
              ['AAA', '1.5 V', '44.5 long, 10.5 across', 'Remote controls, small toys'],
              ['AA', '1.5 V', '50 long, 14 across', 'Toys, clocks, flashlights'],
              ['C', '1.5 V', '50 long, 26 across', 'Larger toys and flashlights'],
              ['D', '1.5 V', '61.5 long, 33 across', 'Big flashlights, radios'],
              ['9-volt (PP3)', '9 V', '48.5 × 26.5 × 17.5', 'Smoke alarms and other alarms, some toys'],
              ['CR2032 coin battery', '3 V', '20 across, 3.2 thick', 'Car key fobs, scales, small electronic devices'],
              ['LR44 button battery', '1.5 V', '11.6 across, 5.4 thick', 'Watches, calculators, small toys'],
            ], { shade: true }],
            ['small', 'Rechargeable AA and AAA batteries (Ni-MH) give about 1.2 V instead of 1.5 V. Most devices made for AA batteries work with either kind, unless the maker says otherwise.'],
            ['page'],
            ['h', 'Lithium-ion batteries (phones, laptops, e-bikes, power tools)'],
            ['dots', ['Do not use a battery that is swollen, dented or has a torn wrapper.', 'Charge where you can see it, at room temperature. Not on a bed or a couch, which keeps the heat in, and not by the door you would use to get out.', canada ? 'Use the charger that came with it. A new charger should carry a Canadian safety mark such as CSA, cUL or cETL.' : 'Use the charger that came with it. A new charger should carry the mark of a safety laboratory, such as UL or ETL.', 'Do not leave batteries in the sun or in a hot or cold car. Store them dry, at room temperature, away from children.', 'Never open, change or build a lithium-ion battery.'], 1],
            ['h', 'When a battery is finished'],
            ['dots', ['Batteries do not go in the household garbage. Your town or city says where to take them.', canada ? 'In Canada, call2recycle.ca shows the drop-off places near you, often in stores.' : 'In the United States, batterynetwork.org shows the drop-off places near you, often in stores.', 'Put tape over both sides of a button battery before you throw it out. Even a used one can still hurt a child.'], 1],
            ['h', 'Our batteries'],
            ['p', 'Write down what each device takes, so that the right batteries are in the drawer. Smoke alarms first.'],
            ['table', ['Device', 'Battery size', 'How many', 'Last changed'], [5, 3, 2, 3], [['Smoke alarm', '', '', '']].concat(Array.from({ length: 9 }, () => [{ pic: () => '', tall: 6.5 }, '', '', '']))],
          ],
          button: ['Button batteries and small children',
            ['warn', 'If you think a child has swallowed a button battery, go to the nearest emergency department at once. Do not wait for signs that something is wrong.'],
            ['p', 'A button battery stuck in a child’s throat makes a current in the wet throat, and this burns. It can burn through the food pipe in as little as 2 hours. Toddlers are most at risk. A used battery is dangerous too.'],
            ['h', 'On the way to the hospital'],
            ['steps', ['Do not make the child throw up.',
              'Honey can lessen the burn. Give it only if the child is 12 months old or more, the battery was swallowed less than 12 hours ago, and the child can swallow: 2 teaspoons (10 mL) every 10 minutes, up to 6 times. Never wait for honey: go.',
              'Bring the package, or another battery of the same kind, so the doctors know what it is.',
              canada ? 'Your provincial poison centre can also give advice, but call while somebody drives: do not wait at home.' : 'For advice on the way: the National Battery Ingestion Hotline, 1-800-498-8666, or a poison center, 1-800-222-1222.']],
            ['h', 'Where button batteries are found'],
            ['dots', ['Toys and games', 'Watches and calculators', 'Remote controls and car key fobs', 'Thermometers and bathroom scales', 'Hearing aids', 'Flameless candles and small lights', 'Musical cards and books', 'Clothing, shoes and jewellery that light up'], 2],
            ['h', 'Keeping children safe'],
            ['ticks', ['Know which things in your home have button batteries.', 'Choose toys whose battery cover closes with a screw. Check the covers often.', 'Stay with young children when they use things that hold button batteries.', 'Keep new and used batteries out of reach, and never near food or medicine.', 'Do not let children play with batteries or take them out.', 'Tape used batteries and get rid of them quickly.'], 1],
          ],
          plugs: ['Plugs, outlets and power bars',
            ['p', 'In Canada and the United States homes have 120 volts, and plugs are type A (two blades) or type B (two blades and a round pin).'],
            ['pics', 3, 34, [
              [ART.plugA, 'Two-blade plug (type A)', 'Often one blade is wider. It fits only one way, so the parts of the lamp or device are wired the safe way. Never force or file it.'],
              [ART.plugB, 'Three-prong plug (type B)', 'The round pin is the ground. If something goes wrong inside the device, the current goes to the ground and not through you. Never cut it off.'],
              [ART.outlet, 'Ordinary outlet', 'The longer slot matches the wider blade. Replace a cover plate that is broken or missing.'],
              [(x, y, wide, tall) => ART.gfci(x, y, wide, tall, K.say), 'Ground fault outlet (GFCI)', 'It cuts the power at once when current leaks out, for example through a person. It belongs near water: bathroom, kitchen, laundry room, outside. Press Test: the power goes off. Press Reset to bring it back.'],
              [ART.bar, 'Power bar', 'Choose one with a safety mark and a surge protector. Plug it straight into the wall.'],
              [ART.outlet, 'Tamper-resistant outlet', 'It looks like an ordinary outlet, but small shutters close the slots so that a child cannot push something in.'],
            ]],
            ['h', 'Extension cords and power bars'],
            ['dots', ['An extension cord is for a short time only. If you need an outlet for good, have a licensed electrician add one.', 'Plug fridges, air conditioners and space heaters straight into the wall, never into a cord or power bar.', 'Do not plug a power bar into another power bar, or one cord into another.', 'Do not plug many things into one outlet: the wires can overheat and start a fire.', 'The cord must be rated for at least as much power as the device. Use a heavy-duty cord for power tools.', 'Do not run cords under rugs or furniture, and do not nail or staple them down.', 'Throw out a cord that is cracked or frayed. Pull on the plug, not on the cord.', 'Keep a space heater 1 metre (3 feet) away from curtains, paper, bedding and rugs.'], 1],
            ['h', 'Plugs in other countries'],
            ['table', ['Country', 'Plug types', 'Volts'], [4, 3, 3], [
              ['Canada, United States', 'A, B', '120 V'],
              ['Mexico', 'A, B', '127 V'],
              ['United Kingdom', 'G', '230 V'],
              ['France', 'C, E', '230 V'],
              ['Australia', 'I', '230 V'],
            ], { shade: true }],
            ['small', 'A travel adapter changes only the shape of the plug, not the volts. A device made only for 120 V can be ruined on 230 V. Read the label on the charger or the device before you plug it in.'],
          ],
          safety: ['Safety at home and outside',
            ['h', 'Water and electricity'],
            ['dots', ['Keep radios, hair dryers, phones on chargers and heaters away from the bath and the sink.', 'Touch switches and plugs only with dry hands.', 'Never use an electric tool or turn the power on or off while you are standing in water.', 'If wiring or appliances got wet in a flood, do not walk into the water to reach the electrical panel. Call an electrician, and have everything checked before the power goes back on.'], 1],
            ['h', 'Small children'],
            ['dots', ['Use tamper-resistant outlets, and keep cover plates whole.', 'Keep cords away from small hands and mouths.', 'Teach older children not to yank cords out of the wall and not to overload outlets.'], 1],
            ['h', 'Power lines'],
            ['draw', 34, (x, y, wide, tall) => ART.line10(x, y, wide, tall, K.say, 'At least 10 m (33 ft), about the length of a bus')],
            ['dots', ['A power line that is down, sagging or damaged may be live, even with no sparks and no sound. Never touch it.', 'Stay back at least 10 metres (33 feet) and call 911. Keep other people back too. The ground near the line can carry current.', 'Stay away from anything touching the line: a tree, a fence, a car, a puddle.', 'If a line falls on your car, stay inside, call 911, and wait until the power is cut.', 'Keep yourself, ladders and tools at least 3 metres (10 feet) from overhead lines, for example when you trim trees or clean the eavestroughs.', 'Do not touch or open transformer boxes and other electrical equipment outside.'], 1],
            ['h', 'Buying and repairs'],
            ['dots', ['Buy electrical products with a recognized safety mark, from shops you trust.', 'Electrical work in the walls is for a licensed electrician.'], 1],
          ],
          shock: ['If someone gets an electric shock',
            ['warn', 'Look first, do not touch. If the person is still touching the source of the current, the current can go through you.'],
            ['steps', ['Call 911, or have someone else call.',
              'Turn off the power if you can, at the switch, the plug or the electrical panel. If you cannot, push the source away with something dry that does not carry current: cardboard, plastic or wood.',
              'If it is a power line: do not go near. Stay 10 metres (33 feet) back and wait for help.',
              'Once the person is free of the current, check the breathing. If they are not breathing, coughing or moving, start CPR.',
              'Cover burns with a clean cloth or sterile gauze, not a blanket or towel, whose threads stick. Do not break blisters or pull off burned clothes.',
              'Keep the person warm. Do not move them unless they are in danger where they are.']],
            ['h', 'Call 911 if the person has'],
            ['dots', ['Bad burns', 'Trouble breathing', 'A heartbeat that is not normal, or none', 'Confusion', 'Fainted or will not wake up', 'Fits (seizures)', 'Muscle pain or cramps'], 2],
            ['note', 'A shock can hurt inside the body without a mark on the skin. Anyone who got a shock should see a doctor, even if they feel fine. This page is general information, not training: a first aid course teaches CPR.'],
          ],
          class: ['Safe or not safe?',
            ['p', 'Read each card. Is it safe? If it is not, what should the person do instead?'],
            ['cards', 2, [
              ['The kite', 'Sam’s kite is stuck in the wires near the street. Sam wants to climb the pole to get it.'],
              ['Wet hands', 'Lea just washed her hands. She dries them before she plugs in the lamp.'],
              ['The toaster', 'The toast is stuck. Ali pokes it out with a fork while the toaster is plugged in.'],
              ['The baby', 'A baby is playing with the TV remote. The battery cover is open.'],
              ['The cord', 'The cord of the fan is cracked and the wires show. Mia tapes it and keeps using it.'],
              ['The storm', 'After a storm, a wire lies across the path. Noah walks the long way round and tells an adult.'],
              ['The bath', 'Jo wants music in the bath. He puts the plugged-in speaker on the edge of the tub.'],
              ['The plug', 'Kai pulls the plug out of the wall by holding the plug, not the cord.'],
            ]],
            ['h', 'I know'],
            ['ticks', ['Water and electricity do not mix.', 'I stay far from a wire on the ground and tell an adult.', 'I never put anything but a plug into an outlet.', 'Batteries are not toys. Small ones can hurt a baby.', 'I stay away from power lines, even to get a toy back.', 'If someone gets a shock, I do not touch them. I get an adult and call 911.'], 1],
          ],
        };
      });
