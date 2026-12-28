    // V11.8: parties, sheets 1710 to 1717. Facts looked up on 2026-12-27: canada.ca (Health Canada: food safety in the holidays and in summer, cooking temperatures, priority allergens, balloons, cords and candles, foods that small children choke on), almanac.com and party and rental guides (amounts of food and drink, people at a table). Amounts are rules of thumb. The boxes and cones were worked out and checked by calculation: see the note at 1715.
    // i18n-skip-start
    const PARTY = {
      COLOURS: ['#f6d466', '#9cc4e4', '#e98b7b', '#a9cf9a', '#f0a24e', '#c9b3dd'],
      star: (x, y, far, fill) => `<path d="${Array.from({ length: 10 }, (_, i) => { const turn = i * Math.PI / 5 - Math.PI / 2, out = i % 2 ? far * 0.42 : far; return `${i ? 'L' : 'M'}${(x + out * Math.cos(turn)).toFixed(2)} ${(y + out * Math.sin(turn)).toFixed(2)}`; }).join('')}Z" fill="${fill}" stroke="#1b2a41" stroke-width=".6" stroke-linejoin="round"/>`,
      cut: (d, fill) => `<path d="${d}" fill="${fill || '#fff'}" stroke="#1b2a41" stroke-width=".5" stroke-linejoin="round"/>`,
      whole: (value, least, most, plain) => Math.max(least, Math.min(most, Math.round(+value) || plain)),
    };
    // i18n-skip-end

    // ---- 1710: planning ----
    REF11.make(1710, 'parties-planner', 'Party planner',
      'From six weeks before to the day after: what to do when, what it may cost, and who does what.',
      { web: true, group: 'parties', tags: 'home' },
      [['plan', 'Our party'], ['when', 'What to do when'], ['costs', 'Costs'], ['jobs', 'Who does what']],
      [],
      () => ({
        plan: ['Our party',
          ['fields', 2, ['What we celebrate:', 'For whom:', 'Day and date:', 'From when to when:', 'Where:', 'How many guests:', 'Theme or colours:', 'We can spend:']],
          ['h', 'Before you decide'],
          ['dots', ['Ask the person whose party it is. Some people love a full house, others are happier with three friends and a walk.', 'Look at the length. Two hours is plenty for small children, three for older ones.', 'Think of the place: a home, a park, a hall. For a park or a hall, ask early whether you must book it and whether food, music and candles are allowed.', 'Choose a number of guests that fits the place and the money, not the other way round.']],
          ['h', 'How the party goes'],
          ['table', ['Part of the party', 'Time', 'What we do and what we need'], [4, 2, 7], ['Guests arrive', 'First game or first drink', 'Food', 'Cake, candles or a few words', 'Games, music or dancing', 'A quiet end', 'Goodbye'].map(name => [name, '', '']), { high: 11 }],
          ['lines', 2, 'If it rains or somebody is ill, we will:'],
          ['small', 'Leave an empty quarter of an hour somewhere in the middle. Something always takes longer.'],
        ],
        when: ['What to do when',
          ['h', 'Six weeks before'], ['ticks', ['Choose the date, the time and the place', 'Decide how much you can spend', 'Write the guest list (sheet 1711)', 'Book a hall, a park shelter or help'], 2],
          ['h', 'Four weeks before'], ['ticks', ['Send the invitations, with a day to answer by', 'Ask about allergies, food people do not eat, and stairs', 'Choose the food and who makes it', 'Choose games and music'], 2],
          ['h', 'Two weeks before'], ['ticks', ['Call the people who have not answered', 'Borrow chairs, tables, a big pot', 'Print flags, clues and favours (sheets 1712, 1715, 1716)', 'Order the cake or plan the baking', 'Tell the neighbours if it will be loud', 'Buy drinks and everything that keeps'], 2],
          ['h', 'The week before'], ['ticks', ['Count the guests and work out the food (sheet 1717)', 'Buy the fresh food', 'Make a plan of the tables (sheet 1714)', 'Look at the weather if you will be outside'], 2],
          ['h', 'The day before'], ['ticks', ['Clean the bathroom and the room for the party', 'Cook what can wait in the fridge', 'Put up decorations and tables', 'Charge the phone and the speaker'], 2],
          ['h', 'On the day'], ['ticks', ['Make room for coats and shoes', 'Put out soap, towels and toilet paper', 'Set out bins for garbage and recycling', 'Put the cold food out last', 'Sit down for ten minutes before the first guest comes'], 2],
          ['h', 'The day after'], ['ticks', ['Give back what you borrowed', 'Write down who gave what (sheet 1711)', 'Send thank-you notes', 'Note what you would do again'], 2],
        ],
        costs: ['What will the party cost?',
          ['fields', 2, ['We can spend in all:', 'Number of guests:']],
          ['table', ['What', 'We think', 'It was'], [7, 3, 3], ['Hall, park or equipment', 'Invitations and stamps', 'Food', 'Drinks and ice', 'Cake', 'Plates, cups and napkins', 'Decorations', 'Games and small prizes', 'Party favours', 'Music or a performer', 'Rides, parking or taxis', 'Something else', '**Together**'].map(name => [name, '', '']), { high: 9, bold: false }],
          ['h', 'Good parties that cost little'],
          ['dots', ['Ask each guest to bring one dish, and say which kind, so that you do not get five salads.', 'Have the party between two meals: cake and fruit are enough.', 'Borrow dishes. They look better than paper ones and make no garbage.', 'Use what grows, what you can print, and candles in jars. Good light does more than many decorations.']],
        ],
        jobs: ['Who does what',
          ['p', 'People like to help when they know exactly what to do. Give each job to one person, and let children have real jobs too.'],
          ['table', ['Job', 'Who', 'By when'], [6, 5, 3], ['Welcome guests and take coats', 'Watch the small children', 'Cook or fetch the food', 'Fill up food and drinks', 'Look after people with allergies', 'Lead the games', 'Choose the music', 'Take photos, after asking', 'Light the candles and put them out', 'Write down who gave what', 'Drive somebody home', 'Clear up and wash up', 'Another job'].map(name => [name, '', '']), { high: 10, bold: false }],
          ['h', 'Safe and calm'],
          ['ticks', ['One adult is watching the children at every moment, and everybody knows who', 'Burning candles are never left alone and stand away from flags, hair and curtains', 'Balloons that are not blown up, and broken pieces, are kept away from small children: they can choke on them', 'Small toys, coins and long ribbons are out of reach of children under three', 'Nobody drives home after drinking alcohol: a ride or a bed is arranged']],
        ],
      }));

    // ---- 1711: guests ----
    REF11.make(1711, 'parties-guests', 'Guest list and thank-you notes',
      'Who is invited, who comes, what they cannot eat, who gave what, and how to write a thank-you note that sounds like you.',
      { web: true, group: 'parties', tags: 'home' },
      [['guests', 'Guest list'], ['invite', 'The invitation'], ['gifts', 'Gifts and thanks'], ['notes', 'Thank-you notes']],
      [pNum('many', 'Rows for guests', 20, 5, 100)],
      (K, get) => {
        const tell = K.TX || TX, many = PARTY.whole(get('many'), 5, 100, 20);
        return {
          guests: ['Guest list',
            ['fields', 2, ['The party:', 'Please answer by:']],
            ['table', ['', 'Name', 'Phone or email', 'Comes? With how many?', 'Allergies, food, other needs'], [1, 5, 5, 3, 5], Array.from({ length: many }, (_, i) => [String(i + 1), '', '', '', '']), { high: 8 }],
            ['fields', 2, ['Adults who come:', 'Children who come:']],
            ['small', 'An allergy can be dangerous to life. Ask what the person must not eat, whether touching it is a problem too, and where the auto-injector is kept. Throw this list away after the party: it is private.'],
          ],
          invite: ['The invitation',
            ['p', 'A good invitation answers every question before somebody has to ask it.'],
            ['ticks', ['Whose party it is and why', 'Day, date, and the time it begins and ends', 'The full address, and how to get in', 'Whether parents stay, and whether brothers and sisters may come', 'What to wear or bring: boots, a swimsuit, a dish', 'Whether there will be a meal', 'By which day to answer, and to which number', 'Please tell us about allergies and anything that would make it easier for you to come'], 2],
            ['h', 'Write your own'],
            ['fields', 1, ['You are invited to:', 'On:', 'From and until:', 'At:', 'Please bring:', 'Please answer to:']],
            ['lines', 3, 'A few words of your own:'],
            ['h', 'So that nobody is hurt'],
            ['dots', ['If you do not invite the whole class, give out the invitations outside school.', 'Not everybody can bring a gift. “Your company is the gift” is a friendly line, if you mean it.', 'Say plainly whether there are stairs, loud music, pets or flashing lights. Then each guest can decide.']],
          ],
          gifts: ['Gifts and thanks',
            ['p', 'Let somebody write while the gifts are opened. An hour later nobody remembers.'],
            ['table', ['', 'From', 'What it was', 'Thanked on'], [2.5, 5, 6, 3], Array.from({ length: Math.min(40, many) }, (_, i) => [tell('Gift {1}', i + 1), '', '', '']), { high: 9.5 }],
          ],
          notes: ['Thank-you notes',
            ['p', 'Three or four sentences are enough. A note that comes late is still welcome.'],
            ['steps', ['**Greet the person** by the name you use for them.', '**Name the gift**, or what the person did for you.', '**Say something true about it:** when you used it, what you like, what it made you think of.', '**Look forward** to something: a visit, a call, the next game.', '**Sign it** with your own hand. A small child can sign with a drawing.']],
            ['h', 'Three examples'],
            ['cards', 3, [
              ['For a gift', ['Dear Auntie Mina,', 'Thank you for the paint box. I have already used up half of the green on a dragon. It hangs in our kitchen, and you must come and see it.', 'Love, Theo']],
              ['For coming', ['Dear Sami,', 'It was good that you were there on Saturday. Nobody else could have saved the lantern from the rain. See you at practice on Tuesday.', 'Your friend, Ines']],
              ['For helping', ['Dear Mr. Okafor,', 'Thank you for lending us your tables and for carrying them back in the dark. There is a piece of cake in the box. Please keep the tin.', 'Lena and family']],
            ]],
            ['h', 'My note'],
            ['fields', 1, ['Dear:']],
            ['lines', 5, 'Thank you for:'],
            ['fields', 1, ['From:']],
          ],
        };
      });

    // ---- 1712: a string of flags ----
    REF11.make(1712, 'parties-flags', 'A string of flags with your own words',
      'Type any words and print one large letter on each flag. Choose the shape, the size, and colours or outlines to colour in.',
      { web: 'drawn', group: 'partyMake', tags: 'cut class', grades: 'K3 46 79 1012' },
      [['flags', 'The flags'], ['how', 'How to put it together']],
      [pText('words', 'Your words', 'Happy birthday'), pSel('shape', 'Shape', 'triangle', [['triangle', 'Triangles'], ['square', 'Rectangles'], ['swallow', 'Two points'], ['round', 'Rounded']]), pSel('flagSize', 'Size of the flags', 'middle', [['big', 'Large, 2 on a page'], ['middle', 'Medium, 4 on a page'], ['little', 'Small, 9 on a page']]), pSel('look', 'Colours', 'colour', [['colour', 'In colour'], ['outline', 'Outlines to colour in']]), pBool('capitals', 'All in capital letters', true), pBool('stars', 'A flag with a star between two words', true)],
      (K, get) => {
        const START = 'Happy birthday', SAYS = ['Fold back here, over the string'], typed = get('words') === START ? I18N.asTyped(START) : String(get('words') || '');
        // i18n-skip-start
        const { num, say, line } = K, outlined = get('look') === 'outline', shape = get('shape'), form = { big: { wide: 150, tall: 94, strip: 15, columns: 1, rows: 2 }, middle: { wide: 88, tall: 94, strip: 15, columns: 2, rows: 2 }, little: { wide: 57, tall: 58, strip: 12, columns: 3, rows: 3 } }[get('flagSize')];
        const { wide, tall, strip, columns, rows } = form, flat = typed.normalize('NFC').replace(/\s+/g, ' ').trim(), text = get('capitals') ? flat.toLocaleUpperCase() : flat;
        const letters = Array.from(text).filter(sign => sign !== ' ' || get('stars')).slice(0, 72); if (!letters.length) letters.push(' ', ' ');
        // how much room there is for a letter that ends so far down the flag
        const roomAt = down => (shape === 'triangle' ? wide * (1 - down / tall) : shape === 'round' && down > tall * 0.6 ? wide * Math.sqrt(Math.max(0, 1 - ((down - tall * 0.6) / (tall * 0.4)) ** 2)) : wide), foot = shape === 'swallow' ? tall * 0.74 : tall * 0.92;
        const above = letters.some(sign => /[\u0300-\u036f]/.test(sign.normalize('NFD'))) ? 0.22 : 0, below = letters.some(sign => /[gjpqyç,;Ç]/.test(sign)) ? 0.21 : 0, widest = size => Math.max(...letters.map(sign => K.wideOf(sign, size, 700)));
        let size = tall; const start = tall * 0.06; while (size > 8) { const low = start + size * (above + 0.72 + below); if (low <= foot && widest(size) <= roomAt(low - size * below) - wide * 0.08) break; size -= 1; }
        const high = size * (above + 0.72 + below), top = shape === 'triangle' ? start : start + (foot - start - high) / 2, base = top + size * (above + 0.72);
        const edge = (x, y) => { const at = (across, down) => `${num(x + across)} ${num(y + down)}`, end = strip + tall; return `M${at(0, 0)}L${at(wide, 0)}` + (shape === 'triangle' ? `L${at(wide, strip)}L${at(wide / 2, end)}L${at(0, strip)}Z` : shape === 'swallow' ? `L${at(wide, end)}L${at(wide / 2, strip + tall * 0.77)}L${at(0, end)}Z` : shape === 'round' ? `L${at(wide, strip + tall * 0.6)}A${num(wide / 2)} ${num(tall * 0.4)} 0 0 1 ${at(0, strip + tall * 0.6)}Z` : `L${at(wide, end)}L${at(0, end)}Z`); };
        const letter = (sign, x, y) => (outlined ? Array.from({ length: 16 }, (_, i) => say({ typed: sign }, x + 0.55 * Math.cos(i * Math.PI / 8), y + 0.55 * Math.sin(i * Math.PI / 8), size, 700, 'middle')).join('') + say({ typed: sign }, x, y, size, 700, 'middle', '#ffffff') : say({ typed: sign }, x, y, size, 700, 'middle'));
        const flag = (sign, nth, x, y) => PARTY.cut(edge(x, y), outlined ? '#fff' : PARTY.COLOURS[nth % 6]) + line(x, y + strip, x + wide, y + strip, 0.35, K.INK, '2 1.5')
          + say(String(nth + 1), x + 3, y + strip * 0.62, 3.6, 600) + say(SAYS[0], x + wide / 2 + 2, y + strip * 0.62, K.fitSize(SAYS[0], 3.2, wide - 18, 400), 400, 'middle', '#55627a')
          + (sign === ' ' ? PARTY.star(x + wide / 2, y + strip + (shape === 'triangle' ? tall * 0.34 : foot * 0.52), Math.min(wide, tall) * 0.22, '#fff') : letter(sign, x + wide / 2, y + strip + base));
        const each = columns * rows, gap = 4, left = (K.WIDE - columns * wide - (columns - 1) * 5) / 2;
        const sheet = from => (x, y) => letters.slice(from, from + each).map((sign, i) => flag(sign, from + i, x + left + (i % columns) * (wide + 5), y + Math.floor(i / columns) * (tall + strip + gap))).join('');
        const long = (letters.length * wide + (letters.length - 1) * 20) / 1000, metres = value => (Math.ceil(value * 10) / 10).toFixed(1), pages = []; for (let from = 0; from < letters.length; from += each) pages.push(...(from ? [['page']] : []), ['draw', Math.ceil(Math.min(each, letters.length - from) / columns) * (tall + strip + gap) - gap, sheet(from)]);
        // i18n-skip-end
        return {
          flags: ['A string of flags', ...pages],
          how: ['How to put it together',
            ['p', K.TX('Your words need {1} flags. With 2 cm between them the string of flags is about {2} m long. Cut {3} m of string: that leaves about 30 cm at each end to tie it up.', letters.length, metres(long), metres(long + 0.6))],
            ['h', 'You need'],
            ['ticks', ['Thick paper, or thin card that your printer can take', 'Scissors', 'Glue stick or tape', 'String, wool or ribbon', 'Pencils, crayons or markers for the outlines', 'Two hooks, or removable tape for the wall'], 2],
            ['h', 'Step by step'],
            ['steps', ['Print at 100%. Colour the letters now, while the paper lies flat.', 'Cut out each flag along the solid line, with the strip at the top.', 'Lay the flags in order, face up. The small number on the strip tells you the order.', 'Turn them over, one by one. Fold each strip to the back along the dashes.', 'Lay the string into the folds and leave 2 cm between two flags.', 'Glue or tape the strips down. Keep the glue off the string, so that you can still move the flags.', 'Hang it up and step back: is it level, and can you read it from the door?']],
            ['h', 'Good to know'],
            ['dots', ['Long words look best on two strings, one under the other.', 'To see the letters from both sides, print the words twice and glue the flags back to back.', 'Flags for outdoors last longer in a clear plastic sleeve or under wide tape.', 'Print the names of the guests and use one flag as a place card.']],
            ['warn', 'Hang the string where babies and small children cannot reach it, never over a crib, and well away from candles and lamps. A long string can wind around a neck.'],
          ],
        };
      });

    // ---- 1713: games ----
    REF11.make(1713, 'parties-games', 'Party games where nobody is out',
      'Fifteen games for indoors, for a table and for outdoors, with ages, and ways to change them so that every guest can play.',
      { web: true, group: 'partyMake', tags: 'class', grades: 'K3 46' },
      [['choose', 'Choosing games'], ['room', 'Games for a room'], ['table', 'Quiet games'], ['out', 'Games outdoors'], ['all', 'So that everybody can play']],
      [],
      () => ({
        choose: ['Choosing games',
          ['p', 'Four or five games are enough for a party of two hours. Begin with one that late guests can join, put a quiet one after each wild one, and stop while everybody still wants more.'],
          ['table', ['Age', 'What works', 'How long'], [2, 8, 3], [
            ['3 to 5', 'Short games with one rule. An adult plays along. Everybody does the same thing at the same time.', '5 minutes'],
            ['6 to 8', 'Games with running, hiding and guessing. Teams that win or lose together.', '10 minutes'],
            ['9 to 12', 'Games with a trick, a secret or a story. Let them change the rules.', '15 minutes'],
            ['All ages', 'Mixed teams, with somebody small and somebody tall in each one.', '10 minutes'],
          ]],
          ['h', 'Why nobody is out'],
          ['p', 'In many old party games the slowest child is the first to go and sits and waits. In these games everybody plays to the end. Whoever is caught gets a new job, or the group plays against the clock.'],
          ['h', 'Prizes'],
          ['dots', ['The group wins something together: the next song, the next game, the first slice of cake.', 'Or everybody gets the same small thing at the end (sheet 1715).', 'Thank people for things that everybody can do: the best idea, the kindest help, the loudest laugh.']],
          ['h', 'Our games'],
          ['table', ['', 'Game', 'What we need', 'Who leads it'], [1, 5, 5, 4], ['1', '2', '3', '4', '5'].map(name => [name, '', '', '']), { high: 9.5 }],
        ],
        room: ['Games for a room',
          ['cards', 2, [
            ['Islands', ['**From 4 years. 5 players or more. Sheets of newspaper, music.**', 'Lay the paper on the floor. While the music plays, all walk around it. When it stops, everybody must have a foot on an island. Take one sheet away each time. The players do not leave: they help each other to fit, until all stand on the last one.']],
            ['Statues', ['**From 4 years. 3 players or more. Music.**', 'Dance. When the music stops, stand like a statue. Whoever wobbles first chooses the next statue for all: a teapot, a giraffe, somebody who has lost a shoe.']],
            ['The parcel', ['**From 4 years. 5 players or more. A small gift in many layers of paper.**', 'Put a slip with a small task in each layer: hop, sing, shake three hands. Pass the parcel while the music plays. When it stops, one person opens a layer and all do the task. The gift in the middle is something to share.']],
            ['Animal families', ['**From 5 years. 8 players or more. Slips of paper.**', 'Write each animal on two or three slips and hand them out in secret. At the signal, everybody makes the sound of their animal, with no words, and looks for the family. It is loud and quick, and a good way to make teams.']],
            ['Up in the air', ['**From 5 years. 4 players or more. A light beach ball.**', 'Keep the ball off the floor. Count the touches together. Nobody may touch it twice in a row. Then try it with one hand, sitting down, or without a word. Can you beat your own number?']],
          ]],
          ['small', 'Move tables with sharp corners and pick up rugs that slip. Do not use balloons for this game with small children: they can choke on the pieces.'],
        ],
        table: ['Quiet games',
          ['cards', 2, [
            ['What is missing?', ['**From 5 years. 2 players or more. A tray, ten small things, a cloth.**', 'Look at the tray for a minute, then cover it. One person takes something away in secret. What is missing? The others whisper their answer to a partner first, so that everybody has time to think.']],
            ['The folded creature', ['**From 6 years. 3 players or more. Paper and pencils.**', 'Draw a head at the top of the paper, fold it back so that only the neck shows, and pass it on. The next person draws the body, the next the legs. Unfold it and give the creature a name.']],
            ['The bag', ['**From 4 years. 2 players or more. A cloth bag, things from the kitchen.**', 'Put one thing in the bag. Each player puts a hand in, feels it, and says one word about it, but not what it is. After the last word all guess together. Nothing sharp goes in the bag.']],
            ['Two true, one not', ['**From 8 years. 3 players or more.**', 'Say three things about yourself. Two are true and one is made up. The others talk it over and agree on one answer. It is a good game for guests who do not know each other.']],
            ['Five things, one story', ['**From 7 years. 3 players or more. Any five things.**', 'Lay five things on the table: a spoon, a key, a sock. Tell a story together, one sentence each. All five things must come into it before the end.']],
          ]],
          ['small', 'These games are good after a meal, before parents come, or for a guest who needs a rest from the noise.'],
        ],
        out: ['Games outdoors',
          ['cards', 2, [
            ['The growing chain', ['**From 6 years. 6 players or more. A field with an edge.**', 'One player catches. Whoever is caught takes the catcher’s hand, and they go on together. When the chain has four people, it splits into two pairs. The game ends when everybody is part of a chain.']],
            ['Sponge and bucket', ['**From 5 years. 4 players or more. Two buckets, a big sponge, water.**', 'Stand in a line between a full bucket and an empty one. Pass the wet sponge along and squeeze it out at the end. How full is the bucket after three minutes? Change places and try to beat it.']],
            ['Traffic lights', ['**From 4 years. 4 players or more.**', 'One player stands far away and calls “green” to walk, “yellow” to crawl and “red” to stop. Whoever moves on red takes three steps back and goes on. The first to arrive calls next.']],
            ['The path', ['**From 5 years. 2 players or more. Ropes, chairs, boxes.**', 'Build a path together: under the chair, along the rope, around the tree. Everybody goes through it twice. You race only against your own first time.']],
            ['Ten bottles', ['**From 4 years. 2 players or more. Ten plastic bottles, a soft ball.**', 'Put a little water in the bottles and set them up. The whole group has to knock down all ten. How many throws does it take? Move the line closer or farther away for each player.']],
          ]],
          ['small', 'Agree on the edge of the field and on a call that brings everybody back. One adult counts the children now and then. Bring water, hats and sunscreen.'],
        ],
        all: ['So that everybody can play',
          ['p', 'Ask the guest, or their parents, before the party: “What do you like to play, and what would make it easier?” They know best. Then change the game for everybody, not only for one person.'],
          ['table', ['If a guest', 'Try this'], [4, 9], [
            ['uses a wheelchair or crutches', 'Choose firm, level ground. In running games all move in pairs, or all must walk. Put the finish where there are no steps.'],
            ['sees little or nothing', 'Use a ball with a bell or in a rustling bag. Say who is speaking and what is happening. Let two play as a pair.'],
            ['hears little or nothing', 'Show the start and the stop with a raised arm or by switching the light. Face the person when you explain, and show one round first.'],
            ['finds noise and crowds hard', 'Tell them what comes next. Have a quiet room with a book, and say that anyone may go there at any time.'],
            ['does not speak your language yet', 'Choose games that you can show. Let them watch one round. Learn how to say “your turn” in their language.'],
            ['is much younger or older', 'Give a job that matters: calling, counting, keeping the time, choosing the music.'],
            ['does not want to play', 'That is fine. Ask once more later, in private, and let them come in at any point.'],
          ]],
          ['h', 'When there is a quarrel'],
          ['steps', ['Stop the game with your call. Wait until it is quiet.', 'Let each one say in one sentence what happened.', 'Ask the group for a rule that is fair, and play the round again.']],
        ],
      }));

    // ---- 1714: who sits where ----
    REF11.make(1714, 'parties-seating', 'Seating plans',
      'Round, long and small tables with a number for each seat, a list for the names and what each guest needs, and a grid to plan the room.',
      { web: 'drawn', group: 'parties', tags: 'home' },
      [['tables', 'The tables'], ['room', 'Plan of the room'], ['tips', 'Who sits where']],
      [pSel('shape', 'Tables', 'round', [['round', 'Round'], ['long', 'Long'], ['small', 'Small, up to 4 people']]), pNum('many', 'Number of tables', 2, 1, 20), pNum('seats', 'Seats at each table', 8, 2, 16)],
      (K, get) => {
        const tell = K.TX, many = PARTY.whole(get('many'), 1, 20, 2), kind = get('shape'), seats = PARTY.whole(get('seats'), 2, { round: 12, long: 16, small: 4 }[kind], 8);
        // i18n-skip-start
        const { num, say, line, box, round } = K, sign = table => String.fromCharCode(65 + table), typed = REF11.typed['parties-seating'] || {};
        // a seat with its number, and beside it the line for the name: what was typed in the list stands on it
        const seat = (table, nth, x, y) => round(x, y, 5.5, '#fff', 0.45) + say(String(nth + 1), x, y + 1.5, 4.2, 600, 'middle');
        const name = (table, nth, x, y, wide, anchor) => { const text = typed[REF11.blankOf('cell', sign(table) + (nth + 1), 1)] || '', from = anchor === 'middle' ? x - wide / 2 : anchor === 'end' ? x - wide : x; return (text ? say({ typed: text }, x, y, Math.min(4.2, 4.2 * wide / Math.max(1, K.wideOf(text, 4.2))), 400, anchor) : '') + line(from, y + 1.4, from + wide, y + 1.4, 0.3, '#8a96a8'); };
        const mark = (table, x, y) => say(sign(table), x, y + 3.4, 10, 700, 'middle');
        const circle = table => (x, y, wide, tall) => { const cx = x + wide / 2, cy = y + tall / 2; return round(cx, cy, 28, '#eef2f9', 0.5) + mark(table, cx, cy) + Array.from({ length: seats }, (_, i) => { const turn = (i + 0.5) * 2 * Math.PI / seats, side = Math.sin(turn) < -0.01 ? -1 : 1, sx = cx + 36 * Math.sin(turn), sy = cy - 36 * Math.cos(turn); return seat(table, i, sx, sy) + name(table, i, sx + side * 8, sy + 1.2, 40, side < 0 ? 'end' : 'start'); }).join(''); };
        const bench = table => (x, y, wide, tall) => {
          const ends = seats > 4 ? 2 : 0, upper = Math.ceil((seats - ends) / 2), lower = seats - ends - upper, cell = Math.min(34, (wide - (ends ? 52 : 4)) / upper), long = cell * upper, left = x + (wide - long) / 2, cy = y + tall / 2, out = [box(left, cy - 12, long, 24, '#eef2f9', 2), mark(table, x + wide / 2, cy)];
          const row = (count, from, up) => { for (let i = 0; i < count; i++) { const sx = left + long / count * (i + 0.5), sy = cy + (up ? -19 : 19); out.push(seat(table, from + i, sx, sy), name(table, from + i, sx, up ? sy - 8.5 : sy + 10.5, Math.min(40, long / count - 2), 'middle')); } };
          row(upper, 0, true); if (ends) out.push(seat(table, upper, left + long + 7, cy), name(table, upper, left + long + 14, cy + 9.5, 23, 'middle')); row(lower, upper + (ends ? 1 : 0), false); if (ends) out.push(seat(table, seats - 1, left - 7, cy), name(table, seats - 1, left - 14, cy + 9.5, 23, 'middle')); return out.join('');
        };
        const pair = first => (x, y, wide, tall) => [first, first + 1].filter(table => table < many).map((table, side) => { const cx = x + wide * (side ? 0.76 : 0.24), cy = y + tall / 2; return box(cx - 14, cy - 14, 28, 28, '#eef2f9', 2) + mark(table, cx, cy) + [[0, -21, 0, -29.5, 40], [21, 0, 28.500, 10, 24], [0, 21, 0, 31.5, 40], [-21, 0, -28.500, 10, 24]].slice(0, seats).map(([sx, sy, nx, ny, long], i) => seat(table, i, cx + sx, cy + sy) + name(table, i, cx + nx, cy + ny, long, 'middle')).join(''); }).join('');
        const grid = (x, y, wide, tall) => Array.from({ length: 19 }, (_, i) => line(x + i * 10, y, x + i * 10, y + tall, i % 2 ? 0.15 : 0.3, '#8a96a8')).join('') + Array.from({ length: tall / 10 + 1 }, (_, i) => line(x, y + i * 10, x + 180, y + i * 10, i % 2 ? 0.15 : 0.3, '#8a96a8')).join('');
        const step = kind === 'small' ? 2 : 1, pages = [];
        // i18n-skip-end
        const list = tables => ['table', ['Seat', 'Name', 'To think of: allergy, high chair, near the door'], [1.4, 5, 7], tables.flatMap(table => Array.from({ length: seats }, (_, i) => [sign(table) + (i + 1), '', ''])), { high: seats > 12 ? 7.2 : seats > 10 ? 8 : 9 }];
        for (let table = 0; table < many; table += step) pages.push(...(table ? [['page']] : []), ['h', step === 2 && table + 1 < many ? tell('Tables {1} and {2}', sign(table), sign(table + 1)) : tell('Table {1}', sign(table))], ['draw', kind === 'round' ? 88 : kind === 'long' ? 70 : 72, kind === 'round' ? circle(table) : kind === 'long' ? bench(table) : pair(table)], list(step === 2 && table + 1 < many ? [table, table + 1] : [table]));
        return {
          tables: ['Seating plan', ...pages],
          room: ['Plan of the room',
            ['p', 'Draw the room from above. One small square is 50 cm. Mark the doors first, then the tables, the food, and a clear way to the exit.'],
            ['draw', 150, grid],
            ['table', ['Table', 'Size', 'People'], [4, 6, 3], [['Round, medium', '1.5 m across (60 inches)', '8'], ['Round, large', '1.8 m across (72 inches)', '8 to 10'], ['Long folding table', '2.4 m by 75 cm (8 feet by 30 inches)', '8 to 10']]],
          ],
          tips: ['Who sits where',
            ['p', 'Names on a table take a worry away: nobody has to look for a place or stand alone. Do it in pencil, and look at it again the next day.'],
            ['dots', ['Seat everybody next to at least one person they know.', 'Put people who tell stories in the middle of a long table and good listeners beside them.', 'Families with small children sit near the door, with room for a high chair or a stroller.', 'A guest in a wheelchair needs a table with free space under it, a place without a chair, and a wide way to it and to the bathroom.', 'Somebody who hears badly sits with their back to a wall, away from the music, where they can see the faces.', 'Guests with a serious allergy get their food first, from clean spoons, and do not sit beside the dish they cannot have.', 'Children like a table of their own, close enough for a parent to reach.', 'Ask yourself who will get up often. Give them a seat at the end.']],
            ['h', 'People who should sit together'], ['lines', 3, 'Together, please:'],
            ['h', 'People who should not'], ['lines', 2, 'Better at two tables:'],
            ['h', 'Before the guests come'],
            ['ticks', ['Every guest has a name card, spelled right', 'There is one free chair for a surprise', 'A list hangs by the door', 'The way to the exit is clear'], 2],
          ],
        };
      });

    // ---- 1715: favours to cut and fold ----
    // The geometry. Tray: base B, sides H, tabs 10 mm wide on two of the sides, glued inside the other two. The lid has a base of B + 2 mm, so that
    // it slides over the tray and the four sheets of card at its sides, about 1 mm in all. Pyramid: base 50, sides 60 high: the edges of two
    // sides that meet are both sqrt(25^2 + 60^2) = 65 mm long, and it stands sqrt(60^2 - 25^2) = 54.5 mm high. Cone: a quarter of a circle with
    // the radius R closes to a cone with an opening of R / 2 across, sqrt(R^2 - (R / 4)^2) deep: 80 and 154.9 mm for 160, 50 and 96.8 mm for 100.
    REF11.make(1715, 'parties-favours', 'Party favours to cut and fold',
      'A box with a lid, a pyramid tied with ribbon, a cone and ten tags with your own words, drawn at their true size.',
      { web: 'drawn', group: 'partyMake', tags: 'cut class', grades: '46 79 1012' },
      [['how', 'How to make them'], ['box', 'Box with a lid'], ['pyramid', 'Pyramid'], ['cone', 'Cone'], ['tags', 'Tags']],
      [pSel('boxSize', 'Size of the box', '60', [['40', 'Small: 40 by 40 by 20 mm'], ['50', 'Medium: 50 by 50 by 25 mm'], ['60', 'Large: 60 by 60 by 30 mm']]), pSel('cones', 'Size of the cones', 'one', [['one', 'One large cone on a page'], ['two', 'Two small cones on a page']]), pSel('paint', 'Colour', 'white', [['white', 'White, to colour in'], ['yellow', 'Yellow'], ['blue', 'Blue'], ['green', 'Green'], ['orange', 'Orange'], ['mix', 'A different colour for each']]), pText('words', 'Words on the tags', 'Thank you for coming')],
      (K, get) => {
        const START = 'Thank you for coming', SAYS = ['Cut', 'Fold', 'Glue', 'This line is 50 mm long. If it is not, print again at 100%.', 'Box', 'Lid', 'For:'], typed = get('words') === START ? I18N.asTyped(START) : String(get('words') || '').trim();
        // i18n-skip-start
        const { num, say, line, flow } = K, { cut, COLOURS } = PARTY, paint = nth => ({ yellow: COLOURS[0], blue: COLOURS[1], green: COLOURS[3], orange: COLOURS[4], mix: COLOURS[nth % 6] }[get('paint')] || '#fff'), fold = (x1, y1, x2, y2) => line(x1, y1, x2, y2, 0.35, K.INK, '2 1.5');
        const path = (x, y, spots) => spots.map(([across, down], i) => `${i ? 'L' : 'M'}${num(x + across)} ${num(y + down)}`).join('') + 'Z', glue = (x, y, turn, room) => K.place(x, y, say(SAYS[2], 0, 1.1, K.fitSize(SAYS[2], 3.2, room || 13, 400), 400, 'middle', '#55627a'), 1, turn);
        const legend = (x, y) => line(x, y, x + 14, y, 0.5) + say(SAYS[0], x + 17, y + 1.4, 4) + fold(x, y + 7, x + 14, y + 7) + say(SAYS[1], x + 17, y + 8.4, 4) + line(x, y + 16, x + 50, y + 16, 0.5) + line(x, y + 14, x, y + 18, 0.5) + line(x + 50, y + 14, x + 50, y + 18, 0.5) + flow(SAYS[3], x, y + 23, 50, 3.4, 400, 1.35).body;
        // a tray: its middle is a square with sides of base mm, its walls are wall mm high
        const tray = (x, y, base, wall, label, fill) => {
          const tab = Math.min(10, wall - 3), far = wall + base, end = far + wall;
          return cut(path(x, y, [[wall, 0], [far, 0], [far + tab, 2], [far + tab, wall - 2], [far, wall], [end, wall], [end, far], [far, far], [far + tab, far + 2], [far + tab, end - 2], [far, end], [wall, end], [wall - tab, end - 2], [wall - tab, far + 2], [wall, far], [0, far], [0, wall], [wall, wall], [wall - tab, wall - 2], [wall - tab, 2]]), fill)
            + fold(x + wall, y, x + wall, y + end) + fold(x + far, y, x + far, y + end) + fold(x + wall, y + wall, x + far, y + wall) + fold(x + wall, y + far, x + far, y + far)
            + [[wall - tab / 2, wall / 2], [far + tab / 2, wall / 2], [wall - tab / 2, far + wall / 2], [far + tab / 2, far + wall / 2]].map(([across, down]) => glue(x + across, y + down, 90, Math.min(13, wall - 5))).join('') + say(label, x + end / 2, y + end / 2 + 1.6, 4.6, 600, 'middle', '#55627a');
        };
        const boxes = (x, y) => { const base = +get('boxSize') || 60, wall = base / 2; return tray(x, y, base, wall, SAYS[4], paint(0)) + tray(x, y + base + 2 * wall + 8, base + 2, wall / 2, SAYS[5], paint(1)) + legend(x + 128, y + 6); };
        const pyramid = (x, y, wide) => { const left = x + (wide - 170) / 2, spots = [[60, 60], [85, 0], [110, 60], [170, 85], [110, 110], [85, 170], [60, 110], [0, 85]]; return cut(path(left, y, spots), paint(2)) + [[60, 60, 110, 60], [110, 60, 110, 110], [110, 110, 60, 110], [60, 110, 60, 60]].map(([x1, y1, x2, y2]) => fold(left + x1, y + y1, left + x2, y + y2)).join('') + [[85, 12], [158, 85], [85, 158], [12, 85]].map(([across, down]) => K.round(left + across, y + down, 2, '#fff', 0.4)).join('') + legend(x, y + 180); };
        const cone = (x, y, far, fill) => cut(`M${num(x)} ${num(y + 10)}L${num(x + 14)} ${num(y + 10)}L${num(x + 20)} ${num(y)}L${num(x + far - 6)} ${num(y)}L${num(x + far)} ${num(y + 10)}A${far} ${far} 0 0 1 ${num(x)} ${num(y + 10 + far)}Z`, fill) + fold(x + 14, y + 10, x + far, y + 10) + glue(x + far * 0.55, y + 5, 0);
        const cones = (x, y) => (get('cones') === 'two' ? cone(x, y, 100, paint(3)) + cone(x, y + 112, 100, paint(4)) + legend(x + 122, y + 90) : cone(x, y, 160, paint(3)) + legend(x + 124, y + 152));
        const tags = (x, y) => Array.from({ length: 10 }, (_, i) => {
          const left = x + 4 + (i % 2) * 89, top = y + Math.floor(i / 2) * 44, one = K.wideOf(typed, 7, 700), words = typed.split(' '), half = Math.ceil(words.length / 2), rows = one > 100 && words.length > 1 ? [words.slice(0, half).join(' '), words.slice(half).join(' ')] : [typed];
          return cut(path(left, top, [[10, 0], [84, 0], [84, 42], [10, 42], [0, 32], [0, 10]]), paint(i)) + K.round(left + 8, top + 21, 2.5, '#fff', 0.4) + rows.map((row, k) => say({ typed: row }, left + 48, top + (rows.length > 1 ? 11 + k * 8 : 16), Math.min(7, 7 * 64 / Math.max(1, K.wideOf(row, 7, 700))), 700, 'middle')).join('') + say(SAYS[6], left + 17, top + 33, 4) + line(left + 18 + K.wideOf(K.inLang(SAYS[6]), 4), top + 34, left + 79, top + 34, 0.3);
        }).join('');
        // i18n-skip-end
        return {
          how: ['How to make them',
            ['p', 'Print the shapes at 100% on card of about 160 to 200 g/m². Thick paper works for the cone and the tags. Colour or stamp the card before you cut it.'],
            ['ticks', ['Scissors', 'Ruler and an empty ballpoint pen, to press the fold lines', 'Glue stick or double-sided tape', 'Hole punch or a thick needle', 'Ribbon or string', 'Small paper bags or wax paper for food'], 2],
            ['h', 'Box with a lid'],
            ['steps', ['Cut along the solid lines. Press the dashed lines with the ruler and the pen, then fold them all upward.', 'Put glue on the outside of the four tabs. Press them against the inside of the sides next to them and hold for a moment.', 'Make the lid in the same way. It is 2 mm wider than the box and slides over it.']],
            ['h', 'Pyramid'],
            ['steps', ['Cut it out, make the four holes, and fold the four triangles up.', 'Fill it. Pull a ribbon through all four holes and tie a bow. It needs no glue.']],
            ['h', 'Cone'],
            ['steps', ['Cut it out and roll it over the edge of a table to make it soft.', 'Bend it until the straight edge lies on the dashed line. Glue the tab inside.', 'Hold the seam until it sticks. Make two holes at the top for a handle, if you like.']],
            ['h', 'What to put in'],
            ['dots', ['Seeds to plant, a pencil, a sticker, a button badge, a riddle on a slip of paper', 'A cookie in its own bag, with a note of what is in it', 'A photo of the party, sent on later', 'For guests under four: no small parts, no hard candy, no nuts, no popcorn, no marshmallows. They can choke on them.'], 2],
            ['small', 'Ink and glue are not made for food. Wrap food before you put it in.'],
          ],
          box: ['Box with a lid', ['draw', 220, boxes]],
          pyramid: ['Pyramid', ['draw', 218, pyramid]],
          cone: ['Cone', ['draw', 222, cones]],
          tags: ['Tags', ['draw', 218, tags]],
        };
      });

    // ---- 1716: a treasure hunt ----
    REF11.make(1716, 'parties-treasure', 'A treasure hunt at home',
      'Sixteen ready clues for places in a home, easy or harder, a page for the host, empty clue cards and a map to draw.',
      { web: 'drawn', group: 'partyMake', tags: 'cut class', grades: 'K3 46' },
      [['host', 'For the host'], ['clues', 'Clue cards'], ['blank', 'Empty clue cards'], ['map', 'A map to draw']],
      [pSel('level', 'The clues', 'easy', [['easy', 'Easy, from about 5 years'], ['hard', 'Harder, from about 8 years']])],
      (K, get) => {
        const EASY = ['It is cold inside, and a light goes on when you open the door.', 'They go in pairs. You put them on when you go out.', 'Your head lies on it all night.', 'Here stand many stories, side by side, and wait to be read.', 'Dirty socks wait here for a bath.', 'Look in, and somebody looks back who looks just like you.', 'It has a face and hands, but no eyes and no fingers.', 'It has two sleeves and hangs up when you come home.', 'It has four legs and never walks. Look underneath.', 'It is green and drinks water, but it has no mouth.', 'It is dry when you are wet, and wet when you are dry.', 'Everybody wipes their feet on it.', 'It cleans your teeth in the morning and in the evening.', 'It is soft, it lies on the sofa, and you can lean on it.', 'It closes at night so that the dark stays outside.', 'It goes to school on your back.'];
        const HARD = ['I hum day and night and keep winter in a box.', 'We walk many kilometres a year, but only when somebody is in us. At home we sleep by the door.', 'I hear every dream in this house and tell nobody.', 'I hold up a thousand voices, and yet I am silent.', 'I am fed once a day with things nobody wants to wear. On laundry day I am empty.', 'I show you everything except what is behind me. Raise your left hand, and I raise my right.', 'I go round all day and never leave my place.', 'I have a collar but no neck and pockets but no money. Search me.', 'Meals happen on top of me. Look at the side that nobody sees.', 'I eat light. If you forget me for a month, I hang my head.', 'The more I dry, the wetter I get.', 'I say hello to every shoe and never come in any farther.', 'I have bristles but I am no hedgehog. I work for two minutes, twice a day.', 'I am squeezed, thrown and sat on, and still I am comfortable.', 'By day I stand aside. In the evening I end the view.', 'I carry books and lunch, but I cannot read and I am never hungry.'];
        const PLACES = ['On the fridge door', 'In a shoe', 'Under a pillow', 'On a bookshelf', 'In the laundry basket', 'On a mirror', 'Beside a clock', 'In a coat pocket', 'Under the table', 'Beside a plant', 'Under a towel', 'Under the doormat', 'At the toothbrushes', 'Under a cushion', 'Behind a curtain', 'In a school bag'];
        const SAYS = ['Clue number'];
        // i18n-skip-start
        const { say, line, round, flow, num } = K, clues = get('level') === 'hard' ? HARD : EASY, sign = nth => String.fromCharCode(65 + nth);
        const sizeOf = words => { let size = 5.2; while (size > 3.8 && flow(words, 0, 0, 76, size, 600, 1.35).rows > 3) size -= 0.2; return size; };
        const card = (x, y, nth, words) => `<rect x="${num(x)}" y="${num(y)}" width="88" height="53" fill="#fff" stroke="${K.INK}" stroke-width=".35" stroke-dasharray="2 1.5"/>` + round(x + 80, y + 8.5, 5.5, '#fff', 0.4) + say(SAYS[0], x + 72, y + 9.9, 3.8, 400, 'end', '#55627a') + (words ? flow(words, x + 6, y + 23, 76, sizeOf(words), 600, 1.35).body + say(sign(nth), x + 6, y + 48, 4, 600, 'start', '#55627a') : [23, 32, 41].map(down => line(x + 6, y + down, x + 82, y + down, 0.3, '#8a96a8')).join(''));
        const eight = (from, full) => (x, y) => Array.from({ length: 8 }, (_, i) => card(x + (i % 2) * 93, y + Math.floor(i / 2) * 56, from + i, full ? clues[from + i] : '')).join('');
        const map = (x, y, wide, tall) => { const at = [x + wide - 16, y + 17]; return K.box(x, y, wide, tall, '#fff', 3) + [0, 90, 180, 270].map(turn => K.place(at[0], at[1], `<path d="M0-10L2.500-2.500H0z" fill="#1b2a41"/><path d="M0-10L-2.500-2.500H0z" fill="#fff" stroke="#1b2a41" stroke-width=".4"/>`, 1, turn)).join('') + round(at[0], at[1], 1.6, '#fff', 0.4); };
        const art = inside => (x, y, wide, tall) => K.place(x + 6, y + tall / 2, `<g stroke="#1b2a41" stroke-width=".6" stroke-linejoin="round" stroke-linecap="round" fill="none">${inside}</g>`, 1);
        const SIGNS = { start: art('<path d="M-3 4V-4L4-1.500-3 1" fill="#a9cf9a"/>'), door: art('<path d="M-3 4V-4H3V4z" fill="#c79a6b"/><circle cx="1.600" cy=".5" r=".5" fill="#1b2a41"/>'), stairs: art('<path d="M-4 4V2H-1.500V0H1V-2H3.500V-4"/>'), clue: art('<path d="M-4-3H4V3H-4z" fill="#f6d466"/><path d="M-2-1H2M-2 1H1"/>'), goal: art('<path stroke="#c0392b" stroke-width="1.300" d="M-3-3L3 3M3-3L-3 3"/>') };
        // i18n-skip-end
        const key = (pic, words) => [words, { pic: SIGNS[pic], tall: 8 }, ''];
        return {
          host: ['For the host',
            ['p', 'Each clue leads to the place where the next card lies. The letter in the corner of a card tells only you which place it means.'],
            ['steps', ['Choose six to ten places, and leave out what you do not have. Write the order in the table.', 'Cut out those cards and number them in the circle, in the same order.', 'Keep card 1 to read aloud. Put card 2 at the place that card 1 means, card 3 at the place that card 2 means, and so on.', 'Hide the treasure at the place that the last card means.', 'Walk the whole way once yourself.']],
            ['table', ['Card', 'Place', 'Our order', 'Card', 'Place', 'Our order'], [1.65, 3.9, 2.3, 1.65, 3.9, 2.3], PLACES.slice(0, 8).map((place, i) => [sign(i), place, '', `**${sign(i + 8)}**`, PLACES[i + 8], '']), { high: 9 }],
            ['h', 'So that it goes well'],
            ['dots', ['Close the rooms where nobody should look, and tell the children. No clue is ever in the stove, in a medicine cupboard, in a machine or up high.', 'Let the children take turns to read. Somebody who cannot read yet may open the card.', 'With many guests, make two teams with the same places in a different order.', 'Have a hint ready for each place: “Think of the bathroom.”', 'Make the treasure something for everybody: the cake, a new game, the favours.']],
          ],
          clues: ['Clue cards', ['draw', 221, eight(0, true)], ['page'], ['draw', 221, eight(8, true)]],
          blank: ['Empty clue cards', ['draw', 221, eight(0, false)]],
          map: ['Our treasure map',
            ['p', 'Draw the home, the garden or the park from above. Use the signs, or invent your own. Mark the treasure last, and fold the map small.'],
            ['draw', 144, map],
            ['table', ['What it means', 'Sign', 'Our own sign'], [6, 3, 5], [key('start', 'Start'), key('door', 'Door'), key('stairs', 'Stairs'), key('clue', 'A clue'), key('goal', 'The treasure')]],
          ],
        };
      });

    // ---- 1717: how much ----
    REF11.make(1717, 'parties-amounts', 'How much food and drink',
      'Set the number of guests and the hours: amounts of food, drinks and ice, the common allergens, and how to keep a buffet safe.',
      { web: true, group: 'parties', tags: 'home food' },
      [['amounts', 'How much to buy'], ['allergens', 'Allergies'], ['safe', 'A safe buffet']],
      [pNum('adults', 'Adults and teenagers', 10, 0, 500), pNum('children', 'Children under 12', 6, 0, 500), pNum('hours', 'How many hours', 3, 1, 12), pSel('meal', 'What you serve', 'meal', [['meal', 'A meal'], ['snacks', 'Finger food, no meal'], ['before', 'Finger food before a meal'], ['cake', 'Cake and drinks']]), pBool('spare', 'Add a tenth to be safe', true)],
      (K, get) => {
        const tell = K.TX || TX, adults = Math.max(0, Math.round(+get('adults')) || 0), children = Math.max(0, Math.round(+get('children')) || 0), hours = PARTY.whole(get('hours'), 1, 12, 3), meal = get('meal'), more = get('spare') ? 1.1 : 1, all = (adult, child) => (adults * adult + children * child) * more;
        const tidy = (value, part) => String(+(Math.ceil(value / part - 0.001) * part).toFixed(1));
        const weight = (adult, child) => all(adult, child) < 995 ? tell('{1} g', tidy(all(adult, child), 10)) : tell('{1} kg ({2} lb)', tidy(all(adult, child) / 1000, 0.1), tidy(all(adult, child) / 453.6, 0.5)), litres = (adult, child) => tell('{1} L', tidy(all(adult, child) / 1000, 0.5)), pieces = (adult, child) => tell('{1} pieces', tidy(all(adult, child), 1));
        const bites = Math.min(14, 6 * hours), small = Math.min(9, 4 * hours), glasses = hours + 1;
        const rows = {
          meat: () => ['Meat, fish, tofu or beans, before cooking', tell('{1} g', 200), tell('{1} g', 100), weight(200, 100)],
          pizza: () => ['Or pizza instead', tell('{1} slices', 3), tell('{1} slices', 2), tell('{1} pizzas of 8 slices', tidy(all(3, 2) / 8, 1))],
          potatoes: () => ['Potatoes', tell('{1} g', 160), tell('{1} g', 80), weight(160, 80)],
          salad: () => ['Green salad', tell('{1} mL', 300), tell('{1} mL', 150), litres(300, 150)],
          rolls: () => ['Bread rolls', '2', '1', tidy(all(2, 1), 1)],
          bites: () => ['Small pieces: sandwiches, rolls, skewers', tell('{1} pieces', bites), tell('{1} pieces', small), pieces(bites, small)],
          first: () => ['Small pieces, two or three an hour', tell('{1} pieces', Math.min(6, 3 * hours)), tell('{1} pieces', Math.min(4, 2 * hours)), pieces(Math.min(6, 3 * hours), Math.min(4, 2 * hours))],
          sticks: () => ['Vegetable sticks', tell('{1} pieces', 6), tell('{1} pieces', 4), pieces(6, 4)],
          fruit: () => ['Fruit, cut up', tell('{1} g', 125), tell('{1} g', 100), weight(125, 100)],
          chips: () => ['Chips or crackers', tell('{1} g', 40), tell('{1} g', 30), weight(40, 30)],
          cake: () => ['Cake, in slices', '1', '1', tidy(all(1, 1), 1)],
          cream: () => ['Ice cream', tell('{1} mL', 150), tell('{1} mL', 100), litres(150, 100)],
          drinks: () => ['Drinks, in glasses of 250 mL', tell('{1} glasses', glasses), tell('{1} glasses', glasses), litres(glasses * 250, glasses * 250)],
          ice: () => ['Ice, for the glasses and to cool bottles', tell('{1} g', 500), tell('{1} g', 500), weight(500, 500)],
          coffee: () => ['Ground coffee, if everybody has a cup', tell('{1} g', 14), '–', weight(14, 0)],
        };
        const LISTS = { meal: ['meat', 'pizza', 'potatoes', 'salad', 'rolls', 'cake', 'cream', 'drinks', 'ice', 'coffee'], snacks: ['bites', 'sticks', 'fruit', 'chips', 'cake', 'drinks', 'ice', 'coffee'], before: ['first', 'sticks', 'chips', 'drinks', 'ice'], cake: ['cake', 'cream', 'fruit', 'drinks', 'ice', 'coffee'] };
        return {
          amounts: ['How much to buy',
            ['p', tell('For {1} adults and teenagers and {2} children, for about {3} hours.', adults, children, hours)],
            ['table', ['What', 'One adult', 'One child', 'For everybody'], [6, 2.4, 2.4, 3.6], LISTS[meal].map(name => rows[name]()), { shade: true }],
            ['small', 'These are rules of thumb. People eat less in hot weather and late in the evening, and teenagers eat more. If you serve many dishes, make less of each.'],
            ['h', 'Our menu'],
            ['table', ['', 'Dish or drink', 'How much', 'Who brings it'], [2, 5, 3, 4], [1, 2, 3, 4, 5, 6].map(nth => [tell('Dish {1}', nth), '', '', '']), { high: 8.5 }],
            ['dots', ['Count half of the drinks as plain water. Put it where children can reach it.', 'Have at least one filling dish without meat, and label it.', 'If there is alcohol, serve food with it, have good drinks without it, and plan how everybody gets home.']],
          ],
          allergens: ['Allergies',
            ['p', 'Ask every guest before the party. In Canada these foods cause most of the serious reactions, and labels on packages must name them:'],
            ['ticks', ['Eggs', 'Milk', 'Mustard', 'Peanuts', 'Shellfish: shrimp, crab, mussels and others', 'Fish', 'Sesame seeds', 'Soy', 'Sulphites', 'Tree nuts: almonds, cashews, walnuts and others', 'Wheat and triticale', 'Another food'], 2],
            ['dots', ['Read each label again each time you buy. Recipes change.', 'Make the safe dish first, with clean hands, boards and spoons, and cover it.', 'Keep the packages, so that a guest can read them.', 'If you are not sure what is in a dish, say so. “I do not know” is a good answer.']],
            ['h', 'What is in our food'],
            ['table', ['', 'Dish', 'Contains'], [2, 5, 7], [1, 2, 3, 4, 5, 6].map(nth => [tell('Label {1}', nth), '', '']), { high: 9 }],
            ['warn', 'Trouble breathing, swelling of the lips, tongue or throat, hives with vomiting, or fainting after eating: use the person’s auto-injector at once and call 911, even if they feel better afterwards.'],
          ],
          safe: ['A safe buffet',
            ['table', ['What', 'Keep it like this'], [4, 9], [
              ['Cold food', '4 °C (40 °F) or colder. Set the bowls on ice and bring them out in small amounts.'],
              ['Hot food', '60 °C (140 °F) or hotter, in a slow cooker, on a warming tray or in the oven.'],
              ['Time', 'Two hours at room temperature is the most, one hour on a hot day outside. Then throw it out.'],
              ['Filling up', 'Bring a clean plate or bowl each time. Do not put fresh food on top of old.'],
              ['Spoons', 'One for each dish, with a handle long enough that it does not fall in.'],
              ['Leftovers', 'In the fridge within two hours, in shallow boxes. Eat them within two to three days, and heat them to 74 °C (165 °F).'],
            ]],
            ['h', 'Hot enough inside'],
            ['p', 'Put a food thermometer in the thickest part, away from the bone.'],
            ['table', ['Food', 'Inside temperature'], [8, 5], [['Whole chicken or turkey', '82 °C (180 °F)'], ['Ground chicken or turkey, stuffing, casseroles, egg dishes', '74 °C (165 °F)'], ['Burgers and sausages of beef or pork', '71 °C (160 °F)'], ['Steaks and roasts of beef, at the least', '63 °C (145 °F)']]],
            ['h', 'In the kitchen'],
            ['ticks', ['Hands are washed with soap for 20 seconds, before cooking and after raw meat', 'Raw meat has its own board and knife', 'Fruit and vegetables are washed', 'Somebody who has been vomiting or has diarrhea does not prepare food'], 2],
            ['h', 'For children under four'],
            ['p', 'Cut grapes lengthwise into quarters and hot dogs lengthwise into thin strips. Leave out nuts, popcorn, hard candy and marshmallows. Small children eat sitting down, with an adult beside them.'],
          ],
        };
      });
