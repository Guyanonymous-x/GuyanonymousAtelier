    // Punctuation, step 4: the apostrophe, for short forms and for belonging, from grade 1 to grade 12 (Dave, 27 December 2026).
    // Our own words and examples; compared with our-languages.canada.ca (Writing Tips Plus), apastyle.apa.org, chicagomanualofstyle.org, and the guides of the University of Waterloo and Humber College.
    REF11.make(1168, 'punct-apostrophe', 'Punctuation 4: the apostrophe',
      'Short forms and belonging, from grade 1 to grade 12: an instruction sheet, marks to trace, practice for four age groups and answers. With its and it’s, names that end in s, and when to leave the apostrophe out.',
      { group: 'punct', tags: 'class', grades: 'K3 46 79 1012', web: true },
      [['lesson', 'Instruction sheet'], ['one', 'Practice: grade 1'], ['two', 'Practice: grades 2 and 3'], ['four', 'Practice: grades 4 to 6'], ['seven', 'Practice: grades 7 to 12'], ['answers', 'Answers']],
      [],
      K => {
        const { trace } = PUNCT;
        // a word joiner in front of a colon and after a dollar sign: French pages would write « : » and « 4 $ » in the English examples too
        const en = words => (Array.isArray(words) ? words.map(en) : PUNCT.en(words).replace(/:/g, '\u2060:').replace(/\$(?=\d)/g, '$$\u2060'));
        // i18n-skip-start
        const OTHER = [['we’ll', 'well'], ['she’ll', 'shell'], ['I’ll', 'ill']].map(en);
        const SHORT = [['I am', 'I’m', 'a', 'do not', 'don’t', 'o'], ['they are', 'they’re', 'a', 'she will', 'she’ll', 'wi'], ['let us', 'let’s', 'u', 'he has', 'he’s', 'ha'], ['we have', 'we’ve', 'ha', 'cannot', 'can’t', 'no']].map(en);
        const PAIRS = [['it’s', 'It’s cold today.', 'its', 'The owl turned its head.'], ['you’re', 'You’re early!', 'your', 'Is this your scarf?'], ['they’re', 'They’re at the rink.', 'their', 'Their skates are new.'], ['who’s', 'Who’s at the door?', 'whose', 'Whose boots are these?']].map(en);
        const PLAIN = [['Ripe plum’s for sale', 'Ripe plums for sale'], ['The 1990’s were loud.', 'The 1990s were loud.'], ['The Singh’s are here.', 'The Singhs are here.'], ['Dot your is.', 'Dot your i’s.']].map(en);
        const FIRST = [['I am', 'I’m'], ['it is', 'it’s'], ['do not', 'don’t'], ['we are', 'we’re']].map(en);
        const WHOSE = en(['Leo’s hat', 'the cat’s bed', 'Mina’s red boots', 'the baby’s spoon']);
        const LONG = [['is not', '', 'you are', ''], ['we will', '', 'he is', ''], ['did not', '', 'I have', ''], ['they are', '', 'has not', '']].map(en);
        const OPEN = [['We **didn’t** see the moose.', 'did not'], ['**She’s** my best friend.', 'she is'], ['**They’ll** bring the sled.', 'they will'], ['I **can’t** find my mitten.', 'cannot'], ['**We’re** going to the lake.', 'we are']].map(en);
        const OWNED = [['the nest of one bird', 'the bird’s nest'], ['the lunch of Omar', 'Omar’s lunch'], ['the tail of the fox', 'the fox’s tail'], ['the toys of the twins', 'the twins’ toys'], ['the trucks of the farmers', 'the farmers’ trucks'], ['the mittens of the children', 'the children’s mittens']].map(en);
        const PICK = [['The {22} tail is fluffy. (cats, cat’s)', 'cat’s'], ['Two {22} sat on the fence. (cats, cat’s)', 'cats'], ['We picked ten {22}. (apples, apple’s)', 'apples'], ['Where is {22} kite? (Hanas, Hana’s)', 'Hana’s'], ['The {22} are asleep. (puppies, puppy’s)', 'puppies']].map(en);
        const SOUND = [['{18} raining on our tent. (Its, It’s)', 'It’s'], ['The turtle pulled in {18} head. (its, it’s)', 'its'], ['{22} sleeping bag is this? (Whose, Who’s)', 'Whose'], ['{22} coming to the powwow? (Whose, Who’s)', 'Who’s'], ['{22} late for practice again. (Their, They’re)', 'They’re'], ['The twins lost {22} map. (their, they’re)', 'their'], ['I think {22} right about the bridge. (your, you’re)', 'you’re'], ['The bus lost one of {18} mirrors. (its, it’s)', 'its']].map(en);
        const MANY = en(['my cousin’s dogs', 'my cousins’ dogs', 'the player’s helmets', 'the players’ helmets', 'the women’s team']);
        const SIGN = en('Welcome to the Nguyens farm! We sell carrot’s, bean’s and eggs from our hen’s. Dont miss Grandpas pies: theyre still warm. Its all grown here. The ponys favourite treat is a carrot.');
        const SIGN_DONE = en('Welcome to the **Nguyens’** farm! We sell **carrots**, **beans** and eggs from our **hens**. **Don’t** miss **Grandpa’s** pies: **they’re** still warm. **It’s** all grown here. The **pony’s** favourite treat is a carrot.');
        const NAMES = [['the bike of James', 'James’s bike', 'James’ bike'], ['the class of Ms. Ellis', 'Ms. Ellis’s class', 'Ms. Ellis’ class'], ['the drum of Carlos', 'Carlos’s drum', 'Carlos’ drum']].map(en);
        const BACK = [['Whose sled is this {8}', '?'], ['We don’t have Aiko’s address yet {8}', '.'], ['That’s the biggest salmon I’ve ever seen {8}', '!'], ['I wonder who’s knocking {8}', '.']].map(en);
        const FAULTS = [['The company changed it’s name in May.', 'The company changed its name in May.'], ['Whose going to carry the canoe?', 'Who’s going to carry the canoe?'], ['Both team’s buses were late.', 'Both teams’ buses were late.'], ['My grandparents met in the 1970’s.', 'My grandparents met in the 1970s.'], ['The childrens’ library opens at ten.', 'The children’s library opens at ten.'], ['We could of taken the earlier ferry.', 'We could’ve (could have) taken the earlier ferry.'], ['The Tremblay’s are moving to Moncton.', 'The Tremblays are moving to Moncton.']].map(en);
        const FORMS = [['fox', 'foxes', 'the fox’s', 'the foxes’'], ['class', 'classes', 'the class’s', 'the classes’'], ['city', 'cities', 'the city’s', 'the cities’'], ['woman', 'women', 'the woman’s', 'the women’s'], ['mouse', 'mice', 'the mouse’s', 'the mice’s']].map(en);
        const TICKETS = en(['my sister’s friend’s tickets', 'my sister’s friends’ tickets', 'my sisters’ friends’ tickets']);
        const LOOSE = en('The results weren’t what we’d expected, and it’s likely that the sensor didn’t work.'), FORMAL = en('The results were not what we had expected, and it is likely that the sensor did not work.');
        const join = (list, gap = ' \u00a0\u00a0 ') => list.map((words, at) => `**${at + 1}** ${words}`).join(gap);
        const MEANT = en(['we will', 'she will', 'I will']);
        const OWNER = en(['the dog’s bowl, Priya’s kite', 'the dogs’ bowls, the teachers’ room', 'the children’s boots, the geese’s pond', 'Amir and Zoe’s tent', 'Amir’s and Zoe’s boots', 'a week’s rest, two days’ work']);
        const JAMES = en(['James’s bike, Ms. Ellis’s class', 'James’ bike, Ms. Ellis’ class']);
        const FIRST_DONE = en(['Leo, the cat, Mina, the baby']);
        const TWO_DONE = en(['isn’t, you’re, we’ll, he’s, didn’t, I’ve, they’re, hasn’t']);
        // i18n-skip-end
        return {
          lesson: ['The apostrophe',
            ['p', 'An apostrophe looks like a comma that floats at the top of the line. It has two jobs: it shows where letters are missing, and it shows who something belongs to.'],
            ['h', 'Why we need it'],
            ['p', 'Without it, a short form can turn into quite another word, and nobody can tell if there is one owner or many.'],
            ['table', ['With an apostrophe', 'It means', 'Without it', 'It means'], [4, 4, 4, 6], OTHER.map(([mark, none], at) => [mark, MEANT[at], `**${none}**`, ['healthy; also a deep hole with water', 'the hard cover of an egg or a snail', 'sick'][at]])],
            ['h', 'Job 1: letters are missing'],
            ['table', ['Long form', 'Its short form', 'Missing letters', 'Long form', 'Its short form', 'Missing letters'], [4, 4, 3, 4, 4, 3], SHORT, { bold: false }],
            ['note', ['The apostrophe stands where the letters are missing, not where the two words meet.', 'One short form is special, because its letters change too: **won’t** means “will not”.', 'Short forms sound friendly. In a report or a formal letter, the long forms are often the better choice.']],
            ['page'],
            ['h', 'Job 2: belonging'],
            ['table', ['Who is the owner?', 'What to add', 'For example'], [6, 5, 6], [
              ['There is one owner', 'An apostrophe and **s**', OWNER[0]],
              ['Several owners, and the word ends in s', 'Only an apostrophe, after the s', OWNER[1]],
              ['Several owners, and the word does not end in s', 'An apostrophe and **s**', OWNER[2]],
              ['Two people who share one thing', 'Only after the second name', OWNER[3]],
              ['Two people who each have their own', 'After both names', OWNER[4]],
              ['A length of time', 'The same rules as for owners', OWNER[5]],
            ], { bold: false }],
            ['h', 'Names that end in s'],
            ['p', 'There are two ways, and both are correct. Choose one and keep to it. If your school or your teacher has a guide, follow that guide.'],
            ['table', ['What to add', 'Who does it this way', 'For example'], [5, 7, 6], [
              ['An apostrophe and **s**', 'Most books, universities and schools: the Chicago, MLA and APA guides', JAMES[0]],
              ['Only an apostrophe', 'Many newspapers: the AP guide', JAMES[1]],
            ], { bold: false }],
            ['page'],
            ['h', 'Pairs that sound the same'],
            ['table', ['Two words in one', 'For example', 'Belonging', 'For example'], [4, 6, 3, 6], PAIRS.map(([two, first, one, second]) => [two, first, `**${one}**`, second])],
            ['note', ['**A quick test:** say the two long words in its place. Does “it is” or “it has” fit? Then write **it’s**. If not, write **its**.', 'The words that already mean belonging never have an apostrophe: **his, hers, its, ours, yours, theirs, whose**.']],
            ['h', 'No apostrophe for a plain plural'],
            ['table', ['Not this', 'But this', 'Why'], [5, 5, 7], PLAIN.map(([wrong, right], at) => [wrong, right, ['There are several, and nothing belongs to them.', 'Ten years together take only an s.', 'This is the whole family: add only an s.', 'The one exception: a small letter on its own. Without the mark, it looks like another word.'][at]]), { bold: false }],
            ['small', 'French uses the apostrophe when a vowel drops out before another vowel or a silent h: **l’école, j’ai, l’hiver**. It never shows an owner: “Maya’s book” is **le livre de Maya**. Spanish spelling today has no apostrophe: **el libro de Maya**.'],
          ],
          one: ['A little mark, high up',
            ['p', 'Go over the dotted marks with a pencil. Start with the dot, then make the tail.'],
            ['table', null, [3, 11], [['**an apostrophe**', trace('apostrophe', 18)], ['**a comma**', trace('comma', 18)]], { size: 1.15 }],
            ['small', 'They look alike. The comma sits on the line. The apostrophe floats up high.'],
            ['h', 'Two words make one short word'],
            ['p', 'Read the two words. Read the short word. Then write the short word.'],
            ['table', ['Two words', 'One short word', 'Write it'], [4, 4, 6], FIRST.map(([long, short]) => [long, short, '']), { size: 1.35 }],
            ['h', 'Whose is it?'],
            ['p', 'Read it, or listen to it. Write the owner.'],
            ['table', ['Read it', 'Whose is it?'], [7, 6], WHOSE.map(words => [words, '']), { size: 1.35 }],
          ],
          two: ['Short forms and owners',
            ['h', 'A. Write the short form'],
            ['table', ['Long form', 'Its short form', 'Long form', 'Its short form'], [3, 4, 3, 4], LONG.map(([one, , three]) => [one, '', three, '']), { bold: false, size: 1.15 }],
            ['h', 'B. Which two words are hiding in the bold word?'], ['steps', OPEN.map(([words]) => words + ' {40}')],
            ['h', 'C. Say it with an apostrophe'],
            ['table', ['The long way', 'With an apostrophe'], [1, 1], OWNED.map(([words]) => [words, '']), { bold: false, size: 1.15 }],
            ['page'],
            ['h', 'D. Choose the right word'], ['steps', PICK.map(([words]) => words)],
            ['h', 'E. Write your own sentences'],
            ['lines', 2, 'With “don’t”:'], ['lines', 2, 'About something that belongs to a friend:'],
          ],
          four: ['Same sound, other word',
            ['h', 'A. Say the long form in your head. Then choose'], ['steps', SOUND.map(([words]) => words)],
            ['h', 'B. How many owners are there: one, or more than one?'],
            ['table', ['Read it', 'How many owners?'], [1, 1], MANY.map(words => [words, '']), { bold: false }],
            ['h', 'C. The sign at the farm'], ['p', SIGN],
            ['lines', 4, 'Nine words need repair: some need an apostrophe, some have one too many. Write the sign correctly.'],
            ['h', 'D. Names that end in s'],
            ['table', ['The long way', 'With an apostrophe'], [1, 1], NAMES.map(([words]) => [words, '']), { bold: false }],
            ['h', 'E. Look back: which mark ends the sentence?'], ['steps', BACK.map(([words]) => words)],
          ],
          seven: ['The apostrophe in good order',
            ['h', 'A. Each sentence has one mistake. Write it correctly'],
            ...FAULTS.map(([words], at) => ['lines', 1, `${at + 1}. ${words}`]),
            ['h', 'B. One word, three forms'],
            ['table', ['Just one', 'Several', 'Belonging to one', 'Belonging to several'], [3, 4, 5, 5], FORMS.map(([word]) => [word, '', '', ''])],
            ['page'],
            ['h', 'C. How many sisters, and how many friends?'], ...TICKETS.map(words => ['fields', 1, [words]]),
            ['h', 'D. From friendly to formal'], ['p', LOOSE],
            ['lines', 2, 'Write the sentence for a lab report, without short forms.'],
            ['h', 'E. Names on the map'],
            ['p', 'The names of places follow their own rules. In Canada there is **St. John’s** in Newfoundland and Labrador, **Saint John** in New Brunswick and **St. Catharines** in Ontario.'],
            ['lines', 3, 'A friend wants to add an apostrophe to St. Catharines, “because there is an s”. What do you answer?'],
          ],
          answers: ['Answers: the apostrophe',
            ['h', 'Grade 1'],
            ['p', 'The owners are:'], ['p', FIRST_DONE[0]],
            ['h', 'Grades 2 and 3'],
            ['table', ['Exercise', 'Answers'], [2, 14], [
              ['A', TWO_DONE[0]],
              ['B', join(OPEN.map(([, right]) => right))],
              ['C', join(OWNED.map(([, right]) => right))],
              ['D', join(PICK.map(([, right]) => right))],
            ]],
            ['h', 'Grades 4 to 6'],
            ['table', ['Exercise', 'Answers'], [2, 14], [
              ['A', join(SOUND.map(([, right]) => right))],
              ['B', 'One, more than one, one, more than one, more than one'],
              ['C', SIGN_DONE],
              ['D', [NAMES.map(([, first]) => first).join(', '), 'These are right too:', NAMES.map(([, , second]) => second).join(', ')]],
              ['E', join(BACK.map(([, right]) => `**${right}**`))],
            ]],
            ['small', 'In C, “Nguyens’” has its mark after the s, because the farm belongs to the whole family.'],
            ['page'],
            ['h', 'Grades 7 to 12'],
            ['p', 'A. The corrected sentences:'], ['steps', FAULTS.map(([, right]) => right)],
            ['p', 'B. The forms:'],
            ['table', ['Just one', 'Several', 'Belonging to one', 'Belonging to several'], [3, 4, 5, 5], FORMS],
            ['table', ['Exercise', 'Answers'], [2, 14], [
              ['C', ['**1** One sister, one friend.', '**2** One sister, several friends.', '**3** Several sisters, several friends.']],
              ['D', FORMAL],
              ['E', 'For example: a place keeps its official name, the way it stands on the map. The name of the city is written without an apostrophe, so we leave it like that.'],
            ]],
          ],
        };
      });
