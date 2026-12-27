    // Punctuation, step 9: what the marks do to the voice when we read aloud or speak (Dave, 27 December 2026: "how it affects our voices etc.", "pauses, drops, increases in volume, etc.").
    // The voice of each mark is a habit, not a law: the sheet says so. Compared with ordinary descriptions of English intonation (statements and wh-questions usually fall, yes-or-no questions usually rise).
    REF11.make(1173, 'punct-voice', 'Punctuation 9: marks and your voice',
      'How punctuation sounds: pauses, a voice that drops or rises, louder and softer, faster and slower. A key with simple signs, echo reading for the youngest, marked lines to read aloud, scripts, a speech and a listening sheet. For kindergarten to grade 12.',
      { group: 'punct', tags: 'class', grades: 'K3 46 79 1012', web: true },
      [['lesson', 'Instruction sheet: what each mark sounds like'], ['key', 'Voice signs, to keep on the desk'], ['first', 'Practice: kindergarten and grade 1'], ['two', 'Practice: grades 2 and 3'], ['four', 'Practice: grades 4 to 6'], ['seven', 'Practice: grades 7 to 12'], ['listen', 'Listening sheet for a partner'], ['answers', 'Answers and notes']],
      [],
      K => {
        const { en, mark, sign, voice } = PUNCT, say = (words, size) => voice(K, words, 172, size || 6);
        // i18n-skip-start
        const NAME = en(['Oh.', 'Oh?', 'Oh!', 'Oh …']);
        const ECHO = ['The~ bear is asleep.~d', 'Is the bear asleep?~u', 'The bear is awake!~l', 'Shh,~sp the bear is asleep.~sd'];
        const TWO = ['We have rice,~p beans~p and corn.~d', 'Where~x is the key?~d', 'Do you have the key?~u', 'Stop!~lP The paint is wet!~l', 'Omar,~p can you help me?~u', 'Be very~w quiet.~sd'];
        const PLAIN = en(['We saw a fox, two owls and a deer.', 'Are you ready?', 'When are we leaving?', 'Look at that!', 'Lina, your shoe is untied.']);
        const PLAIN_DONE = ['We saw a fox,~p two owls~p and a deer.~d', 'Are you ready?~u', 'When~x are we leaving?~d', 'Look~x at that!~l', 'Lina,~p your shoe is untied.~d'];
        const STRESS = [['I~x did not take your bike.', 'Somebody else took it.'], ['I did not take~x your bike.', 'I only borrowed it, or moved it.'], ['I did not take your~x bike.', 'I took another person’s bike.'], ['I did not take your bike.~x', 'I took something else of yours.']];
        const STAGE = [['ADA', 'Did you hear that?~u'], ['BEN', 'Hear~x what?~u'], ['ADA', 'That noise~P …~w in the attic.~sd'], ['BEN', 'It’s the wind,~p Ada.~d'], ['ADA', 'The wind doesn’t sneeze!~l'], ['BEN', 'It~w …~P sneezed?~u']];
        const PART = [['ADA', 'Give me the flashlight.'], ['BEN', 'We are going up there? Now?'], ['ADA', 'Yes, now. Unless … you’re scared.'], ['BEN', 'Me? Never! (He opens the hatch.) Hello? Is somebody …'], ['CAT', 'Achoo!']].map(en);
        const SPEECH = ['There is a creek~p behind our school.~dP', 'You may have walked past it.~dp You may have thrown~x a stone in it.~dP', 'Did you know~p that it has a name?~uP', 'It has been here~p longer than the school,~p longer than the road,~p longer than the town.~wdP', 'And this spring~P —~p it was full of garbage.~sdP', 'We~x can change that.~d We can start on Saturday!~l'];
        const OWN = en('Last winter, the power went out for three days. No light. No heat. No phone. And what did our street do? We knocked on doors. We shared soup, blankets and stories. When the lights came back, nobody went home right away. That is what a neighbourhood is: not houses, but people.');
        // i18n-skip-end
        const line = text => [say(text)];
        return {
          lesson: ['What does a mark sound like?',
            ['p', 'When you speak, your voice shows where a thought ends, whether you are asking and how you feel. On paper nobody can hear you. Punctuation does part of that job, and when you read aloud you turn the marks back into voice.'],
            ['table', ['Mark', 'Pause', 'What the voice often does', 'Say it'], [2, 3.4, 6, 4.6], [
              [sign(K, ',', 8), 'short', 'It stays up a little: more is coming.', en('First, wash your hands.')],
              [sign(K, '.', 8), 'long', 'It drops. The thought is finished.', en('The lake is frozen.')],
              [sign(K, '?', 8), 'long', 'It rises, if the answer is yes or no. It usually drops after who, what, where, when, why and how.', [en('Is it cold?'), en('Why is it cold?')]],
              [sign(K, '!', 8), 'long', 'It gets stronger: louder, higher or faster. A whisper can be strong too.', en('We found it!')],
              [sign(K, ':', 8), 'medium', 'It stops as if a door will open: something is coming.', en('I packed one thing: soap.')],
              [sign(K, ';', 8), 'medium', 'It drops a little, but not all the way.', en('Leo cooks; Ida washes up.')],
              [sign(K, '—', 8), 'middle, sudden', 'It breaks off, then goes on with new energy.', en('The box was — empty.')],
              [sign(K, '…', 8), 'long, open', 'It fades and hangs in the air.', en('I thought I heard …')],
              [sign(K, '( )', 7), 'short, on both sides', 'It gets lower, softer and a little faster, as if you said it aside.', en('My uncle (the tall one) sang.')],
              [sign(K, '“ ”', 7), 'short', 'It changes: now somebody else is speaking.', en('“Not me,” said the fox.')],
            ], { bold: false, size: 0.95 }],
            ['note', ['These are habits, not laws. People, places and languages differ, and a good reader may choose another way on purpose.', 'Not every comma is a pause, and not every pause has a comma. Speakers also stop to breathe, or to let an important word sink in.']],
          ],
          key: ['Voice signs',
            ['p', 'Write these small signs with a pencil above or between the words of a text that you will read aloud. Musicians mark their music in the same way.'],
            ['table', ['Sign', 'What your voice does', 'Often at'], [2, 6, 6], [
              [mark('pause', 11), 'A short pause: count one.', 'a comma, or a place to breathe'],
              [mark('longpause', 11), 'A long pause: count two or three.', 'a period, the end of a paragraph, before something important'],
              [mark('up', 11), 'Your voice rises.', 'a question with the answer yes or no'],
              [mark('down', 11), 'Your voice drops.', 'a period'],
              [mark('louder', 11), 'Louder, stronger.', 'an exclamation mark, a call'],
              [mark('softer', 11), 'Softer.', 'a secret, brackets, a sad moment'],
              [mark('faster', 11), 'Faster.', 'a chase, excitement, a list that piles up'],
              [mark('slower', 11), 'Slower.', 'an ellipsis, an important sentence'],
              [mark('stress', 11), 'Lean on this word.', 'the word that carries the meaning'],
            ], { bold: false, size: 1.15 }],
            ['h', 'Try one word four ways'],
            ['table', null, [2, 7], NAME.map((word, at) => [word, ['You have understood. Let your voice drop.', 'You are surprised and want to know more. Let it rise.', 'You are delighted or shocked. Make it strong.', 'You are disappointed. Let it fade.'][at]]), { size: 1.15 }],
          ],
          first: ['Echo reading',
            ['small', 'For the adult: read each line with a strong, clear voice. The children echo it, and show with an arm what the voice does: down for a period, up for a question, both arms wide for an exclamation mark, a finger on the lips for a whisper.'],
            ['table', null, [1], ECHO.map(words => [voice(K, words, 172, 9)])],
            ['h', 'Show me'],
            ['table', ['You see', 'You do'], [3, 9], [[sign(K, '.', 16), 'Stop. Take a breath. Put your arm down.'], [sign(K, ',', 16), 'A tiny rest. Tap your knee once.'], [sign(K, '?', 16), 'Lift your eyebrows and your arm.'], [sign(K, '!', 16), 'Open your arms wide. Use a big voice.']], { size: 1.35 }],
            ['p', 'Say your own name four ways: tell it, ask it, call it, whisper it.'],
          ],
          two: ['Read what the marks tell you',
            ['h', 'A. Read aloud and follow the signs'],
            ['table', null, [1], TWO.map(line)],
            ['h', 'B. Now you mark the line'], ['p', 'Draw the voice signs above the words. Then read the lines to a partner.'],
            ['table', null, [1], PLAIN.slice(0, 4).map(words => [words]), { size: 1.7, bold: false }],
            ['h', 'C. Robot, then person'], ['p', 'Read part A like a robot: no pauses, no ups and downs. Then read it like a person. What is easier to understand?'],
          ],
          four: ['One sentence, many voices',
            ['h', 'A. Lean on another word'], ['p', 'The words stay the same, but the meaning changes. Read each line aloud. What does the speaker really mean?'],
            ['table', ['Read aloud', 'What it means'], [5, 5], STRESS.map(([words]) => [voice(K, words, 82, 5), ''])],
            ['h', 'B. A scene for two'], ['p', 'Read it with the signs. Swap parts and read it again.'],
            ['table', null, [1, 8], STAGE.map(([who, words]) => [who, voice(K, words, 148, 5.4)])],
            ['h', 'C. The scene goes on'], ['p', 'Now there are no signs. Pencil in your own, agree on them with your partner, then perform the scene.'],
            ['table', null, [1, 8], PART, { size: 1.45 }],
          ],
          seven: ['A speech that people want to hear',
            ['h', 'A. Read this opening with the signs'],
            ['table', null, [1], SPEECH.map(words => [voice(K, words, 172, 5.4)])],
            ['dots', ['Where does the speaker wait for the audience to think?', 'Which three parts have the same shape? What does your voice do with them?', 'Why is the saddest sentence not the loudest?']],
            ['page'],
            ['h', 'B. Mark up this speech'], ['p', 'Decide where you pause, rise, drop, slow down and get louder or softer. Pencil in the signs. Compare with somebody who chose differently.'],
            ['table', null, [1], [[OWN]], { size: 1.75, bold: false }],
            ['h', 'C. Same words, another purpose'], ['p', 'Read the speech twice: once as a radio news item, once at the opening of a new community centre. What changed?'],
            ['fields', 1, ['Speed:', 'Pauses:', 'Loudness:', 'Which marks did you change?']],
            ['h', 'D. Your own minute'], ['lines', 6, 'Write one minute of a speech, about 130 words. Use short and long sentences, one question and one colon or dash. Add the voice signs. Practise it, time it, and give it.'],
          ],
          listen: ['Listening sheet',
            ['p', 'Listen to your partner read. Tick what you heard. Then say one thing that worked and one thing to try.'],
            ['fields', 2, ['Reader:', 'Listener:', 'Text:', 'Date:']],
            ['table', ['I heard', 'Often', 'Sometimes', 'Not yet'], [6.4, 2, 2.8, 2.2], ['A short rest at the commas', 'A clear stop at the periods', 'The voice rose at yes-or-no questions', 'Strong feeling at the exclamation marks', 'Different voices for different speakers', 'Louder and softer parts', 'Slower at important places', 'Words that were easy to understand'].map(words => [words, '', '', '']), { size: 1.15, bold: false }],
            ['fields', 1, ['This worked well:', 'Next time, try:']],
            ['small', 'Be kind and be exact: “You waited before the last word, and I held my breath” helps more than “It was good”. Reading aloud is hard for some people, for example for those who stutter, are deaf, have dyslexia or are new to English. They may choose a short text, practise first, read with a partner, sign it, or make a recording.'],
          ],
          answers: ['Answers and notes: marks and your voice',
            ['p', 'Voices differ, so other ways can be right. Ask: does the listener understand it, and does it fit the feeling?'],
            ['h', 'Grades 2 and 3, part B: one good way'],
            ['table', null, [1], PLAIN_DONE.slice(0, 4).map(words => [voice(K, words, 172, 5)])],
            ['h', 'Grades 4 to 6, part A'],
            ['table', ['Lean on', 'What it means'], [5, 5], STRESS.map(([words], at) => [voice(K, words, 82, 5), ['Somebody else took it.', 'I only borrowed it, or moved it.', 'I took another person’s bike.', 'I took something else of yours.'][at]]), { bold: false }],
            ['h', 'Grades 4 to 6, part C: look for'],
            ['dots', ['a voice that rises at “Now?” and at “Hello?”', 'a long, teasing wait in the middle of Ada’s sentence about being scared', 'a voice that hangs in the air when Ben is interrupted: the three dots mean that he never finishes', 'a surprise that comes quickly and loudly at the end']],
            ['h', 'Grades 7 to 12'],
            ['dots', ['**A.** The long pauses come after the questions and before the bad news. The three parts with “longer than” build up: many speakers get slower or stronger each time. A soft voice makes people lean in.', '**B.** The three very short sentences each want a stop. The question wants a real wait. After the colon, a pause makes the last sentence count.', '**C.** News is even, quick and calm. An opening is slower and warmer, with longer pauses.']],
          ],
        };
      });
