    /**
     * The sheets of the big word posters (wordposters.js draws them, bigwords.js holds the words). Dave, 27 December 2026, after nine example pictures: "each word
     * should be on it's own sheet/poster", "and lists with collections like this one too", "(and definitions as you've been doing)". They are posters, so they are
     * drawn on screen as they are on paper. English words: they stay English in every language of the app.
     */
    (() => {
      const { en } = PUNCT, own = words => (I18N.cur === 'en' ? words : en(words)), ownKit = K => ({ say: (words, ...rest) => K.say(own(words), ...rest), wideOf: (words, ...rest) => K.wideOf(own(words), ...rest) });
      const UP_TO = [['all', 'All grades'], ['2', 'Kindergarten to grade 2'], ['4', 'Up to grade 4'], ['6', 'Up to grade 6'], ['8', 'Up to grade 8']], LOOK = [['colour', 'In colour'], ['plain', 'Black and white, to colour in']];
      const about = { tags: 'class', grades: 'K3 46 79 1012' }, T = WORDART.TONES, saywell = Object.fromEntries(SAYWELL.map(row => [row[1], row]));
      const page = work => ['draw', 224, work], pages = (title, list) => [title, ...list.flatMap((work, at) => (at ? [['page'], page(work)] : [page(work)]))];
      const everyWord = id => [...saywell[id][7].flatMap(([, words]) => words), ...BIGWORDS[id][0]], look = () => pSel('look', 'Look', 'colour', LOOK), tagsOn = () => pBool('tags', 'Grade beside each word', true);
      // i18n-skip-start
      const ALL = many => `What the ${many} words mean`, SOME = 'What the words mean';
      const LINES = { beautiful: ['beautiful', '& pretty'], cool: ['cool &', 'awesome'], 'thing-stuff': ['thing &', 'stuff'], 'i-think': ['I think'], 'and-then': ['and then'], 'kind-of': ['kind of,', 'sort of'], whatever: ['whatever'], 'its-not-fair': ['it’s', 'not fair'], 'i-cant': ['I can’t'], 'a-lot': ['a lot'] };
      // i18n-skip-end
      const linesOf = id => LINES[id] || [id];

      // one sheet for each overused word: many ways to say it, fifteen of them with a sentence, and what all of them mean
      SAYWELL.forEach(([, id], at) => {
        if (!BIGWORDS[id]) return;
        const [, lines, tip] = BIGWORDS[id], all = everyWord(id), means = Object.fromEntries(all.map(one => [one[0].toLowerCase(), one[2]])), tone = T.words[at % T.words.length];
        REF11.make(1500 + at, 'ways-' + id, BIGTITLES[id], 'Two posters for one overused word: many other ways to say it, from A to Z, and fifteen of them with a sentence. With pages that say what every word means. In colour, or black and white to colour in.',
          Object.assign({ group: 'ways' }, about), [['ways', 'All the words, A to Z'], ['fifteen', 'Fifteen words with a sentence'], ['means', 'What the words mean']], [pSel('grade', 'Words for', 'all', UP_TO), look(), tagsOn()],
          (K, get) => {
            const to = get('grade') === 'all' ? 12 : +get('grade'), list = all.filter(one => one[1] <= to), kit = ownKit(K), plain = get('look') === 'plain';
            const sorted = [...list].sort((one, two) => WORDART.byLetter(one[0], two[0]));
            return {
              ways: pages('', [() => WORDART.drawn(plain, () => WORDART.hundred(kit, id, linesOf(id), list.map(one => one[0]), tone))]),
              fifteen: pages('', [() => WORDART.drawn(plain, () => WORDART.friendly(kit, id, linesOf(id), lines.map(([word, sentence]) => [word, means[word.toLowerCase()], sentence]), tip, tone))]),
              means: get('means') && pages('', WORDART.drawn(plain, () => WORDART.glossary(kit, ALL(list.length), [['', sorted]], tone, { tags: get('tags'), size: { small: 3.5, normal: 4, large: 5 }[get('printSize')] })).map(body => () => body))
            };
          });
      });

      // many overused words on one poster, a patch for each
      BIGQUILTS.forEach(([id, title, name, words], at) => {
        REF11.make(1540 + at, 'quilt-' + id, title, 'A poster with many overused words, each with ten better ones beside it, and pages that say what those words mean. In colour, or black and white to colour in.',
          Object.assign({ group: 'quilts' }, about), [['quilt', 'The poster'], ['means', 'What the words mean']], [look(), tagsOn()],
          (K, get) => {
            const kit = ownKit(K), plain = get('look') === 'plain', sections = words.map(word => [linesOf(word).join(' '), BIGWORDS[word][3].map(one => everyWord(word).find(row => row[0].toLowerCase() === one.toLowerCase()))]);
            return {
              quilt: pages('', [() => WORDART.drawn(plain, () => WORDART.quilt(kit, name, words.map(word => [linesOf(word).join(' '), BIGWORDS[word][3]]), T.quilt))]),
              means: get('means') && pages('', WORDART.drawn(plain, () => WORDART.glossary(kit, SOME, sections, T.quilt, { tags: get('tags'), size: { small: 3.5, normal: 4, large: 5 }[get('printSize')] })).map(body => () => body))
            };
          });
      });

      // everyday phrases, and lists from A to Z: one page each
      const PHRASES = 'A poster of everyday phrases. Each is said in eight other ways: four for friends and four that are more formal. In colour, or black and white to colour in.', LETTERS = 'A poster with a word for every letter from A to Z, each with a short meaning. In colour, or black and white to colour in.';
      BIGLISTS.forEach(([number, id, kind, title, name, rows], at) => {
        REF11.make(number, 'list-' + id, title, kind === 'phrases' ? PHRASES : LETTERS, Object.assign({ group: kind === 'phrases' ? 'phrases' : 'letters' }, about), [['poster', 'The poster']], [look()],
          (K, get) => ({ poster: pages('', [() => WORDART.drawn(get('look') === 'plain', () => (kind === 'phrases' ? WORDART.phrases(ownKit(K), name, rows, T.night[at % T.night.length], at) : WORDART.alphabet(ownKit(K), name, rows, T.ribbons[at % T.ribbons.length])))]) }));
      });
    })();
