    // Punctuation, step 1: the period, the question mark and the exclamation mark, from kindergarten to grade 12 (Dave, 27 December 2026).
    // Written in our own words; the rules were compared with our-languages.canada.ca (Writing Tips Plus) and with the pages named in mod-ref-grammar.js.
    REF11.make(1165, 'punct-ends', 'Punctuation 1: period, question mark, exclamation mark',
      'How to end a sentence, from kindergarten to grade 12: a first page with large marks, an instruction sheet, marks to trace, practice for four age groups and answers.',
      { group: 'punct', tags: 'class', grades: 'K3 46 79 1012', web: true },
      [['first', 'First page: kindergarten to grade 2'], ['lesson', 'Instruction sheet'], ['trace', 'Practice: kindergarten and grade 1'], ['two', 'Practice: grades 2 and 3'], ['four', 'Practice: grades 4 to 6'], ['seven', 'Practice: grades 7 to 12'], ['answers', 'Answers']],
      [],
      K => {
        const { en, sign, trace } = PUNCT;
        // i18n-skip-start
        const SHOW = en(['The cat is asleep.', 'Where is my boot?', 'Look out!']);
        const FIRST = en(['The dog is big', 'Where is my hat', 'Look out', 'I like red', 'Can you hop', 'We won']);
        const TWO = en(['What time is it {10}', 'My sister has a green bike {10}', 'Watch out for the ice {10}', 'Who took my mitten {10}', 'We planted beans in May {10}', 'What a huge pumpkin {10}', 'Do owls sleep in the day {10}', 'Please hang up your coat {10}']);
        const FIX = [['can we feed the ducks', 'Can we feed the ducks?'], ['the bus stops at our corner', 'The bus stops at our corner.'], ['hooray, it is snowing', 'Hooray, it is snowing!']].map(en);
        const ASKED = [['Where did the hamster go {10}', '?'], ['I wonder where the hamster went {10}', '.'], ['Mia asked if the pool was open {10}', '.'], ['Is the pool open {10}', '?'], ['Tell me why you are laughing {10}', '.'], ['You packed the tent, didn’t you {10}', '?']].map(en);
        const STORY = en('It was the coldest night of the year {8} Why was the barn door open {8} Sam ran across the yard and looked inside {8} The new calf was standing up {8} “Dad, come quickly {8}” he shouted. How had she done it all by herself {8}');
        const STORY_DONE = en('It was the coldest night of the year. Why was the barn door open? Sam ran across the yard and looked inside. The new calf was standing up! “Dad, come quickly!” he shouted. How had she done it all by herself?');
        const FAULTS = [['The meeting starts at 9 a.m..', 'The meeting starts at 9 a.m.'], ['The coach asked who had the keys?', 'The coach asked who had the keys.'], ['The results were surprising!!!', 'The results were surprising.'], ['Did she really say, “I quit”.', 'Did she really say, “I quit”?'], ['The trail is 12 km. long.', 'The trail is 12 km long.'], ['Guess what I found?', 'Guess what I found!']].map(en);
        const MAIL = en('Hello Ms. Roy! I missed the test on Tuesday! I had a fever! Could I write it this week! I am free at lunch every day! Thank you so much!');
        const MAIL_DONE = en('Hello Ms. Roy, I missed the test on Tuesday. I had a fever. Could I write it this week? I am free at lunch every day. Thank you so much!');
        const SAME = en(['You are going.', 'You are going?', 'You are going!']);
        // i18n-skip-end
        const MARKS = ['.', '?', '!'];
        return {
          first: ['Every sentence needs an end',
            ['p', 'A mark at the end tells us: the sentence is finished. It also tells us how to say it.'],
            ['table', ['Mark', 'Its name', 'What it does', 'Read it out loud'], [2.4, 4, 5, 6], MARKS.map((mark, at) => [sign(K, mark, 20), ['**period**', '**question mark**', '**exclamation mark**'][at], ['It tells.', 'It asks.', 'It shows a big feeling, or it warns.'][at], SHOW[at]]), { size: 1.3 }],
            ['note', ['Read your sentence out loud. Then ask yourself:', '**Does it tell?** Use a period.', '**Does it ask?** Use a question mark.', '**Is it a big feeling or a warning?** Use an exclamation mark.']],
          ],
          lesson: ['Period, question mark and exclamation mark',
            ['h', 'The period ends most sentences'],
            ['table', ['Use a period', 'For example'], [1, 1], [
              ['After a sentence that tells something', en('Our bus is yellow.')],
              ['After a calm order or a request', en('Please close the window.')],
              ['After a question that is only reported', en('I wonder where the cat is.')],
              ['After some short forms', en('Dr. Singh, Mrs. Cole, 8 a.m.')],
            ], { bold: false }],
            ['h', 'The question mark ends a question'],
            ['table', ['Use a question mark', 'For example'], [1, 1], [
              ['After a sentence that asks something', en('Where is the cat?')],
              ['After a short question at the end of a sentence', en('You are coming, aren’t you?')],
              ['Even if the words are in the order of a statement', en('You ate all of it?')],
            ], { bold: false }],
            ['h', 'The exclamation mark shows strong feeling'],
            ['table', ['Use an exclamation mark', 'For example'], [1, 1], [
              ['For joy, surprise, anger or fear', en('We won the game!')],
              ['For a warning or a shout', en('Stop! The ice is thin!')],
            ], { bold: false }],
            ['note', 'Keep it for the sentences that really need it. In reports, essays and business letters, a period is nearly always enough.'],
            ['h', 'One mark is enough'],
            ['table', ['Not this', 'But this', 'Why'], [5, 5, 7], [
              [en('What a storm!!!!'), en('What a storm!'), 'More marks do not make it stronger.'],
              [en('She asked if I was cold?'), en('She asked if I was cold.'), 'The question is only reported.'],
              [en('We left at 8 a.m..'), en('We left at 8 a.m.'), 'The period of the short form also ends the sentence.'],
              [en('It weighs 5 kg. now.'), en('It weighs 5 kg now.'), 'Metric symbols have no period of their own.'],
            ], { bold: false }],
            ['h', 'The mark can change the meaning'],
            ['table', null, [2, 5], SAME.map((words, at) => [words, ['You tell somebody a fact.', 'You are not sure, or you cannot believe it.', 'You are very happy about it, or very angry.'][at]])],
            ['small', 'The period is also called a full stop. In French as it is written in Canada, there is no space before **?** and **!**; in France there is a thin one. Spanish also opens with an upside-down mark: **¿** and **¡**.'],
          ],
          trace: ['Trace and choose',
            ['p', 'Go over the dotted marks with a pencil. Start at the top. Say the name of the mark each time.'],
            ['table', null, [3, 11], [['**period**', trace('stop', 26)], ['**question mark**', trace('ask', 26)], ['**exclamation mark**', trace('shout', 26)]], { size: 1.15 }],
            ['p', 'Listen to each sentence. Does it tell, does it ask, or is it a big feeling? Write the mark in the box.'],
            ['table', ['Sentence', 'Its mark'], [9, 3], FIRST.map(words => [words, '']), { size: 1.5 }],
          ],
          two: ['Which mark is missing?',
            ['h', 'A. Write the mark: . ? !'], ['steps', TWO],
            ['h', 'B. Write the sentence again with a capital letter and its mark'],
            ...FIX.map(([words], at) => ['lines', 1, `${at + 1}. ${words}`]),
            ['h', 'C. Write your own sentences'],
            ['fields', 1, ['Tell something:', 'Ask something:', 'Show a big feeling:']],
          ],
          four: ['Asked, reported or shouted?',
            ['h', 'A. Is it a question, or does it only report one? Write the mark'], ['steps', ASKED.map(([words]) => words)],
            ['h', 'B. Put the marks back into the story'], ['p', STORY],
            ['h', 'C. The same words, another mark'],
            ['p', 'Write what is happening in each one.'],
            ...SAME.map(words => ['fields', 1, [words]]),
            ['h', 'D. A notice for the school door'],
            ['lines', 3, 'Write a notice of three sentences. Use each of the three marks once.'],
          ],
          seven: ['The right mark and the right tone',
            ['h', 'A. Each sentence has one mistake. Write it correctly'],
            ...FAULTS.map(([words], at) => ['lines', 1, `${at + 1}. ${words}`]),
            ['h', 'B. This email shouts at the reader'], ['p', MAIL],
            ['lines', 4, 'Write the message again. Keep one exclamation mark at most.'],
            ['h', 'C. Explain'],
            ['lines', 3, 'Why does a news report have so few exclamation marks?'],
            ['h', 'D. A question that needs no answer'],
            ['p', 'Speakers often ask a question to make people think, not to get an answer. It still ends with a question mark.'],
            ['lines', 5, 'Write the opening of a speech on something you care about. Use one such question.'],
          ],
          answers: ['Answers: period, question mark, exclamation mark',
            ['h', 'Kindergarten and grade 1'],
            ['table', null, [1, 1, 1], [[FIRST[0] + '.', FIRST[1] + '?', FIRST[2] + '!'], [FIRST[3] + '.', FIRST[4] + '?', FIRST[5] + '!']], { bold: false }],
            ['h', 'Grades 2 and 3'],
            ['p', 'A. 1 **?**   2 **.**   3 **!**   4 **?**   5 **.**   6 **!**   7 **?**   8 **.**'],
            ['table', null, [1, 1, 1], [FIX.map(([, right]) => right)], { bold: false }],
            ['h', 'Grades 4 to 6'],
            ['p', 'A. 1 **?**   2 **.**   3 **.**   4 **?**   5 **.**   6 **?**'],
            ['p', STORY_DONE],
            ['small', 'After “standing up”, a period is right too, if you want a calmer story.'],
            ['h', 'Grades 7 to 12'],
            ['steps', FAULTS.map(([, right]) => right)],
            ['small', 'In sentence 6, a period is right too: it is an order, not a question.'],
            ['p', MAIL_DONE],
            ['p', 'C. For example: a news report gives facts and lets readers feel for themselves. An exclamation mark tells them how to feel.'],
          ],
        };
      });
