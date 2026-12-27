    // Punctuation, step 2: the comma, from grade 1 to grade 12 (Dave, 27 December 2026). The last comma of a list has its own sheet, 1167.
    // Written in our own words; the rules were compared with our-languages.canada.ca (Writing Tips Plus, HyperGrammar).
    REF11.make(1166, 'punct-commas', 'Punctuation 2: the comma',
      'When a comma helps, and when it gets in the way: an instruction sheet, a first page with commas to trace, practice for three age groups with a look back at the end marks, and answers. For grades 1 to 12.',
      { group: 'punct', tags: 'class', grades: 'K3 46 79 1012', web: true },
      [['first', 'First page: grades 1 and 2'], ['lesson', 'Instruction sheet'], ['two', 'Practice: grades 2 and 3'], ['four', 'Practice: grades 4 to 6'], ['seven', 'Practice: grades 7 to 12'], ['answers', 'Answers']],
      [],
      () => {
        const { en, trace } = PUNCT;
        // i18n-skip-start
        const LISTS = [['I see a duck a frog and a fish.', 'I see a duck, a frog and a fish.'], ['We need tape glue and string.', 'We need tape, glue and string.'], ['Ana Leo and Kofi are here.', 'Ana, Leo and Kofi are here.']].map(en);
        const TWO = [['Grandma may I have a pear?', 'Grandma, may I have a pear?'], ['Yes you may.', 'Yes, you may.'], ['We saw geese ducks and a heron.', 'We saw geese, ducks and a heron.'], ['Thank you Mr. Osei.', 'Thank you, Mr. Osei.'], ['No the shop is closed.', 'No, the shop is closed.'], ['She was born on July 1 2017.', 'She was born on July 1, 2017.'], ['My cousin lives in Moncton New Brunswick.', 'My cousin lives in Moncton, New Brunswick.']].map(en);
        const JOIN = [['The wind was strong. We flew our kites.', 'The wind was strong, so we flew our kites.'], ['I looked under the bed. The slipper was not there.', 'I looked under the bed, but the slipper was not there.'], ['Priya drew the map. Noah coloured it.', 'Priya drew the map, and Noah coloured it.']].map(en);
        const START = [['After the storm the street was full of branches.', 'After the storm, the street was full of branches.'], ['When the bell rings line up at the door.', 'When the bell rings, line up at the door.'], ['If you hear thunder come inside.', 'If you hear thunder, come inside.'], ['Line up at the door when the bell rings.', 'Line up at the door when the bell rings.']].map(en);
        const EXTRA = [['Our neighbour a retired pilot builds model planes.', 'Our neighbour, a retired pilot, builds model planes.'], ['Lake Superior the largest of the Great Lakes is very cold.', 'Lake Superior, the largest of the Great Lakes, is very cold.']].map(en);
        const FAULTS = [['The canoe was full of water, we bailed it out.', 'The canoe was full of water, so we bailed it out.'], ['The girl in the red coat, is my cousin.', 'The girl in the red coat is my cousin.'], ['Because it was late we took the bus.', 'Because it was late, we took the bus.'], ['She packed a lamp, and a rope.', 'She packed a lamp and a rope.'], ['The museum however is closed on Mondays.', 'The museum, however, is closed on Mondays.']].map(en);
        const PAIRS = [['My sister who lives in Halifax is a nurse.', 'My sister, who lives in Halifax, is a nurse.'], ['The students who finished early went outside.', 'The students, who finished early, went outside.']].map(en);
        const LONG = en('On Saturday morning we packed sandwiches apples and a map. The trail which was muddy after the rain climbed slowly to the lookout. When we reached the top we could see the river the bridge and our own street. “Amina look at that” said Theo. A hawk was circling below us but it did not make a sound.');
        const LONG_DONE = en('On Saturday morning, we packed sandwiches, apples and a map. The trail, which was muddy after the rain, climbed slowly to the lookout. When we reached the top, we could see the river, the bridge and our own street. “Amina, look at that,” said Theo. A hawk was circling below us, but it did not make a sound.');
        const BACK = [['Tomas may I borrow your ruler {8}', 'Tomas, may I borrow your ruler?'], ['No I have not seen your boots {8}', 'No, I have not seen your boots.'], ['Hurry the train is leaving {8}', 'Hurry, the train is leaving!']].map(en);
        const EAT = en(['Let’s eat Grandma.', 'Let’s eat, Grandma.']);
        // i18n-skip-end
        const wrong = list => list.map(([words], at) => ['lines', 1, `${at + 1}. ${words}`]), right = list => ['steps', list.map(([, words]) => words)];
        return {
          first: ['The comma is a small rest',
            ['table', null, [3, 11], [['**comma**', trace('comma', 26, 5)]], { size: 1.3 }],
            ['p', 'A comma sits on the line and has a little tail. It does not end the sentence. It says: take a small rest, then go on.'],
            ['h', 'A comma goes between things in a list'],
            ['table', ['Count the things', 'Look for the comma'], [1, 2], [['Two things: no comma', en('a cat and a dog')], ['Three things: one comma', en('a cat, a dog and a bird')], ['Four things: two commas', en('a cat, a dog, a bird and a fish')]], { size: 1.35, bold: false }],
            ['p', 'Add the missing comma to each sentence with a coloured pencil.'],
            ['table', null, [1], LISTS.map(([words]) => [words]), { size: 1.6, bold: false }],
            ['small', 'Some people write a comma before “and” too. Both ways are right. There is a sheet about it: Punctuation 3.'],
          ],
          lesson: ['The comma',
            ['p', 'A comma separates parts of a sentence, so that the reader does not mix them up. Often you can hear it as a short rest, but your ear is not enough: check with these rules.'],
            ['table', ['Use a comma', 'For example', 'Why'], [5, 6, 5], [
              ['Between the things in a list', en('We need nails, wood and paint.'), 'It shows where one thing stops and the next begins.'],
              ['When you speak to somebody by name', en('Sana, your ride is here.'), 'It shows who is spoken to.'],
              ['After yes, no, well or thank you at the start', en('No, it is not raining.'), 'The word stands alone.'],
              ['Before “and”, “but”, “or”, “so” that joins two whole sentences', en('The door was open, but nobody was home.'), 'It shows that a new sentence part with its own subject begins.'],
              ['After an opening part', en('When the snow melts, the creek rises.'), 'It shows where the main part begins.'],
              ['Around extra information', en('Mr. Bose, our coach, plays the cello.'), 'You could take the part between the commas out.'],
              ['Around words such as “however” and “for example”', en('The bridge, however, is safe.'), 'They interrupt the sentence.'],
              ['In dates and places', en('May 4, 2025; Regina, Saskatchewan'), 'It separates the parts.'],
            ], { bold: false }],
            ['h', 'Two commas, like two hands'],
            ['p', 'Extra information in the middle needs a comma on each side. If you forget the second one, the reader does not know where the extra part ends.'],
            ['h', 'No comma here'],
            ['table', ['Not this', 'But this', 'Why'], [5, 5, 5], [
              [en('The tall man, opened the gate.'), en('The tall man opened the gate.'), 'Never one single comma between the subject and its verb.'],
              [en('It was dark, we went home.'), en('It was dark, so we went home.'), 'A comma alone cannot join two sentences. Add a joining word, or use a period.'],
              [en('I like plums, and pears.'), en('I like plums and pears.'), 'Only two things: no comma is needed.'],
              [en('Bring a hat, if it is sunny.'), en('Bring a hat if it is sunny.'), 'The “if” part comes last, so it usually needs no comma.'],
            ], { bold: false }],
            ['h', 'A comma can change the meaning'],
            ['table', null, [1, 2], [[EAT[0], 'Grandma is the meal!'], [EAT[1], 'Somebody is calling Grandma to the table.']]],
            ['small', 'These are the rules of English. French and Spanish use a comma to show decimals in many countries (3,5), while English uses a point (3.5). In both languages, a list normally has no comma before the last “and”.'],
          ],
          two: ['Where does the comma go?',
            ['h', 'A. Put in the missing comma'], ['p', 'Read each sentence out loud first. Then write it again with its comma.'],
            ...wrong(TWO),
            ['h', 'B. Write your own list'],
            ['p', 'Name three things that are in your desk or your bag. Write a whole sentence.'], ['lines', 2],
          ],
          four: ['Join, begin and add',
            ['h', 'A. Make one sentence out of two'], ['p', 'Use a comma and one of these words: **and**, **but**, **so**.'],
            ...wrong(JOIN),
            ['h', 'B. Opening parts'], ['p', 'Put a comma after the opening part. One sentence needs no comma: which one?'],
            ...wrong(START),
            ['h', 'C. Extra information'], ['p', 'Put a comma on each side of the extra part.'],
            ...wrong(EXTRA),
            ['h', 'D. Look back: commas and end marks'], ['p', 'Put in the missing comma, and write the end mark in the gap.'],
            ['steps', BACK.map(([words]) => words)],
          ],
          seven: ['Commas that carry meaning',
            ['h', 'A. One mistake in each sentence'], ['p', 'A comma is missing, or there is one too many, or a comma tries to join two sentences.'],
            ...wrong(FAULTS),
            ['h', 'B. How many sisters?'], ['p', 'What does each sentence tell you? Explain the difference that the commas make.'],
            ...PAIRS.flatMap(pair => pair.map(words => ['lines', 1, words])),
            ['h', 'C. Punctuate the story'], ['p', 'Nine commas are missing. One of them belongs to the words that somebody says.'], ['p', LONG],
            ['h', 'D. Your turn'], ['lines', 5, 'Write a paragraph about a place that you know well. Use an opening part, extra information between two commas, and a list. Underline each comma, and say to a partner why it is there.'],
          ],
          answers: ['Answers: the comma',
            ['h', 'Grades 1 and 2'], right(LISTS),
            ['h', 'Grades 2 and 3'], right(TWO),
            ['small', 'In sentence 3, a second comma before “and” is right too.'],
            ['h', 'Grades 4 to 6, part A'], right(JOIN), ['small', 'Another joining word is right if the sentence makes sense.'],
            ['h', 'Grades 4 to 6, part B'], right(START), ['small', 'Sentence 4 needs no comma: the opening part has moved to the end. In sentence 1 the comma helps, but after a short opening some writers leave it out.'],
            ['h', 'Grades 4 to 6, parts C and D'], right([...EXTRA, ...BACK]), ['small', 'In part D, sentence 3, a period is right too, if nobody is shouting.'],
            ['h', 'Grades 7 to 12, part A'], right(FAULTS), ['small', 'Sentence 1 can also be two sentences with a period, or one with a semicolon.'],
            ['h', 'Grades 7 to 12, part B'],
            ['table', null, [1, 1], [[PAIRS[0][0], 'There is more than one sister. The words tell you which one is meant.'], [PAIRS[0][1], 'There is only one sister. Where they live is extra.'], [PAIRS[1][0], 'Only some students finished early, and only those went outside.'], [PAIRS[1][1], 'All of the students finished early, and all went outside.']], { bold: false }],
            ['h', 'Grades 7 to 12, part C'], ['p', LONG_DONE],
            ['small', 'If you write a comma before “and” in the lists, you will have two more.'],
          ],
        };
      });
