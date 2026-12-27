    // Punctuation, step 7: the hyphen, the en dash and the em dash, from grade 2 to grade 12 (Dave, 27 December 2026).
    // Our own words and examples; compared with our-languages.canada.ca (Writing Tips Plus, hyphens), the style guides of Simon Fraser, Queen's and Saint Mary's universities, support.microsoft.com (the keys) and rae.es (Spanish).
    REF11.make(1171, 'punct-dashes', 'Punctuation 7: hyphen and dashes',
      'The short line that joins and the longer lines that stretch or break, from grade 2 to grade 12: an instruction sheet, practice for four age groups and answers. With words that change their meaning, and how to type each line.',
      { group: 'punct', tags: 'class', grades: 'K3 46 79 1012', web: true },
      [['lesson', 'Instruction sheet'], ['two', 'Practice: grades 2 and 3'], ['four', 'Practice: grades 4 to 6'], ['seven', 'Practice: grades 7 to 9'], ['ten', 'Practice: grades 10 to 12'], ['answers', 'Answers']],
      [],
      K => {
        const { sign } = PUNCT;
        // a word joiner in front of a colon and after a dollar sign: French pages would write « : » and « 4 $ » in the English examples too
        const en = words => (Array.isArray(words) ? words.map(en) : PUNCT.en(words).replace(/:/g, '\u2060:').replace(/\$(?=\d)/g, '$$\u2060'));
        // i18n-skip-start
        const TWIN = [['re-sign', 'resign'], ['re-cover', 'recover'], ['re-form', 'reform']].map(en);
        const COINS = en(['twenty one-dollar coins', 'twenty-one dollar coins']);
        const NUMBERS = [['21', 'twenty-one'], ['34', 'thirty-four'], ['48', 'forty-eight'], ['56', 'fifty-six'], ['99', 'ninety-nine']].map(en);
        const MODEL = en(['a stool with three legs', 'a three-legged stool']);
        const MONSTER = [['a monster with one eye', 'a one-eyed monster'], ['a dog with long ears', 'a long-eared dog'], ['a bird with a red head', 'a red-headed bird'], ['a boat with a flat bottom', 'a flat-bottomed boat']].map(en);
        const AGES = [['My sister is seven years old. She is a {46} girl.', 'seven-year-old'], ['Our walk took ten minutes. It was a {40} walk.', 'ten-minute'], ['The box holds twelve eggs. It is a {40} box.', 'twelve-egg'], ['Our trip lasted three days. It was a {40} trip.', 'three-day'], ['The baby is two weeks old. It is a {46} baby.', 'two-week-old']].map(en);
        const BEAST = en('My monster is a green-nosed, six-footed, cookie-eating giant.');
        const JOIN = [['a well{7}known song', '-'], ['The song is well{7}known.', ''], ['a freshly{7}baked pie', ''], ['sixty{7}four stairs', '-'], ['a two{7}hour hike', '-'], ['The hike took two{7}hours.', '']].map(([words, mark]) => [en(words), mark]);
        const RANGE = [['pages 5 to 11', 'pages 5–11'], ['the years 2015 to 2020', '2015–2020'], ['open Monday to Thursday', 'open Monday–Thursday'], ['a score of 6 to 3', '6–3']].map(en);
        const BREAK = [['The door opened{10}nobody was there.', 'The door opened—nobody was there.'], ['My brother{10}he is only four{10}built the snow fort.', 'My brother—he is only four—built the snow fort.'], ['I have only one word for this pie{10}more!', 'I have only one word for this pie—more!']].map(en);
        const SURPRISE = en(['I lifted the lid of the pot—', 'We climbed for two hours, and at the top—']), SURPRISE_DONE = en(['I lifted the lid of the pot—a frog looked back at me.', 'We climbed for two hours, and at the top—a parking lot.']);
        const FISH = en(['a fish eating bird', 'a fish-eating bird']);
        const BACK = ['meet me at 4 30 said Zaras ten year old cousin', '“Meet me at 4:30,” said Zara’s ten-year-old cousin.'].map(en);
        const FAULTS = [['We hired a highly-trained guide.', 'We hired a highly trained guide.'], ['The store is open from 9–5.', 'The store is open from 9 to 5.'], ['She wrote a ten page story.', 'She wrote a ten-page story.'], ['The captain re-signed in March and left the team.', 'The captain resigned in March and left the team.'], ['My cousin-who hates heights-went first.', 'My cousin—who hates heights—went first.'], ['A hundred year old oak shades the yard.', 'A hundred-year-old oak shades the yard.']].map(en);
        const UNCLE = en(['My uncle, a retired pilot, made the soup.', 'My uncle (a retired pilot) made the soup.', 'My uncle—a retired pilot—made the soup.']);
        const STORM = en('The storm—it started at noon—took out the power—for two whole days—so we cooked on the wood stove—and played cards by candlelight—it was the best weekend of the year.');
        const STORM_DONE = en('The storm started at noon and took out the power for two whole days. We cooked on the wood stove and played cards by candlelight—it was the best weekend of the year.');
        const HANG = [['two-week and three-week courses', 'two- and three-week courses'], ['left-handed and right-handed players', 'left- and right-handed players'], ['short-term and long-term plans', 'short- and long-term plans']].map(en), HUNG = en('first- and second-year students');
        const TWO_WAYS = en(['a heavy metal detector', 'more qualified teachers', 'an old furniture dealer']);
        const SAMPLE = en(['The sample—tiny as it was—gave a clear result.', 'The sample, although small, gave a clear result.']);
        const ALL = en('The 1998–2004 records—a box of hand-painted cards—tell the story of the town.');
        const TOP = en(['a two-headed dragon', 'pages 12–18', 'It moved—the stone moved!']);
        const HYPHEN = en(['a well-known singer, a five-minute walk', 'a ten-year-old goat, two six-year-olds', 'forty-two, two-thirds', 'self-control, my ex-coach, mid-July', 'The singer is well known.', 'a freshly painted fence']);
        const STRETCH = en(['ages 9–12, 2019–2023, Monday–Friday', 'the Halifax–Moncton bus, the parent–teacher meeting', 'We won 4–2.', 'from 9 to 5']);
        const BREAKS = en(['I opened the box—it was empty.', 'My aunt—the one with the tractor—is coming.', '“Wait, I only wanted to—”', 'Mud, rain, a broken tent—we loved it all.']);
        // i18n-skip-end
        return {
          lesson: ['Hyphen, en dash and em dash',
            ['p', 'Three lines, three lengths, three jobs. The hyphen joins. The en dash stretches from one thing to another. The em dash breaks in.'],
            ['table', ['Mark', 'Its name', 'Its job', 'For example'], [3, 4, 5, 6], [
              [sign(K, '-', 13), '**hyphen**', 'It joins words, or parts of a word.', TOP[0]],
              [sign(K, '–', 13), ['**en dash**', 'about as wide as an N'], 'It means “to”.', TOP[1]],
              [sign(K, '—', 13), ['**em dash**', 'about as wide as an M'], 'It marks a break or a surprise.', TOP[2]],
            ], { bold: false }],
            ['h', 'The hyphen'],
            ['table', ['When', 'For example'], [1, 1], [
              ['Two or more words work as one **before** a noun', HYPHEN[0]],
              ['Ages before a noun, or used as a noun', HYPHEN[1]],
              ['Numbers from 21 to 99, and fractions in words', HYPHEN[2]],
              ['After **self-** and **ex-**, and before a capital letter', HYPHEN[3]],
              ['**No hyphen** when the same words come after the noun', HYPHEN[4]],
              ['**No hyphen** after a word that ends in **-ly** and tells how', HYPHEN[5]],
            ], { bold: false }],
            ['small', 'Many words begin with a hyphen and lose it as the years go by. When you are not sure, look the word up in a Canadian dictionary.'],
            ['page'],
            ['h', 'Why it matters: one little line, another meaning'],
            ['table', ['With a hyphen', 'It means', 'Without it', 'It means'], [3, 5, 3, 5], TWIN.map(([mark, none], at) => [mark, ['to sign again', 'to put a new cover on', 'to form again, such as a circle'][at], `**${none}**`, ['to give up a job', 'to get well again', 'to make a rule or a system better'][at]])],
            ['table', null, [1, 1], COINS.map((words, at) => [words, ['Twenty coins of one dollar: you have 20 dollars.', 'You have 21 dollars.'][at]]), { bold: false }],
            ['h', 'The en dash'],
            ['table', ['When', 'For example'], [1, 1], [
              ['From one number, date or day to another', STRETCH[0]],
              ['Between two ends of a trip, or two sides', STRETCH[1]],
              ['In a score', STRETCH[2]],
              ['After the word **from**, write **to**, not a dash', STRETCH[3]],
            ], { bold: false }],
            ['small', 'Many newspapers and websites use a simple hyphen for all of these. That is a choice, not a mistake.'],
            ['h', 'The em dash'],
            ['table', ['When', 'For example'], [1, 1], [
              ['A surprise or a sudden turn at the end', BREAKS[0]],
              ['An extra thought in the middle: one dash on each side', BREAKS[1]],
              ['Speech that is cut off', BREAKS[2]],
              ['After a list, to sum it up', BREAKS[3]],
            ], { bold: false }],
            ['note', ['**With or without spaces?** Most guides for books leave no space around an em dash. Some newspapers and universities put one on each side, and many British books use an en dash with spaces instead. Choose one way and keep to it.', '**Not too many.** A dash speaks up. One dash, or one pair, is plenty for a paragraph. A comma is calmer, and brackets are quieter.']],
            ['h', 'How to type them'],
            ['table', ['Where', 'En dash', 'Em dash'], [6, 5, 5], [
              ['Windows 11', 'Windows key and hyphen', 'Windows key, Shift and hyphen'],
              ['Windows with a number pad', 'Hold Alt and type 0150', 'Hold Alt and type 0151'],
              ['Mac', 'Option and hyphen', 'Option, Shift and hyphen'],
              ['Phone or tablet', 'Hold the hyphen key, then choose', 'Hold the hyphen key, then choose'],
            ]],
            ['small', 'On older versions of Windows 11, the first way may not work yet. Many writing programs also turn two hyphens between two words into an em dash.'],
            ['small', 'French also writes **vingt-deux** with a hyphen, and it joins a verb and its pronoun in a question: **viens-tu?** French and Spanish put a simple hyphen between years: **2019-2023**. Both use the long dash for the words of a speaker in a story.'],
          ],
          two: ['The little line that joins',
            ['p', 'A hyphen is a short line. It holds two words together, like a hand in a hand.'],
            ['h', 'A. Write the number in words'],
            ['p', 'From 21 to 99, there is a hyphen in the middle.'],
            ['table', ['The number', 'In words'], [3, 10], NUMBERS.map(([number]) => [number, '']), { size: 1.15 }],
            ['h', 'B. Say it in a shorter way'],
            ['p', 'Look at the first one. Then write the others in the same way.'],
            ['table', ['The long way', 'With a hyphen'], [1, 1], [MODEL], { bold: false, size: 1.15 }],
            ['table', null, [1, 1], MONSTER.map(([words]) => [words, '']), { bold: false, size: 1.15 }],
            ['page'],
            ['h', 'C. Join the words'], ['steps', AGES.map(([words]) => words)],
            ['h', 'D. Make a monster'],
            ['lines', 4, 'What does your monster look like, and what does it eat? Use three words with a hyphen. Then draw it under your words.'],
          ],
          four: ['Join, stretch or break?',
            ['h', 'A. Is a hyphen missing? Write it in the gap, or leave the gap empty'], ['steps', JOIN.map(([words]) => words)],
            ['h', 'B. Write it shorter, with an en dash'],
            ['table', ['In words', 'With an en dash'], [1, 1], RANGE.map(([words]) => [words, '']), { bold: false }],
            ['h', 'C. Draw a long dash in each gap. Then read the sentence out loud'], ['steps', BREAK.map(([words]) => words)],
            ['h', 'D. Finish with a surprise'], ...SURPRISE.map(words => ['fields', 1, [words]]),
            ['h', 'E. Who eats whom?'], ...FISH.map(words => ['fields', 1, [words]]),
            ['h', 'F. Look back: add the capital letter and all the missing marks'], ['lines', 1, BACK[0]],
          ],
          seven: ['The right line at the right time',
            ['h', 'A. Each sentence has one mistake. Write it correctly'],
            ...FAULTS.map(([words], at) => ['lines', 1, `${at + 1}. ${words}`]),
            ['h', 'B. The same words, three voices'],
            ['p', 'Read each sentence out loud. How important does the pilot sound?'], ...UNCLE.map(words => ['lines', 1, words]),
            ['page'],
            ['h', 'C. Too many dashes'], ['p', STORM],
            ['lines', 4, 'Rewrite this with one dash or one pair at most.'],
            ['h', 'D. On your own keyboard'],
            ['fields', 1, ['The device or program I use:', 'How I type an en dash:', 'How I type an em dash:']],
          ],
          ten: ['Precise and well measured',
            ['h', 'A. The hyphen that waits'],
            ['p', 'When two joined words end in the same way, the first one can leave its ending out. Its hyphen stays and waits:'], ['p', HUNG],
            ['table', ['The long way', 'The short way'], [1, 1], HANG.map(([words]) => [words, '']), { bold: false }],
            ['h', 'B. Two meanings'],
            ['p', 'Without a hyphen, each of these can be read in two ways. Explain both. Then show how to make the meaning clear.'], ...TWO_WAYS.map((words, at) => ['lines', 2, `${at + 1}. ${words}`]),
            ['page'],
            ['h', 'C. Which one belongs in a lab report?'], ['steps', SAMPLE],
            ['lines', 3, 'Choose one and give your reasons.'],
            ['h', 'D. All three lines'],
            ['lines', 6, 'Write a short text about the history of a place, real or made up. Use a hyphen, an en dash and an em dash, each for its own job.'],
          ],
          answers: ['Answers: hyphen and dashes',
            ['h', 'Grades 2 and 3'],
            ['table', ['Exercise', 'Answers'], [2, 14], [
              ['A', NUMBERS.map(([, right]) => right).join(', ')],
              ['B', MONSTER.map(([, right]) => right).join(', ')],
              ['C', AGES.map(([, right]) => right).join(', ')],
              ['D', ['For example:', BEAST]],
            ]],
            ['h', 'Grades 4 to 6'],
            ['table', ['Exercise', 'Answers'], [2, 14], [
              ['A', ['A hyphen in 1, 4 and 5.', 'No hyphen in 2 and 6, because no noun follows. No hyphen in 3, because of the ending -ly.']],
              ['B', RANGE.map(([, right]) => right).join(', ')],
              ['C', BREAK.map(([, right]) => right)],
              ['D', ['For example:', ...SURPRISE_DONE]],
              ['E', ['**1** A fish is eating a bird!', '**2** A bird that eats fish.']],
              ['F', BACK[1]],
            ]],
            ['page'],
            ['h', 'Grades 7 to 9'],
            ['p', 'A. The corrected sentences:'], ['steps', FAULTS.map(([, right]) => right)],
            ['table', ['Exercise', 'Answers'], [2, 14], [
              ['B', 'For example: with commas, it is a normal piece of information. In brackets, it is a quiet note that you could skip. Between dashes, it stands out, as if his old job mattered for the soup.'],
              ['C', ['For example:', STORM_DONE]],
            ]],
            ['h', 'Grades 10 to 12'],
            ['table', ['Exercise', 'Answers'], [2, 14], [
              ['A', HANG.map(([, right]) => right).join(', ')],
              ['B', ['**1** A device that finds heavy metals, or a metal detector that weighs a lot. For the first meaning, join “heavy-metal”.', '**2** Teachers with better training, or a larger number of trained teachers. For the first meaning, join “more-qualified”, or write “better qualified”. For the second, write “more teachers who are qualified”.', '**3** A person who sells old furniture, or a furniture dealer who is old. For the first meaning, join “old-furniture”.']],
              ['C', 'The second one. A report needs a calm voice, and commas do not call for attention. In a story or a speech, the first one is livelier.'],
              ['D', ['For example:', ALL]],
            ]],
          ],
        };
      });
