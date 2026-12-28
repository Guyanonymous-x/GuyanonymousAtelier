    /**
     * The sheets of the big word posters (wordposters.js draws them, bigwords.js holds the words). Dave, 27 December 2026, after nine example pictures: "each word
     * should be on it's own sheet/poster", "and lists with collections like this one too", "(and definitions as you've been doing)". They are posters, so they are
     * drawn on screen as they are on paper. English words: they stay English in every language of the app.
     */
    (() => {
      const { en } = PUNCT, own = words => (I18N.cur === 'en' ? words : en(words)), ownKit = K => ({ say: (words, ...rest) => K.say(own(words), ...rest), wideOf: (words, ...rest) => K.wideOf(own(words), ...rest) });
      const UP_TO = [['all', 'All grades'], ['2', 'Kindergarten to grade 2'], ['4', 'Up to grade 4'], ['6', 'Up to grade 6'], ['8', 'Up to grade 8']], UNDER = [['no', 'No'], ['small', 'Yes, on one page, in small print'], ['large', 'Yes, in larger print, on more pages']], LOOK = [['colour', 'In colour'], ['plain', 'Black and white, to colour in']];
      const about = { tags: 'class', grades: 'K3 46 79 1012', tall: ['ways', 'fifteen', 'quilt', 'poster', 'means'] }, T = WORDART.TONES, saywell = Object.fromEntries(SAYWELL.map(row => [row[1], row]));
      const page = work => ['draw', 224, work], pages = (title, list) => [title, ...list.flatMap((work, at) => (at ? [['page'], page(work)] : [page(work)]))];
      const everyWord = id => (BIGWORDS[id][4] ? BIGWORDS[id][0] : [...saywell[id][7].flatMap(([, words]) => words), ...BIGWORDS[id][0]]), look = () => pSel('look', 'Look', 'colour', LOOK), under = () => pSel('under', 'A brief meaning under each word', 'no', UNDER), tagsOn = () => pBool('tags', 'Grade beside each word', true);
      // i18n-skip-start
      const ALL = many => `What the ${many} words mean`, SOME = 'What the words mean', WAYS = many => `${many} ways to say`;
      const LINES = { 'thing-stuff': ['thing'], 'i-think': ['I think'], 'and-then': ['and then'], 'kind-of': ['kind of'], 'sort-of': ['sort of'], 'i-dont-care': ['I don’t', 'care'], 'its-not-fair': ['it’s', 'not fair'], 'i-cant': ['I can’t'], 'a-lot': ['a lot'] };
      const BOTH = { beautiful: 'beautiful & pretty', cool: 'cool & awesome', 'thing-stuff': 'thing & stuff', 'kind-of': 'kind of, sort of' };   // together on the posters of many words
      // the lettering and the picture for each word collection
      const LOOKS = {
        'kitchen': ['In the', 'Kitchen', 'pot'],
        'hockey-rink': ['At the', 'Hockey Rink', 'puck'],
        'pirate-ship': ['Aboard the', 'Pirate Ship', 'ship'],
        'weather-clouds-sky': ['Weather,', 'Clouds and Sky', 'rain'],
        'old-jobs': ['Jobs from', 'Long Ago', 'lantern'],
        'instead-of-said-and-walked': ['More words for', '“said”', 'bubble'],
        'sound-words': ['Sound', 'Words', 'bang'],
        'collective-nouns-animals': ['What do you call', 'a group of…?', 'bee'],
        'nonsense-and-fun-to-say': ['Nonsense and', 'fun-to-say words', 'alien'],
        'old-exclamations-and-polite-insults': ['Old', 'exclamations', 'bang'],
        'ology-vore-animal-adjectives': ['Building words', '-ology and -vore', 'lens'],
        'canadian-words': ['Canadian', 'Words', 'leaf'],
        'pattern-words': ['Pattern', 'Words', 'tile'],
        'things-you-didnt-know-had-names': ['Things you didn’t', 'know had names', 'lens'],
        'classroom-and-school': ['At', 'School', 'pencil'],
        'farm': ['On the', 'Farm', 'barn'],
        'castle': ['In the', 'Castle', 'castle'],
        'space': ['In', 'Space', 'planet'],
        'campsite-and-forest': ['At the campsite', 'and in the forest', 'tent'],
        'beach-and-seashore': ['At the', 'Seashore', 'shell'],
        'colours': ['Colours,', 'plain to fancy', 'palette'],
        'musical-instruments': ['Musical', 'Instruments', 'drum'],
        'shapes': ['Shapes', '', 'cube'],
        'baby-animals-and-animal-homes': ['Baby animals', 'and animal homes', 'egg'],
        'rocks-minerals-gems': ['Rocks, minerals', 'and gems', 'gem'],
        'dinosaurs': ['Dinosaurs', '', 'dino'],
        'feelings': ['Feelings', 'in many words', 'balloon'],
        'character-traits': ['What are', 'people like?', 'shades'],
        'five-senses': ['Words for the', 'five senses', 'flower'],
        'instead-of-big-small-good-nice-went': ['More words for', '“big”', 'whale'],
        'ways-to-move': ['Ways to', 'Move', 'rocket'],
        'times-of-day': ['Times of day', 'and seasons', 'sun'],
        'eponyms': ['Words named', 'after people', 'badge'],
        'blended-words': ['Blended', 'words', 'cup'],
        'words-that-changed-meaning': ['Words that changed', 'their meaning', 'sprout'],
        'very-long-words': ['Very long', 'Words', 'worm'],
        'lost-words': ['Lost words', 'worth bringing back', 'glass'],
        'tiny-amounts-and-hullabaloo': ['Tiny', 'amounts', 'mouse'],
        'phobias': ['Fear words', '-phobia', 'spider'],
        'meter-scope-graph': ['-meter, -scope', 'and -graph', 'spyglass'],
        'nym-and-phile': ['Name words', 'with -nym', 'badge'],
        'snow-ice-and-winter': ['Snow, ice', 'and winter', 'flake'],
        'mythical-creatures': ['Mythical', 'Creatures', 'ghost'],
        'clothing-and-hats': ['Clothes, shoes', 'and hats', 'hat'],
        'fabric-and-sewing': ['Cloth, thread', 'and stitches', 'spool'],
        'carriages-and-vehicles': ['Carriages, carts', 'and things to ride', 'wheel'],
        'games-and-toys': ['Games, toys', 'and play', 'die'],
        'dances': ['Dances of', 'many countries', 'note'],
        'theatre-and-circus': ['On stage and', 'at the circus', 'mask'],
        'measures': ['Measures:', 'how long, how hot?', 'ruler'],
        'number-words': ['Number words', 'How many? How often?', 'three'],
        'money-and-trade': ['Money, shops', 'and markets', 'coin'],
        'law-and-crime': ['Law, rules', 'and crime', 'scales'],
        'government-and-rule': ['Who rules?', 'Leaders and voting', 'crown'],
        'isms-and-ideas': ['Isms and', 'big ideas', 'bulb'],
        'books-writing-and-language': ['Books, writing', 'and language', 'book'],
        'figures-of-speech': ['Figures of speech', 'and word games', 'bubble'],
        'latin-and-french-phrases': ['Borrowed phrases', 'Latin, French and more', 'globe'],
        'sleep-and-dreams': ['Sleep and', 'dreams', 'moon'],
        'body-and-medicine': ['The body', 'and medicine', 'tooth'],
        'trees-and-flowers': ['Trees and', 'flowers', 'tree'],
        'birds-fish-and-bugs': ['Birds, fish', 'and bugs', 'fish'],
        'land-and-maps': ['Land and', 'maps', 'mountain'],
        'buildings-and-rooms': ['Buildings', 'and rooms', 'house'],
        'food-around-the-world': ['Food around', 'the world', 'apple'],
        'telling-the-future': ['Telling', 'the future', 'orb'],
        'manias-and-cravings': ['Crazes, collecting', 'and cravings', 'gift'],
        'love-and-friendship': ['Love and', 'friendship', 'heart'],
        'weapons-and-armour': ['Swords, shields', 'and armour', 'shield'],
        'drink-and-revelry': ['Drinks, parties', 'and feasts', 'cup'],
        'canadian-insults': ['Canadian', 'insults', 'cat'],
        'marriage-and-betrothal': ['Weddings and', 'marriage', 'ring'],
        'instead-of-walked': ['More words for', '“walked”', 'boot'],
        'instead-of-small': ['More words for', '“small”', 'mouse'],
        'instead-of-good': ['More words for', '“good”', 'star'],
        'instead-of-nice': ['More words for', '“nice”', 'sun'],
        'instead-of-went': ['More words for', '“went”', 'plane'],
        'verbs-worth-saving': ['Verbs worth', 'saving', 'wheel'],
        'describing-words': ['Describing words', 'worth knowing', 'palette'],
        'tools-and-household-things': ['Tools and things', 'around the house', 'lantern'],
        'talk-listening-and-silence': ['Talking, listening', 'and silence', 'bubble'],
        'people-and-pastimes': ['People and their', 'pastimes', 'die'],
        'polite-insults': ['Polite', 'insults', 'crown'],
        'noisy-fuss': ['Noise, fuss', 'and hullabaloo', 'drum'],
        'fans-and-philes': ['Fans of things', 'with -phile', 'heart'],
        'animal-adjectives': ['Animal', 'adjectives', 'owl'],
        'words-from-places': ['Words from', 'places', 'globe']
      };
      // in the collections, but too serious for a cheerful poster
      const SERIOUS = new Set(['residential school', 'genocide', 'racism', 'Nazism', 'antisemitism', 'Islamophobia', 'homophobia', 'transphobia', 'colonialism', 'abolitionism', 'cakewalk', 'conflict diamond', 'cancer', 'cobalt therapy', 'Alzheimer’s disease', 'Parkinson’s disease', 'hearse', 'plague doctor', 'cutthroat', 'sin-eater', 'whipping boy', 'tumbril', 'corpse flower', 'corpse', 'execution', 'executioner', 'gallows', 'guillotine', 'slavery', 'slave', 'beer', 'mead', 'brewer', 'tapster', 'distillery']);
      // i18n-skip-end
      const together = id => BOTH[id] || linesOf(id).join(' ');
      const linesOf = id => LINES[id] || [id];

      // one sheet for each overused word: many ways to say it, fifteen of them with a sentence, and what all of them mean
      const EVERY = SAYWELL.map(([, id], at) => [1500 + at, id]).concat(BIGSECOND);
      EVERY.forEach(([number, id], at) => {
        if (!BIGWORDS[id]) return;
        const [, lines, tip] = BIGWORDS[id], all = everyWord(id), means = Object.fromEntries(all.map(one => [one[0].toLowerCase(), one[2]])), tone = T.words[at % T.words.length];
        REF11.make(number, 'ways-' + id, BIGTITLES[id], 'Two posters for one overused word: many other ways to say it, from A to Z, and fifteen of them with a sentence. With pages that say what every word means. In colour, or black and white to colour in.',
          Object.assign({ group: 'ways' }, about), [['ways', 'All the words, A to Z'], ['fifteen', 'Fifteen words with a sentence'], ['means', 'What the words mean']], [pSel('grade', 'Words for', 'all', UP_TO), under(), look(), tagsOn()],
          (K, get) => {
            const to = get('grade') === 'all' ? 12 : +get('grade'), list = all.filter(one => one[1] <= to), kit = ownKit(K), plain = get('look') === 'plain';
            const sorted = [...list].sort((one, two) => WORDART.byLetter(one[0], two[0]));
            return {
              ways: get('under') !== 'no' ? pages('', WORDART.drawn(plain, () => WORDART.defined(kit, [WAYS(list.length), linesOf(id).join(' ')], WORDART.HERO[id], list, tone, 3, 5, { small: get('under') === 'small', tall: 44 })).map(body => () => body)) : pages('', [() => WORDART.drawn(plain, () => WORDART.hundred(kit, id, linesOf(id), list.map(one => one[0]), tone))]),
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
            const kit = ownKit(K), plain = get('look') === 'plain', sections = words.map(word => [together(word), BIGWORDS[word][3].map(one => everyWord(word).find(row => row[0].toLowerCase() === one.toLowerCase()))]);
            return {
              quilt: pages('', [() => WORDART.drawn(plain, () => WORDART.quilt(kit, name, words.map(word => [together(word), BIGWORDS[word][3]]), T.quilt))]),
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

      // one for each word collection: some of its words, large, and the same words with what they mean. A list that waits for its speakers, and the words for killing, have none
      const MANY = [['20', '20, very large'], ['40', '40, large'], ['80', '80'], ['all', 'All of them, small']], ADULT = new Set(['drink-and-revelry', 'canadian-insults', 'marriage-and-betrothal']);
      WORDBOOK.forEach(([, id, title, shelf, , every], at) => {
        if (!LOOKS[id]) return;
        const adult = ADULT.has(id), rows = every.filter(row => (adult ? row[7] !== 1 : !row[7]) && (adult || !SERIOUS.has(row[0]))), [first, second, hero] = LOOKS[id], tone = T.words[at % T.words.length], seen = new Set(), list = rows.filter(row => !seen.has(row[0]) && seen.add(row[0]));
        REF11.make(at < 79 ? 1570 + at : 1743 + at, 'poster-' + id,   // (1649 to 1668 are the word parts)
          `${title} (Poster)`, adult ? 'A poster with words of this collection, large and colourful, and pages that say what they mean. It is meant for home, not for the classroom. In colour, or black and white to colour in.' : 'A poster with words of this collection, large and colourful, and pages that say what they mean. Choose how many words, for which grades, and other words with another number. In colour, or black and white to colour in.',
          Object.assign({ group: adult ? 'postersHome' : 'posters' + shelf }, about, adult ? { tags: '', grades: '1012' } : {}), [['poster', 'The poster'], ['means', 'What the words mean']],
          [pSel('many', 'How many words', '40', MANY), pSel('grade', 'Words for', 'all', UP_TO), pNum('version', 'Other words (another number)', 1, 1, 99, 1), under(), look()],
          (K, get) => {
            const to = get('grade') === 'all' ? 12 : +get('grade'), ready = list.filter(row => row[6] <= to), short = get('many') === 'all' || id === 'very-long-words' ? ready : ready.filter(row => row[0].split(/[ -]/).every(part => part.length < 15)), fit = short.length ? short : ready, most = get('many') === 'all' ? fit.length : Math.min(+get('many'), fit.length), kit = ownKit(K), plain = get('look') === 'plain', names = [first, second];
            if (!fit.length) return { poster: ['', ['note', TX('The words of this collection start at grade {1}. Choose a higher grade.', Math.min(...list.map(row => row[6])))]] };
            // from easy to hard in even steps, so that a poster has some of each
            const steps = fit.length / most, words = Array.from({ length: most }, (_, turn) => fit[(Math.floor(turn * steps) + get('version') - 1) % fit.length]), some = [...new Set(words)];
            return {
              poster: get('under') !== 'no' ? pages('', WORDART.drawn(plain, () => WORDART.defined(kit, names, hero, some.map(row => [row[0], row[6], row[3]]), tone, at % 3, id === 'very-long-words' && some.length < 60 ? 2 : 5, { small: get('under') === 'small' })).map(body => () => body)) : pages('', [() => WORDART.drawn(plain, () => WORDART.collection(kit, names, hero, some.map(row => row[0]), tone, at % 3, id === 'very-long-words' && some.length < 60 || some.length <= 20 ? 2 : id === 'dinosaurs' && some.length < 60 ? 3 : 5))]),
              means: get('means') && pages('', WORDART.drawn(plain, () => WORDART.meanings(kit, names, hero, some.map(row => [row[0], row[6], row[3]]), tone)).map(body => () => body))
            };
          });
      });
    })();
