    // Punctuation, step 11: marks that we no longer use, from the dots of Alexandria to the comma with a dash, grades 4 to 12 (Dave, 27 December 2026: "fun, but still effective and good examples").
    // Written in our own words; the facts were compared with Wikipedia (Punctuation, Irony punctuation, Diple, Pilcrow), Unicode papers on medieval marks, worldwidewords.org and onwords.substack.com/p/isidore.
    REF11.make(1175, 'punct-gone', 'Punctuation 11: marks we no longer use',
      'Writing without spaces, dots at three heights, the marks of medieval scribes and old printers: what they told the reader, practice for grades 4 to 12, a page to read like a medieval reader, and answers.',
      { group: 'punct', tags: 'class', grades: '46 79 1012', web: true },
      [['lesson', 'Instruction sheet'], ['four', 'Practice: grades 4 to 6'], ['seven', 'Practice: grades 7 to 12'], ['play', 'Just for fun'], ['answers', 'Answers']],
      [],
      K => {
        const { en, sign, mark, trace } = PUNCT;
        // i18n-skip-start
        const OWL = en(['THEOWLSAWUSBEFOREWESAWTHEOWL', 'The owl saw us before we saw the owl.']);
        const TIED = [['MYDOGATETHELASTPANCAKE', 'My dog ate the last pancake.'], ['WEFOUNDAFOSSILBYTHERIVER', 'We found a fossil by the river.'], ['CANYOUHEARTHELOONONTHELAKE', 'Can you hear the loon on the lake?'], ['WAITFORMEILOSTMYBOOT', 'Wait for me! I lost my boot.']].map(en);
        const ICE = [['When the ice on the river broke', 'dotlow'], ['in the last week of April', 'dotmid'], ['the whole village came to the bridge', 'dottop'], ['Old Mr. Tran rang a bell', 'dotlow'], ['the children shouted', 'dotmid'], ['and the river ran free to the sea', 'dottop']].map(([words, dot]) => [en(words), dot]);
        const SOUP = [['If you are hungry', 'dotmid'], ['there is soup on the stove', 'dotlow'], ['bread in the basket', 'dotlow'], ['and a pie for later', 'dottop']].map(([words, dot]) => [en(words), dot]);
        const FOG = [['The fog came down', 'virgule'], ['it hid the harbour', 'virgule'], ['and nobody could see the boats', 'versus'], ['When it lifted', 'elevatus'], ['a whale lay between them', 'punctus']].map(([words, name]) => [en(words), name]);
        const FOG_DONE = en('The fog came down, it hid the harbour, and nobody could see the boats. When it lifted, a whale lay between them.');
        const ASKED = [['What time does the museum close', 1], ['How should I know', 0], ['Who left the gate open', 1], ['Do I look like a taxi', 0], ['Where do you keep the glue', 1], ['Who doesn’t like a day off', 0]].map(([words, real]) => [en(words), real]);
        const DASHED = [['The lamp went out,— we sat in the dark.', 'The lamp went out; we sat in the dark.'], ['She had one wish,— a quiet room.', 'She had one wish\u2060: a quiet room.'], ['My uncle,— a patient man,— waited an hour.', 'My uncle, a patient man, waited an hour.']].map(en);
        const NOWHERE = en(['THETREASUREISNOWHERE', 'The treasure is nowhere.', 'The treasure is now here.']);
        const CAT = [['THEMONKHADACAT', 'virgule'], ['ANDTHECATHADAPLAN', 'versus'], ['ATNIGHT', 'virgule'], ['WHENTHEINKWASWET', 'elevatus'], ['SHEWALKEDACROSSTHEPAGE', 'punctus'], ['WHOCANBEANGRYWITHACAT', 'percontation'], ['HEDREWACIRCLEAROUNDEACHPAW', 'elevatus'], ['ANDWROTEHERNAMEBESIDEIT', 'punctus']].map(([words, name]) => [en(words), name]);
        const CAT_DONE = en('The monk had a cat, and the cat had a plan. At night, when the ink was wet, she walked across the page. Who can be angry with a cat? He drew a circle around each paw and wrote her name beside it.');
        const SAY = { rain: en(['When the rain stopped', 'we went home']), done: en('We went home'), tea: en(['She poured the tea', 'and sat down']), part: en('Of bees and honey'), quote: en('Know yourself'), pizza: en('Who doesn’t like pizza'), box: en('He opened the box,— it was empty.') };
        const room = tall => ({ tall, pic: () => '', web: { svg: '<svg viewBox="0 0 100 100" aria-hidden="true"></svg>', tall } }), order = [3.1, 5, 4.5, 6.2], calm = { bold: false }, big = 14;
        // i18n-skip-end
        const NAME = { punctus: '**punctus**', elevatus: '**punctus elevatus**', versus: '**punctus versus**', virgule: '**virgula suspensiva**', capitulum: '**capitulum**', diple: '**diple**', percontation: '**percontation mark**' };
        const HEAD = ['The mark', 'What it told the reader', 'For example', 'What became of it'], one = name => [mark(name, big), NAME[name]];
        const WAIT = { dotlow: 'Count to 1', dotmid: 'Count to 2', dottop: 'Count to 3' };
        return {
          lesson: ['Marks that we no longer use',
            ['note', ['**Almost nobody will recognize these marks, and that includes most teachers.** Use them for fun, in art and to understand old books.', 'In schoolwork, use the everyday marks. If you want to show an old one, explain it the first time.']],
            ['h', 'At first: no marks, and often no spaces'],
            ['p', 'In ancient Greece and Rome, many texts were one long row of capital letters. Readers practised first. Then they read aloud, and their voices made the pauses.'],
            ['table', null, [1, 1], [OWL], calm],
            ['p', 'From the 600s on, monks in Ireland began to leave clear spaces between Latin words. Latin was a foreign language to them, and the spaces helped them to read it. The idea took centuries to spread across Europe.'],
            ['h', 'Three dots at three heights'],
            ['p', 'About 200 BC, Aristophanes of Byzantium was the head of the great library of Alexandria. He used dots at different heights to show where to breathe. About 800 years later, Isidore of Seville described the dots in his big book of knowledge like this:'],
            ['table', ['The dot', 'Its name', 'What the reader did'], [2.4, 5, 9], [
              [mark('dotlow', big), '**comma:** a small piece', 'The dot is low, at the foot of the letter. Take a short breath: the thought has only begun.'],
              [mark('dotmid', big), '**colon:** a larger piece', 'The dot is in the middle. Take a longer breath: you have understood something, but more will come.'],
              [mark('dottop', big), '**period:** the whole way around', 'The dot is high, at the top of the letter. Stop: the thought is complete.'],
            ], calm],
            ['small', 'At first, the three names meant the pieces of a sentence. Later they moved to the marks. Books do not agree about the oldest dots: some say that Aristophanes put the shortest pause in the middle and the longer one at the foot. All agree that the high dot was the end.'],
            ['page'],
            ['h', 'Marks of the medieval scribes'],
            ['table', HEAD, order, [
              [one('punctus'), 'Pause here. It could be a short pause or a full stop. The reader had to feel which one.', [SAY.done, mark('punctus', 6)], 'It is still with us: it is our period.'],
              [one('elevatus'), 'Pause, but keep your voice up. The sentence is not finished.', [SAY.rain[0], mark('elevatus', 7), SAY.rain[1]], 'Its name means “raised point”. A comma, a semicolon or a colon does its job today.'],
              [one('versus'), 'Stop. The sentence is finished.', [SAY.done, mark('versus', 7)], 'It looked like a small 7 over a dot. In the 1100s, the plain dot took over its job.'],
              [one('virgule'), 'Take a short breath.', [SAY.tea[0], mark('virgule', 7), SAY.tea[1]], 'The small comma of the printers took its place. In French, the comma is still called “virgule”.'],
              [one('capitulum'), 'A new part begins here. It was often painted in red.', [mark('capitulum', 7), SAY.part], 'Later it got a second line and a filled curve. So it turned into the pilcrow, the paragraph sign.'],
              [one('diple'), 'Look here! It stood in the margin beside important lines or words from another book.', [mark('diple', 7), SAY.quote], 'Quotation marks grew out of it.'],
            ], calm],
            ['h', 'Marks of the old printers'],
            ['table', HEAD, order, [
              [one('percontation'), 'This question does not wait for an answer.', [SAY.pizza, mark('percontation', 8)], 'It appeared in the 1580s in books by Henry Denham, a printer in London. It was gone again in the 1600s. Now an ordinary question mark ends such questions.'],
              [[sign(K, ',—', 11), '**comma with a dash**'], 'Make a pause that is longer than a comma.', SAY.box, 'It was common in books of the 1700s and 1800s. Today we choose: a comma, a semicolon, a colon or a dash.'],
            ], calm],
            ['h', 'Why did they disappear?'],
            ['dots', ['**Printing:** from about 1450, every mark had to be made in metal. Printers kept a small set that all their readers knew.', '**Silent reading:** the old marks told a voice when to breathe. When more people read without a sound, marks began to show how a sentence is built.', '**Habit:** a mark lives only as long as enough people use it and understand it.']],
            ['small', 'The words are older than the marks. In English, French and Spanish, the names of the comma and the period go back to Greek or Latin: the Spanish word **coma** comes from the Greek word for a small piece, and **punto** and **point** come from the Latin word for a dot.'],
          ],
          four: ['Read like a Greek, write like a scribe',
            ['h', 'A. Cut the words apart'],
            ['p', 'Draw a line between the words. Then write each sentence the way we write it today.'],
            ...TIED.map(([words], at) => ['lines', 1, `${at + 1}. ${words}`]),
            ['h', 'B. Breathe with the dots'],
            ['p', 'Read the story aloud to a partner. Look at the dot after each piece and wait as long as it says.'],
            ['table', ['Read aloud', 'The dot', 'How long to wait'], [10, 3, 4], ICE.map(([words, dot]) => [words, mark(dot, 9), WAIT[dot]]), calm],
            ['p', 'Now read it again without any pauses. What is lost?'],
            ['page'],
            ['h', 'C. Set the dots yourself'],
            ['p', 'Draw a dot after each piece: low, in the middle or high. Then let a partner read it aloud. Do you hear what you wanted?'],
            ['table', ['Read aloud', 'Your dot'], [10, 4], SOUP.map(([words]) => [words, '']), { bold: false, size: 1.4 }],
            ['h', 'D. Draw the old marks'],
            ['p', 'Go over the pale signs. Then draw one of your own. Say what the mark tells the reader.'],
            ['table', null, [4, 9, 4], ['elevatus', 'versus', 'capitulum', 'percontation'].map(name => [NAME[name], trace(name, 22, 3), room(22)])],
          ],
          seven: ['Old marks, new marks',
            ['h', 'A. From the Middle Ages to today'],
            ['p', 'Read this aloud with the medieval marks. Then write it with the marks of today.'],
            ['table', null, [10, 2], FOG.map(([words, name]) => [words, mark(name, 9)]), calm],
            ['lines', 3],
            ['h', 'B. Does the question wait for an answer?'],
            ['p', 'Write an ordinary question mark if somebody wants an answer. If not, draw the percontation mark, which looks to the other side.'],
            ['table', ['Question', 'Its mark'], [10, 3], ASKED.map(([words]) => [words, '']), { bold: false, size: 1.25 }],
            ['page'],
            ['h', 'C. Take the old dash away'],
            ['p', 'These sentences have the comma with a dash of the 1800s. Write them with one mark of today.'],
            ...DASHED.map(([words], at) => ['lines', 1, `${at + 1}. ${words}`]),
            ['h', 'D. Good news or bad news?'],
            ['p', 'Without spaces, this line can mean two opposite things. Find both.'],
            ['p', NOWHERE[0]], ['lines', 2],
            ['h', 'E. Think about it'],
            ['lines', 4, 'Old marks told readers when to breathe. Modern marks also show how a sentence is built. Find a sentence in a book where you pause without a comma, or where there is a comma without a pause. Explain it.'],
            ['lines', 3, 'Which old mark would you bring back? What could it do that our marks cannot do?'],
          ],
          play: ['Just for fun',
            ['h', 'A. Read this page like a medieval reader'],
            ['p', 'A scribe has left you a story. There are no spaces. Read it aloud, obey the marks, and then write it the way we write today.'],
            ['table', null, [1.4, 10, 2.2], CAT.map(([words, name], at) => [at ? '' : mark('capitulum', 9), words, mark(name, 9)]), { bold: false, size: 1.25 }],
            ['lines', 5],
            ['small', 'Scribes really had such problems. In one book of the 1400s, you can still see the inky paws of a cat that walked over the open pages.'],
            ['page'],
            ['h', 'B. The reading choir'],
            ['steps', ['Make groups of three or four. Each group takes the same short text without any marks.', 'Each group puts its own old marks into the text.', 'Read your version aloud. Everybody in the group must breathe at the same marks.', 'The class compares: Which text sounds calm? Which one sounds worried? Which one makes people laugh?']],
            ['h', 'C. A secret note'],
            ['lines', 3, 'Write a note to a friend in capital letters and without spaces. Use at least three old marks. Swap notes and decode.'],
            ['h', 'D. Make a page for a museum'],
            ['p', 'Write a few lines about your day as a scribe would have done. Start with a red sign for a new part, paint a large first letter and put a mark in the margin beside the best line.'],
            ['table', null, [1], [[room(88)]]],
          ],
          answers: ['Answers: marks we no longer use',
            ['h', 'Grades 4 to 6'],
            ['p', '**A. The words apart**'], ['steps', TIED.map(([, words]) => words)],
            ['small', 'In sentence 4, a period after the first part is right too.'],
            ['p', '**B.** Without pauses, the listener cannot hear which words belong together or where a thought ends.'],
            ['p', '**C. The dots:** for example like this. A longer or a shorter pause can be right too, but the last dot must be high.'],
            ['table', null, [10, 2], SOUP.map(([words, dot]) => [words, mark(dot, 7)]), calm],
            ['page'],
            ['h', 'Grades 7 to 12'],
            ['p', '**A. With the marks of today**'], ['p', FOG_DONE],
            ['small', 'Other marks are right too, for example a semicolon after the first piece.'],
            ['p', '**B. Does it wait for an answer?**'],
            ['table', null, [8, 2, 8, 2], [0, 1, 2].map(at => [at, at + 3].flatMap(which => [ASKED[which][0], mark(ASKED[which][1] ? 'ask' : 'percontation', 7)])), calm],
            ['small', 'It depends on the situation. If you can explain when somebody would really want an answer, the ordinary mark is right.'],
            ['p', '**C. With one mark of today**'], ['steps', DASHED.map(([, words]) => words)],
            ['small', 'A dash alone is right in all three. In sentence 1, a period is right too.'],
            ['p', '**D. Two meanings**'], ['dots', NOWHERE.slice(1)],
            ['p', '**E.** For example: many readers pause after a long subject, but no comma may stand there. And in a date or an address there are commas, but nobody takes a breath.'],
            ['h', 'Just for fun'],
            ['p', '**A. The story**'], ['p', CAT_DONE],
          ],
        };
      });
