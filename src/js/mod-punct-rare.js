    // Punctuation, step 10: rare marks that are still at work, from the pilcrow to the printers' flowers, grades 4 to 12 (Dave, 27 December 2026: "the non standard ones are meant to be more fun").
    // Written in our own words; the facts were compared with the pages of Wikipedia on each mark, and the middle dot in Quebec with vitrinelinguistique.oqlf.gouv.qc.ca.
    REF11.make(1174, 'punct-rare', 'Punctuation 10: rare marks still in use',
      'The pilcrow, the section sign, daggers, stars, the little hand, printers’ flowers and more: what they do, where they come from, practice for grades 4 to 12, playful tasks and answers.',
      { group: 'punct', tags: 'class', grades: '46 79 1012', web: true },
      [['lesson', 'Instruction sheet'], ['four', 'Practice: grades 4 to 6'], ['seven', 'Practice: grades 7 to 12'], ['play', 'Just for fun'], ['answers', 'Answers']],
      [],
      K => {
        const { en, sign, mark, trace } = PUNCT;
        // i18n-skip-start
        const star = '*\u2060', big = 15;
        const SAY = {
          pilcrow: en('See ¶ 4 of the letter.'), section: en(['See § 12 of the bylaw.', 'See §§ 12 to 15.']), hand: en('TICKETS THIS WAY'), caret: en(['We saw two ^ otters.', '^ sleepy']),
          star: [en('Open every day') + star, star + ' ' + en('except on holidays')], dagger: en('great auk †'), three: [star, '†', '‡'].join('   '), and: en('Singh & Daughters, Bakers'),
          irish: [en('Íoc'), en('Taispeáin')], night: en(['The door closed.', 'By morning, the snow had gone.']), end: en('The end'), catalan: en('col·lecció'), force: en('N·m'), quebec: en('étudiant·e·s'), brackets: en('étudiant(e)s'), french: en('« Bonjour! »')
        };
        const GAPS = [['Please the canoe on the grass.', 'Please ^ the canoe on the grass.', '^ put'], ['My grandmother tells best stories.', 'My grandmother tells ^ best stories.', '^ the'], ['We saw a of geese over the lake.', 'We saw a ^ of geese over the lake.', '^ flock'], ['The beaver has two orange front.', 'The beaver has two orange front ^.', '^ teeth']].map(en);
        const SHORT = [['Read section 8 of the bylaw.', 'Read § 8 of the bylaw.'], ['Sections 3 to 6 are about noise at night.', '§§ 3 to 6 are about noise at night.'], ['The dodo, which is extinct, could not fly.', 'The dodo † could not fly.'], ['Look at paragraph 2 of your letter.', 'Look at ¶ 2 of your letter.']].map(en);
        const POOL = en('The pool is open every day (but closed on Mondays in May).'), POOL_DONE = [en('The pool is open every day.') + star, star + ' ' + en('Closed on Mondays in May.')];
        const ANDS = [['Chen {10} Sons, Plumbers', '&'], ['Bring a towel {10} a snack.', 'and'], ['Rivers {10} lakes shaped our town.', 'and'], ['The team works in R{8}D.', '&'], ['Moreau {10} Diaz (2019) counted the bees.', 'and']].map(([words, right]) => [en(words), en(right)]);
        const FERRY = en('The ferry leaves at 8 a.m.{8} Dogs may ride on the deck.{8} The café takes cash only.{8}'), NOTES = en(['{8} on a leash', '{8} closed in winter', '{8} at 9 a.m. on Sundays']);
        const FERRY_DONE = en('The ferry leaves at 8 a.m.') + star + ' ' + en('Dogs may ride on the deck.† The café takes cash only.‡'), NOTES_DONE = [star + ' ' + en('at 9 a.m. on Sundays'), en('† on a leash'), en('‡ closed in winter')];
        const PARTY = [en('¶ Come to the attic on Friday, you & your slippers. Bring a snack') + star + en(' and a joke.†'), star + ' ' + en('no onions'), en('† a short one')];
        const ASKED = ['section', 'asterism', 'ampersand', 'manicule', 'caret', 'dagger', 'pilcrow', 'asterisk'], USES = ['caret', 'manicule', 'asterism', 'asterisk', 'pilcrow', 'ampersand'];
        const room = tall => ({ tall, pic: () => '', web: { svg: '<svg viewBox="0 0 100 100" aria-hidden="true"></svg>', tall } }), order = [2.8, 5, 4.6, 6.4], calm = { bold: false };
        // i18n-skip-end
        const NAME = { pilcrow: '**pilcrow**', section: '**section sign**', manicule: '**manicule**', caret: '**caret**', asterisk: '**asterisk**', dagger: '**dagger**', twodaggers: '**double dagger**', ampersand: '**ampersand**', tironian: '**Tironian et**', asterism: '**asterism**', hedera: '**hedera**', flower: '**printers’ flower**', middot: '**middle dot**', quotes: '**guillemets**' };
        const HEAD = ['The mark', 'What it does', 'For example', 'Its story'], one = name => [mark(name, big), NAME[name]];
        return {
          lesson: ['Rare marks that are still at work',
            ['note', ['**Almost nobody will recognize most of these marks, and that includes most teachers.** Use them for fun, in art and to understand old books.', 'In schoolwork, use the everyday marks. If you want to use a rare one, explain it the first time.', '**Some still have a job in special places:** the section sign in laws, stars and daggers for notes, the ampersand in names, the middle dot in Catalan and in science.']],
            ['h', 'Marks that show the way'],
            ['table', HEAD, order, [
              [one('pilcrow'), 'It shows where a paragraph starts. You meet it in legal texts, and in a word processor when you turn on the hidden marks.', SAY.pilcrow, 'It began as a letter C, short for the Latin word for “little head”: the head of a new part. Scribes drew one or two lines through the C, often in red.'],
              [one('section'), 'It points to a numbered part of a law or a long report. Two of them together mean several parts.', SAY.section, 'Nobody is quite sure. Many people see two letters S in it, one above the other, for the Latin words that mean “sign of the section”.'],
              [one('manicule'), 'It points at something that you should not miss.', [mark('manicule', 9), SAY.hand], 'Its name is Latin for “little hand”. For centuries, readers drew it in the margins of their books, sometimes with a fine sleeve. Later, printers put it on posters.'],
              [one('caret'), 'It shows where a word is missing. The word is written above it or in the margin.', SAY.caret, 'In Latin, its name means “it is missing”. The key with the small roof on a keyboard is called a caret too.'],
            ], calm],
            ['h', 'Marks that send you to a note'],
            ['table', HEAD, order, [
              [one('asterisk'), 'It sends you to a note at the foot of the page. It goes after the period or the comma.', SAY.star, 'Its name is Greek for “little star”. More than 2000 years ago, scholars in Alexandria already put it beside lines of old poems.'],
              [one('dagger'), 'It marks the second note on a page. Beside the name of an animal or a plant, it says that the species has died out.', SAY.dagger, 'It grew out of a stroke that the same scholars put beside a line when they doubted that it was real.'],
              [one('twodaggers'), 'It marks the third note on a page.', SAY.three, 'With more notes than that, printers went on with other signs or doubled the first ones. Most books now use small numbers.'],
            ], calm],
            ['h', 'Two marks that mean “and”'],
            ['table', HEAD, order, [
              [one('ampersand'), 'It means “and” in names of companies, in titles and on signs. In a sentence, write the word.', SAY.and, 'It is the Latin word “et” with its two letters grown together. Children once said it at the end of the alphabet: “and per se and”, the sign that means “and” by itself. Said fast, that became “ampersand”.'],
              [one('tironian'), 'It means “and” too. You can still see it on signs in Ireland, where it stands for the Irish word.', [SAY.irish[0], mark('tironian', 6), SAY.irish[1], 'Pay and display, on a parking sign'], 'It is named after Tiro, who was enslaved and later freed. He wrote for Cicero in Rome and is said to have invented a fast way of writing.'],
            ], calm],
            ['h', 'Marks for a break, and for beauty'],
            ['table', HEAD, order, [
              [one('asterism'), 'It marks a break in a story: now it is later, or we are somewhere else.', [SAY.night[0], mark('asterism', 8), SAY.night[1]], 'Its name comes from the sky: an asterism is a small group of stars. Today, three stars in a row do this job more often.'],
              [one('hedera'), 'It is an ornament. It closes a chapter or stands between two parts.', [SAY.end, mark('hedera', 9)], 'Its name is Latin for ivy. It is one of the oldest ornaments in writing: the Romans carved ivy leaves between the words on their stones.'],
              [one('flower'), 'One flower decorates. Many in a row make a border.', [mark('flower', 8), 'A line of them goes around the page.'], 'Printers cast flowers in metal, just like letters. So they could plant a whole garden around a page and use it again for the next book.'],
            ], calm],
            ['h', 'Marks that work in other languages'],
            ['table', HEAD, order, [
              [one('middot'), 'In Catalan, it stands between two letters L that are said one after the other. In science, it multiplies units. In French, some writers use it to name women and men in one word.', [SAY.catalan, 'Catalan: collection', SAY.force, 'Science: newton metre', SAY.quebec, 'French: students'], ['The Romans used such a dot between words, long before spaces became normal.', 'The French language office of Quebec recommends brackets for short forms, or both words in full:', SAY.brackets]],
              [[sign(K, '« »', 11), NAME.quotes], 'They are the quotation marks of French and of several other languages.', SAY.french, 'The name is a small form of the French first name Guillaume, perhaps after a printer.'],
            ], calm],
            ['small', 'In French, the ampersand is called **esperluette**. In Spanish it is rare: the words **y** and **e** are short enough. The names of the other marks also change from one language to the next, but the signs stay the same.'],
          ],
          four: ['Meet the rare marks',
            ['h', 'A. What is it called?'],
            ['p', 'Look at each sign and write its name. The names are: ampersand, asterisk, asterism, caret, dagger, manicule, pilcrow, section sign.'],
            ['table', ['', 'Sign', 'Its name', '', 'Sign', 'Its name'], [1.2, 3, 6.8, 1.2, 3, 6.8], [0, 1, 2, 3].map(at => [`${at + 1}`, mark(ASKED[at], 12), '', `${at + 5}`, mark(ASKED[at + 4], 12), ''])],
            ['h', 'B. Which mark can help?'],
            ['p', 'Write the name of the mark, or draw it.'],
            ['table', ['The situation', 'The mark that helps'], [9, 5], [
              ['You left out a word in a line that you wrote by hand.', ''], ['Everybody should look at one line of your poster.', ''], ['In your story, it is suddenly the next morning.', ''],
              ['A hard word needs a note at the foot of the page.', ''], ['You want to show a friend where a new paragraph should start.', ''], ['The sign on your lemonade stand has no room for the word “and”.', '']], { bold: false, size: 1.15 }],
            ['page'],
            ['h', 'C. One word is missing'],
            ['p', 'Draw a caret where the word is missing. Write the word above it.'],
            ['table', null, [1, 14], GAPS.map(([words], at) => [`${at + 1}`, words]), { size: 1.7 }],
            ['h', 'D. Draw them'],
            ['p', 'Go over the pale signs. Then draw one of your own in the empty space.'],
            ['table', null, [3, 9, 5], ['pilcrow', 'asterism', 'manicule', 'hedera'].map(name => [NAME[name], trace(name, 20, 3), room(20)])],
          ],
          seven: ['Put the rare marks to work',
            ['h', 'A. Make it shorter with a sign'],
            ['p', 'Write each line again. Use a sign for the words that it can replace.'],
            ...SHORT.map(([words], at) => ['lines', 1, `${at + 1}. ${words}`]),
            ['h', 'B. Move the words in brackets into a note'],
            ['p', POOL],
            ['lines', 2, 'Write the sentence with an asterisk, and the note under it.'],
            ['h', 'C. The word or the ampersand?'],
            ['steps', ANDS.map(([words]) => words)],
            ['page'],
            ['h', 'D. Three notes on one page'],
            ['p', 'Put a star, a dagger and a double dagger into the text, in this order. Then put the right sign before each note.'],
            ['p', FERRY], ['dots', NOTES],
            ['h', 'E. Think about it'],
            ['lines', 3, 'Most books use small numbers for their notes. When are numbers better than stars and daggers?'],
            ['lines', 3, 'Choose one rare mark. Explain to a reader who has never seen it what it does and why it is useful.'],
          ],
          play: ['Just for fun',
            ['note', 'Here you may use as many rare marks as you like. Your readers will need a key: a short list that says what each mark means.'],
            ['h', 'A. A party for people who can read this'],
            ['p', 'Read this invitation. What must you bring, and what must you leave at home?'],
            ['note', PARTY],
            ['lines', 5, 'Now write your own invitation with at least five rare marks. Add a key for your readers.'],
            ['h', 'B. Your own little hand'],
            ['p', 'Readers of long ago gave their hands long fingers, frills, buttons and even wings. Draw three hands that point at something funny. Give each one a different sleeve.'],
            ['table', null, [1, 1, 1], [[room(60), room(60), room(60)]]],
            ['page'],
            ['h', 'C. Plant a border'],
            ['p', 'Go over the flowers. Then make up your own flower and repeat it until the row is full.'],
            ['table', null, [1], [[trace('flower', 17, 8)], [room(17)]]],
            ['h', 'D. A hunt for signs'],
            ['p', 'Where can you find these? Tick them when you have seen them. Look at home, in shops, in books and on screens.'],
            ['ticks', ['An ampersand on a shop or a truck', 'A star with a note on a package or a poster', 'A pilcrow on a button in a word processor', 'A section sign in a law, a bylaw or a contract', 'A row of three stars in a novel', 'A small pointing hand on a screen', 'A flower or a leaf at the end of a chapter', 'A dagger in a book about animals or fossils'], 2],
            ['h', 'E. A message without words'],
            ['p', 'Tell a tiny story in one row of signs. A friend must guess what happens. For example: a hand, a flower, a caret and three stars. “Look, a flower! No, it is missing. Good night.”'],
            ['table', null, [1], [[room(22)]]],
          ],
          answers: ['Answers: rare marks',
            ['h', 'Grades 4 to 6'],
            ['p', '**A. The names**'],
            ['table', null, [1, 1, 1, 1], [0, 4].map(from => ASKED.slice(from, from + 4).map((name, at) => [mark(name, 8), `${from + at + 1}`, NAME[name]])), calm],
            ['p', '**B. The mark that helps**'],
            ['table', null, [1, 1, 1], [0, 3].map(from => USES.slice(from, from + 3).map((name, at) => [mark(name, 8), `${from + at + 1}`, NAME[name]])), calm],
            ['p', '**C. The missing words**'],
            ['table', null, [3, 1], GAPS.map(([, words, missing]) => [words, missing]), calm],
            ['small', 'Other words are right too if the sentence makes sense, for example another word for a group of geese.'],
            ['page'],
            ['h', 'Grades 7 to 12'],
            ['p', '**A. Shorter with a sign**'], ['steps', SHORT.map(([, words]) => words)],
            ['small', 'In laws and reports, many writers still use the word “section” at the start of a sentence. In sentence 3, a note such as “extinct” is needed for readers who do not know the dagger.'],
            ['p', '**B. The note**'], ['dots', POOL_DONE],
            ['p', '**C. The word or the ampersand**'], ['steps', ANDS.map(([, right]) => `**${right}**`)],
            ['small', 'In sentence 5, the names are part of a sentence, so the word is right. Some style guides use the ampersand when both names are inside the brackets.'],
            ['p', '**D. Three notes**'], ['p', FERRY_DONE], ['dots', NOTES_DONE],
            ['p', '**E.** For example: numbers are better when there are more than three notes, and when the notes stand at the end of the book. Then everybody knows which one comes next.'],
            ['h', 'Just for fun'],
            ['p', '**A.** You must bring your slippers, a snack and a short joke. Leave the onions at home.'],
            ['p', 'Check your own invitation: Does every sign have a line in the key? Can a friend read it without your help?'],
          ],
        };
      });
