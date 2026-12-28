    // V10.1, reference sheet 38 of 50 (1146): seasonal home and garden jobs. Every page here was opened on 2026-12-22: CMHC About Your House CE 47 "Home Maintenance Schedule" (assets.cmhc-schl.gc.ca, 63218.pdf), ccohs.ca (Ladders - Portable), ontario.ca (Fire safety guidebook: smoke alarm information; Carbon monoxide safety), toronto.ca (Prevent or thaw frozen pipes; Snow shovelling), winnipeg.ca (How to get your home ready for winter), heartandstroke.ca (Stay heart healthy in the winter), nshealth.ca (Safe shovelling this winter), healthychildren.org (Lawnmower Safety, AAP), canada.ca (Testing your home for radon; Radon: what you need to know; Lyme disease: spread, prevention and risks; How to prevent tick bites; Prevention of West Nile virus), epa.gov (Health risk of radon), planthardiness.gc.ca, planthardiness.ars.usda.gov, yardandgarden.extension.iastate.edu (Selecting and planting spring-blooming bulbs), hort.extension.wisc.edu (Plant bulbs now for spring color), en.wikipedia.org (Hardiness zone; Ice dam (roof); Rain gutter); canada.ca (Keeping the Heat In, NRCan, opened 2026-12-23). The zones of the twelve cities, 2026-12-23: planthardiness.gc.ca, Plant Hardiness Zone by Municipality (1991-2020 zone), and for USDA its map of extreme minimum temperature zones 1991-2020, read at the centre of each city
    REF11.make(1146, 'ref-seasonal-jobs', 'Seasonal jobs for the home and garden',
      'What to look after in spring, summer, fall and winter, inside and outside, how to do the risky jobs safely, garden zones and bulbs, and a list to fill in.',
      { web: 'drawn', group: 'home', tags: 'home class', grades: '46 79 1012' },
      [['year', 'The year at a glance'], ['spring', 'Spring'], ['summer', 'Summer'], ['fall', 'Fall'], ['winter', 'Winter'], ['safety', 'Doing the jobs safely'], ['garden', 'Garden zones and bulbs'], ['plan', 'Our list for the year']],
      [pSel('country', 'Rules and maps for', 'canada', [['canada', 'Canada'], ['states', 'United States']])],
      (K, get) => {
        const canada = get('country') === 'canada', say = K.say;
        // i18n-skip-start
        const DARK = '#111', ICE = '#dfe3ea', fix = v => +(+v).toFixed(2);
        // a drawing in its own units, set in the middle of its room; outlines stay 0.35 mm; marks: [text, u, v, anchor]
        const pic = (wideU, tallU, body, marks) => (x, y, wide, tall) => {
          const s = Math.min(wide / wideU, tall / tallU), ox = x + (wide - wideU * s) / 2, oy = y + (tall - tallU * s) / 2;
          return `<g transform="translate(${fix(ox)} ${fix(oy)}) scale(${s.toFixed(4)})" fill="none" stroke="${DARK}" stroke-width="${fix(0.35 / s)}" stroke-linecap="round" stroke-linejoin="round">${body}</g>`
            + (marks || []).map(([t, u, v, anchor]) => say(t, ox + u * s, oy + v * s, 3.6, 700, anchor || 'middle')).join('');
        };
        const line = (a, b, c, d, more) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" ${more || ''}/>`;
        const path = (d, more) => `<path d="${d}" ${more || ''}/>`;
        const arrow = (a, b, c, d) => { const ang = Math.atan2(d - b, c - a), h = 3; return line(a, b, c, d) + path(`M${fix(c - h * Math.cos(ang - 0.45))} ${fix(d - h * Math.sin(ang - 0.45))}L${c} ${d}L${fix(c - h * Math.cos(ang + 0.45))} ${fix(d - h * Math.sin(ang + 0.45))}`); };
        const both = (a, b, c, d) => arrow((a + c) / 2, (b + d) / 2, a, b) + arrow((a + c) / 2, (b + d) / 2, c, d);
        const dash = 'stroke-dasharray="2 1.6"';

        // the 4-to-1 rule: 4 up, 1 out, and 1 m above the edge
        const LADDER = (() => {
          const bx = 40, by = 104, tx = 60, ty = 24, top = 6, ux = (tx - bx) / (by - ty), px = 0.97 * 2.4, py = 0.2425 * 2.4, endX = tx + (ty - top) * ux;
          let rungs = '';
          for (let v = by - 6; v > top + 2; v -= 8) { const u = bx + (by - v) * ux; rungs += line(fix(u - px), fix(v - py), fix(u + px), fix(v + py)); }
          return pic(100, 116,
            line(10, 104, 92, 104, 'stroke-width="1"') + `<rect x="60" y="24" width="30" height="80" fill="${ICE}"/>` + line(60, 24, 90, 24, 'stroke-width="1"')
            + line(fix(bx - px), fix(by - py), fix(endX - px), fix(top - py), 'stroke-width="1.1"') + line(fix(bx + px), fix(by + py), fix(endX + px), fix(top + py), 'stroke-width="1.1"') + rungs
            + line(28, 24, 58, 24, dash) + both(32, 25, 32, 103) + both(41, 110, 59, 110) + line(62, 6, 74, 6, dash) + both(70, 7, 70, 23),
            [['4', 26, 66], ['1', 50, 115.5], ['1 m', 79, 17, 'start']]);
        })();

        // eavestrough, downspout and an extension that carries water away; the ground slopes away from the wall
        const DOWNSPOUT = pic(110, 80,
          `<rect x="8" y="16" width="34" height="44" fill="#fff"/>` + path('M4 18L25 4L46 18', 'stroke-width="1"') + path('M42 17h7v5h-7', 'fill="#fff"')
          + path('M45 22V58q0 3 3 3H74', 'stroke-width="2.4"') + path('M45 22V58q0 3 3 3H74', `stroke="#fff" stroke-width="1.4"`)
          + path('M42 60L104 70', 'stroke-width="1"') + `<rect x="8" y="60" width="34" height="14" ${dash}/>` + arrow(78, 63, 92, 66) + arrow(82, 58, 96, 61)
          + path('M8 74h34', dash));

        // the outdoor tap: a valve inside, closed; the tap outside, open, with the hose taken off
        const TAP = pic(110, 64,
          `<rect x="48" y="4" width="10" height="56" fill="${ICE}"/>` + line(4, 30, 58, 30, 'stroke-width="2"') + `<circle cx="26" cy="30" r="4" fill="#fff"/>` + line(26, 26, 26, 18, 'stroke-width="1.2"') + line(21, 18, 31, 18, 'stroke-width="1.2"')
          + path('M58 28h8v8', 'stroke-width="2"') + line(62, 24, 70, 24, 'stroke-width="1.2"') + line(66, 24, 66, 28)
          + path('M66 40v2M66 46v2', 'stroke-width="1"') + path('M80 44q6 -6 14 0t14 0', 'stroke-width="2.2"') + `<rect x="76" y="41" width="5" height="6" fill="#fff"/>`);

        // a big bulb deep, a small bulb near the top; depth is measured from the bottom of the bulb
        const bulb = (cx, base, h) => {
          const w = h * 0.8;
          return path(`M${cx} ${base - h}C${fix(cx + w * 0.15)} ${fix(base - h * 0.7)} ${fix(cx + w * 0.65)} ${fix(base - h * 0.55)} ${fix(cx + w * 0.5)} ${fix(base - h * 0.2)}Q${fix(cx + w * 0.4)} ${base} ${cx} ${base}Q${fix(cx - w * 0.4)} ${base} ${fix(cx - w * 0.5)} ${fix(base - h * 0.2)}C${fix(cx - w * 0.65)} ${fix(base - h * 0.55)} ${fix(cx - w * 0.15)} ${fix(base - h * 0.7)} ${cx} ${base - h}Z`, 'fill="#fff"')
            + [-3, -1, 1, 3].map(d => line(fix(cx + d * h * 0.08), base, fix(cx + d * h * 0.14), fix(base + h * 0.25))).join('');
        };
        let grass = ''; for (let u = 6; u < 104; u += 6) grass += line(u, 12, u + 1.5, 8);
        const BULBS = pic(110, 74, line(2, 12, 108, 12, 'stroke-width="1"') + grass + bulb(34, 62, 22) + bulb(76, 34, 13) + both(14, 13, 14, 61) + line(10, 62, 28, 62, dash) + both(94, 13, 94, 33) + line(82, 34, 98, 34, dash));

        // an ice dam: heat melts the snow higher up, the water freezes again over the cold edge and backs up under the shingles
        const ICEDAM = pic(112, 70,
          `<rect x="20" y="46" width="88" height="22" fill="${ICE}" stroke="none"/>` + line(20, 46, 20, 68, 'stroke-width="1"') + line(20, 46, 106, 46, 'stroke-width="0.8"')
          + path('M22 44.6L18.7 38.4L80 6.1L109.3 21.6L106 27.7L80 14Z', 'fill="#fff" stroke-width="0.6"')
          + path('M8 52L80 14L106 27.7', 'stroke-width="1.6"')
          + path('M10 51L22 44.6L19 38.8Q11 41 3 47.5L3 51Z', 'fill="#aeb5c2" stroke-width="0.8"') + path('M3 51L4.5 59L6 51M6.5 51L8 57.5L9.5 51', 'fill="#aeb5c2" stroke-width="0.6"')
          + line(23.4, 42.4, 43.4, 31.9, 'stroke-width="0.8" stroke-dasharray="1.6 1.2"') + arrow(25, 45.8, 35, 40.5)
          + arrow(44, 64, 44, 37) + arrow(58, 64, 58, 30) + arrow(72, 64, 72, 22));
        // i18n-skip-end

        return {
          year: ['The year at a glance',
            ['p', canada ? 'A house and a yard need different care in each season. Let the weather tell you when to start, not the calendar: spring does not come at the same time in Victoria and in Winnipeg. Canada Mortgage and Housing Corporation (CMHC) gives no months in its home maintenance schedule for that reason.' : 'A house and a yard need different care in each season. Let the weather tell you when to start, not the calendar: spring does not come at the same time in Georgia and in Minnesota.'],
            ['table', ['Season', 'In the house', 'Outside', 'Safety'], [2, 5, 5, 4], [
              ['Spring', 'Look for what the winter broke. Check the sump pump before the snow melts. Clean the windows and put the screens in.', 'Clear the eavestroughs and drains. Turn the outdoor water back on once frost is over. Mend fences and steps.', 'Test the smoke and carbon monoxide alarms. Ticks come back.'],
              ['Summer', 'Keep the basement dry. Clean the dryer duct. Paint, oil and tighten what needs it.', 'Mow, water and weed. Empty standing water every few days. Look at the roof from the ground.', 'Mowers, ladders, sun and ticks.'],
              ['Fall', 'Have the furnace checked. Change its filter. Seal drafts around windows and doors.', 'Clear the leaves from the eavestroughs. Drain the hoses and shut off the outdoor tap. Plant bulbs. Store the garden furniture.', canada ? 'Test the alarms. Start a radon test.' : 'Test the alarms. Test for radon.'],
              ['Winter', 'Change the furnace filter every month. Watch for wet windows and frost in the attic.', 'Keep snow away from vents, the gas meter and basement windows. Watch for ice on the roof edge.', 'Shovel with care. Check the cords of holiday lights.'],
            ], { shade: true }],
            ['h', 'All year'],
            ['dots', ['Press the test button of each smoke alarm once a month.', 'Press the test button of the special safety outlets (GFCI) in kitchens and bathrooms once a month: the reset button should pop out.', 'Replace smoke alarms after 10 years, and carbon monoxide alarms when the maker says. A chirping alarm needs a new battery, or is too old.','Keep air vents, inside and outside, free of snow, leaves and furniture.', 'Look for loose handrails, lifting floors and other dangers, and fix them.', 'If young children live in the house, cover the outlets they can reach.'], 1],
            ['note', 'Some jobs are for a professional: the roof, the chimney, gas appliances and wiring. If you rent, tell the landlord about anything that is broken or lets in cold air.'],
          ],
          spring: ['Spring: see what the winter left',
            ['h', 'In the house'],
            ['ticks', ['Walk through the house and write down what is broken, cracked, wet or loose.', 'Make sure the sump pump works before the thaw, and that its pipe sends water away from the house.', 'Look at the basement walls for cracks, leaks or damp spots.', 'Change or clean the furnace filter: every month while the heat is on.', 'Test the smoke and carbon monoxide alarms, and change the batteries.', 'Have the fireplace, wood stove and chimney cleaned if you used them.', 'Clean the windows and screens. Mend torn screens before you put them in.', 'Turn on the air conditioner and check that it cools. Have it serviced every two or three years.'], 1],
            ['h', 'Outside'],
            ['ticks', ['Open the valve to the outdoor tap again, once there is no more danger of frost.', 'Clear the eavestroughs and downspouts, tighten loose joints, and make sure the water flows away from the house.', 'Clear ditches and culverts of branches and leaves.', 'Level steps and decks that the frost has pushed up.', 'Close holes in the outside walls where bats, squirrels or mice could get in.', 'Rake up dead leaves and branches, and feed young trees if they need it.'], 1],
            ['pics', 2, 34, [
              [DOWNSPOUT, 'Water away from the house', 'The ground should slope down, away from the walls, and the downspout should carry the water well away from them.'],
              [TAP, 'The outdoor tap in spring', 'Inside, open the valve that feeds the outdoor tap. Outside, close the tap, then connect the hose.'],
            ]],
          ],
          summer: ['Summer: small repairs while it is warm',
            ['h', 'In the house'],
            ['ticks', ['Keep the basement air below 60% humidity. A dehumidifier helps.', 'Clean or change the air conditioner filter.', 'If cold water pipes drip with water from the air, dry the air or wrap the pipes.', 'Pour some water in floor drains and in sinks or tubs nobody uses, so that the trap stays full and keeps sewer smells out.', 'Take the dryer duct off and vacuum the lint out of it, around the dryer and in the vent hood outside.', 'Check that every handrail and railing is solid.', 'Oil door hinges and tighten their screws. Check that windows open and close easily.', 'Check that the automatic garage door goes back up when something is in its way.'], 1],
            ['h', 'Outside'],
            ['ticks', ['From the ground, look at the roof: sagging, missing shingles, cracks around the chimney.', 'Replace cracked caulking around windows, doors and pipes.', 'Cut branches that hang over the roof or the wires, or ask the power company.', 'Pull plants and roots away from the walls.', 'Mend the driveway, walkways and steps.', 'Mow often: short grass has fewer ticks.', 'Empty standing water: old tires, toys, flowerpots, wading pools, rain barrels. Change the water in pet dishes and bird baths at least twice a week, because mosquitoes lay their eggs in still water.'], 1],
            ['note', 'Paint, caulk and stain need dry weather. Read the can for the lowest temperature and how long it must stay dry.'],
          ],
          fall: ['Fall: get ready for the cold',
            ['h', 'Heating'],
            ['ticks', [canada ? 'Have the furnace, fireplace, water heater and other appliances that burn fuel checked by a professional before it gets cold. Ontario’s fire safety advice says every year; CMHC’s schedule says every two years for a gas furnace and every year for an oil furnace, or what the maker says.' : 'Have the furnace, fireplace, water heater and other appliances that burn fuel checked by a professional every year before it gets cold.', 'Look in the chimney for nests before you turn the heat on.', 'Put in a clean furnace filter, and check it every month while the heat is on.', 'Vacuum the electric baseboard heaters. Let the air out of hot water radiators.', 'Test the smoke and carbon monoxide alarms, and change the batteries.'], 1],
            ['h', 'Doors, windows and water'],
            ['ticks', ['Replace worn weatherstripping on doors and windows. Put the storm windows back.', 'Check that the door from the garage to the house closes by itself, all the way.', 'Clear the leaves from the eavestroughs and the roof, and test the downspouts.', 'Take off the hoses, drain them and put them away. Close the valve inside for the outdoor tap, then open the tap outside to let the water out.', 'Find the main water shut-off valve and make sure it turns.', 'Wrap water pipes in cold places, such as a crawl space or garage, with foam pipe covers.', 'Cover the outdoor part of the air conditioner and turn off its power.'], 1],
            ['h', 'Yard and garden'],
            ['ticks', ['Put away garden furniture. Protect young trees and bushes from the winter.', 'Plant spring bulbs (see Garden zones and bulbs).', 'Rake leaves away from the edges of the lawn, stone walls and wood piles, where ticks hide.', 'A well: have the water tested for bacteria every six months. A septic tank: have it measured, and pumped out at least every three years.'], 1],
            ['h', 'Radon'],
            ['p', canada ? 'Radon is a gas from the ground that you cannot see, smell or taste. Every home has some. Health Canada says to test for at least 3 months, best in fall or winter when windows stay closed, with a kit or a certified professional. If the result is 200 Bq/m³ or more, have it lowered by a certified professional. The higher the level, the sooner.' : 'Radon is a gas from the ground that you cannot see, smell or taste. The only way to know how much you have is to test. The EPA says to fix your home if radon is 4 pCi/L (150 Bq/m³) or more, and to think about fixing it between 2 and 4 pCi/L.'],
          ],
          winter: ['Winter: watch and keep clear',
            ['h', 'In the house'],
            ['ticks', ['Change or clean the furnace filter every month. Check the filters of an air exchanger every two months.', 'Wet windows, frost or mould mean the air is too damp. Run the bathroom and kitchen fans.', 'Keep rooms with water pipes warm, above 8 °C (46 °F), and keep the garage door closed if pipes run through it.', 'Check the gauge on each fire extinguisher. Practise the way out of the house in a fire.'], 1],
            ['h', 'Outside'],
            ['ticks', ['Keep snow and ice away from the gas meter, the furnace and dryer vents, and the basement windows.', 'Watch the roof edge for thick ice and long icicles.'], 1],
            ['h', 'Ice dams and drafts'],
            ['cards', 3, [
              ['An ice dam', 'Heat from the house melts the snow higher up. The water freezes again at the cold edge and backs up under the shingles. More attic insulation helps. Do not climb on an icy roof.', { pic: ICEDAM, tall: 27 }],
              ['Find drafts', ['On a cold, windy day, hold lit incense sticks near a likely leak. If the smoke blows sideways, air is getting through.', 'Look at windows, doors, outlets, ceiling lights, baseboards, the attic hatch, and pipes through walls.']],
              ['Stop drafts', ['Weatherstripping around doors and windows, and a door sweep under an outside door.', 'Foam gaskets behind the covers of outlets and switches on outside walls.', 'Caulking for small cracks. Near a chimney or a hot pipe, only caulking made for heat.']],
            ]],
          ],
          safety: ['Doing the jobs safely',
            ['h', 'Ladders'],
            ['cards', 2, [
              ['The 4-to-1 rule', 'For every 4 m (or 4 ft) of height up the wall, set the feet of the ladder 1 m (or 1 ft) out from it. To step onto a roof, the ladder must reach 1 m (3 ft) above the edge.', { pic: LADDER, tall: 34 }],
              ['Every time', ['Set the feet on firm, level ground.', 'Keep three points on the ladder: two hands and a foot, or two feet and a hand.', 'Hold the rungs, not the side rails.', 'One person on the ladder at a time.', 'Have someone hold the bottom, or tie it.']],
            ]],
            ['h', 'Shovelling snow'],
            ['p', 'Shovelling is hard work for the heart. If you have heart trouble, ask your doctor first, and ask someone for help.'],
            ['dots', ['Warm up first and wear boots that do not slip. Shovel early and often: fresh snow is lighter.', 'Push the snow instead of lifting it. To lift, bend the knees, not the back. Rest every 5 to 10 minutes.'], 2],
            ['warn', 'Chest pain or pressure, trouble breathing, or pain going into the arm, neck or back: stop and call 911.'],
            ['h', 'Lawn mowers'],
            ['dots', ['The American Academy of Pediatrics says a child should be at least 12 to use a push power mower and 16 for a riding mower, and should never ride on one.', 'Pick up stones, sticks and toys first: the blade can throw them. Wear closed shoes and eye protection.'], 2],
            ['h', 'Tick bites'],
            ['dots', ['In tall grass and bushes: closed shoes, long light-coloured clothes, pants tucked into socks, repellent with DEET or icaridin.', 'Back inside: check your whole body, the children and the pets. Dry clothes 10 minutes on high heat.'], 2],
          ],
          garden: ['Garden zones and bulbs',
            ['h', 'Hardiness zones'],
            ['p', 'A hardiness zone tells you which plants can live through the winter where you are. A plant for zone 4 lives in zone 4 and in warmer zones.'],
            ...(canada ? [
              ['p', 'Canada’s map also counts frost-free days, rain, snow and wind. Many labels give the United States (USDA) zone instead. These are for the centre of each city, 1991 to 2020; the suburbs can differ.'],
              ['table', ['City', 'Canada', 'USDA', 'City', 'Canada', 'USDA'], [4, 2, 2, 4, 2, 2], [
                ['Victoria', '9a', '9b', 'St. John’s', '6a', '7b'], ['Vancouver', '9a', '9a', 'Ottawa', '5a', '5a'], ['Toronto', '7a', '7a', 'Calgary', '4a', '4b'],
                ['Halifax', '6b', '7a', 'Edmonton', '4a', '4a'], ['Montréal', '5b', '5b', 'Winnipeg', '3b', '4a'], ['Saskatoon', '3a', '4a', 'Yellowknife', '1b', '3a'],
              ], { size: 0.95 }],
              ['small', 'Find your own zone on Natural Resources Canada’s site, planthardiness.gc.ca. Ask a local garden centre for the usual last spring frost and first fall frost, and write them on the last page.'],
            ] : [
              ['p', 'The United States Department of Agriculture (USDA) map is based on the coldest night of the year, on average. Each zone covers 10 °F; a and b split it in two.'],
              ['table', ['Zone', 'Coldest night, on average', 'Zone', 'Coldest night, on average'], [1, 5, 1, 5], [
                ['3', '−40 to −30 °F (−40 to −34 °C)', '7', '0 to 10 °F (−18 to −12 °C)'], ['4', '−30 to −20 °F (−34 to −29 °C)', '8', '10 to 20 °F (−12 to −7 °C)'],
                ['5', '−20 to −10 °F (−29 to −23 °C)', '9', '20 to 30 °F (−7 to −1 °C)'], ['6', '−10 to 0 °F (−23 to −18 °C)', '10', '30 to 40 °F (−1 to 4 °C)'],
              ], { size: 0.95 }],
              ['small', 'Find your own zone by ZIP code on the USDA site, planthardiness.ars.usda.gov. Ask a local garden centre for the usual last spring frost and first fall frost, and write them on the last page.'],
            ]),
            ['h', 'Spring bulbs are planted in the fall'],
            ['cards', 2, [
              ['How deep', ['Plant a bulb two to three times as deep as it is tall, measured from the bottom of the bulb, pointed end up.', 'Tulips, daffodils, hyacinths: 15 to 20 cm (6 to 8 in) deep, 10 to 15 cm (4 to 6 in) apart.', 'Crocus, snowdrops, squill: 8 to 10 cm (3 to 4 in) deep, 5 to 8 cm (2 to 3 in) apart.',]],
              ['When', ['Once the soil has cooled in the fall, up to a couple of weeks before the ground freezes. Water them if the soil is dry.'], { pic: BULBS, tall: 34 }],
            ]],
          ],
          plan: ['Our list for the year',
            ['fields', 2, ['Our hardiness zone:', 'Last spring frost, usually:', 'First fall frost, usually:', 'Furnace last checked:', 'Smoke alarms put in (year):', 'Radon tested (dates):']],
            ['fields', 1, ['Main water shut-off is here:', 'Outdoor tap valve is here:', 'Who to call for repairs:']],
            ['h', 'Spring'], ['lines', 3],
            ['h', 'Summer'], ['lines', 3],
            ['h', 'Fall'], ['lines', 3],
            ['h', 'Winter'], ['lines', 3],
          ],
        };
      });
