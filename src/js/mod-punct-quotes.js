    // Punctuation, step 5: quotation marks, for speech, titles and sources, from grade 1 to grade 12 (Dave, 27 December 2026).
    // Our own words and examples; compared with our-languages.canada.ca (Writing Tips Plus, quotations) and vitrinelinguistique.oqlf.gouv.qc.ca (quotation marks and dashes in French).
    REF11.make(1169, 'punct-quotes', 'Punctuation 5: quotation marks',
      'Writing down what people say, from grade 1 to grade 12: an instruction sheet, speech bubbles for beginners, practice for four age groups and answers. With commas and periods in Canada and in Britain, titles, and words from a source.',
      { group: 'punct', tags: 'class', grades: 'K3 46 79 1012', web: true },
      [['lesson', 'Instruction sheet'], ['one', 'Practice: grade 1'], ['two', 'Practice: grades 2 and 3'], ['four', 'Practice: grades 4 to 6'], ['seven', 'Practice: grades 7 to 12'], ['answers', 'Answers']],
      [],
      K => {
        // a word joiner in front of a colon and after a dollar sign: French pages would write « : » and « 4 $ » in the English examples too
        const en = words => (Array.isArray(words) ? words.map(en) : PUNCT.en(words).replace(/:/g, '\u2060:').replace(/\$(?=\d)/g, '$$\u2060'));
        // i18n-skip-start
        // a speech bubble with its words, and large pale marks to go over
        const bubble = (words, tall = 15) => ({ tall, web: { tall: 5, svg: `<svg viewBox="0 0 ${words.length * 5 + 14} 26" style="height:2.6em;width:auto;max-width:100%"><path d="M4 1 H${words.length * 5 + 10} Q${words.length * 5 + 13} 1 ${words.length * 5 + 13} 4 V16 Q${words.length * 5 + 13} 19 ${words.length * 5 + 10} 19 H15 L7 25 L9 19 H4 Q1 19 1 16 V4 Q1 1 4 1 Z" fill="#fff" stroke="#17233b"/><text x="7" y="13.5" font-size="9.5" font-weight="400" fill="#17233b">${words}</text></svg>` }, pic: (x, y, wide, high) => { const low = y + high - 4.5, right = x + wide - 1, size = Math.min(5.4, 5.4 * (wide - 9) / K.wideOf(words, 5.4)); return `<path d="M${x + 4} ${y + 1} L${right - 3} ${y + 1} C${right} ${y + 1} ${right} ${y + 1} ${right} ${y + 4} L${right} ${low - 3} C${right} ${low} ${right} ${low} ${right - 3} ${low} L${x + 12} ${low} L${x + 5} ${low + 4} L${x + 7} ${low} L${x + 4} ${low} C${x + 1} ${low} ${x + 1} ${low} ${x + 1} ${low - 3} L${x + 1} ${y + 4} C${x + 1} ${y + 1} ${x + 1} ${y + 1} ${x + 4} ${y + 1} Z" fill="#fff" stroke="#17233b" stroke-width="0.5"/>` + K.say({ typed: words }, x + 4.5, (y + 1 + low) / 2 + size * 0.35, size); } });
        const pale = (mark, tall = 24) => ({ tall, web: { text: mark, tall: 14 }, pic: (x, y, wide, high) => [0, 1, 2, 3, 4].map(at => K.say({ typed: mark }, x + wide * (at + 0.5) / 5, y + high * 1.12, high * 1.35, 700, 'middle', at ? '#b4bdcc' : '#17233b')).join('') });
        const BUBBLES = [['Ben', 'I see a frog!', 'Ben says, “I see a frog!”'], ['Mama', 'It is time to eat.', 'Mama says, “It is time to eat.”'], ['Aya', 'Can I play?', 'Aya asks, “Can I play?”']].map(en);
        const WHO = en(['Sam says, “My sock is wet.”', '“I can swim,” says Lin.', 'Papa asks, “Who wants soup?”', '“Look at the moon!” says Tao.']);
        const NAMES = en(['Sam', 'Lin', 'Papa', 'Tao']).map((who, at) => `**${at + 1}** ${who}`).join('   ');
        const FENCE = [['Dad said, {7}Put on your boots.{7}', 'Dad said, “Put on your boots.”'], ['{7}I found a feather,{7} said Yuki.', '“I found a feather,” said Yuki.'], ['The baker asked, {7}White or brown?{7}', 'The baker asked, “White or brown?”'], ['{7}Wait for me!{7} shouted Ravi.', '“Wait for me!” shouted Ravi.'], ['Nana whispered, {7}The baby is asleep.{7}', 'Nana whispered, “The baby is asleep.”']].slice(0, 4).map(en);
        const TELL = [['Rosa', 'I lost a tooth!', 'Rosa said, “I lost a tooth!”'], ['The vet', 'Your cat is fine.', 'The vet said, “Your cat is fine.”'], ['Jonah', 'Where is my sled?', 'Jonah asked, “Where is my sled?”']].map(en);
        const MEND = [['nina said, “we can share.”', 'Nina said, “We can share.”'], ['“It is raining” said Papa.', '“It is raining,” said Papa.'], ['Grandma asked “Are you warm?”', 'Grandma asked, “Are you warm?”']].map(en);
        const BARE = [['did you feed the fish asked Dad', '“Did you feed the fish?” asked Dad.'], ['the trail is closed said the ranger', '“The trail is closed,” said the ranger.'], ['Noor shouted wait for the dog', 'Noor shouted, “Wait for the dog!”'], ['I think said Eli that we are lost', '“I think,” said Eli, “that we are lost.”']].map(en);
        const TALK = en(['“Did you hear that?” whispered Kai.', '“It was only the wind,” said Lena.', '“The wind does not knock three times,” said Kai.']);
        const TOLD = en(['Maria said that she was hungry.', 'Maria said, I am hungry.', 'The coach asked if we were ready.', 'The coach asked, Are you ready?']), TOLD_DONE = en(['Maria said, “I am hungry.”', 'The coach asked, “Are you ready?”']).join('   ');
        const BACK = en(['Thats Lucys kayak, isnt it said Mia', '“That’s Lucy’s kayak, isn’t it?” said Mia.']);
        const FAULTS = [['“I finished the map”, said Idris.', '“I finished the map,” said Idris.'], ['Did she really say, “The bridge is safe?”', 'Did she really say, “The bridge is safe”?'], ['Our “fresh” bread is baked every morning.', 'Our fresh bread is baked every morning.'], ['He said “that the museum was closed.”', 'He said that the museum was closed.'], ['“The guide said, “Stay on the path,”” Hana told us.', '“The guide said, ‘Stay on the path,’” Hana told us.'], ['We read the poem Night Ferry in class.', 'We read the poem “Night Ferry” in class.']].map(en);
        const SOURCE = en('The city planted 400 trees along the river. Within five years, the water was two degrees cooler in summer.');
        const QUOTED = en('The report says that the water became “two degrees cooler in summer” (12).'), RETOLD = en('According to the report, the new trees along the river soon made the water less warm (12).');
        const BOTH = [['She calls her canoe “the old goat.”', 'She calls her canoe ‘the old goat’.'], ['The word “moose,” by the way, comes from an Algonquian language.', 'The word ‘moose’, by the way, comes from an Algonquian language.']].map(en);
        const DOUBT = en('The “short” walk took four hours.'), SHOP = en('We sell “healthy” snacks.');
        const PARROT = en(['Carla said the parrot is noisy.', '“Carla,” said the parrot, “is noisy.”']);
        const SPEECH = en(['Femi said, “The soup is ready.”', '“The soup is ready,” said Femi.', '“Is the soup ready?” asked Femi.', '“The soup,” said Femi, “is ready.”', '“The soup is ready,” said Femi. “Bring your bowl.”', ['“Is there bread?” asked Lu.', '“There was,” said Femi.'], 'Femi said that the soup was ready.']);
        const PLACE = en(['Her dog is called “Captain.”', 'Her dog is called ‘Captain’.', 'She asked, “Who won?”', 'Did he say “maybe”?', 'She asked, ‘Who won?’', 'Did he say ‘maybe’?']);
        const JOBS_DONE = en(['“Then Dad said, ‘Not today,’” she sighed.', 'We sang “Farewell to Nova Scotia.”', 'The report calls the lake “unusually clear” (4).']);
        const NOT_SO = en(['Please wash your “hands”!', 'Please wash your hands!', '“Fresh” fish every day', 'Fresh fish every day']);
        // i18n-skip-end
        return {
          lesson: ['Quotation marks',
            ['p', 'Quotation marks come in pairs. The first pair opens and the second pair closes. They hold the exact words that somebody said or wrote.'],
            ['h', 'Why we need them'],
            ['p', 'They tell the reader whose words these are. Look who is noisy:'],
            ['table', null, [1, 1], [[PARROT[0], 'The parrot is noisy, and Carla says so.'], [PARROT[1], 'Carla is noisy, and the parrot says so.']], { bold: false }],
            ['h', 'What people say'],
            ['table', ['How it works', 'For example'], [1, 1], [
              ['The speaker comes first: a comma, then the marks and a capital letter', SPEECH[0]],
              ['The speaker comes last: a comma before the closing marks, not a period', SPEECH[1]],
              ['A question or a shout keeps its own mark and needs no comma', SPEECH[2]],
              ['The speaker breaks into one sentence: a comma on both sides, and no new capital', SPEECH[3]],
              ['The speaker stands between two sentences: a period, then a capital', SPEECH[4]],
              ['A new speaker gets a new paragraph', SPEECH[5]],
              ['The words are only reported: no quotation marks', SPEECH[6]],
            ], { bold: false }],
            ['h', 'Inside or outside?'],
            ['table', ['Mark', 'In Canada and the United States', 'In Britain'], [4, 6, 6], [
              ['Period, comma', ['Inside the closing marks', PLACE[0]], ['Outside, unless they belong to the quoted words', PLACE[1]]],
              ['Question mark, exclamation mark', ['Inside if the quoted words ask or shout', PLACE[2], 'Outside if your own sentence does', PLACE[3]], ['The same as in Canada', PLACE[4], PLACE[5]]],
              ['Colon, semicolon', 'Always outside', 'Always outside'],
            ]],
            ['small', 'Many British books use single marks first, and double marks for a quotation inside a quotation. In Canada it is the other way around.'],
            ['h', 'More jobs for quotation marks'],
            ['table', ['Use quotation marks', 'For example'], [1, 1], [
              ['For a quotation inside a quotation: single marks inside double marks', JOBS_DONE[0]],
              ['For the title of a short work: a song, a poem, a story, an article, a chapter', JOBS_DONE[1]],
              ['For words from a book or a website, copied exactly, with the source', JOBS_DONE[2]],
            ], { bold: false }],
            ['note', ['**Long works** take no quotation marks: the titles of books, films and newspapers are set in italics. If you write by hand, underline them.', '**Be fair to your source.** If you use somebody’s exact words without the marks and the name, readers think that the words are yours.']],
            ['h', 'When not to use them'],
            ['p', 'Not to make a word stand out. Around a single word, the marks can mean “so they say”, and the reader begins to doubt it.'],
            ['table', ['Not this', 'But this'], [1, 1], [[NOT_SO[0], NOT_SO[1]], [NOT_SO[2], NOT_SO[3]]], { bold: false }],
            ['small', 'French uses **« »**, with a space inside, and often begins the words of each new speaker with a dash. Spanish stories open the words of each speaker with a long dash called a raya: **—Hola —dijo Ana.** For other quotations, Latin America mostly uses **“ ”**, with the period after the closing marks.'],
          ],
          one: ['Who is talking?',
            ['p', 'In a comic, the spoken words are in a bubble. In a book, little marks hold the spoken words. One pair opens and one pair closes.'],
            ['table', ['Who', 'In a comic', 'In a book'], [2, 5, 6], BUBBLES.map(([who, words, book]) => [who, bubble(words), book]), { size: 1.25 }],
            ['h', 'Go over the marks'],
            ['p', 'Go over the pale marks with a pencil. They open, then they close.'],
            ['table', null, [3, 11], [['**They open**', pale('“')], ['**They close**', pale('”')]], { size: 1.15 }],
            ['h', 'Find the spoken words'],
            ['p', 'Draw a line under the words that somebody says. Then write who is talking.'],
            ['table', ['Read it', 'Who is talking?'], [9, 4], WHO.map(words => [words, '']), { bold: false, size: 1.4 }],
          ],
          two: ['Words that somebody says',
            ['h', 'A. Write the quotation marks around the spoken words'], ['steps', FENCE.map(([words]) => words)],
            ['h', 'B. From the comic to the book'],
            ['p', 'Write each bubble as a sentence. Use **said** or **asked**.'],
            ['table', ['Who', 'In a comic', 'In a book'], [2, 5, 7], TELL.map(([who, words]) => [who, bubble(words, 15), ''])],
            ['h', 'C. One thing is missing or wrong. Write the sentence correctly'],
            ...MEND.map(([words], at) => ['lines', 1, `${at + 1}. ${words}`]),
            ['h', 'D. Your turn'],
            ['lines', 3, 'Two friends find a turtle on the path. Write what each of them says.'],
          ],
          four: ['Conversations and titles',
            ['h', 'A. Write each sentence with its capital letters and all its marks'],
            ...BARE.map(([words], at) => ['lines', 1, `${at + 1}. ${words}`]),
            ['h', 'B. Who said what?'], ['p', TALK.join(' ')],
            ['lines', 5, 'Write the conversation again. Begin a new line each time the speaker changes, and add one line of your own.'],
            ['h', 'C. Exact words, or only reported? Do they need quotation marks?'],
            ['table', ['Sentence', 'Yes or no?'], [3, 1], TOLD.map(words => [words, '']), { bold: false }],
            ['h', 'D. Titles: quotation marks or italics?'],
            ['table', ['A title', 'Which one?', 'Another title', 'Which one?'], [3, 4, 3, 4], [['a song', '', 'a novel', ''], ['a poem', '', 'a film', ''], ['a chapter', '', 'a newspaper', '']], { bold: false }],
            ['h', 'E. Look back: add the apostrophes, the end mark and the quotation marks'],
            ['lines', 1, BACK[0]],
            ['h', 'F. Your turn'],
            ['lines', 6, 'Two people try to cook a dish that neither of them knows. Write their conversation. Begin a new line for each speaker.'],
          ],
          seven: ['Quoting well',
            ['h', 'A. Each sentence has one mistake. Write it correctly'],
            ...FAULTS.map(([words], at) => ['lines', 1, `${at + 1}. ${words}`]),
            ['page'],
            ['h', 'B. Using a source'],
            ['p', 'These two sentences are from page 12 of a report (we made it up for this page):'], ['note', SOURCE],
            ['lines', 2, 'Quote a few of these words inside a sentence of your own, and give the page.'],
            ['lines', 2, 'Now say the same thing in your own words, without quotation marks.'],
            ['lines', 2, 'Why do you name the source both times?'],
            ['h', 'C. Write it the British way'],
            ...BOTH.map(([words], at) => ['lines', 1, `${at + 1}. ${words}`]),
            ['page'],
            ['h', 'D. Marks that raise an eyebrow'],
            ['p', 'Around one word, quotation marks can show that the writer does not believe it:'], ['p', DOUBT],
            ['lines', 1, 'Write a sentence of your own like this one.'],
            ['p', 'This sign hangs in a shop:'], ['p', SHOP],
            ['lines', 2, 'What will the customers think? What should the sign say?'],
            ['h', 'E. Only talk'],
            ['lines', 8, 'Write a conversation between two people who want different things. The reader should know who is speaking without reading “said” in every line.'],
          ],
          answers: ['Answers: quotation marks',
            ['h', 'Grade 1'],
            ['p', NAMES],
            ['h', 'Grades 2 and 3'],
            ['p', 'A. The marks in their places:'], ['steps', FENCE.map(([, right]) => right)],
            ['p', 'B. The sentences:'], ['steps', TELL.map(([, , right]) => right)],
            ['small', 'The speaker may also come last. Then a period inside the marks turns into a comma.'],
            ['p', 'C. The corrected sentences:'], ['steps', MEND.map(([, right]) => right)],
            ['h', 'Grades 4 to 6'],
            ['p', 'A. The sentences with their marks:'], ['steps', BARE.map(([, right]) => right)],
            ['p', 'B. A new line for each change of speaker:'], ...TALK.map(words => ['p', words]),
            ['table', ['Exercise', 'Answers'], [2, 14], [
              ['C', ['No in 1 and 3. Yes in 2 and 4:', TOLD_DONE]],
              ['D', ['**Quotation marks:** a song, a poem, a chapter', '**Italics:** a novel, a film, a newspaper']],
              ['E', BACK[1]],
              ['F', 'Check: a new line for each speaker, and all the spoken words inside the marks.'],
            ]],
            ['h', 'Grades 7 to 12'],
            ['p', 'A. The corrected sentences:'], ['steps', FAULTS.map(([, right]) => right)],
            ['small', 'In sentence 2, the whole sentence is the question, not the quoted words. In sentence 3, the marks would make customers doubt that the bread is fresh.'],
            ['table', ['Exercise', 'Answers'], [2, 14], [
              ['B', ['For example, quoted:', QUOTED, 'In your own words:', RETOLD, 'Both times, the idea and the numbers come from the report. The name lets readers check them, and it is fair to the people who did the work.']],
              ['C', BOTH.map(([, right], at) => `**${at + 1}** ${right}`)],
              ['D', 'The customers may think that the snacks are not healthy at all. The sign should say it without quotation marks.'],
              ['E', 'Check: a new paragraph for each speaker, a comma or another mark before each closing pair, and two voices that sound different.'],
            ]],
          ],
        };
      });
