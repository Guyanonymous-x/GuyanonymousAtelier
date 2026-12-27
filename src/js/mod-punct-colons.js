    // Punctuation, step 6: the colon and the semicolon, from grade 3 to grade 12 (Dave, 27 December 2026).
    // Our own words and examples; compared with our-languages.canada.ca, writingcenter.unc.edu (semicolons, colons and dashes) and the pages named in mod-ref-grammar.js.
    REF11.make(1170, 'punct-colons', 'Punctuation 6: colon and semicolon',
      'Two marks that look alike and do different jobs, from grade 3 to grade 12: an instruction sheet, practice for four age groups and answers. Lists, times, explanations, and two sentences that belong together.',
      { group: 'punct', tags: 'class', grades: 'K3 46 79 1012', web: true },
      [['lesson', 'Instruction sheet'], ['three', 'Practice: grade 3'], ['four', 'Practice: grades 4 to 6'], ['seven', 'Practice: grades 7 to 9'], ['ten', 'Practice: grades 10 to 12'], ['answers', 'Answers']],
      [],
      K => {
        const { sign, trace } = PUNCT;
        // a word joiner in front of a colon and after a dollar sign: French pages would write « : » and « 4 $ » in the English examples too
        const en = words => (Array.isArray(words) ? words.map(en) : PUNCT.en(words).replace(/:/g, '\u2060:').replace(/\$(?=\d)/g, '$$\u2060'));
        // i18n-skip-start
        const SNOW = en(['Ravi was happy. It was snowing.', 'Ravi was happy; it was snowing.', 'Ravi was happy: it was snowing.']);
        const TIMES = [['half past eight', '8:30'], ['a quarter past two', '2:15'], ['ten minutes to five', '4:50'], ['five minutes past twelve', '12:05']].map(en);
        const SPOT = [['I have three pets{7} a cat, a dog{7} and a snail.', 'I have three pets: a cat, a dog and a snail.'], ['We need{7} two tools{7} a hammer and a saw.', 'We need two tools: a hammer and a saw.'], ['Omar collects{7} many things{7} shells, stamps and spoons.', 'Omar collects many things: shells, stamps and spoons.'], ['Only two{7} colours are left{7} purple and grey.', 'Only two colours are left: purple and grey.']].map(en);
        const LISTS = en(['In my bag there are three things:', 'I like two kinds of weather:']);
        const NEED = [['The recipe needs four things{8} flour, oil, salt and water.', ':'], ['My cousins are{8} Ines, Paulo and Rui.', '–'], ['There was only one problem{8} the key was inside.', ':'], ['We saw animals such as{8} elk, foxes and bears.', '–'], ['The puppet show begins at 7{8}15.', ':'], ['For the hike you will need{8} boots and a hat.', '–']].map(([words, mark]) => [en(words), mark]);
        const PAIR = [['The tide was low. We walked to the island.', 'The tide was low; we walked to the island.'], ['Grandpa likes hockey. Grandma prefers curling.', 'Grandpa likes hockey; Grandma prefers curling.'], ['The tent is dry. The sleeping bags are not.', 'The tent is dry; the sleeping bags are not.']].map(en);
        const WHICH = [['When the bell rang{8} we ran outside.', ','], ['The bell rang{8} we ran outside.', ';'], ['Because of the fog{8} the ferry was late.', ','], ['The fog was thick{8} the ferry was late.', ';'], ['Dana made the soup{8} and Joel baked the bread.', ',']].map(([words, mark]) => [en(words), mark]);
        const BACK = ['theres one rule at Amirs house no boots on the carpet', 'There’s one rule at Amir’s house: no boots on the carpet.'].map(en);
        const FAULTS = [['My favourite subjects are: art and science.', 'My favourite subjects are art and science.'], ['The tent was wet, we slept in the car.', 'The tent was wet; we slept in the car.'], ['Although the path was steep; nobody complained.', 'Although the path was steep, nobody complained.'], ['She forgot one thing; her skates.', 'She forgot one thing: her skates.'], ['We wanted to swim, however, the water was too cold.', 'We wanted to swim; however, the water was too cold.'], ['The skaters came from Paris, France, Lima, Peru, and Oslo, Norway.', 'The skaters came from Paris, France; Lima, Peru; and Oslo, Norway.']].map(en);
        const DOG = en(['The dog looked guilty;', 'The dog looked guilty:', 'The dog looked guilty; however,']), DOG_DONE = en(['the cat looked proud.', 'there were feathers on its nose.', 'the pie was still on the table.']);
        const CABIN = en('The cabin had everything we needed{8} a stove, two beds and a shelf of old books. Outside, the snow kept falling{8} inside, the fire snapped. We had planned to leave at 8{8}00 in the morning{8} however, the road was gone. Nobody minded. We had only one worry{8} would the tea last until Sunday?');
        const CABIN_DONE = en('The cabin had everything we needed**:** a stove, two beds and a shelf of old books. Outside, the snow kept falling**;** inside, the fire snapped. We had planned to leave at 8**:**00 in the morning**;** however, the road was gone. Nobody minded. We had only one worry**:** would the tea last until Sunday?');
        const LATER = [['the ranger gave us one piece of advice dont feed the chipmunks', 'The ranger gave us one piece of advice: don’t feed the chipmunks.'], ['the bakery is closed however the farmers market opens at 8 30', 'The bakery is closed; however, the farmers’ market opens at 8:30.']].map(en);
        const JOBS = en('We interviewed Lea Roy, a baker; Sunil Dhar, a bus driver; and Mary Tootoo, a nurse.');
        const MERGE = [['The museum closes at noon on Mondays. We should go on Tuesday.', 'The museum closes at noon on Mondays; we should go on Tuesday.'], ['The experiment failed for a simple reason. The scale was broken.', 'The experiment failed for a simple reason: the scale was broken.'], ['The first design was elegant. It was not strong enough.', 'The first design was elegant; however, it was not strong enough.']].map(en);
        const WROTE = en(['He promised to write, but he never did.', 'He promised to write; he never did.', 'He promised to write. He never did.']);
        const BEAVER = en('Beavers change rivers. They build dams. A dam slows the water. A pond forms. New neighbours soon move in. They are frogs, ducks and dragonflies. The pond also has a cost. Some of the trees on the bank drown.');
        const BEAVER_DONE = en('Beavers change rivers by building dams. A dam slows the water; a pond forms. New neighbours soon move in: frogs, ducks and dragonflies. The pond also has a cost; some of the trees on the bank drown.');
        const join = (list, gap = ' \u00a0\u00a0 ') => list.map((words, at) => `**${at + 1}** ${words}`).join(gap);
        const TOP = en(['I know the answer: it is a yak.', 'The lake is frozen; we can skate.']);
        const COLON = en(['We need three things: tape, glue and string.', 'She had one wish: to see the northern lights.', 'The ferry leaves at 7:45 a.m.', 'The sign was clear: “No swimming.”', 'Dear Dr. Okafor:']);
        const SEMI = en(['The cat wants out; the dog wants in.', 'The road was icy; however, the bus was on time.', 'We stopped in Banff, Alberta; Regina, Saskatchewan; and Kenora, Ontario.']);
        const NOT_SO = en(['My favourite fruits are: plums and pears.', 'My favourite fruits are plums and pears.', 'Bring one thing; your swimsuit.', 'Bring one thing: your swimsuit.', 'Although it rained; we played.', 'Although it rained, we played.', 'It was late, we went home.', 'It was late; we went home.']);
        // i18n-skip-end
        return {
          lesson: ['Colon and semicolon',
            ['p', 'They look like cousins, but they do different jobs. Each of them has a message for the reader.'],
            ['table', ['Mark', 'Its name', 'Its message', 'For example'], [2, 3, 5, 6], [
              [sign(K, ':', 12), '**the colon**', 'Here it comes!', TOP[0]],
              [sign(K, ';', 12), '**the semicolon**', 'Wait, there is more to this thought.', TOP[1]],
            ], { size: 1.1 }],
            ['h', 'The colon'],
            ['table', ['Use a colon', 'For example'], [1, 1], [
              ['Before a list', COLON[0]],
              ['Before an explanation or an answer', COLON[1]],
              ['Between the hours and the minutes', COLON[2]],
              ['Before a quotation, after a complete sentence', COLON[3]],
              ['After the greeting of a business letter', COLON[4]],
            ], { bold: false }],
            ['note', ['**Test it:** cover everything after the colon. The words in front of a list or an explanation should be a complete sentence.', 'After a colon, English usually goes on with a small letter. Some guides allow a capital when a complete sentence follows. Choose one way and keep to it.']],
            ['h', 'The semicolon'],
            ['table', ['Use a semicolon', 'For example'], [1, 1], [
              ['Between two complete sentences that belong together', SEMI[0]],
              ['Before a word such as **however** or **therefore** that links two sentences, with a comma after it', SEMI[1]],
              ['Between the parts of a list, when the parts have commas of their own', SEMI[2]],
            ], { bold: false }],
            ['note', '**Test it:** put a period in its place. If both halves can stand alone, the semicolon is right. In a list with commas, this test does not count.'],
            ['h', 'Why it matters: the same words, three messages'],
            ['table', null, [1, 1], SNOW.map((words, at) => [words, ['Two facts, one after the other. The reader makes the link.', 'Two facts that belong together.', 'The second fact explains the first: the snow made Ravi happy.'][at]]), { bold: false }],
            ['h', 'When not to use them'],
            ['table', ['Not this', 'But this', 'Why'], [5, 5, 6], [
              [NOT_SO[0], NOT_SO[1], 'The words before the colon are not a complete sentence.'],
              [NOT_SO[2], NOT_SO[3], 'A semicolon cannot introduce anything.'],
              [NOT_SO[4], NOT_SO[5], 'The first half cannot stand alone.'],
              [NOT_SO[6], NOT_SO[7], 'A comma alone is too weak to join two sentences.'],
            ], { bold: false }],
            ['small', 'French as it is written in Canada puts a space before the colon but none before the semicolon, and writes the time as **7 h 45**. Spanish puts no space before either mark, and even a friendly letter begins with a colon: **Querida Ana:**'],
          ],
          three: ['Two dots: the colon',
            ['p', 'Go over the dotted marks. A colon has two dots, one above the other. A semicolon has a dot and a comma. You will use it when you are older.'],
            ['table', null, [3, 11], [['**the colon**', trace('colon', 14)], ['**the semicolon**', trace('semicolon', 14)]], { size: 1.15 }],
            ['h', 'A. What time is it? Write it with a colon'],
            ['table', ['In words', 'With a colon'], [7, 6], TIMES.map(([words]) => [words, '']), { bold: false, size: 1.1 }],
            ['h', 'B. Where does the colon belong?'],
            ['p', 'Each sentence has two gaps. Write the colon in the gap where it says: here comes the list! Leave the other gap empty.'],
            ['steps', SPOT.map(([words]) => words)],
            ['h', 'C. Finish the lists'], ['fields', 1, LISTS],
            ['h', 'D. Your turn'],
            ['lines', 2, 'What is in the secret drawer? Write a sentence with a colon and a list of three things.'],
          ],
          four: ['The right mark in the right place',
            ['h', 'A. Does it need a colon?'],
            ['p', 'Write a colon in the gap, or cross the gap out.'], ['steps', NEED.map(([words]) => words)],
            ['h', 'B. Join the two sentences with a semicolon'],
            ...PAIR.map(([words], at) => ['lines', 1, `${at + 1}. ${words}`]),
            ['h', 'C. Comma or semicolon?'],
            ['p', 'Can both halves stand alone, with no joining word between them? Then it is a semicolon.'], ['steps', WHICH.map(([words]) => words)],
            ['h', 'D. Write your own'],
            ['fields', 1, ['A list after a colon:', 'Two sentences joined by a semicolon:']],
            ['h', 'E. Look back: add the capital letter and all the missing marks'], ['lines', 1, BACK[0]],
          ],
          seven: ['Linking and introducing',
            ['h', 'A. Each sentence has one mistake. Write it correctly'],
            ...FAULTS.map(([words], at) => ['lines', 1, `${at + 1}. ${words}`]),
            ['h', 'B. One beginning, three ways on'],
            ['p', 'The mark tells you what kind of ending must follow. Finish the sentences.'], ...DOG.map(words => ['fields', 1, [words]]),
            ['page'],
            ['h', 'C. Colon or semicolon? Fill in the story'], ['p', CABIN],
            ['h', 'D. A long list in good order'],
            ['lines', 3, 'Name three people and what each of them does, all in one sentence. Use semicolons between the people.'],
            ['h', 'E. Look back: add all the missing marks and capital letters'],
            ...LATER.map(([words], at) => ['lines', 2, `${at + 1}. ${words}`]),
          ],
          ten: ['Choosing for effect',
            ['h', 'A. Join each pair with the mark that shows the link best'],
            ['p', 'Use a colon, a semicolon, or a semicolon with “however”.'],
            ...MERGE.map(([words], at) => ['lines', 1, `${at + 1}. ${words}`]),
            ['h', 'B. How does it sound?'], ['steps', WROTE],
            ['lines', 4, 'All three are correct. Read them out loud. What is different about each one? Which would you choose to end a story, and why?'],
            ['page'],
            ['h', 'C. Too many short steps'], ['p', BEAVER],
            ['lines', 5, 'Rewrite the paragraph so that it flows. Use one colon and one or two semicolons.'],
            ['h', 'D. Your own paragraph'],
            ['lines', 6, 'Explain how something works: a bicycle, a beehive, a friendship. Use a colon and a semicolon, each once, where they really help.'],
          ],
          answers: ['Answers: colon and semicolon',
            ['h', 'Grade 3'],
            ['table', ['Exercise', 'Answers'], [2, 14], [
              ['A', TIMES.map(([, right]) => right).join(', ')],
              ['B', SPOT.map(([, right]) => right)],
              ['C and D', 'Many answers are right. Check: a colon after the first part, and commas between the things in the list.'],
            ]],
            ['h', 'Grades 4 to 6'],
            ['table', ['Exercise', 'Answers'], [2, 14], [
              ['A', ['Colon in 1, 3 and 5.', 'No mark in 2, 4 and 6: the words before the gap are not a complete sentence.']],
              ['B', PAIR.map(([, right]) => right)],
              ['C', join(WHICH.map(([, mark]) => `**${mark}**`))],
              ['E', BACK[1]],
            ]],
            ['h', 'Grades 7 to 9'],
            ['p', 'A. The corrected sentences:'],
            ['steps', FAULTS.map(([, right]) => right)],
            ['small', 'In A, sentence 2, a period is right too, or a comma with a joining word: “so”. In sentence 5, you may also begin a new sentence with “However”.'],
            ['table', ['Exercise', 'Answers'], [2, 14], [
              ['B', ['For example:', ...DOG.map((words, at) => `${words} ${DOG_DONE[at]}`)]],
              ['C', CABIN_DONE],
              ['D', ['For example:', JOBS]],
              ['E', LATER.map(([, right]) => right)],
            ]],
            ['h', 'Grades 10 to 12'],
            ['table', ['Exercise', 'Answers'], [2, 14], [
              ['A', [...MERGE.map(([, right]) => right), 'In 1, a colon is right too, if you want to say: so here is my plan.']],
              ['B', 'For example: with “but”, it is a calm report. The semicolon puts the promise and the silence side by side. The period makes the reader stop, and the last words fall hard. For an ending, the second or the third is stronger.'],
              ['C', ['For example:', BEAVER_DONE]],
              ['D', 'Check: a complete sentence in front of the colon, and a complete sentence on each side of the semicolon.'],
            ]],
          ],
        };
      });
