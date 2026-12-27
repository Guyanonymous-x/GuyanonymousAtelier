    // Punctuation, step 3: the Oxford comma, how and why (Dave, 27 December 2026: "instruction sheets and practice sheets on using (and why to use) the oxford comma").
    // Facts compared on 2026-12-27: our-languages.canada.ca (Writing Tips Plus: serial commas; HyperGrammar), the public advice of AP, Canadian Press, Chicago, MLA and APA, and reports of O’Connor v. Oakhurst Dairy (First Circuit, March 2017; settled in 2018).
    REF11.make(1167, 'punct-oxford', 'Punctuation 3: the Oxford comma',
      'The comma before the last “and” in a list: what it is, why to use it, who uses it and who does not, when it does not help, with practice for three age groups and answers. For grades 2 to 12.',
      { group: 'punct', tags: 'class', grades: 'K3 46 79 1012', web: true },
      [['lesson', 'Instruction sheet'], ['who', 'Who uses it, and a court case'], ['two', 'Practice: grades 2 and 3'], ['four', 'Practice: grades 4 to 6'], ['seven', 'Practice: grades 7 to 12'], ['answers', 'Answers']],
      [],
      () => {
        const { en } = PUNCT;
        // i18n-skip-start
        const SHOW = en(['red, white and blue', 'red, white, and blue']);
        const SOUP = en(['We sell tuna, egg, ham and cheese.', 'We sell tuna, egg, ham, and cheese.', 'We sell tuna, egg, and ham and cheese.']);
        const PARENTS = en(['I thank my parents, Coach Diaz and Mayor Chen.', 'I thank my parents, Coach Diaz, and Mayor Chen.']);
        const AUNT = en(['I met my aunt, Rosa, and Ben.', 'I met Ben, Rosa and my aunt.', 'I met my aunt Rosa and also Ben.']);
        const TWO = [['I have a pen a book and a cup.', 'I have a pen, a book, and a cup.'], ['We can run hop and skip.', 'We can run, hop, and skip.'], ['The flag is red green and gold.', 'The flag is red, green, and gold.'], ['Mei Sam and Ravi made soup.', 'Mei, Sam, and Ravi made soup.'], ['The cat is small and grey.', 'The cat is small and grey.']].map(en);
        const FOUR = [['For lunch there is soup, salad, macaroni and cheese and juice.', 'For lunch there is soup, salad, macaroni and cheese, and juice.'], ['The teams are blue, green, black and white and red.', 'The teams are blue, green, black and white, and red.'], ['We watched films about bees, salt and pepper and trains.', 'We watched films about bees, salt and pepper, and trains.']].map(en);
        const COUNT = en(['Sandwiches today: chicken, cheese, peanut butter and banana', 'Sandwiches today: chicken, cheese, peanut butter, and banana', 'Sandwiches today: chicken, cheese, and peanut butter and banana']);
        const MEAN = [['She travelled with her two dogs, Max and Bella.', 'She travelled with her two dogs, Max, and Bella.'], ['The prize goes to the twins, Ada and Finn.', 'The prize goes to the twins, Ada, and Finn.']].map(en);
        const REWRITE = [['He thanked his teacher, Ms. Ortiz, and the janitor.', 'He thanked Ms. Ortiz, the janitor, and his teacher.'], ['The book is for my brothers, Ali and Jun.', 'The book is for Ali, Jun, and my brothers.']].map(en);
        const RULE = en('Extra pay is not given for: washing, drying, packing for shipment or delivery of fruit.');
        const LAST = [['Our class planted basil mint and thyme {8}', 'Our class planted basil, mint, and thyme.'], ['Jonah did you pack socks boots and a hat {8}', 'Jonah, did you pack socks, boots, and a hat?'], ['Quick grab the net the pail and the rope {8}', 'Quick, grab the net, the pail, and the rope!']].map(en);
        // i18n-skip-end
        const write = list => list.map(([words], at) => ['lines', 1, `${at + 1}. ${words}`]), right = list => ['steps', list.map(([, words]) => words)];
        return {
          lesson: ['The Oxford comma: how and why',
            ['p', 'The Oxford comma is the comma before the last “and” or “or” in a list of three or more. It is also called the serial comma. The name comes from Oxford University Press, which has long used it in its books.'],
            ['table', ['Without it', 'With it'], [1, 1], [[SHOW[0], SHOW[1]]], { size: 1.25, bold: false }],
            ['p', 'In most lists, both are right. So why use it?'],
            ['h', 'Reason 1: it shows where each thing ends'],
            ['table', ['On the menu', 'How many kinds of sandwich?'], [5, 6], [[SOUP[0], 'Three or four? Nobody can tell.'], [SOUP[1], 'Four: ham is one, cheese is another.'], [SOUP[2], 'Three: ham and cheese go together.']], { bold: false }],
            ['h', 'Reason 2: it keeps people apart from what comes before'],
            ['table', null, [5, 6], [[PARENTS[0], 'It can sound as if the coach and the mayor are the parents.'], [PARENTS[1], 'Now it is clear: the parents, and two other people.']], { bold: false }],
            ['h', 'Reason 3: you need not stop and think'],
            ['p', 'If you always use it, you never have to ask whether this list is one of the unclear ones. Your reader sees the same pattern each time.'],
            ['h', 'When it does not help'],
            ['table', null, [5, 6], [[AUNT[0], 'With the comma, Rosa may be the aunt, or a third person. The comma causes the trouble here.'], [AUNT[1], 'Three people. Another order makes it clear.'], [AUNT[2], 'Two people. Other words make it clear.']], { bold: false }],
            ['note', ['**The best rule:** choose one way and keep to it in the whole text.', 'If a list can still be misread, change the order or the words.', 'With only two things there is no comma: “salt and pepper”.']],
          ],
          who: ['Who uses it, and what one comma cost',
            ['table', ['Who', 'What they advise'], [5, 8], [
              ['Chicago, MLA and APA: guides for books, essays and research', 'Use it.'],
              ['The Associated Press and the Canadian Press: guides for newspapers', 'Leave it out, unless the list would be unclear.'],
              ['The Government of Canada’s writing tips', 'Leave it out where the list is clear. Use it where leaving it out could mislead, and in long lists.'],
              ['Your school or your teacher', 'Ask, and follow that. {40}'],
            ], { bold: false }],
            ['small', 'French and Spanish normally put no comma before the last “and” of a simple list.'],
            ['h', 'A comma in court'],
            ['p', 'Drivers for a dairy in Maine, in the United States, wanted to be paid for their overtime. A state law listed the kinds of work without overtime pay. Near the end of the list stood words about packing for shipment or distribution, with no comma between them.'],
            ['p', 'Was “distribution” a job of its own, or was only the packing meant? The drivers did not pack: they delivered. In March 2017 the judges of a court of appeal said that the law was not clear, and an unclear law of this kind had to be read in favour of the workers. In 2018 the two sides settled for five million dollars.'],
            ['note', 'The lesson is not only “use the comma”. It is this: when a list decides about money, safety or rights, read it as somebody who wants to misunderstand it.'],
            ['h', 'Talk about it'],
            ['dots', ['Which reading would you have chosen if you were a driver? If you were the owner?', 'How could the list have been written so that nobody could argue?', 'Should all writers have to use the Oxford comma?']],
          ],
          two: ['One more comma',
            ['p', 'In a list, put a comma after each thing but the last. On this page, put one before “and” too. That is the Oxford comma.'],
            ['table', ['Things', 'With commas'], [1, 2], [['Three things', en('an apple, a pear, and a plum')], ['Two things: no comma', en('an apple and a pear')]], { size: 1.3, bold: false }],
            ['h', 'A. Write each sentence again with its commas'], ['p', 'Be careful: one sentence has only two things and needs no comma.'],
            ...write(TWO),
            ['h', 'B. Write your own'], ['lines', 2, 'What are three things you like to eat? Use the Oxford comma.'],
          ],
          four: ['Which things belong together?',
            ['h', 'A. How many kinds of sandwich?'], ['p', 'Write the number. If you cannot tell, write a question mark.'],
            ['table', ['Sign in the shop', 'How many?'], [4, 1], COUNT.map(words => [words, '']), { bold: false }],
            ['h', 'B. Add one comma to make it clear'], ['p', 'Two of the words in each list belong together.'],
            ...write(FOUR),
            ['h', 'C. Look back: commas and end marks'], ['p', 'Put in all the commas, with the Oxford comma, and the end mark in the gap.'],
            ['steps', LAST.map(([words]) => words)],
            ['h', 'D. Make a menu'], ['lines', 2, 'Write a menu with four dishes in one sentence. One dish has “and” in its name.'],
          ],
          seven: ['Clear on purpose',
            ['h', 'A. What changes?'], ['p', 'Explain how each sentence of a pair can be understood.'],
            ...MEAN.flatMap(pair => pair.map(words => ['lines', 1, words])),
            ['h', 'B. The comma is not enough'], ['p', 'These sentences can be misread. Change the order or the words so that there is only one meaning. State which meaning you chose.'],
            ...write(REWRITE),
            ['h', 'C. Be the lawyer'], ['p', RULE],
            ['lines', 2, 'A worker only delivers the fruit. Argue that they must get extra pay.'],
            ['lines', 2, 'Argue the opposite for the company.'],
            ['lines', 2, 'Write the rule again so that nobody can argue.'],
            ['h', 'D. Take a side'], ['lines', 5, 'Should your school make the Oxford comma a rule? Write a paragraph with a claim, two reasons, one example, and an answer to somebody who disagrees.'],
          ],
          answers: ['Answers: the Oxford comma',
            ['h', 'Grades 2 and 3'], right(TWO), ['small', 'Sentence 5 has two things, so it needs no comma.'],
            ['h', 'Grades 4 to 6'], ['p', 'A. 1 **?** (three or four)   2 **four**   3 **three**'],
            ['p', 'B.'], right(FOUR), ['p', 'C.'], right(LAST),
            ['small', 'In part C, sentence 3, a period is right too, if nobody is shouting.'],
            ['h', 'Grades 7 to 12, part A'],
            ['table', null, [1, 1], [[MEAN[0][0], 'The two dogs are called Max and Bella. That is how most people read it.'], [MEAN[0][1], 'Two dogs, and also Max and Bella: four travel with her.'], [MEAN[1][0], 'The twins are Ada and Finn.'], [MEAN[1][1], 'The twins, and also Ada and Finn: four people share the prize.']], { bold: false }],
            ['p', 'Here the comma does its work both ways: leave it out when the names explain the word before, and use it when they are other people.'],
            ['h', 'Part B, for example'], right(REWRITE), ['small', 'Both answers are for the meaning “different people”. For the other meaning: “his teacher Ms. Ortiz and the janitor”, “my brothers Ali and Jun”.'],
            ['h', 'Part C'],
            ['dots', ['**For the worker:** there is no comma after “shipment”, so “packing” belongs to both words: packing for shipment, or packing for delivery. This worker does not pack.', '**For the company:** “delivery” is the last job in the list. If “packing” were the last one, there would be an “or” before it.', '**Clear, if delivery counts as a job in the list:** put a comma after “shipment”, or write one job on each line.']],
            ['h', 'Part D: look for'], ['ticks', ['a clear claim', 'two different reasons', 'an example that can really be misread', 'a fair answer to the other side', 'the same comma style in the whole text']],
          ],
        };
      });
