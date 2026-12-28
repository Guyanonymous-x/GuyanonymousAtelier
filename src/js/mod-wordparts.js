    /**
     * Lessons on word parts, from Kindergarten to grade 12 (the words are in wordparts.js), and a poster for each. On screen a lesson is a normal web page.
     * The words, meanings and sentences are English in every language of the app; headings and settings are translated.
     */
    (() => {
      const { en } = PUNCT, own = text => (I18N.cur === 'en' ? text : en(text));
      const about = { tags: 'class' };
      WORDPARTS.forEach((step, at) => {
        const { number, id, title, grades, lines, hero, intro, parts, tips, clues, pieces, made, alike, fill } = step, older = number >= 1654, room = older ? 12 : 16;
        REF11.make(number, 'parts-' + id, title, 'A lesson in English on the pieces that words are made of: what each piece means and the words it opens up. With new words to work out, pieces to cut out and join, words that only look alike, a practice page and answers.',
          Object.assign({ group: 'wordParts', grades, web: true }, about),
          [['lesson', 'The lesson'], ['detective', 'Word detective'], ['build', 'Build a word'], ['alike', 'Look-alikes'], ['practice', 'Practice page'], ['answers', 'Answers']],
          [pBool('origin', 'Where each part comes from', older)],
          (K, get) => {
            const from = get('origin');
            return {
              lesson: [title, ['p', own(intro)],
                ['table', from ? ['Part', 'What it means', 'Where it comes from', 'Words with it'] : ['Part', 'What it means', 'Words with it'], from ? [2.4, 3, 3, 7.6] : [2.6, 3.4, 9],
                  parts.map(([part, means, language, old, family]) => [own(part), own(means), ...(from ? [old ? [own(language), own(old)] : own(language)] : []), family.map(([word, what]) => own(`**${word}**: ${what}`))])],
                ['h', 'Good to know'], ['note', tips.map(own)],
                ['small', older ? 'All the common parts on one sheet: sheet 1131.' : 'For the teacher: all the common parts are together on sheet 1131.']],
              detective: ['Word detective',
                ['p', 'You may not know these words yet. You can still work them out.'],
                ['steps', ['Look for a part you know.', 'What does each part mean? Put the meanings together.', 'Read the sentence again. Does your guess fit?', 'Now check it on the answer page or in a dictionary.']],
                ['table', ['New word', 'In a sentence', 'Its parts', 'I think it means'], [3, 5, 3.6, 4.6], clues.map(([word, sentence]) => [own(word), own(sentence), '', '']), { high: room }]],
              build: ['Build a word',
                ['p', 'Join the pieces and make real words. You can use a piece more than once. On paper, cut the cards out and move them around.'],
                ['cards', 4, pieces.map(([piece, means]) => [own(piece), own(means)])],
                ['table', ['', 'My word', 'Its pieces', 'What it means'], [0.8, 4, 4, 6], Array.from({ length: Math.min(8, made.length) }, (_, row) => [String(row + 1), '', '', '']), { high: room }],
                ['small', 'Did you make a word that is not in a dictionary? Say what it could mean. New words are made in just this way.']],
              alike: ['Look-alikes', ['p', 'Some words have the same letters, but not the part. The meaning tells you: if it makes no sense, the part is not there.'],
                ['table', ['Word', 'It seems to have', 'The truth'], [2.4, 2.6, 8], alike.map(row => row.map(own))]],
              practice: ['Practice', ['p', 'Choose the right word for each sentence.'], ['steps', fill.map(([sentence]) => own(sentence))],
                ['h', 'What does each part mean?'], ['table', ['Part', 'What it means', 'A word I know with it'], [3, 5, 6], parts.filter(([part]) => part.includes('-') || older).map(([part]) => [own(part), '', '']), { high: older ? 9 : 13 }]],
              answers: ['Answers', ['h', 'Word detective'], ['table', ['New word', 'Its parts', 'What it means'], [3, 5, 6], clues.map(([word, , apart, means]) => [own(word), own(apart), own(means)])],
                ['h', 'Build a word'], ['table', ['Word', 'Its pieces', 'What it means'], [3, 5, 6], made.map(row => row.map(own))], ['small', 'There may be more. Any word that is in a dictionary counts.'],
                ['h', 'Practice'], ['steps', fill.map(([sentence, answer]) => own(sentence.replace(/ \([^()]+\)$/, '').replace(/\{\d+\}/, `**${answer}**`)))],
                ['small', 'What each part means is in the table of the lesson.']]
            };
          });

        // the poster: every part on a card, lit up in the words that hold it
        REF11.make(number + 10, 'parts-poster-' + id, `${title} (Poster)`, 'A poster with the word parts of one lesson: each part, what it means, and words where it stands out in colour. In colour, or black and white to colour in.',
          Object.assign({ group: 'partPosters', grades, tall: ['poster'] }, about), [['poster', 'The poster']], [pSel('look', 'Look', 'colour', [['colour', 'In colour'], ['plain', 'Black and white, to colour in']])],
          (K, get) => {
            const kit = { say: (words, ...rest) => K.say(own(words), ...rest), wideOf: (words, ...rest) => K.wideOf(own(words), ...rest) };
            return { poster: ['', ['draw', 224, () => WORDART.drawn(get('look') === 'plain', () => WORDART.wordparts(kit, lines, hero, parts, WORDART.TONES.words[at % 6]))]] };
          });
      });
    })();
