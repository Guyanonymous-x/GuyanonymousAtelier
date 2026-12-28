    // V10.1, reference sheet 48 of 50 (1156): rocks, minerals and the hardness scale. Every page here was opened on 2026-12-23: usgs.gov (FAQs: What are igneous rocks? What are sedimentary rocks? What are metamorphic rocks?), en.wikipedia.org (Mohs scale), wikihow-fun.com (Identify Common Minerals: streak, lustre, cleavage, the hardness steps, mica, magnetite, pyrite, feldspar, quartz), parks.canada.ca (Rules and regulations: natural and historic objects), nps.gov (Leave No Trace seven principles). Second look the same day: nps.gov (Recreational Collection of Rocks and Minerals: legal instruments) and USGS (Mineral Resource of the Month: Feldspar). Britannica, AMNH and several Wikipedia pages refused; facts only they would give (where marble and slate come from, pumice floating) are left out. The drawings are new, after the descriptions above.
    // i18n-skip-start
    const ROCK_ART = (() => {
      const fix = v => +(+v).toFixed(2), INK = '#111';
      const art = (wideU, tallU, body) => (x, y, wide, tall) => {
        const s = Math.min(wide / wideU, tall / tallU), ox = x + (wide - wideU * s) / 2, oy = y + (tall - tallU * s) / 2;
        return `<g transform="translate(${fix(ox)} ${fix(oy)}) scale(${s.toFixed(4)})" fill="none" stroke="${INK}" stroke-width="${fix(0.35 / s)}" stroke-linecap="round" stroke-linejoin="round">${body}</g>`;
      };
      const path = (d, fill, more) => `<path d="${d}" fill="${fill || 'none'}" ${more || ''}/>`;
      const dot = (x, y, r, fill) => `<circle cx="${fix(x)}" cy="${fix(y)}" r="${fix(r)}" fill="${fill || INK}" stroke="none"/>`;
      const seed = start => { let value = start; return () => { value = (value * 16807) % 2147483647; return value / 2147483647; }; };
      // a stone: a rounded lump in a room of 100 × 70, and the marks inside it stay within the inner oval
      const lump = (rand, fill) => {
        const points = [];
        for (let step = 0; step < 14; step++) { const turn = step / 14 * 2 * Math.PI, grow = 0.86 + rand() * 0.16; points.push([50 + 44 * grow * Math.cos(turn), 36 + 29 * grow * Math.sin(turn)]); }
        const mid = (one, two) => [(one[0] + two[0]) / 2, (one[1] + two[1]) / 2];
        let d = `M${fix(mid(points[13], points[0])[0])} ${fix(mid(points[13], points[0])[1])}`;
        points.forEach((point, index) => { const next = mid(point, points[(index + 1) % 14]); d += `Q${fix(point[0])} ${fix(point[1])} ${fix(next[0])} ${fix(next[1])}`; });
        return path(d + 'Z', fill || '#fff', 'stroke-width="1.2"');
      };
      const inside = (rand, room) => { for (;;) { const across = rand() * 2 - 1, down = rand() * 2 - 1; if (across * across + down * down < (room || 0.62)) return [50 + across * 40, 36 + down * 26]; } };
      const grain = (rand, x, y, r, fill) => { let d = ''; for (let side = 0; side < 5; side++) { const turn = side / 5 * 2 * Math.PI + rand(), far = r * (0.7 + rand() * 0.5); d += (side ? 'L' : 'M') + fix(x + far * Math.cos(turn)) + ' ' + fix(y + far * Math.sin(turn)); } return path(d + 'Z', fill, 'stroke-width="0.5"'); };
      const many = (count, make) => Array.from({ length: count }, (unused, index) => make(index)).join('');
      const reach = y => { const down = Math.min(0.96, Math.abs(y - 36) / 27); return 38 * Math.sqrt(1 - down * down); };
      const wave = (y, rise, phase) => { const half = reach(y) - rise; let d = ''; for (let x = 50 - half; x <= 50 + half + 0.01; x += 3) d += (d ? 'L' : 'M') + fix(x) + ' ' + fix(y + rise * Math.sin(x / 9 + phase)); return d; };
      const rock = {
        granite: rand => lump(rand) + many(46, () => { const [x, y] = inside(rand); const pick = rand(); return grain(rand, x, y, 2.4 + rand() * 1.6, pick < 0.3 ? INK : pick < 0.6 ? '#9a9a9a' : '#fff'); }),
        gabbro: rand => lump(rand, '#555') + many(40, () => { const [x, y] = inside(rand); return grain(rand, x, y, 2.6 + rand() * 1.8, rand() < 0.7 ? '#2a2a2a' : '#c8c8c8'); }),
        basalt: rand => lump(rand, '#6b6b6b') + many(70, () => { const [x, y] = inside(rand); return dot(x, y, 0.35 + rand() * 0.3, rand() < 0.5 ? '#fff' : '#333'); }),
        obsidian: rand => lump(rand, '#1d1d1d') + many(4, index => path(`M${30 + index * 9} ${22 + index * 3}Q${46 + index * 7} ${30 + index * 4} ${40 + index * 8} ${48 - index * 2}`, 'none', 'stroke="#fff" stroke-width="0.8"')) + path('M24 28Q30 20 40 18', 'none', 'stroke="#fff" stroke-width="2"'),
        sandstone: rand => lump(rand, '#f2efe8') + many(220, () => { const [x, y] = inside(rand); return dot(x, y, 0.45 + rand() * 0.35); }) + many(3, index => path(wave(26 + index * 10, 0.8, index), 'none', 'stroke-width="0.6"')),
        shale: rand => lump(rand, '#bdbdbd') + many(12, index => { const y = 18 + index * 3.2, half = reach(y) - 2; return path(`M${fix(50 - half)} ${y}L${fix(50 + half)} ${fix(y + 0.6)}`, 'none', 'stroke-width="0.7"'); }),
        conglomerate: rand => lump(rand, '#f4f4f4') + many(90, () => { const [x, y] = inside(rand); return dot(x, y, 0.4); }) + many(13, () => { const [x, y] = inside(rand, 0.5); const r = 3 + rand() * 4; return path(`M${fix(x - r)} ${fix(y)}a${fix(r)} ${fix(r * 0.75)} 0 1 0 ${fix(2 * r)} 0a${fix(r)} ${fix(r * 0.75)} 0 1 0 ${fix(-2 * r)} 0Z`, rand() < 0.4 ? '#9a9a9a' : '#fff', 'stroke-width="0.8"'); }),
        limestone: rand => lump(rand, '#fafafa') + many(40, () => { const [x, y] = inside(rand); return dot(x, y, 0.4, '#777'); }) + many(5, () => { const [x, y] = inside(rand, 0.4); return path(`M${fix(x)} ${fix(y)}l-5 -7a8.6 8.6 0 0 1 10 0Z`, '#fff', 'stroke-width="0.7"') + path(`M${fix(x)} ${fix(y)}l-2.6 -7.6M${fix(x)} ${fix(y)}l0 -8M${fix(x)} ${fix(y)}l2.6 -7.6`, 'none', 'stroke-width="0.45"'); }),
        gneiss: rand => lump(rand, '#fff') + many(5, index => path(wave(18 + index * 9, 2.5, index * 0.7), 'none', 'stroke="#222" stroke-width="3.4"')) + many(4, index => path(wave(22.5 + index * 9, 2.5, index * 0.7), 'none', 'stroke-width="0.5"')),
        schist: rand => lump(rand, '#e4e4e4') + many(14, index => path(wave(16 + index * 3, 1.4, 0.3), 'none', 'stroke-width="0.5"')) + many(26, () => { const [x, y] = inside(rand); return path(`M${fix(x)} ${fix(y)}l3.2 0.5`, 'none', 'stroke="#fff" stroke-width="1"'); }),
        quartzite: rand => lump(rand, '#fff') + many(60, () => { const [x, y] = inside(rand); return grain(rand, x, y, 2.6 + rand(), rand() < 0.15 ? '#dedede' : '#fff'); }),
        marble: rand => lump(rand, '#fff') + many(4, index => { const y = 22 + index * 9, half = reach(y) - 4; let d = `M${fix(50 - half)} ${y}`; for (let step = 1; step <= 6; step++) d += `L${fix(50 - half + step * half / 3)} ${fix(y + rand() * 7 - 3.5)}`; return path(d, 'none', 'stroke="#555" stroke-width="' + (index % 2 ? 0.5 : 0.9) + '"'); }),
      };
      const sample = (name, start) => art(100, 72, rock[name](seed(start)));
      // the three kinds, each in a room of 100 × 70
      const kinds = {
        igneous: art(100, 70, path('M4 66L36 22L44 22L76 66Z', '#fff', 'stroke-width="1.2"') + path('M36 22Q40 8 44 22', '#fff') + path('M40 22L38 40L44 52', 'none', 'stroke-width="2.2"') + path('M40 22Q30 6 22 10M42 20Q54 4 62 9', 'none', 'stroke-dasharray="2 2"') + path('M18 66Q40 56 62 66Z', '#555')),
        sedimentary: art(100, 70, many(5, index => path(`M8 ${14 + index * 10}Q50 ${10 + index * 10} 92 ${15 + index * 10}L92 ${24 + index * 10}Q50 ${20 + index * 10} 8 ${24 + index * 10}Z`, ['#fff', '#d6d6d6', '#fff', '#a8a8a8', '#fff'][index], 'stroke-width="0.8"')) + many(22, index => dot(12 + (index * 37) % 78, 58 + (index % 3) * 2.4, 0.7)) + many(6, index => path(`M${16 + index * 13} ${38}a3 2 0 1 0 6 0a3 2 0 1 0 -6 0Z`, '#fff', 'stroke-width="0.6"')) + path('M50 4l0 6M46 7l4 4l4 -4', 'none', 'stroke-width="0.8"')),
        metamorphic: art(100, 70, many(6, index => path(wave(16 + index * 7, 5, 0.2), 'none', `stroke-width="${index % 2 ? 0.6 : 2.4}"`)) + path('M2 34l10 0M8 30l4 4l-4 4M98 34l-10 0M92 30l-4 4l4 4', 'none', 'stroke-width="1"') + many(5, index => path(`M${26 + index * 12} 66q2 -3 0 -6q-2 -3 0 -6`, 'none', 'stroke-width="0.7"'))),
      };
      // the tests, each in a room of 100 × 70
      const tests = {
        streak: art(100, 70, path('M10 30L90 30L90 62L10 62Z', '#fff', 'stroke-width="1"') + path('M22 50Q48 44 70 48', 'none', 'stroke="#666" stroke-width="4"') + path('M66 40l10 -26l14 6l-8 24Z', '#555', 'stroke-width="0.8"')),
        scratch: art(100, 70, path('M14 44Q30 30 56 36Q78 40 84 54Q60 66 30 62Q12 58 14 44Z', '#ddd', 'stroke-width="1"') + path('M34 50l24 -4', 'none', 'stroke-width="1.6"') + path('M58 46L88 8L92 11L62 49Z', '#fff', 'stroke-width="0.8"') + path('M86 4l10 8l-4 3l-9 -7Z', '#555')),
        lustre: art(100, 70, path('M30 62L20 36L36 14L64 14L80 36L70 62Z', '#eee', 'stroke-width="1"') + path('M36 14L44 36L56 36L64 14M20 36L44 36M56 36L80 36M44 36L30 62M56 36L70 62', 'none', 'stroke-width="0.6"') + path('M50 4l0 6M84 10l-5 4M16 10l5 4M88 30l-6 1M12 30l6 1', 'none', 'stroke-width="1"')),
        cleave: art(100, 70, path('M8 26L26 16L44 22L44 52L26 62L8 54Z', '#fff', 'stroke-width="1"') + path('M8 26L26 32L44 22M26 32L26 62', 'none', 'stroke-width="0.8"') + path('M56 40Q58 18 76 18Q94 20 92 40Q90 60 72 60Q58 60 56 40Z', '#fff', 'stroke-width="1"') + path('M64 40Q70 28 82 30M68 48Q76 40 86 44', 'none', 'stroke-width="0.6"')),
        magnet: art(100, 70, path('M14 14L34 14L34 40Q34 50 46 50Q58 50 58 40L58 14L78 14L78 40Q78 68 46 68Q14 68 14 40Z', '#fff', 'stroke-width="1"') + path('M14 14L34 14L34 22L14 22ZM58 14L78 14L78 22L58 22Z', '#555') + path('M38 2L56 2L58 8L36 8Z', '#333') + path('M24 8l0 -6M68 8l0 -6', 'none', 'stroke-dasharray="1.4 1.4"')),
      };
      return { sample, kinds, tests };
    })();
    // i18n-skip-end
    REF11.make(1156, 'ref-rocks', 'Rocks, minerals and the hardness scale',
      'The three kinds of rock and how they form, twelve common rocks with drawings of what they look like, the Mohs hardness scale with tests you can do with a fingernail, a coin, glass and a steel nail, and how to collect rocks within the rules.',
      { web: 'drawn', group: 'nature', tags: 'science', grades: 'K3 46 79 1012' },
      [['kinds', 'Three kinds of rock'], ['rocks', 'Twelve common rocks'], ['minerals', 'Minerals and the hardness scale'], ['collect', 'Collecting rocks'], ['log', 'Rock collector’s log', false]],
      [pSel('country', 'Park rules for', 'canada', [['canada', 'Canada'], ['states', 'United States']])],
      (K, get) => {
        const canada = get('country') === 'canada';
        const blank = { tall: 11, pic: () => '' };
        const rock = (name, start) => ROCK_ART.sample(name, start);
        return {
          kinds: ['Three kinds of rock',
            ['p', 'A rock is made of one or more minerals stuck together. Geologists sort rocks into three kinds by how they formed.'],
            ['cards', 3, [
              ['Igneous rock', ['Forms when melted rock cools and turns solid.', 'Melted rock under the ground is called magma; when it comes out of a volcano it is called lava.'], { tall: 26, pic: ROCK_ART.kinds.igneous }],
              ['Sedimentary rock', ['Forms from bits of sand, mud, pebbles and shells (sediments) carried by rivers and laid down in lakes and oceans.', 'Buried layers lose their water and become cemented into rock.'], { tall: 26, pic: ROCK_ART.kinds.sedimentary }],
              ['Metamorphic rock', ['Forms when a rock is changed by great heat, great pressure or hot fluids, deep in the Earth or where the plates of the Earth’s crust meet.', 'It changes without melting.'], { tall: 26, pic: ROCK_ART.kinds.metamorphic }],
            ]],
            ['h', 'Igneous rock: slow or fast cooling'],
            ['table', ['Where the melted rock cooled', 'What the rock looks like', 'Examples'], [5, 6, 4], [
              ['Deep underground, very slowly, over thousands of years (intrusive)', 'Large crystals you can see: a coarse-grained rock', 'Granite, gabbro, diorite'],
              ['At or near the surface, very quickly (extrusive or volcanic)', 'Tiny crystals, or smooth like glass; gas bubbles can leave small holes', 'Basalt, rhyolite, obsidian'],
            ], { shade: true }],
            ['h', 'Sedimentary rock: named for the size of its pieces'],
            ['table', ['Size of the pieces', 'Rock that forms'], [6, 6], [
              ['Clay, the smallest', 'Shale'],
              ['Silt, a little bigger', 'Siltstone'],
              ['Sand', 'Sandstone'],
              ['Pebbles, bigger than 2 mm, in sand or mud', 'Conglomerate'],
              ['Shells and remains of many living things, or minerals that settle out of water', 'Limestone'],
            ], { shade: true }],
            ['h', 'Metamorphic rock: with bands or without'],
            ['dots', ['Foliated rocks such as gneiss and schist have bands or thin sheets: pressure lines up their flat or long mineral grains.', 'Non-foliated rocks such as marble and quartzite have no bands: their grains are not flat, so they cannot line up.', 'Hot igneous rock pushing into other rock can bake it into metamorphic rock, as an oven would.'], 1],
            ['note', 'Rocks keep changing over very long times. A metamorphic rock can come from an igneous rock, a sedimentary rock, or another metamorphic rock.'],
            ['h', 'Try it: look closely at a rock'],
            ['p', 'Draw a rock you found, as big as the box. Then answer the questions and decide which kind it might be.'],
            ['draw', 62, (x, y, wide, tall) => `<rect x="${x}" y="${y}" width="${wide}" height="${tall}" fill="none" stroke="#111" stroke-width="0.4"/>`],
            ['fields', 2, ['Where I found this rock', 'Colours I see', 'Can I see grains? Big or tiny?', 'Layers, bands or neither?', 'Shiny like glass, or dull?', 'My guess: which kind?']],
          ],
          rocks: ['Twelve common rocks',
            ['p', 'Four of each kind. Real rocks vary in colour: look at the size of the grains, and for layers and bands.'],
            ['h', 'Igneous'],
            ['pics', 4, 24, [
              [rock('granite', 11), 'Granite', 'Coarse grains of several minerals, such as quartz, feldspar and mica; cooled slowly underground.'],
              [rock('gabbro', 23), 'Gabbro', 'Coarse grains you can see; cooled slowly underground, like granite.'],
              [rock('basalt', 37), 'Basalt', 'Grains too fine to see; cooled fast from lava.'],
              [rock('obsidian', 41), 'Obsidian', 'Smooth like glass: it cooled so fast that no crystals could grow.'],
            ]],
            ['h', 'Sedimentary'],
            ['pics', 4, 24, [
              [rock('sandstone', 53), 'Sandstone', 'Grains of sand cemented together.'],
              [rock('shale', 67), 'Shale', 'Made mostly of clay, in thin layers.'],
              [rock('conglomerate', 71), 'Conglomerate', 'Rounded pebbles held in sand or mud.'],
              [rock('limestone', 83), 'Limestone', 'Made of the mineral calcite; can form from the remains of living things.'],
            ]],
            ['h', 'Metamorphic'],
            ['pics', 4, 24, [
              [rock('gneiss', 97), 'Gneiss', 'Strongly banded (foliated).'],
              [rock('schist', 101), 'Schist', 'Thin layers of lined-up mineral grains (foliated).'],
              [rock('quartzite', 113), 'Quartzite', 'No bands (non-foliated).'],
              [rock('marble', 127), 'Marble', 'No bands (non-foliated); like limestone, its grains are not flat.'],
            ]],
            ['h', 'Rock hunt'],
            ['ticks', ['A rock with grains you can see', 'A rock with grains too small to see', 'A rock with layers', 'A rock with bands', 'A rock with small holes', 'A rock that sparkles', 'A rock made of pebbles', 'A rock smooth like glass', 'A rock lighter than it looks', 'A rock heavier than it looks'], 2],
            ['h', 'Which kind is it?'],
            ['p', 'Write igneous, sedimentary or metamorphic beside each clue.'],
            ['table', ['Clue', 'Kind of rock'], [9, 4], [
              ['Rounded pebbles held together in sand or mud', blank],
              ['Smooth like glass: it cooled very fast', blank],
              ['Strong bands made by great pressure', blank],
              ['Thin layers of clay pressed into rock', blank],
              ['Large crystals that grew slowly underground', blank],
              ['A rock baked by hot igneous rock nearby', blank],
            ]],
            ['small', 'Answers: sedimentary, igneous, metamorphic, sedimentary, igneous, metamorphic.'],
          ],
          minerals: ['Minerals and the hardness scale',
            ['p', 'A mineral is a natural substance made of certain chemical elements in a set structure. Rocks are made of minerals: granite, for example, holds quartz, feldspar and mica.'],
            ['h', 'The Mohs hardness scale'],
            ['p', 'A harder mineral scratches a softer one. Friedrich Mohs ranked ten minerals from 1, the softest, to 10, the hardest. If your mineral is scratched by apatite (5) but not by fluorite (4), its hardness is between 4 and 5.'],
            ['table', ['Hardness', 'Mineral', 'How to tell'], [2, 3, 8], [
              ['1', 'Talc', 'Scratched easily with a fingernail; feels greasy and soft'],
              ['2', 'Gypsum', 'Can be scratched by a fingernail'],
              ['3', 'Calcite', 'Cut easily with a knife or a nail; scratched by a copper coin'],
              ['4', 'Fluorite', 'Scratched easily by a knife'],
              ['5', 'Apatite', 'Scratched by a knife with difficulty; scratched by glass'],
              ['6', 'Orthoclase feldspar', 'Scratched by a steel file; scratches glass with difficulty'],
              ['7', 'Quartz', 'Scratches a steel file and scratches glass easily'],
              ['8', 'Topaz', 'Scratches quartz'],
              ['9', 'Corundum', 'Scratches topaz; sapphire is a hardness 9 gem'],
              ['10', 'Diamond (the gem)', 'The hardest: scratches all the others'],
            ], { shade: true }],
            ['h', 'Hardness of things at home'],
            ['table', ['Thing at home', 'Hardness'], [8, 4], [
              ['Fingernail', 'Scratches 1 and 2'],
              ['Copper', 'About 2.5 to 3'],
              ['Ordinary steel', 'About 4 to 4.5'],
              ['Window glass', 'About 5.5'],
            ], { shade: true }],
            ['small', 'Start with the softest test and work up. Press firmly, then rub the mark: a real scratch stays, powder wipes off.'],
            ['h', 'Other ways to tell minerals apart'],
            ['pics', 5, 15, [
              [ROCK_ART.tests.streak, 'Streak', 'Rub the mineral on the back of a white tile that has no glaze. The colour of the powder often differs from the mineral. Very hard minerals leave none.'],
              [ROCK_ART.tests.scratch, 'Hardness', 'Try to scratch it, using the scale above.'],
              [ROCK_ART.tests.lustre, 'Lustre', 'How it shines: glassy, metallic, pearly, greasy or earthy (dull).'],
              [ROCK_ART.tests.cleave, 'Cleavage or fracture', 'Breaks along flat surfaces (cleavage), or in curves and bumps (fracture).'],
              [ROCK_ART.tests.magnet, 'Magnet', 'Magnetite is the only common mineral that a magnet pulls strongly.'],
            ]],
            ['table', ['Mineral', 'Clues'], [3, 9], [
              ['Quartz', 'Hardness 7; breaks with fracture, never flat cleavage; can be clear, pink (rose quartz) or purple (amethyst)'],
              ['Feldspar', 'The most common mineral in the Earth’s crust; scratches copper'],
              ['Mica', 'Peels into thin sheets that bend, even when rubbed with a finger'],
              ['Pyrite (fool’s gold)', 'Metallic yellow, hardness 6 or more; real gold is much softer, 2.5 to 3'],
              ['Calcite', 'Hardness 3; the mineral that limestone is made of'],
            ], { shade: true }],
            ['warn', 'Some tests use acid. Acid can badly hurt skin and eyes: leave those tests to a lab, or to an adult with safety gear.'],
          ],
          collect: ['Collecting rocks',
            canada
              ? ['note', ['In Canada’s national parks it is against the law to take rocks, fossils, driftwood, plants or any other natural or historic object (Parks Canada). If you find something special, leave it in place and tell the nearest Parks Canada office.', 'Provincial parks and other public lands have their own rules: ask before you collect.']]
              : ['note', ['In United States national parks it is against the law to collect rocks, minerals or fossils, with few exceptions (National Park Service). Leave them as you find them. Fossils on other federal lands are protected by law too.', 'State parks and other public lands have their own rules: ask before you collect.']],
            ['h', 'Before you go'],
            ['ticks', ['Ask the owner before you go onto private land.', 'Go with an adult, and tell someone where you are going.', 'Stay away from cliff edges, mines, quarries and moving water.', 'Take only small pieces, and only where collecting is allowed.', 'Bring a bag, a marker, and a notebook for each find.', 'Take a photo where you are not allowed to collect.'], 2],
            ['h', 'Labelling your finds'],
            ['steps', ['Give each rock a number: write it on a small piece of tape stuck to the rock.', 'In your log, write the number, the date and the exact place you found it.', 'Test it: colour, streak, hardness, lustre, cleavage or fracture.', 'Decide which kind of rock it is, then look it up to check.']],
            ['h', 'Sample label'],
            ['fields', 2, ['Rock number', 'Date found', 'Place found', 'Rock or mineral name', 'Kind of rock', 'Hardness, streak and lustre']],
          ],
          log: ['Rock collector’s log',
            ['p', 'Write down each rock you find, then test it.'],
            ['table', ['Rock number', 'Date and place', 'Colour and grains', 'Streak', 'Hardness', 'Kind of rock and name'], [2, 4, 4, 1.9, 2.3, 3.8], Array.from({ length: 14 }, () => [blank, blank, blank, blank, blank, blank])],
          ],
        };
      });
