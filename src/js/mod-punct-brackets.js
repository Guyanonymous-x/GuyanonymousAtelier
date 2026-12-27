    // Punctuation, step 8: round and square brackets, the slash and the ellipsis, from grade 3 to grade 12 (Dave, 27 December 2026).
    // Our own words and examples; compared with our-languages.canada.ca (Writing Tips Plus: omissions, insertions and alterations; Peck's English Pointers), sass.queensu.ca (ellipses and brackets) and rae.es (Spanish).
    REF11.make(1172, 'punct-brackets', 'Punctuation 8: brackets, slash and ellipsis',
      'Quiet extras, short cuts and three dots, from grade 3 to grade 12: an instruction sheet, practice for four age groups and answers. With where the period goes, and how to shorten a quotation without changing what it means.',
      { group: 'punct', tags: 'class', grades: 'K3 46 79 1012', web: true },
      [['lesson', 'Instruction sheet'], ['three', 'Practice: grade 3'], ['four', 'Practice: grades 4 to 6'], ['seven', 'Practice: grades 7 to 9'], ['ten', 'Practice: grades 10 to 12'], ['answers', 'Answers']],
      [],
      K => {
        const { sign } = PUNCT;
        // a word joiner in front of a colon and after a dollar sign: French pages would write « : » and « 4 $ » in the English examples too
        const en = words => (Array.isArray(words) ? words.map(en) : PUNCT.en(words).replace(/:/g, '\u2060:').replace(/\$(?=\d)/g, '$$\u2060'));
        // i18n-skip-start
        // large marks, the first one dark and the others pale, to go over with a pencil
        const pale = (mark, tall = 20, many = 4) => ({ tall, web: { text: mark, tall: 14 }, pic: (x, y, wide, high) => Array.from({ length: many }, (_, at) => K.say({ typed: mark }, x + wide * (at + 0.5) / many, y + high * 0.76, high * 0.85, 700, 'middle', at ? '#b4bdcc' : '#17233b')).join('') });
        const MUSEUM = en('The museum (built in 1912) is free.');
        const FILM = en(['The film is not funny, but it is never boring.', '“The film is … funny.”', '“The film is not funny, but it is never boring.”']);
        const QUIET = en(['Our cat (the grey one) sleeps in the sink.', 'Nadia lives in Whitehorse (in the Yukon).', 'My hat (it is much too big) fell in the puddle.']);
        const TUCK = [['Nana plays the drums. (she is 80)', 'Nana (she is 80) plays the drums.'], ['The bus is very old. (number 12)', 'The bus (number 12) is very old.'], ['We ate all the soup. (it was tomato)', 'We ate all the soup (it was tomato).']].map(en);
        const BEAK = en('Slowly, the egg began to move{12} and out came a beak!'), BEAK_DONE = en('Slowly, the egg began to move… and out came a beak!'), STARTS = en(['The box was shaking, and inside it was…', 'I opened one eye and saw…']);
        const STOP = [['We went home early (it was raining{7}){7}', 0], ['We went home early. (It rained all evening{7}){7}', 1], ['The soup was hot (much too hot{7}){7}', 0], ['The door was open. (Nobody had closed it{7}){7}', 1]].map(([words, inside]) => [en(words), inside]);
        const WRAP = [['The train an old steam engine was an hour late.', 'The train (an old steam engine) was an hour late.'], ['Iqaluit the capital of Nunavut is on Baffin Island.', 'Iqaluit (the capital of Nunavut) is on Baffin Island.'], ['Two players Kofi and Jun scored twice.', 'Two players (Kofi and Jun) scored twice.']].map(en);
        const SAID = [['60 km/h', 'sixty kilometres per hour'], ['yes/no', 'yes or no'], ['1/2 cup', 'half a cup'], ['$4/kg', 'four dollars per kilogram']].map(en);
        const DOTS = [['“I think… I left it on the bus.”', 0], ['“The bridge … was finished in 1931.”', 1], ['The last door opened, and then…', 0]].map(([words, out]) => [en(words), out]);
        const BACK = ['we need three things tape string and my sisters scissors she hid them', 'We need three things: tape, string and my sister’s scissors (she hid them).'].map(en);
        const FAULTS = [['The bridge (opened in 1931.) is being repaired.', 'The bridge (opened in 1931) is being repaired.'], ['Every player brings his/her own stick.', 'All players bring their own sticks.'], ['I was thinking.......... maybe not.', 'I was thinking… maybe not.'], ['After the storm, (the worst in years) we cleaned the yard.', 'After the storm (the worst in years), we cleaned the yard.'], ['We sang all evening (until the neighbours knocked.', 'We sang all evening (until the neighbours knocked).'], ['We had lunch at noon. (It was cold)', 'We had lunch at noon. (It was cold.)']].map(en);
        const BOAT = en('“He built it in one winter, and it never leaked.”'), BOAT_DONE = en(['“[Grandpa Louis] built [the red canoe] in one winter, and it never leaked.”', '“He [Grandpa Louis] built it [the red canoe] in one winter, and it never leaked.”']);
        const GARDEN = [['“The garden, which the students planted in May, now feeds forty families.”', '“The garden … now feeds forty families.”'], ['“We learned a great deal that year, not always happily, about patience.”', '“We learned a great deal that year … about patience.”']].map(en);
        const PLAY = en('The play starts slowly, and the songs are weak, but the last act is wonderful.'), POSTER = en('“The play … is wonderful.”'), PLAY_DONE = en('“The play starts slowly … but the last act is wonderful.”');
        const LOONS = en('They return to the same lake in spring. They have done so for at least sixty years, although the shore has changed a great deal, and they build their nests close to the old ones.');
        const LOONS_DONE = en('The author notes that “[the loons] have done so for at least sixty years … and they build their nests close to the old ones” (7).');
        const RULE = en('Parents and/or guardians must sign and/or call by Friday.'), RULE_DONE = en('A parent or guardian must sign or call by Friday.');
        const TEXTS = en(['See you later.', 'See you later…']);
        const SLIP = en('The caption reads, “The whales come back every sumer [sic].”');
        const RIVER = en('“The river hums / a silver tune”');
        const ROUND = en(['We visited the Canadian Space Agency (CSA).', 'The lake is “unusually clear” (4).', 'Bring your parent(s) to the meeting.']);
        const PERIOD = en(['We ate early (at five).', 'We ate early. (Our train left at six.)', 'After lunch (soup and bread), we slept.', 'He ate nine pancakes (nine!) and smiled.']);
        const SQUARE = en(['“She [the captain] waved first.”', 'The guide warns that “[t]he path is steep.”', 'The sign says, “Fresh bred [sic] daily.”']);
        const SLASH = en(['80 km/h, 3/4 cup', 'yes/no, pick-up/drop-off']);
        const THREE = en(['I thought… no, never mind.', 'If only we had left earlier…', '“The trail is closed … until June.”', '“The trail is closed. … It opens in June.”']);
        // i18n-skip-end
        return {
          lesson: ['Brackets, slash and ellipsis',
            ['table', ['Mark', 'Its name', 'What it does'], [2, 4, 7], [
              [sign(K, '( )', 9), ['**round brackets**', 'also called parentheses'], 'They hold an extra note, said in a quiet voice.'],
              [sign(K, '[ ]', 9), '**square brackets**', 'They hold your own words inside somebody else’s.'],
              [sign(K, '/', 9), '**slash**', 'It means “or” or “per”. It also shows where a line of a poem ends.'],
              [sign(K, '…', 9), '**ellipsis**', 'Three dots: a pause, or words that were left out.'],
            ], { bold: false }],
            ['h', 'Round brackets'],
            ['table', ['Use round brackets', 'For example'], [1, 1], [
              ['For an extra note', MUSEUM],
              ['For a short form, the first time', ROUND[0]],
              ['For the page of a source', ROUND[1]],
              ['For one or more', ROUND[2]],
            ], { bold: false }],
            ['note', '**Test it:** take out the brackets and everything in them. What is left must still be a good sentence.'],
            ['h', 'Where does the period go?'],
            ['table', ['How it works', 'For example'], [1, 1], [
              ['The note is only a part of your sentence: the period goes **outside**', PERIOD[0]],
              ['The note is a whole sentence that stands alone: the period goes **inside**', PERIOD[1]],
              ['A comma comes after the closing bracket, never before the opening one', PERIOD[2]],
              ['A question mark or an exclamation mark for the note alone goes inside', PERIOD[3]],
            ], { bold: false }],
            ['h', 'Square brackets'],
            ['table', ['Use them inside a quotation', 'For example'], [1, 1], [
              ['To explain a word, or to put a clear one in its place', SQUARE[0]],
              ['To change a letter, so that the words fit your sentence', SQUARE[1]],
              ['To say that a mistake was there already: **sic** is Latin for “thus”', SQUARE[2]],
            ], { bold: false }],
            ['h', 'The slash, and where it stops'],
            ['table', ['How it works', 'For example'], [1, 1], [
              ['It means “per”, or it stands in a fraction', SLASH[0]],
              ['It means “or” in forms, tables and short notes', SLASH[1]],
              ['It shows the end of a line of a poem, with a space on each side', RIVER],
            ], { bold: false }],
            ['note', ['In an essay or a report, write the words instead. “Or” is nearly always enough for “and/or”, and **their** is kinder and shorter than “his/her”.', 'The backslash, which leans the other way, belongs to computers, not to sentences.']],
            ['page'],
            ['h', 'The ellipsis: always three dots'],
            ['table', ['Use the three dots', 'For example'], [1, 1], [
              ['For a pause, or for somebody who is not sure', THREE[0]],
              ['For a thought that is not finished', THREE[1]],
              ['For words you left out of a quotation', THREE[2]],
              ['For words left out after a complete sentence: a period first, then the three dots', THREE[3]],
            ], { bold: false }],
            ['small', 'Guides do not agree about the spaces. Some want none before a pause, some want one on each side, and some put spaces between the dots. Choose one way and keep to it. Three dots at the start or the end of a quotation are usually not needed.'],
            ['h', 'Why it matters: be honest with the dots'],
            ['p', 'A quotation is a promise: this is what the person said. Look what three dots can do to it.'],
            ['table', ['The real words', 'A dishonest cut', 'An honest quotation'], [1, 1, 1], [FILM], { bold: false }],
            ['warn', 'You may leave out words that do not matter. Never leave out a word that changes the meaning.'],
            ['small', 'French and Spanish use the same marks, but they show words left out of a quotation in square brackets: **[…]**. In both, the three dots of a pause stand right after the word, with a space only after them.'],
          ],
          three: ['Quiet words and three dots',
            ['p', 'Go over the pale marks with a pencil. Brackets always come in pairs, like two hands that hold a secret.'],
            ['table', null, [3, 11], [['**brackets**', pale('( )')], ['**ellipsis**', pale('…', 14)]], { size: 1.15 }],
            ['h', 'A. Find the quiet words'],
            ['p', 'Draw a line under the words in the brackets. Read each sentence out loud, with a quiet voice for those words. Then read it without them. Does it still work?'],
            ['steps', QUIET],
            ['h', 'B. Tuck the note into the sentence'],
            ['p', 'Write the sentence again. Put the note in brackets where it fits best.'],
            ...TUCK.map(([words], at) => ['lines', 1, `${at + 1}. ${words}`]),
            ['h', 'C. Wait for it'],
            ['p', 'Three dots make the reader wait. Write them in the gap. Then read the sentence out loud.'], ['p', BEAK],
            ['h', 'D. Now you: what comes after the dots?'], ...STARTS.map(words => ['fields', 1, [words]]),
          ],
          four: ['In, out and between',
            ['h', 'A. Add the brackets. Write the sentence again'],
            ...WRAP.map(([words], at) => ['lines', 1, `${at + 1}. ${words}`]),
            ['h', 'B. Inside or outside? Write the period in the right gap'], ['steps', STOP.map(([words]) => words)],
            ['h', 'C. How do you say it?'],
            ['table', ['With a slash', 'In words'], [1, 2], SAID.map(([words]) => [words, '']), { bold: false }],
            ['page'],
            ['h', 'D. What do the three dots do?'],
            ['table', ['Read it', 'A pause, or words left out?'], [1, 1], DOTS.map(([words]) => [words, '']), { bold: false }],
            ['h', 'E. Look back: add the capital letter and all the missing marks'],
            ['p', 'You need a colon, a comma, an apostrophe, a pair of brackets and a period.'], ['lines', 2, BACK[0]],
          ],
          seven: ['Careful with other people’s words',
            ['h', 'A. Each sentence has one mistake. Write it correctly'],
            ...FAULTS.map(([words], at) => ['lines', 1, `${at + 1}. ${words}`]),
            ['h', 'B. Make the quotation clear'],
            ['p', 'Your readers do not know who “he” is, or what “it” is. It is Grandpa Louis, and he built a red canoe.'], ['p', BOAT],
            ['lines', 2, 'Write the quotation again, with square brackets.'],
            ['page'],
            ['h', 'C. Make the quotations shorter'],
            ['p', 'Leave out the part that matters least. Mark the place with three dots.'],
            ...GARDEN.map(([words], at) => ['lines', 1, `${at + 1}. ${words}`]),
            ['h', 'D. Fair or unfair?'],
            ['p', 'A newspaper wrote:'], ['p', PLAY], ['p', 'The poster says:'], ['p', POSTER],
            ['lines', 2, 'Is that fair? Explain.'],
            ['lines', 1, 'Shorten the review in an honest way.'],
          ],
          ten: ['Quoting with precision',
            ['h', 'A. One quotation, all the tools'],
            ['p', 'This passage about loons is from page 7 of a book (we made it up for this page):'], ['note', LOONS],
            ['lines', 4, 'Quote from it in one sentence of your own. Use square brackets to make a word clear, three dots for words left out, and round brackets for the page.'],
            ['h', 'B. Say what you mean'], ['p', RULE],
            ['lines', 2, 'This note from a school office is hard to follow. Write it without a slash.'],
            ['h', 'C. A small word with an edge'], ['p', SLIP],
            ['lines', 3, 'Some readers find [sic] unkind. When is it useful, and what else could you do?'],
            ['page'],
            ['h', 'D. Three dots in a message'], ['steps', TEXTS],
            ['lines', 3, 'How might a reader understand each message? Why can the dots cause trouble?'],
            ['h', 'E. Commas, dashes or brackets?'],
            ['lines', 4, 'Write one sentence with an extra note in the middle, three times: with commas, with dashes and with brackets. Which one fits an encyclopedia, and which one a mystery story?'],
          ],
          answers: ['Answers: brackets, slash and ellipsis',
            ['h', 'Grade 3'],
            ['table', ['Exercise', 'Answers'], [2, 14], [
              ['A', 'All three sentences still work without the words in brackets.'],
              ['B', TUCK.map(([, right]) => right)],
              ['C', BEAK_DONE],
            ]],
            ['small', 'In B, the brackets may stand in another place, if the sentence still makes sense.'],
            ['h', 'Grades 4 to 6'],
            ['table', ['Exercise', 'Answers'], [2, 14], [
              ['A', WRAP.map(([, right]) => right)],
              ['B', 'Outside in 1 and 3. Inside in 2 and 4, because the note is a whole sentence that stands alone.'],
              ['C', SAID.map(([, right]) => right).join(', ')],
              ['D', 'A pause in 1 and 3. Words left out in 2.'],
              ['E', BACK[1]],
            ]],
            ['h', 'Grades 7 to 9'],
            ['p', 'A. The corrected sentences:'],
            ['steps', FAULTS.map(([, right]) => right)],
            ['small', 'In A, sentence 2, you may also keep “Every player” and write “brings their own stick”.'],
            ['table', ['Exercise', 'Answers'], [2, 14], [
              ['B', ['Both ways are right:', ...BOAT_DONE]],
              ['C', GARDEN.map(([, right]) => right)],
              ['D', ['Not fair: the critic liked only the last act, not the whole play. An honest way:', PLAY_DONE]],
            ]],
            ['h', 'Grades 10 to 12'],
            ['table', ['Exercise', 'Answers'], [2, 14], [
              ['A', ['For example:', LOONS_DONE]],
              ['B', RULE_DONE],
              ['C', 'For example: it shows that you copied exactly, which matters in research or in court. For a small slip it can look like laughing at the writer. You can put the right letters in square brackets, or say it in your own words.'],
              ['D', 'For example: the first one is friendly and plain. The dots can sound like doubt, sadness or a secret. The writer may have meant none of these, and the reader cannot hear a voice.'],
              ['E', 'Commas or brackets fit an encyclopedia, because they are calm. Dashes fit a mystery story, because they make the note stand out.'],
            ]],
          ],
        };
      });
