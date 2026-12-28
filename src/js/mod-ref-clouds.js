    // V10.1, reference sheet 47 of 50 (1155): clouds. Every page here was opened on 2026-12-23: noaa.gov JetStream (Ten Basic Clouds, with the definitions of the WMO International Cloud Atlas; How Clouds Form), cloudatlas.wmo.int (Genera), metoffice.gov.uk (Clouds; High clouds; Mid-level clouds; Low-level clouds), en.wikipedia.org (Cloud; List of cloud types), canada.ca (Lightning safety; Lightning safety overview), weather.gov (lightning safety page, title only), and two cloud charts in a Google image search (Met Office / WMO, UCAR) compared before drawing.
    // i18n-skip-start
    const CLOUD_ART = (() => {
      const fix = v => +(+v).toFixed(2), DARK = '#111', W = 90, H = 32;
      const fit = (wideU, tallU, x, y, wide, tall) => { const s = Math.min(wide / wideU, tall / tallU); return { s, ox: x + (wide - wideU * s) / 2, oy: y + (tall - tallU * s) / 2 }; };
      const path = (d, more) => `<path d="${d}" ${more || ''}/>`;
      const thin = pen => `stroke-width="${fix(pen * 0.6)}"`;
      // a heap: a flat base and a row of round bumps over the top, like a cauliflower
      const heap = (cx, base, wide, tall, bumps) => {
        const spots = [];
        for (let step = 0; step <= bumps; step++) { const turn = Math.PI - Math.PI * step / bumps; spots.push([cx + wide / 2 * Math.cos(turn), base - tall * Math.sin(turn)]); }
        let d = `M${fix(spots[0][0])} ${fix(base)}`;
        for (let step = 1; step < spots.length; step++) { const [x0, y0] = spots[step - 1], [x1, y1] = spots[step], r = fix(Math.hypot(x1 - x0, y1 - y0) * 0.62); d += `A${r} ${r} 0 0 1 ${fix(x1)} ${fix(y1)}`; }
        return path(d + 'Z', 'fill="#fff"');
      };
      const shade = (cx, base, wide, pen) => path(`M${fix(cx - wide * 0.32)} ${fix(base - 1.1)}H${fix(cx + wide * 0.32)}`, thin(pen));
      const lines = (x1, x2, y1, y2, gap, pen) => { let d = ''; for (let y = y1; y <= y2 + 0.01; y += gap) d += `M${fix(x1)} ${fix(y)}H${fix(x2)}`; return path(d, thin(pen)); };
      const rain = (x1, x2, y1, y2, gap, pen, more) => { let d = ''; for (let x = x1; x <= x2 + 0.01; x += gap) d += `M${fix(x)} ${fix(y1)}l-1.4 ${fix(y2 - y1)}`; return path(d, thin(pen) + (more || '')); };
      const ground = pen => path(`M0 31H${W}`) + path('M84 31v-2.6') + `<circle cx="84" cy="27.5" r="1.7" fill="#fff"/>` + path('M5 31v-3h5v3M4.3 28.2l3.2-2.6l3.2 2.6');
      // each cloud in a box 90 wide and 32 tall; pen is the line width in these units
      const BODY = {
        cirrus: pen => path('M6 23Q24 22 34 12q2-2.6 5-1.4M28 27Q47 25 57 14q2-2.2 4.6-1M54 20Q70 18 80 8q2-2 4.6-0.8M14 13Q27 12 37 5M48 9Q61 8 70 3') + path('M10 24.5Q26 23.5 35 15M32 28.5Q48 27 58 17M58 21.5Q71 19.5 80 11', thin(pen)),
        cirrocumulus: pen => { let d = ''; for (let row = 0; row < 5; row++) for (let col = 0; col < 15; col++) { if ((row * 3 + col) % 7 === 3) continue; const x = 9 + col * 5 + (row % 2) * 2.5 - row * 1.2, y = 6 + row * 4.4 + col * 0.25; d += `M${fix(x)} ${fix(y)}a1.6 1.15 0 0 1 3.2 0`; } return path(d); },
        cirrostratus: pen => `<circle cx="62" cy="13" r="2.2"/>` + `<circle cx="62" cy="13" r="9.5" ${thin(pen)}/>` + path('M3 5Q25 3.5 45 5T88 5M3 9.5Q25 8 45 9.5T88 9.5M3 17Q25 15.5 45 17T88 17M3 21.5Q25 20 45 21.5T88 21.5M3 26Q25 24.5 45 26T88 26', thin(pen)),
        altocumulus: pen => { let out = ''; const jog = [0.8, -1.2, 0.3, 1.5, -0.6, 1.1, -1.4, 0.4, -0.2]; [[9, 5, 2.2, 8], [15.5, 6.5, 2.8, 7], [23, 8, 3.4, 6]].forEach(([base, wide, tall, count], row) => { for (let spot = 0; spot < count; spot++) { const wobble = jog[(spot + row * 3) % jog.length], size = 1 + wobble * 0.12; out += heap(8 + row * 2 + spot * (80 / count) + wide / 2 + wobble * 1.6, base + wobble * 0.5, wide * size, tall * size, 4); } }); return out; },
        altostratus: pen => path('M0 3H90') + path('M90 18Q72 20.5 56 18.5T22 19.5T0 18') + lines(1, 89, 6, 16, 2, pen) + `<circle cx="40" cy="10.5" r="3.4" fill="#fff" ${thin(pen)} stroke-dasharray="0.8 0.8"/>`,
        nimbostratus: pen => { let edge = 'M90 16.4'; for (let bump = 0; bump < 18; bump++) edge += 'q-2.5 2.4-5 0'; return path('M0 2H90V16.4' + edge.slice(8) + 'Z', 'fill="#fff" stroke="none"') + path('M0 2H90') + path(edge) + lines(1, 89, 4, 15, 1.6, pen) + rain(8, 86, 19, 30.5, 3.4, pen); },
        stratocumulus: pen => { let out = ''; for (let cx = 9; cx < 86; cx += 13) out += heap(cx, 12, 11.5, 4, 4); for (let cx = 8; cx < 88; cx += 16.5) out += heap(cx, 21, 15, 5.6, 5) + shade(cx, 21, 15, pen); return out; },
        stratus: pen => path('M0 31L0 22Q10 14 22 21Q34 28 48 31Z', 'fill="#fff"') + path('M0 6.5H90V17H0Z', 'fill="#fff" stroke="none"') + path('M2 7Q24 5.5 45 7T88 7', thin(pen)) + path('M2 17H88') + lines(4, 86, 9.5, 15, 1.8, pen),
        cumulus: pen => heap(30, 23, 30, 18, 7) + shade(30, 23, 30, pen) + heap(64, 20, 16, 8.5, 5) + shade(64, 20, 16, pen) + heap(82, 14, 9, 4.5, 4),
        cumulonimbus: pen => heap(45, 25, 34, 17, 8) + path('M31 11Q24 6 7 3.5Q45 1.4 83 3.5Q66 6 59 11Z', 'fill="#fff"') + path('M13 4.2H30M60 4H77', thin(pen)) + shade(45, 25, 34, pen) + rain(33, 57, 26.2, 30.5, 3, pen) + path('M67 24.5l-2.2 3h2.4l-2.4 3.4', 'stroke-width="' + fix(pen * 1.2) + '"'),
        fog: pen => path('M8 31V25M8 22.5' + 'm0 0') + `<circle cx="20" cy="26" r="2.4" fill="#fff"/>` + path('M20 31V28.4M40 31v-3.4h6v3.4M39.2 27.6l3.8-3l3.8 3') + `<circle cx="66" cy="24.5" r="3" fill="#fff"/>` + path('M66 31V27.5') + path('M0 18H90V31H0Z', 'fill="#fff" fill-opacity="0.72" stroke="none"') + lines(2, 88, 19, 30, 1.8, pen) + path(`M0 31H${W}`),
        contrail: pen => path('M70 9l6-1.6l1.2 0.6l-5.2 2.4ZM73.5 8.6l-1.6-2.6M73 10l-1 2.4') + path('M70 9.2L34 15.5M70 10.2L34 16.6') + path('M34 16Q26 17.5 18 20.5q-3 1-6 0.6M33 16.8Q24 19.6 16 24q-2.6 1.3-5 1', thin(pen)) + path('M33 15.4Q26 15.8 16 17', thin(pen)),
        lenticular: pen => path('M16 31L38 16L48 22L58 13L80 31Z', 'fill="#fff"') + path('M34 9Q51 2 68 9Q51 12.5 34 9Z', 'fill="#fff"') + path('M38 5.6Q51 0.6 64 5.6', thin(pen)) + path(`M0 31H${W}`),
        mammatus: pen => { let top = 'M4 6H86', bottom = 'M4 6V10'; for (let k = 0; k < 9; k++) bottom += 'a4.6 4.6 0 0 0 9.1 0'; let second = 'M8.5 14.4'; for (let k = 0; k < 8; k++) second += 'a4.6 3.8 0 0 0 9.1 0'; return path(top) + path(bottom + 'V6') + path(second, thin(pen)) + lines(10, 80, 7.6, 7.6, 1, pen); },
        virga: pen => heap(30, 12, 34, 9, 7) + shade(30, 12, 34, pen) + heap(68, 10, 22, 6.5, 6) + path('M17 13.5Q16 19 19 23M23 13.5Q22 20 25 25M29 13.5Q28 19 31 23.5M35 13.5Q34 20 37 24M41 13.5Q40 18 43 22M61 11.5Q60 16 63 19.5M67 11.5Q66 17 69 21M73 11.5Q72 16 75 19', thin(pen) + ' stroke-dasharray="1.6 0.9"') + path(`M0 31H${W}`),
        halo: pen => `<circle cx="45" cy="15" r="2.6"/>` + `<circle cx="45" cy="15" r="11.5"/>` + path('M3 6Q24 4.5 45 6T88 6M3 25Q24 23.5 45 25T88 25', thin(pen)) + `<circle cx="78" cy="15" r="1.6"/><circle cx="78" cy="15" r="3.4" ${thin(pen)}/><circle cx="78" cy="15" r="4.6" ${thin(pen)}/>`,
      };
      const sky = (name, withGround) => (x, y, wide, tall) => {
        const f = fit(W, H, x, y, wide, tall), pen = 0.38 / f.s;
        return `<g transform="translate(${fix(f.ox)} ${fix(f.oy)}) scale(${f.s.toFixed(4)})" fill="none" stroke="${DARK}" stroke-width="${fix(pen)}" stroke-linecap="round" stroke-linejoin="round">${BODY[name](pen)}${withGround ? ground(pen) : ''}</g>`;
      };
      // the chart: 180 wide and 95 tall, the ground at 90, low clouds under 62, middle under 34
      const CHART = { W: 180, H: 95 };
      const chart = (x, y, wide, tall) => {
        const f = fit(CHART.W, CHART.H, x, y, wide, tall), pen = 0.36 / f.s;
        const put = (name, px, py, k, label, lx, ly) => `<g transform="translate(${px} ${py}) scale(${k})" stroke-width="${fix(pen / k)}">${BODY[name](pen / k)}</g>` + `<text x="${lx}" y="${ly}" font-size="3.4" font-weight="700" fill="${DARK}" stroke="none" font-family="Helvetica, Arial, sans-serif">${label}</text>`;
        const tower = heap(47, 80, 14, 22, 9) + heap(68, 80, 13, 30, 10) + heap(57, 80, 28, 50, 22) + path('M46 33Q40 23 33 16Q57 12 81 16Q74 23 68 33Z', 'fill="#fff"') + path('M37 17H52M60 16.6H76', thin(pen)) + rain(47, 68, 81.5, 89, 3, pen) + `<text x="76.5" y="52" font-size="3.4" font-weight="700" fill="${DARK}" stroke="none" font-family="Helvetica, Arial, sans-serif">Cb</text>`;
        const levels = path('M32 62H180M32 34H180', `${thin(pen)} stroke-dasharray="2 1.5"`) + path('M32 90H180') + path('M150 90Q160 82 170 86Q175 88 180 87', thin(pen));
        const body = levels + tower
          + put('cirrus', 92, 5, 0.32, 'Ci', 92, 19) + put('cirrocumulus', 122, 6, 0.32, 'Cc', 124, 19) + put('cirrostratus', 151, 5, 0.32, 'Cs', 152, 19)
          + put('altocumulus', 88, 38, 0.3, 'Ac', 88, 50) + put('altostratus', 118, 37, 0.3, 'As', 120, 50) + put('nimbostratus', 151, 39, 0.31, 'Ns', 151, 37.5)
          + rain(161, 178, 49, 89, 3.2, pen) + put('stratus', 84, 64, 0.27, 'St', 84, 76) + put('stratocumulus', 111, 65, 0.27, 'Sc', 112, 76) + put('cumulus', 135, 71, 0.27, 'Cu', 140, 81);
        return `<g transform="translate(${fix(f.ox)} ${fix(f.oy)}) scale(${f.s.toFixed(4)})" fill="none" stroke="${DARK}" stroke-width="${fix(pen)}" stroke-linecap="round" stroke-linejoin="round">${body}</g>`;
      };
      const where = (x, y, wide, tall, u, v) => { const f = fit(CHART.W, CHART.H, x, y, wide, tall); return [f.ox + u * f.s, f.oy + v * f.s, f.s]; };
      return { sky, chart, where };
    })();
    // i18n-skip-end
    REF11.make(1155, 'ref-clouds', 'Clouds',
      'The ten main clouds drawn and described, the three levels of the sky, fog, contrails and other clouds, what clouds tell about the weather, staying safe from lightning, and a cloud watch log.',
      { web: 'drawn', group: 'nature', tags: 'class', grades: 'K3 46 79 1012' },
      [['clouds', 'The ten main clouds'], ['levels', 'Clouds by height'], ['more', 'Other clouds and sky signs'], ['weather', 'Clouds and the weather'], ['log', 'Cloud watch log']],
      [],
      (K) => {
        const pic = name => ({ pic: CLOUD_ART.sky(name, true), tall: 24 }), small = name => ({ pic: CLOUD_ART.sky(name, false), tall: 22 }), mid = name => ({ pic: CLOUD_ART.sky(name, true), tall: 19 }), low = name => ({ pic: CLOUD_ART.sky(name, true), tall: 14 });
        const chart = (x, y, wide, tall) => {
          const at = (u, v) => CLOUD_ART.where(x, y, wide, tall, u, v), size = 3.4 * at(0, 0)[2];
          const [hx, hy] = at(2, 20), [mx, my] = at(2, 50), [lx, ly] = at(2, 78), [gx, gy] = at(2, 94);
          return CLOUD_ART.chart(x, y, wide, tall) + K.say('High clouds', hx, hy, size, 700) + K.say('Middle clouds', mx, my, size, 700) + K.say('Low clouds', lx, ly, size, 700) + K.say('Ground', gx, gy, size * 0.9, 400);
        };
        return {
          clouds: ['The ten main clouds',
            ['p', 'A cloud is a crowd of tiny drops of water floating in the air, each about a hundredth of a millimetre across. High up, where the air is very cold, clouds are made of ice crystals instead. In 1802 Luke Howard, a London pharmacist who studied the weather, gave clouds Latin names. Today the World Meteorological Organization sorts them into ten main kinds, called genera, by their shape and by how high they float.'],
            ['h', 'What the names mean'],
            ['table', ['Part of the name', 'Meaning', 'Found in'], [3, 6, 4], [
              ['Cirro-, cirrus', 'High up and wispy', 'Cirrocumulus, cirrostratus'],
              ['Cumulo-, cumulus', 'A heap: puffy, like a cauliflower', 'Stratocumulus, cumulonimbus'],
              ['Strato-, stratus', 'Flat, in a smooth layer', 'Altostratus, nimbostratus'],
              ['Alto-', 'In the middle level of the sky', 'Altocumulus, altostratus'],
              ['Nimbo-, nimbus', 'Bringing rain or snow', 'Nimbostratus, cumulonimbus'],
            ], { shade: true }],
            ['h', 'High clouds'],
            ['cards', 3, [
              ['Cirrus (Ci)', 'Fine white threads or streaks, sometimes curled at one end, with a silky look. Always made of ice. At sunrise and sunset they often turn yellow or red.', mid('cirrus')],
              ['Cirrocumulus (Cc)', 'A thin sheet of tiny white grains or ripples with no shadows, each one smaller than your little finger held at arm’s length. A sky full of them is called a mackerel sky. They do not last long.', mid('cirrocumulus')],
              ['Cirrostratus (Cs)', 'A thin, milky veil that can spread over the whole sky. The Sun still makes shadows through it. It often makes a ring of light, a halo, round the Sun or the Moon.', mid('cirrostratus')],
            ]],
            ['h', 'Middle clouds'],
            ['cards', 3, [
              ['Altocumulus (Ac)', 'White or grey patches of rounded clumps or rolls, each one about one to three fingers wide at arm’s length. The most common middle cloud, often at several heights at once.', mid('altocumulus')],
              ['Altostratus (As)', 'A grey or bluish sheet over part or all of the sky. The Sun looks dim, as if seen through frosted glass, and there are no shadows and no halo. It may give a little rain or snow.', mid('altostratus')],
              ['Nimbostratus (Ns)', 'A thick, dark grey layer that hides the Sun completely, with rain or snow falling from it. It forms when altostratus grows thicker, and its base sinks lower while the rain goes on.', mid('nimbostratus')],
            ]],
            ['h', 'Low clouds'],
            ['cards', 4, [
              ['Stratocumulus (Sc)', 'Grey or whitish patches or a layer of large, soft lumps or rolls, joined together or with gaps between them. Each lump is wider than three fingers at arm’s length.', low('stratocumulus')],
              ['Stratus (St)', 'A flat, even grey layer with a smooth base, low in the sky. It may give drizzle or a few snow grains. Fog that rises off the ground can become stratus.', low('stratus')],
              ['Cumulus (Cu)', 'Separate puffy clouds with sharp edges, bright white rounded tops like a cauliflower, and flat, darker bases. Over land they appear in the morning, grow, and fade towards evening.', low('cumulus')],
              ['Cumulonimbus (Cb)', 'The thunderstorm cloud: a huge, heavy tower like a mountain, its top often spread flat like an anvil. It brings heavy rain, thunder and lightning, and sometimes hail or a tornado.', low('cumulonimbus')],
            ]],
            ['h', 'Telling look-alike clouds apart'],
            ['table', ['Clouds', 'How to tell them apart'], [4, 9], [
              ['Cirrocumulus, altocumulus or stratocumulus', 'Hold your hand out at arm’s length. Each cloudlet smaller than your little finger: cirrocumulus. One to three fingers: altocumulus. Wider than three fingers: stratocumulus. Cirrocumulus also has no shading.'],
              ['Cirrostratus or altostratus', 'Under cirrostratus, things still cast shadows and there is often a halo. Under altostratus, the Sun is only a dim disc: no shadows, no halo.'],
              ['Altostratus or nimbostratus', 'Through altostratus you can still find the Sun. Nimbostratus is darker and thick enough to hide it completely, and rain or snow falls steadily.'],
              ['Stratus or fog', 'Both are flat grey layers. Fog touches the ground; stratus floats above it.'],
              ['Cumulus or cumulonimbus', 'Cumulus has round, cauliflower tops. A cumulonimbus is much taller, its top becomes smooth or streaky and often flat like an anvil, and it brings thunder, lightning or hail.'],
              ['Nimbostratus or cumulonimbus', 'Nimbostratus is a flat layer with steady rain. If there is thunder, lightning or hail, it is a cumulonimbus.'],
            ], { shade: true }],
          ],
          levels: ['Clouds by height',
            ['p', 'Clouds are sorted into three levels by the height of their base, the bottom of the cloud. The heights below are for the middle latitudes, where Canada and most of the United States are. Near the poles the levels are lower, and in the tropics they are higher. The levels overlap a little.'],
            ['draw', 92, chart],
            ['table', ['Cloud level', 'Base of the cloud', 'Clouds', 'Made of'], [2, 4.4, 4.4, 3.6], [
              ['High clouds', 'About 5,000 to 12,000 m (16,500 to 40,000 ft)', 'Cirrus, cirrocumulus, cirrostratus', 'Ice crystals'],
              ['Middle clouds', 'About 2,000 to 7,000 m (6,500 to 23,000 ft)', 'Altocumulus, altostratus, nimbostratus', 'Mostly drops of water; ice when it is cold enough'],
              ['Low clouds', 'From near the ground up to about 2,000 m (6,500 ft)', 'Stratocumulus, stratus, cumulus, cumulonimbus', 'Drops of water'],
            ], { shade: true }],
            ['small', 'Nimbostratus and cumulonimbus can be so thick that they reach from low in the sky into the high level. In Latin alto means high, yet alto clouds belong to the middle level: the name sets them apart from the low stratus and cumulus.'],
          ],
          more: ['Other clouds and sky signs',
            ['cards', 3, [
              ['Fog', 'A cloud that touches the ground. Fog forms when the air near the ground cools, often on a clear night, or when a low stratus cloud sinks down.', small('fog')],
              ['Contrails', 'Lines of cloud left by the exhaust of aircraft flying high up. Some fade at once; others last and spread out until they look like cirrus.', small('contrail')],
              ['Lenticular clouds', 'Smooth clouds shaped like a lens or a flying saucer, formed by wind blowing over hills and mountains.', small('lenticular')],
              ['Mammatus', 'Rounded pouches hanging under a cloud, made by air sinking inside it. They are best known under cumulonimbus.', small('mammatus')],
              ['Virga', 'Streaks of rain or snow hanging under a cloud that dry up in the air before they reach the ground.', small('virga')],
              ['Halo and corona', 'A halo is a large ring of light round the Sun or Moon, made by the ice of cirrostratus. A corona is a small ring of colours close to the Sun or Moon, red outside and blue inside, seen through thin altocumulus.', small('halo')],
            ]],
            ['warn', 'Never look straight at the Sun, even through clouds. To look at a halo, stand where a building or a tree blocks the Sun.'],
          ],
          weather: ['Clouds and the weather',
            ['h', 'How a cloud forms'],
            ['steps', [
              'Air rises: warmed by the sunny ground, pushed up a hill or a mountain, or lifted over colder air where two air masses meet.',
              'As it rises, the air cools. Cool air cannot hold as much water vapour as warm air.',
              'The water vapour turns into tiny drops of water around specks of dust or salt, the way a cold window mists up. Where the air is cold enough, it turns into ice crystals.',
              'When more drops form than dry up, the cloud grows; when more dry up, it fades. That is why clouds keep changing shape.',
            ]],
            ['h', 'Reading the sky'],
            ['table', ['If you see…', 'The weather may…'], [5, 7], [
              ['Small cumulus in a blue sky', 'Stay fair. These clouds often fade by evening.'],
              ['Cirrus spreading across the sky', 'Change soon: cirrus often comes ahead of a warm front.'],
              ['Altostratus getting thicker and darker', 'Turn to rain or snow: thickening altostratus becomes nimbostratus.'],
              ['Altocumulus with little towers on top', 'Turn stormy: these towers can grow into thunderstorm clouds.'],
              ['Nimbostratus', 'Stay wet, with rain or snow that can last for hours.'],
              ['Stratus or fog', 'Stay grey and damp, with drizzle at most.'],
              ['Cumulonimbus', 'Bring a thunderstorm: heavy rain, thunder and lightning, sometimes hail or a tornado. Go inside.'],
            ], { shade: true }],
            ['small', 'Clouds are clues, not a forecast. Before going out, check the forecast: in Canada at Canada.ca/weather or on the WeatherCAN app, in the United States at weather.gov.'],
            ['h', 'Thunder and lightning'],
            ['warn', 'When thunder roars, go indoors! If you can hear thunder, lightning can reach you. Go into a closed building or a car with a metal roof; a picnic shelter or a gazebo does not protect you. Wait at least 30 minutes after the last thunder before going back out.'],
            ['dots', [
              'Outdoors: keep away from tall things such as trees, poles, wires and fences, and get out of the water quickly.',
              'Indoors: keep away from windows, taps, the bath and shower, and anything plugged in.',
              'If someone is struck, call 911. It is safe to touch them: they carry no electric charge. Give first aid.',
            ]],
          ],
          log: ['Cloud watch log',
            ['p', 'Look at the sky at the same times every day for a week. Draw the clouds, find their names on the cards, and write down what the weather does next. To judge small clouds, hold your hand out at arm’s length: cloudlets smaller than your little finger are cirrocumulus, one to three fingers wide are altocumulus, wider than three fingers are stratocumulus.'],
            ['table', ['Day and time', 'My drawing of the sky', 'Cloud name', 'Weather now', 'Weather 3 hours later'], [2.2, 4, 2.4, 2.4, 2.4],
              [1, 2, 3, 4, 5, 6, 7].map(() => ['', { pic: () => '', tall: 17 }, '', '', '']), { bold: false }],
            ['h', 'Let’s talk about it'],
            ['dots', [
              'Which cloud did you see most often this week?',
              'Did any clouds come before rain or snow? Which ones?',
              'Which clouds were high, and which were low? How could you tell?',
              'Did the clouds change during the day? How?',
            ]],
          ],
        };
      });
