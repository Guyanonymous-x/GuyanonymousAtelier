    // V11.8: for older adults, sheets 1750 to 1757, in large print. Facts looked up on 2026-12-27: canada.ca (using medications safely, medication chart, 1-844 POISON-X, 9-8-8), myhealth.alberta.ca and safemedicationuse.ca (what a medication list holds), cda-amc.ca (811 and where it is another number), gov.mb.ca (Health Links), ciusss-capitalenationale.gouv.qc.ca (Québec poison centre), 211.ca, crtc.gc.ca (where 9-1-1 is another number), poisonhelp.hrsa.gov, acl.gov (Eldercare Locator), fcc.gov (211), 988lifeline.org, alzheimers.org.uk and alzheimer.ca (talking about memories), cnib.ca and ukaaf.org (size of large print); sayings: en.wikipedia.org (list of proverbial phrases), fr.wiktionary.org (liste de proverbes français), es.wiktionary.org (refranes), psicologiaymente.com and lifeder.com
    const OLDER = (() => {
      // the print size of these sheets starts at large
      const make = (...sheet) => { REF11.make(...sheet); TEMPLATES.find(one => one.id === sheet[1]).params.find(one => one.k === 'printSize').def = 'large'; };
      // i18n-skip-start
      const AT = { en: 0, fr: 1, es: 2 }, lang = () => AT[I18N.cur] || 0;
      // words that are in the page's language already: the mark that is never drawn keeps them from being looked up again
      const own = words => String(words).replace(/\p{L}+/gu, word => word[0] + '\u2060' + word.slice(1));
      // the same order for the same number, for the sheets without drawings
      const mixed = (list, start) => { let state = (start * 2654435761 + 12345) >>> 0; const next = () => { state = (state + 0x6D2B79F5) >>> 0; let mix = Math.imul(state ^ state >>> 15, 1 | state); mix ^= mix + Math.imul(mix ^ mix >>> 7, 61 | mix); return ((mix ^ mix >>> 14) >>> 0) / 4294967296; }, rest = [...list], out = []; while (rest.length) out.push(rest.splice(Math.floor(next() * rest.length), 1)[0]); return out; };
      // i18n-skip-end
      return { make, lang, own, mixed };
    })();

    // ---- 1750: about me ----
    OLDER.make(1750, 'older-about-me', 'About me, for the people who care for me',
      'Large-print pages to fill in: what you like to be called, who matters to you, how your day goes, what helps and what does not. For a hospital stay, a new helper at home or a move to a residence.',
      { web: true, group: 'older', tags: 'home' },
      [['me', 'Who I am'], ['day', 'My day'], ['help', 'How to help me'], ['calm', 'What I enjoy and what upsets me'], ['glance', 'One page for beside the bed', false]],
      [],
      () => ({
        me: ['About me',
          ['p', 'Please read this before you help me. It tells you who I am, not only what I need.'],
          ['fields', 1, ['My full name:', 'Please call me:', 'I was born on, and in:', 'I have lived in:', 'I speak:']],
          ['h', 'People who matter to me'],
          ['table', ['', 'Name', 'Who they are to me', 'Phone'], [1, 5, 5, 5], ['1', '2', '3'].map(number => [number, '', '', '']), { high: 14 }],
          ['lines', 3, 'My work, my home life and what I am proud of:'],
          ['lines', 2, 'My faith, my customs or my beliefs, and what they mean for my care:'],
        ],
        day: ['My day',
          ['p', 'This is how I like my day to go. If it has to be different, please tell me first.'],
          ['table', ['', 'What I am used to'], [5, 11], ['I wake up at', 'My morning', 'Bath or shower', 'Breakfast', 'The middle of the day', 'A rest or a nap', 'Supper', 'My evening', 'I go to bed at', 'What helps me sleep'].map(name => [name, '']), { high: 12 }],
          ['lines', 2, 'Food and drink I love:'],
          ['lines', 2, 'Food and drink I do not want or may not have:'],
        ],
        help: ['How to help me',
          ['p', 'Please let me do what I can do myself, even if it takes longer.'],
          ['ticks', ['I wear glasses', 'I wear hearing aids', 'I have dentures', 'I use a cane or a walker', 'I use a wheelchair', 'I need more time to answer'], 2],
          ['table', ['', 'I do this myself', 'I want help with this'], [4, 6, 6], ['Getting up and walking', 'Washing', 'Getting dressed', 'Eating and drinking', 'Using the toilet', 'Reading and writing', 'Phone, radio, television'].map(name => [name, '', '']), { high: 17 }],
          ['page'],
          ['lines', 2, 'What I see and hear well, and what I do not:'],
          ['lines', 2, 'Where I keep my glasses, hearing aids and other things I need every day:'],
          ['lines', 2, 'The best way to talk with me:'],
          ['lines', 2, 'Being touched, a hand on my arm, a hug: what I like and what I do not like:'],
          ['lines', 2, 'What helps me stay steady on my feet:'],
          ['lines', 2, 'How I like to take my medicines (with what, and when):'],
          ['lines', 2, 'My allergies:'],
          ['small', 'This page is not a medical record. My care team has my medical file, and they decide with me about treatment.'],
        ],
        calm: ['What I enjoy and what upsets me',
          ['lines', 2, 'Music, films and programs I like:'],
          ['lines', 2, 'I like to talk about:'],
          ['lines', 2, 'I would rather not talk about:'],
          ['lines', 2, 'I like to keep busy with:'],
          ['lines', 2, 'This worries me or upsets me:'],
          ['lines', 2, 'You can tell that I am in pain or upset when I:'],
          ['lines', 2, 'This calms me:'],
        ],
        glance: ['Please know this about me',
          ['fields', 1, ['Please call me (name):', 'My language:', 'Call this person first:', 'Their phone number:']],
          ['lines', 2, 'I see and hear best when:'],
          ['lines', 2, 'Always keep this close to me:'],
          ['lines', 2, 'Please always:'],
          ['lines', 2, 'Please never:'],
          ['lines', 2, 'A good subject to start a talk:'],
          ['small', 'Visitors may read a page beside the bed. Leave out what is private.'],
        ],
      }));

    // ---- 1751: memory book ----
    OLDER.make(1751, 'older-memory-book', 'My memory book',
      'A book of your life in large print, to write, to tell or to stick photos in: childhood, school, work, love and family, places, celebrations, and a letter to those who come after you.',
      { web: 'drawn', group: 'older', tags: 'home' },
      [['start', 'Title page and how to use it'], ['child', 'When I was a child'], ['grow', 'School and growing up'], ['work', 'Working life'], ['love', 'Love, family and friends'], ['places', 'Homes and places'], ['joy', 'Celebrations and everyday joys'], ['letter', 'What I want to pass on'], ['photos', 'More pages for photos', false]],
      [],
      K => {
        const { box, line, say } = K, HERE = 'Stick a photo here';
        const photo = (x, y, wide, tall) => box(x, y, wide, tall, '#fff', 2) + say(HERE, x + wide / 2, y + tall / 2 + 1.6, K.fitSize(HERE, 4.6, wide - 10, 400), 400, 'middle', '#55627a');
        const two = (x, y, wide, tall) => photo(x, y, (wide - 8) / 2, tall) + photo(x + (wide + 8) / 2, y, (wide - 8) / 2, tall);
        return {
          start: ['My memory book',
            ['fields', 1, ['This book is about:', 'Begun on:', 'Written down by:']],
            ['draw', 92, photo],
            ['h', 'How to use this book'],
            ['dots', ['Start with any page. Leave out what you do not want to tell.', 'Write it yourself, or tell it to somebody who writes it down in your words.', 'A few lines are enough. One smell, one name or one funny moment says a lot.', 'Use copies of photos and keep the originals safe. Write names and years beside them.'], 1],
          ],
          child: ['When I was a child',
            ['fields', 1, ['I was born on:', 'The place where I was born:', 'My parents, or the people who raised me:', 'My brothers and sisters:', 'What they called me at home:']],
            ['lines', 3, 'The home where I grew up, room by room:'],
            ['lines', 2, 'A smell or a sound that takes me right back:'],
            ['lines', 2, 'Our games, and where we played:'],
            ['draw', 62, photo],
          ],
          grow: ['School and growing up',
            ['fields', 1, ['My school, and how I got there:', 'A teacher I have not forgotten:', 'My best friend then:']],
            ['lines', 2, 'What I was good at, and what I could not stand:'],
            ['lines', 2, 'The music we danced to, and where:'],
            ['lines', 2, 'What I wanted to become:'],
            ['lines', 2, 'The first money I earned, and what I did with it:'],
            ['draw', 62, photo],
          ],
          work: ['Working life',
            ['p', 'Work at home and for others counts as much as a paid job.'],
            ['table', ['', 'What I did', 'Where', 'When'], [1, 7, 5, 4], ['1', '2', '3', '4'].map(number => [number, '', '', '']), { high: 14 }],
            ['lines', 2, 'My first day, and what I remember of it:'],
            ['lines', 2, 'Somebody I worked with, and why I think of them:'],
            ['lines', 2, 'Something I made, built, grew or put right:'],
            ['lines', 2, 'What work taught me:'],
          ],
          love: ['Love, family and friends',
            ['lines', 3, 'Somebody I loved, and how we met:'],
            ['lines', 2, 'The people I call my family:'],
            ['lines', 2, 'A child I helped to raise, and a story about them:'],
            ['lines', 2, 'A friend who stood by me:'],
            ['draw', 80, two],
            ['lines', 1, 'Who is in these photos, and when:'],
          ],
          places: ['Homes and places',
            ['table', ['', 'Where I lived', 'From and to', 'With whom'], [1, 7, 4, 5], ['1', '2', '3', '4', '5'].map(number => [number, '', '', '']), { high: 14 }],
            ['lines', 2, 'The place where I felt most at home:'],
            ['lines', 2, 'A trip I would make again:'],
            ['draw', 66, photo],
          ],
          joy: ['Celebrations and everyday joys',
            ['lines', 2, 'The day of the year we celebrated most, and how:'],
            ['lines', 2, 'What was on the table, and who made it:'],
            ['lines', 2, 'What makes me laugh:'],
            ['lines', 2, 'An animal, a garden or a hobby I cared for:'],
            ['lines', 2, 'An ordinary day I would like to live once more:'],
            ['draw', 66, photo],
          ],
          letter: ['What I want to pass on',
            ['lines', 3, 'A hard time, and what carried me through it:'],
            ['lines', 3, 'What I have learned that may be useful to you:'],
            ['lines', 2, 'A recipe, a tool, a song or a habit I would like you to keep:'],
            ['lines', 7, 'A letter to those who read this one day:'],
            ['fields', 2, ['Signed:', 'Date:']],
          ],
          photos: ['Photos', ['draw', 88, photo], ['lines', 1, 'First photo, who, where and when:'], ['draw', 88, photo], ['lines', 1, 'Second photo, who, where and when:']],
        };
      });

    // ---- 1752: word search in large print ----
    OLDER.make(1752, 'older-word-search', 'Large-print word search',
      'Word searches with big letters and eight themes. Another number makes new puzzles. Choose how large they are and which way the words run. The answers are on their own page.',
      { web: 'drawn', group: 'olderPlay', tags: 'answers' },
      [['puzzles', 'Word searches'], ['answers', 'Answers']],
      [pSel('theme', 'Theme', 'each', [['each', 'A different one for each puzzle'], ['garden', 'In the garden'], ['kitchen', 'In the kitchen'], ['birds', 'Birds'], ['weather', 'Weather and seasons'], ['music', 'Music and dancing'], ['tools', 'Sewing and workshop'], ['travel', 'Travel'], ['farm', 'On the farm']]),
        pNum('many', 'Number of puzzles', 4, 1, 20), pSel('side', 'Size', '12', [['10', '10 by 10 letters, 9 words'], ['12', '12 by 12 letters, 12 words'], ['14', '14 by 14 letters, 15 words']]),
        pSel('ways', 'The words run', 'two', [['two', 'Across and down'], ['three', 'Across, down and slanting'], ['all', 'Every way, also backwards']]), pNum('set', 'Set of puzzles', 1, 1, 999)],
      (K, get) => {
        const NAMES = { garden: 'In the garden', kitchen: 'In the kitchen', birds: 'Birds', weather: 'Weather and seasons', music: 'Music and dancing', tools: 'Sewing and workshop', travel: 'Travel', farm: 'On the farm' };
        const HOW = { two: 'The words run across and down.', three: 'The words run across, down and slanting.', all: 'The words run every way, also backwards.' };
        const side = +get('side') || 12, many = Math.max(1, Math.min(20, Math.round(+get('many')) || 1)), set = Math.max(1, Math.round(+get('set')) || 1), ways = get('ways');
        // i18n-skip-start
        const WORDS = [{
          garden: 'rose tulip daisy lilac trowel spade seeds bulb hedge soil tomato carrot basil lavender gloves poppy lettuce wheelbarrow', kitchen: 'kettle teapot spoon ladle apron oven recipe butter flour sugar bread soup plate whisk cinnamon bowl cupboard',
          birds: 'robin sparrow crow heron goose duck swan cardinal finch owl loon wren eagle gull pigeon hawk chickadee', weather: 'rain snow frost thunder breeze cloud sunshine winter spring summer autumn storm mist icicle hail drizzle',
          music: 'waltz tango piano fiddle guitar choir radio record singer drum trumpet ballad polka chorus accordion jazz', tools: 'needle thread button thimble scissors pattern zipper fabric hammer nails ladder paint ruler drill screw pliers',
          travel: 'train suitcase ticket postcard hotel beach map ship camera passport highway bridge museum airport castle ferry', farm: 'horse cow sheep goat pony kitten puppy rabbit lamb donkey barn hay tractor chicken rooster piglet',
        }, {
          garden: 'rose tulipe marguerite lilas truelle pelle graines bulbe haie terre tomate carotte basilic lavande gants pavot laitue arrosoir', kitchen: 'bouilloire théière cuillère louche tablier four recette beurre farine sucre pain soupe assiette fouet cannelle bol armoire',
          birds: 'merle moineau corneille héron oie canard cygne cardinal pinson hibou huard mésange aigle goéland pigeon faucon hirondelle', weather: 'pluie neige givre tonnerre brise nuage soleil hiver printemps été automne orage brume glaçon grêle bruine',
          music: 'valse tango piano violon guitare chorale radio disque chanteuse tambour trompette ballade polka refrain accordéon jazz', tools: 'aiguille fil bouton ciseaux patron tissu marteau clous échelle peinture règle perceuse vis pinces laine fermeture',
          travel: 'train valise billet hôtel plage carte gare bateau passeport autoroute pont musée aéroport château traversier voyage', farm: 'cheval vache mouton chèvre poney chaton chiot lapin agneau âne grange foin tracteur poule coq cochon',
        }, {
          garden: 'rosa tulipán margarita lila pala semillas bulbo seto tierra tomate zanahoria albahaca lavanda guantes amapola lechuga regadera', kitchen: 'tetera cuchara cucharón delantal horno receta mantequilla harina azúcar pan sopa plato batidor canela tazón olla despensa',
          birds: 'petirrojo gorrión cuervo garza ganso pato cisne cardenal búho colibrí águila gaviota paloma halcón loro golondrina', weather: 'lluvia nieve escarcha trueno brisa nube sol invierno primavera verano otoño tormenta niebla granizo arcoíris viento',
          music: 'vals tango piano violín guitarra coro radio disco cantante tambor trompeta bolero polca estribillo acordeón jazz', tools: 'aguja hilo botón dedal tijeras molde tela martillo clavos escalera pintura regla taladro tornillo pinzas lana',
          travel: 'tren maleta boleto postal hotel playa mapa barco cámara pasaporte carretera puente museo castillo equipaje viaje', farm: 'caballo vaca oveja cabra poni gatito cachorro conejo cordero burro granero heno tractor gallina gallo cerdo',
        }][OLDER.lang()];
        const COMMON = ['EEEEAAAIIOOOTTNNSSRRLLHDCUMPGBFWYV', 'EEEEAAAIIOOSSNNRRTTLLUUDCMPGBFVQH', 'EEEEAAAAOOOSSNNRRLLIIDTCUMPGBVYQH'][OLDER.lang()], ROUGH = 'kcuf tihs tnuc kcid kcoc ggin tuls rohw epar xes edrem etup etib reihc luc noc atup adreim oluc oñoc enep agrev redoj daed eid rotup'.split(' ').map(word => [...word].reverse().join('').toUpperCase());
        const plain = word => word.toUpperCase().replace(/Ñ/g, '\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0001/g, 'Ñ');
        const EVERY = [[1, 0], [0, 1], [1, 1], [1, -1], [-1, 0], [0, -1], [-1, -1], [-1, 1]], open = EVERY.slice(0, { two: 2, three: 4, all: 8 }[ways]);
        const count = { 10: 9, 12: 12, 14: 15 }[side], keys = Object.keys(NAMES), cells = (spot, step, size) => Array.from({ length: size }, (_, i) => [spot[0] + step[0] * i, spot[1] + step[1] * i]);
        const inside = ([x, y]) => x >= 0 && y >= 0 && x < side && y < side;
        function puzzle(at) {
          const luck = K.chance(set * 1000 + at), theme = get('theme') === 'each' ? keys[(at + set - 1) % keys.length] : get('theme');
          for (let round = 0; ; round++) {
            const list = []; for (const word of luck.some(WORDS[theme].split(' '), 99)) { const mine = plain(word); if (list.length < count && mine.length < side && !list.some(one => one.plain.includes(mine) || mine.includes(one.plain))) list.push({ word, plain: mine }); }
            const grid = Array.from({ length: side }, () => Array(side).fill('')); let fine = true;
            [...list].sort((one, two) => two.plain.length - one.plain.length).forEach(one => {
              for (let turn = 0; turn < 300; turn++) {
                const step = luck.pick(open), spot = [luck.whole(0, side - 1), luck.whole(0, side - 1)], where = cells(spot, step, one.plain.length); if (!where.every(inside) || !where.every(([x, y], i) => !grid[y][x] || grid[y][x] === one.plain[i])) continue;
                where.forEach(([x, y], i) => { grid[y][x] = one.plain[i]; }); one.where = where; return;
              } fine = false;
            });
            if (!fine && round < 40) continue;
            const words = list.filter(one => one.where), seen = (full, word) => { let found = 0; for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) for (const step of EVERY) { const where = cells([x, y], step, word.length); if (inside(where[where.length - 1]) && where.every(([left, top], i) => full[top][left] === word[i])) found++; } return found; };
            // the other letters: no word of the list a second time, and no rude word by chance
            const wrong = ROUGH.map(word => [word, words.reduce((sum, one) => sum + (one.plain.includes(word) ? 1 : 0), 0)]);
            for (let turn = 0; turn < 60; turn++) { const full = grid.map(row => row.map(letter => letter || luck.pick([...COMMON]))); if (words.every(one => seen(full, one.plain) === 1) && wrong.every(([word, own]) => seen(full, word) <= own)) return { theme, words, full }; }
          }
        }
        const all = Array.from({ length: many }, (_, i) => puzzle(i + 1)), letter = (text, x, y, size, weight, colour) => K.say({ typed: text }, x, y, size, weight, 'middle', colour);
        const letters = (one, x, y, wide, size, colour) => one.full.map((row, down) => row.map((text, along) => letter(text, x + (along + 0.5) * wide / side, y + (down + 0.5) * wide / side + size * 0.35, size, colour ? 400 : 600, colour && !one.words.some(({ where }) => where.some(([left, top]) => left === along && top === down)) ? colour : K.INK)).join('')).join('');
        const page = one => (x, y, wide, tall) => {
          const rows = Math.ceil(one.words.length / 3), grid = Math.min(wide, tall - rows * 10.5 - 6), left = x + (wide - grid) / 2, names = one.words.map(({ word }) => word.toUpperCase()).sort((first, second) => first.localeCompare(second, I18N.cur)), size = Math.min(6.6, ...names.map(name => K.fitSize({ typed: name }, 6.6, wide / 3 - 6, 600)));
          return K.box(left, y, grid, grid, '#fff', 2) + letters(one, left, y, grid, Math.min(8.6, grid / side * 0.66)) + names.map((name, i) => K.say({ typed: name }, x + wide / 3 * Math.floor(i / rows) + 6, y + grid + 12.5 + (i % rows) * 10.5, size, 600)).join('');
        };
        const solved = pair => (x, y, wide) => pair.map((one, i) => {
          const grid = (wide - 11) / 2, left = x + i * (grid + 11), top = y + 9, cell = grid / side, title = K.TX('Puzzle {1}', all.indexOf(one) + 1);
          const marks = one.words.map(({ where }) => { const [from, to] = [where[0], where[where.length - 1]].map(([along, down]) => [left + (along + 0.5) * cell, top + (down + 0.5) * cell]); return `<path d="M${K.num(from[0])} ${K.num(from[1])}L${K.num(to[0])} ${K.num(to[1])}" stroke="#f3d06b" stroke-width="${K.num(cell * 0.82)}" stroke-linecap="round" fill="none" opacity=".75"/>`; }).join('');
          return K.say(title, left, y + 5, 5.2, 700) + K.box(left, top, grid, grid, '#fff', 2) + marks + letters(one, left, top, grid, cell * 0.62, '#8a96a8');
        }).join('');
        // i18n-skip-end
        const pairs = []; for (let i = 0; i < many; i += 2) pairs.push(all.slice(i, i + 2));
        return {
          puzzles: ['Word search', ...all.flatMap((one, i) => [...(i ? [['page']] : []), ['h', OLDER.own(K.TX('Puzzle {1}: {2}', i + 1, K.inLang(NAMES[one.theme]))).replace(':', '\u2060:')], ['small', HOW[ways]], ['draw', 188, page(one)]])],
          answers: ['Answers to the word searches', ...pairs.map(pair => ['draw', 98, solved(pair)])],
        };
      });

    // ---- 1753: finish the saying ----
    OLDER.make(1753, 'older-sayings', 'Finish the saying, in large print',
      'The first half of a well-known saying, and room for the rest. Say it out loud or write it down, alone or in a group. The answers are on their own page. Another number gives other sayings.',
      { web: true, group: 'olderPlay', tags: 'answers' },
      [['sayings', 'Sayings to finish'], ['answers', 'Answers']],
      [pNum('many', 'Pages of sayings', 2, 1, 5), pBool('help', 'Show the missing halves at the bottom', true), pNum('set', 'Set of sayings', 1, 1, 999)],
      (K, get) => {
        const { own, mixed } = OLDER, many = Math.max(1, Math.min(5, Math.round(+get('many')) || 1)), set = Math.max(1, Math.round(+get('set')) || 1), PER = 8;
        // i18n-skip-start
        const SAYINGS = [`A stitch in time|saves nine
The early bird|catches the worm
Don’t count your chickens|before they hatch
A bird in the hand|is worth two in the bush
When the cat’s away,|the mice will play
Many hands|make light work
Too many cooks|spoil the broth
All that glitters|is not gold
Better late|than never
Every cloud|has a silver lining
Where there’s smoke,|there’s fire
Rome wasn’t built|in a day
Actions speak|louder than words
Birds of a feather|flock together
Don’t put all your eggs|in one basket
An apple a day|keeps the doctor away
A penny saved|is a penny earned
Practice|makes perfect
The pen is mightier|than the sword
A watched pot|never boils
Absence makes|the heart grow fonder
Don’t judge a book|by its cover
Two heads|are better than one
Where there’s a will,|there’s a way
Let sleeping dogs|lie
Look before|you leap
Make hay|while the sun shines
Out of sight,|out of mind
Strike while|the iron is hot
A rolling stone|gathers no moss
Haste|makes waste
Laughter is|the best medicine
Good things come|to those who wait
If the shoe fits,|wear it
Still waters|run deep
Easy come,|easy go
Honesty is|the best policy
Necessity is|the mother of invention
One good turn|deserves another
Nothing ventured,|nothing gained
Slow and steady|wins the race
Home is|where the heart is`, `Qui vole un œuf|vole un bœuf
Pierre qui roule|n’amasse pas mousse
Petit à petit,|l’oiseau fait son nid
Mieux vaut tard|que jamais
L’habit|ne fait pas le moine
Tout ce qui brille|n’est pas or
Après la pluie,|le beau temps
Qui va à la chasse|perd sa place
Quand le chat n’est pas là,|les souris dansent
Il n’y a pas de fumée|sans feu
Loin des yeux,|loin du cœur
La nuit|porte conseil
L’appétit vient|en mangeant
Il ne faut pas vendre la peau de l’ours|avant de l’avoir tué
Un tiens vaut mieux|que deux tu l’auras
Rira bien|qui rira le dernier
C’est en forgeant|qu’on devient forgeron
Chose promise,|chose due
À cheval donné,|on ne regarde pas les dents
Tel est pris|qui croyait prendre
Rien ne sert de courir,|il faut partir à point
L’argent|ne fait pas le bonheur
Paris ne s’est pas fait|en un jour
Qui se ressemble|s’assemble
L’union|fait la force
Qui ne risque rien|n’a rien
Vouloir,|c’est pouvoir
La parole est d’argent|et le silence est d’or
Les bons comptes|font les bons amis
Qui sème le vent|récolte la tempête
Tout vient à point|à qui sait attendre
Une hirondelle|ne fait pas le printemps
Mieux vaut prévenir|que guérir
Il faut battre le fer|pendant qu’il est chaud
À chaque jour|suffit sa peine
Les absents|ont toujours tort
Qui dort|dîne
Les petits ruisseaux|font les grandes rivières
Il ne faut pas mettre tous ses œufs|dans le même panier
En avril,|ne te découvre pas d’un fil
Tel père,|tel fils
Aide-toi,|le ciel t’aidera
Plus on est de fous,|plus on rit`, `Más vale tarde|que nunca
Más vale pájaro en mano|que ciento volando
Al que madruga,|Dios lo ayuda
Camarón que se duerme,|se lo lleva la corriente
Perro que ladra|no muerde
No hay mal|que por bien no venga
No por mucho madrugar|amanece más temprano
En boca cerrada|no entran moscas
Ojos que no ven,|corazón que no siente
Dime con quién andas|y te diré quién eres
Quien mucho abarca,|poco aprieta
A caballo regalado|no se le mira el diente
Al mal tiempo,|buena cara
De tal palo,|tal astilla
Donde hubo fuego,|cenizas quedan
Más vale prevenir|que lamentar
No es oro|todo lo que reluce
Cuando el río suena,|agua lleva
Barriga llena,|corazón contento
Más sabe el diablo por viejo|que por diablo
El hábito|no hace al monje
A palabras necias,|oídos sordos
Quien siembra vientos,|recoge tempestades
Del dicho al hecho|hay mucho trecho
Hoy por ti,|mañana por mí
La unión|hace la fuerza
Querer|es poder
El que busca,|encuentra
Agua que no has de beber,|déjala correr
Árbol que nace torcido,|jamás su tronco endereza
A buen entendedor,|pocas palabras
Haz el bien|y no mires a quién
El que calla,|otorga
Zapatero,|a tus zapatos
Una golondrina|no hace verano
No es tan fiero el león|como lo pintan
Al pan, pan,|y al vino, vino
Quien tiene un amigo|tiene un tesoro
En casa del herrero,|cuchillo de palo
No hay rosa|sin espinas
Lo barato|sale caro
Cuando una puerta se cierra,|otra se abre
Un clavo|saca otro clavo
Caras vemos,|corazones no sabemos
Quien canta,|su mal espanta`][OLDER.lang()].split('\n').map(row => row.split('|').map(own));
        // i18n-skip-end
        const all = mixed(SAYINGS, set).slice(0, many * PER), sheets = Array.from({ length: many }, (_, i) => all.slice(i * PER, (i + 1) * PER)), numbered = (at, text) => `${at + 1}. ${text}`;
        return {
          sayings: ['Finish the saying', ...sheets.flatMap((list, i) => [...(i ? [['page']] : []), ['p', 'How does it go on? Say it or write it.'],
            ['table', null, [1, 1], list.map(([start], at) => [numbered(i * PER + at, start + '\u00a0…'), '']), { size: 1.2, high: get('help') ? 17 : 22, bold: false }],
            ...(get('help') ? [['h', 'The missing halves, in another order'], ['dots', mixed(list, set + i + 7).map(([, end]) => '… ' + end), 2]] : [])])],
          answers: ['Answers to the sayings', ['table', null, [1, 1], all.map(([start, end], at) => [numbered(at, start), `**${end}**`]), { shade: true, bold: false }],
            ['h', 'Talk about them'],
            ['dots', ['Who used to say one of these at home, and when?', 'Which one is true? Which one is not?', 'Is there a saying like it in another language you know?', 'Which saying would you give to a young person today?'], 1]],
        };
      });

    // ---- 1754: medicines and appointments ----
    OLDER.make(1754, 'older-medicines', 'My medicines and appointments',
      'A record in large print: the medicines you take, a week to tick off, your appointments, and a page of notes for each visit. It only keeps a record and gives no medical advice.',
      { web: true, group: 'older', tags: 'home' },
      [['list', 'My medicines'], ['other', 'Without a prescription'], ['week', 'A week to tick off'], ['dates', 'My appointments'], ['visit', 'Notes for one visit']],
      [],
      () => {
        const numbers = many => Array.from({ length: many }, (_, i) => String(i + 1));
        return {
          list: ['My medicines',
            ['note', 'This is only a record. What you take, how much and when is for you and your doctor, nurse or pharmacist to decide.'],
            ['fields', 2, ['Name:', 'Born on:', 'My pharmacy:', 'Pharmacy phone:', 'List checked on:', 'Checked with:']],
            ['lines', 1, 'Allergies, and what happens:'],
            ['table', ['', 'Medicine and strength', 'What it is for', 'How much, and when', 'Who prescribed it'], [1, 5, 4.4, 5, 4.4], numbers(6).map(number => [number, '', '', '', '']), { high: 19 }],
          ],
          other: ['Bought without a prescription',
            ['p', 'Write everything here too: pain tablets, vitamins and minerals, herbal and natural products, creams and drops.'],
            ['table', ['', 'Product', 'Why I take it', 'How much, and how often'], [1, 6, 5, 6], numbers(6).map(number => [number, '', '', '']), { high: 19 }],
            ['h', 'To keep the list useful'],
            ['dots', ['Change it on the day something changes, and write the date at the top.', 'Show it at every visit, at the pharmacy and at the hospital.', 'Keep a copy in your wallet or bag, and give one to somebody you trust.', 'Take medicines you no longer need back to the pharmacy.'], 1],
          ],
          week: ['A week to tick off',
            ['fields', 1, ['Week of:', 'Name of the medicine, or all:']],
            ['p', 'Put a tick or write the time when you have taken it.'],
            ['table', ['', 'Morning', 'Noon', 'Supper', 'Bedtime'], [4.4, 4, 4, 4, 4], ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => [day, '', '', '', '']), { high: 19 }],
            ['lines', 2, 'What I noticed this week, to tell my doctor or pharmacist:'],
          ],
          dates: ['My appointments',
            ['table', ['', 'Date and time', 'With whom', 'Where, and how I get there'], [1, 5, 5, 7], numbers(9).map(number => [number, '', '', '']), { high: 22 }],
          ],
          visit: ['Notes for one visit',
            ['fields', 2, ['Date of the visit:', 'With:', 'Who comes with me:', 'Phone of the office:']],
            ['ticks', ['My list of medicines', 'My health card', 'My glasses and hearing aids', 'A pen and this page'], 2],
            ['lines', 4, 'What I want to ask or tell, the most important first:'],
            ['lines', 5, 'What they said:'],
            ['lines', 2, 'What I do now, and from when:'],
            ['lines', 1, 'Whom I call if I have a question, and the number:'],
            ['fields', 1, ['My next visit:']],
          ],
        };
      });

    // ---- 1755: day plan ----
    OLDER.make(1755, 'older-day-plan', 'Large-print day plan',
      'One page for today, one for the week and one for the birthdays and dates of the year. Morning to evening, or hour by hour.',
      { web: true, group: 'older', tags: 'home' },
      [['day', 'Today'], ['week', 'My week'], ['year', 'Dates of the year']],
      [pSel('kind', 'The day goes', 'parts', [['parts', 'From morning to evening'], ['hours', 'Hour by hour']])],
      (K, get) => {
        const { own, lang } = OLDER, hours = get('kind') === 'hours';
        // i18n-skip-start
        const clock = hour => own([hour === 12 ? 'noon' : `${hour > 12 ? hour - 12 : hour} ${hour < 12 ? 'a.m.' : 'p.m.'}`, `${hour} h`, `${hour}:00`][lang()]).replace(/(\d):(\d)/, '$1\u2060:\u2060$2').replace(' ', '\u00a0');
        // i18n-skip-end
        return {
          day: ['My plan for today',
            ['fields', 2, ['Today is:', 'The weather:']],
            hours ? ['table', ['', 'What I do'], [2.4, 14], Array.from({ length: 14 }, (_, i) => [clock(i + 7), '']), { high: 11 }]
              : ['table', ['', 'What I do', 'With whom, or where'], [4.4, 8, 6], ['Morning', 'Noon', 'Afternoon', 'Supper', 'Evening'].map(name => [name, '', '']), { high: 22 }],
            ...(hours ? [] : [['lines', 1, 'Meals today:']]),
            ['fields', 1, ['Somebody to call or write to:', 'Something to look forward to:']],
            ['ticks', ['Medicines taken', 'Some fresh air or a stretch', 'Phone charged', 'Stove off, door locked'], 2],
          ],
          week: ['My week',
            ['fields', 1, ['The week of:']],
            ['table', ['', 'Morning', 'Afternoon', 'Evening'], [4.4, 5, 5, 5], ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => [day, '', '', '']), { high: 24 }],
            ['lines', 1, 'Shopping, laundry, garbage day:'],
          ],
          year: ['Dates of the year',
            ['p', 'Birthdays, anniversaries, renewals and visits, so that none is missed.'],
            ['table', ['', 'Day, and what it is'], [4, 14], ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map(month => [month, '']), { high: 16 }],
          ],
        };
      });

    // ---- 1756: questions to share memories ----
    OLDER.make(1756, 'older-questions', 'Questions to share memories',
      'Fifty-four questions in large print for a visit, a family dinner or a group, from childhood to today, with advice for the one who listens. They can also be printed as cards to cut out.',
      { web: true, group: 'olderPlay', tags: 'home' },
      [['tips', 'How to ask and listen'], ['early', 'Childhood and youth'], ['life', 'Work, love and home'], ['now', 'Then and now'], ['cards', 'All the questions as cards to cut out', false]],
      [],
      () => {
        const EARLY = [
          ['Home and family', ['What did you see from your bedroom window as a child?', 'Which room did everybody sit in, and what was it like?', 'What did your home smell of on a Sunday?', 'Who told the best stories in your family?', 'What were you not allowed to do, and did you do it anyway?', 'Which thing from that home would you like to hold in your hands again?']],
          ['Play and school', ['What did you play when nobody was watching?', 'Where did you go when you wanted to be alone?', 'How did you get to school, and what did you pass on the way?', 'Which teacher made a difference to you?', 'What were you afraid of, and what helped?', 'What got you into trouble?']],
          ['Growing up', ['What did you wear when you wanted to look your best?', 'Which song could you sing from start to end?', 'Where did young people meet?', 'What did you save up for?', 'Who was your first love, if you want to tell?', 'When did you first feel like an adult?']],
        ], LIFE = [
          ['Work', ['What was your first job, and what did it pay?', 'What did a working day look like?', 'Which tool or machine did you know best?', 'Who taught you the most?', 'What went wrong and makes you laugh now?', 'What are you proud of having done?']],
          ['Love and friends', ['How did you meet the people who became your closest friends?', 'What makes a good friend?', 'Which wedding or party do you still think about?', 'Who could always make you laugh?', 'Which letter or gift did you keep?', 'What do you wish you had said to somebody?']],
          ['Food and home', ['Which dish can nobody make the way it used to be?', 'What did you eat when money was short?', 'Who did the cooking, and what was their secret?', 'What did you grow, bake or preserve yourself?', 'What was on the table on a special day?', 'What have you repaired more than once?']],
        ], NOW = [
          ['Out in the world', ['Which trip would you make again tomorrow?', 'What was the longest way you ever travelled?', 'Which place has changed so much that you hardly know it?', 'What weather or storm will you never forget?', 'What did you do for fun that cost nothing?', 'Which animal was part of your life?']],
          ['How things have changed', ['Which invention changed your days the most?', 'How did you hear the news?', 'What did you use the telephone for, and who was listening?', 'What was better then? What is better now?', 'Which old skill should young people still learn?', 'What cost very little then?']],
          ['What matters', ['What has carried you through hard times?', 'What do you believe today that you did not believe at twenty?', 'What is the best advice you were ever given?', 'What would you like to learn or do this year?', 'What would you like to be asked more often?', 'What should we not forget?']],
        ];
        const asked = list => list.flatMap(([name, questions]) => [['h', name], ['dots', questions, 1]]);
        return {
          tips: ['How to ask and listen',
            ['p', 'A good question is an invitation. The person may answer it, change it or pass.'],
            ['dots', ['**One question is enough.** Ask it, then wait. A long pause is often the start of a story.', '**Bring something to look at or hold:** a photo, a tool, a recipe card, a piece of cloth.', '**Follow the story, not the list.** “What happened next?” and “What was that like?” go a long way.', '**Do not correct a date or a name** unless it matters to the person.', '**Tell something too.** A talk is better than an interview.', '**Stop when it is enough.** If a memory hurts, stay with the person and do not press for more.', '**Ask before you write it down, record it or share it.**'], 1],
            ['h', 'When somebody has trouble remembering'],
            ['dots', ['Leave out “Do you remember?” It can feel like a test. Say what you see or know yourself: “This photo has a lake in it. It looks windy.”', 'Ask about likes and feelings, where no answer is wrong: “Do you like weddings?”', 'A story told before may be told again because it matters. Listen as if it were new.', 'Music, smells and objects can open a door when words do not.'], 1],
          ],
          early: ['Childhood and youth', ...asked(EARLY)],
          life: ['Work, love and home', ...asked(LIFE)],
          now: ['Then and now', ...asked(NOW)],
          cards: ['Cards to cut out', ['small', 'Cut the cards apart, put them in a bowl and let everybody draw one.'], ['cards', 2, [...EARLY, ...LIFE, ...NOW].flatMap(([name, questions]) => questions.map(question => [name, question]))]],
        };
      });

    // ---- 1757: phone list ----
    OLDER.make(1757, 'older-phone-list', 'Large-print phone list',
      'Names and numbers in very large print to keep beside the phone, the numbers for help in Canada or the United States, and what to say when you call for help.',
      { web: true, group: 'older', tags: 'home' },
      [['people', 'My people'], ['help', 'Numbers for help'], ['say', 'When I call for help']],
      [pSel('country', 'Numbers for help in', 'canada', [['canada', 'Canada'], ['states', 'United States'], ['own', 'Another country: lines to write on']]), pNum('many', 'Pages for my people', 1, 1, 6)],
      (K, get) => {
        const canada = get('country') === 'canada', states = get('country') === 'states', many = Math.max(1, Math.min(6, Math.round(+get('many')) || 1)), PER = 9, big = { size: 1.3 };
        const known = canada ? [['Emergency: fire, ambulance, police', '**911**'], ['Poisoning, day and night', ['**1-844-764-7669**', 'In Quebec: **1-800-463-5060**']], ['Health advice by phone', ['**811**', 'In Manitoba: **1-888-315-9257**']], ['Suicide crisis helpline: call or text, day and night', '**988**'], ['To find services near you', '**211**']]
          : states ? [['Emergency: fire, ambulance, police', '**911**'], ['Poisoning, day and night', '**1-800-222-1222**'], ['Suicide crisis helpline: call or text, day and night', '**988**'], ['Services for older adults (Eldercare Locator), Monday to Friday', '**1-800-677-1116**'], ['To find services near you', '**211**']] : [];
        const mine = [...(known.length ? [] : ['Emergency: fire, ambulance, police', 'Poisoning, day and night', 'Health advice by phone']), 'My doctor', 'My pharmacy', 'A neighbour with my key', 'Taxi or a ride', ...(known.length ? [] : ['Power, water, heating'])];
        return {
          people: ['My people', ...Array.from({ length: many }, (_, page) => [...(page ? [['page']] : []), ['table', ['', 'Name', 'Phone number'], [1.4, 7, 8], Array.from({ length: PER }, (__, i) => [String(page * PER + i + 1), '', '']), { ...big, high: 23 }]]).flat()],
          help: ['Numbers for help',
            ...(known.length ? [['table', null, [8, 8.4], known, { size: 1.2, bold: false }]] : []),
            ['table', ['', 'Phone number'], [8, 8], mine.map(name => [name, '']), { size: known.length ? 1.2 : 1.3, high: known.length ? 13 : 22, bold: false }],
            ...(canada ? [['small', 'In Nunavut, and in a few other places, 911 or 811 may not work. Write the number of the local police, fire hall and health centre here.'], ['lines', 1]] : []),
          ],
          say: ['When I call for help',
            ['p', 'Stay on the line, speak slowly and answer the questions. Do not hang up until you are told to.'],
            ['table', null, [5, 11], ['I am', 'My address', 'Apartment, floor, entrance', 'Near (street or landmark)', 'My phone number', 'Who has a key, and their number'].map(name => [name, '']), { ...big, high: 26 }],
            ['lines', 2, 'What the helpers should know (health, hearing, stairs, a pet):'],
            ['small', 'Keep this page inside, beside the phone, and not where strangers can read it.'],
          ],
        };
      });
