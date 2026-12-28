    /**
     * Words: collections and dictionary (Dave, 27 December 2026: "that was supposed to be a whole section of its' own"; "it's english only for now").
     * Two versions of the same words (WORDBOOK, wordbook.js):
     *   everyone   the area Words: every collection from A to Z, and the full dictionary. Words about sex, drugs and violence are marked
     *              "Probably Not for the Classroom"; a setting leaves them out.
     *   school     in School: those words are not there at all, and the rest is sorted by grade level. The grade goes by what a word means
     *              and whether students of that age are ready for the idea, not by how long it is.
     * The words, meanings and sentences are our own and stay English in every language of the app; only headings and settings are translated.
     */
    const WORDPAGES = (() => {
      const { en } = PUNCT, own = text => (I18N.cur === 'en' ? text : en(text)), FULL = 123;   // the full version of sheet 1178 is sheet 1301
      const BANDS = [['Kindergarten to grade 2', 0, 2], ['Grades 3 and 4', 3, 4], ['Grades 5 and 6', 5, 6], ['Grades 7 and 8', 7, 8], ['Grades 9 to 12', 9, 12]];
      const UP_TO = [['all', 'All grades'], ['2', 'Kindergarten to grade 2'], ['4', 'Up to grade 4'], ['6', 'Up to grade 6'], ['8', 'Up to grade 8']];
      const byName = (one, two) => one[0].localeCompare(two[0], 'en', { sensitivity: 'base' }), gradeOf = row => (row[7] === 1 ? '**Probably Not for the Classroom**' : row[6] ? `${row[6]}+` : 'K+');
      const KIND = /^(noun|verb|adjective|adverb|interjection|exclamation|phrase|plural noun|proper noun|pronoun|preposition|conjunction|determiner|number)$/;
      const kindOf = row => (KIND.test(row[1]) ? row[1] : own(row[1]));
      // how to say it, in rows short enough for the column
      const sayRows = text => text.split('-').reduce((out, part, at) => { const last = out.length - 1; if (at && (out[last] + '-' + part).length <= 17) out[last] += '-' + part; else { if (at) out[last] += '-'; out.push(part); } return out; }, []);
      // a very long word is drawn as large as fits on one row of the printed page
      const nameCell = (K, word) => (K.say && word.split(/[ -]/).some(part => part.length > 14) ? { tall: 5.4, pic: (x, y, wide) => K.say({ typed: word }, x, y + 4, Math.min(3.9, 3.9 * wide * 0.96 / Math.max(1, K.wideOf(word, 3.9) * 1.09)), 700) } : `**${own(word)}**`);
      // a very long word in a sentence is cut into even parts on paper, so that it stays in its column
      const cut = (K, text) => (K.say ? text.replace(/[\p{L}]{23,}/gu, word => { const parts = Math.ceil(word.length / 15), each = Math.ceil(word.length / parts); return word.match(new RegExp(`.{1,${each}}`, 'gu')).join('- '); }) : text);
      const wordCell = (K, row, o) => [nameCell(K, row[0]), ...(o.say && row[2] ? sayRows(row[2]).map(own) : []), kindOf(row)].filter(Boolean);
      function wordTable(K, rows, o) {
        const longest = Math.max(...rows.flatMap(row => row[0].split(/[ -]/).map(part => part.length))), heads = ['Word', 'Grade', 'Meaning'], shares = [longest > 22 ? 7.2 : 4.2, rows.some(row => row[7] === 1) ? 2.9 : 1.75, 6.6];
        if (o.ex) { heads.push('In a sentence'); shares.push(5.2); }
        return ['table', heads, shares, rows.map(row => [wordCell(K, row, o), gradeOf(row), [own(row[3]), o.note && row[5] ? own(row[5]) : '', o.where ? TX('Collection: {1}, sheet {2}', own(row[8]), row[9] + (o.full ? FULL : 0)) : ''].filter(Boolean)].concat(o.ex ? [own(cut(K, row[4]))] : [])), { bold: false, size: 0.92 }];
      }
      // school: under a heading for each grade level; everyone: one list from A to Z
      const listed = (K, rows, o) => (o.full ? [wordTable(K, rows.slice().sort(byName), o)] : BANDS.flatMap(([name, from, to]) => { const some = rows.filter(row => row[6] >= from && row[6] <= to).sort(byName); return some.length ? [['h', name], wordTable(K, some, o)] : []; }));

      /* ---------- practice: the word is missing from its sentence ---------- */
      const plainWord = word => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const gapOf = row => { const found = new RegExp(`(^|[^\\p{L}-])(${plainWord(row[0])})(?![\\p{L}-])`, 'iu').exec(row[4]); return found && row[4].slice(0, found.index + found[1].length) + '{26}' + row[4].slice(found.index + found[0].length); };
      function chosen(rows, seed, many) {
        let turn = seed * 7919 + 17; const next = () => { turn = (turn * 48271) % 2147483647; return turn / 2147483647; };
        const seen = new Set(), list = rows.filter(row => gapOf(row) && !seen.has(row[0]) && seen.add(row[0])).map(row => [next(), row]).sort((one, two) => one[0] - two[0]).map(one => one[1]);
        return list.slice(0, many);
      }
      function practice(rows, seed) {
        const list = chosen(rows, seed, 10), bank = list.map(row => own(row[0])).sort((one, two) => one.localeCompare(two));
        if (list.length < 3) return null;
        return { ask: ['Practice: which word is missing?', ['p', 'Choose the right word from the box for each sentence.'], ['note', bank.join('   •   ')], ['steps', list.map(row => own(gapOf(row)))], ['h', 'Your turn'], ['lines', 3, 'Choose two of the words and write a sentence with each one.']],
          tell: ['Answers', ['table', ['Number', 'Word', 'Meaning'], [1.2, 3, 7], list.map((row, at) => [String(at + 1), `**${own(row[0])}**`, own(row[3])]), { bold: false }]] };
      }

      /* ---------- one page for each collection, in both versions ---------- */
      const TICKS = () => [pBool('ex', 'Example sentences', true), pBool('say', 'How to say it', true), pBool('note', 'Where the word comes from', true)], marked = () => pBool('adult', 'Show words marked “Probably Not for the Classroom” (sex, drugs, violence)', true);
      const GUIDE = '**Grade** is the lowest grade that a word suits, by what it means: K+ is kindergarten and up, 7+ is grade 7 and up. It is a guide, not a rule: read the list before you hand it out. The capital letters show which part of the word is said the loudest.';
      const show = (get, full) => ({ ex: get('ex'), say: get('say'), note: get('note'), full });
      const gradesOf = rows => [['K3', 3], ['46', 6], ['79', 9], ['1012', 12]].filter(([, to]) => rows.some(row => row[6] <= to)).map(([key]) => key).join(' ');
      WORDBOOK.forEach(([number, id, title, shelf, about, every]) => {
        const safe = every.filter(row => !row[7]);
        if (safe.length >= 30) REF11.make(number, 'words-' + id, `${title} (K to 12)`, 'A word collection for school, in English, sorted by grade level: each word with its meaning, a sentence, how to say it and where it comes from. Choose a grade, and the words for higher grades are left out. With a practice page and answers.',
          { group: 'words' + shelf, tags: 'class', grades: gradesOf(safe), web: true },
          [['words', 'The words'], ['practice', 'Practice page', false], ['answers', 'Answers to the practice page', false]], [pSel('grade', 'Words for', 'all', UP_TO), ...TICKS(), pNum('version', 'Practice version (another number gives a new one)', 1, 1, 999, 1)],
          (K, get) => {
            const to = get('grade'), list = to === 'all' ? safe : safe.filter(row => row[6] <= +to), out = {}, work = practice(list, get('version')), away = safe.length - list.length;
            out.words = [`${title} (K to 12)`, ['p', own(about)], ...(list.length ? listed(K, list, show(get)) : [['note', TX('The words of this collection start at grade {1}. Choose a higher grade.', Math.min(...safe.map(row => row[6])))]]), ...(away ? [['small', TX('Left out: {1} words for higher grades.', away)]] : []), ['small', GUIDE]];
            if (work) { out.practice = work.ask; out.answers = work.tell; }
            return out;
          });
        const adult = every.some(row => row[7] === 1);
        REF11.make(number + FULL, 'words-full-' + id, title, 'A word collection for everyone, in English, from A to Z: each word with its meaning, a sentence, how to say it and where it comes from. Words that are probably not for the classroom are marked.',
          { group: 'full' + shelf, grades: gradesOf(every), web: true }, [['words', 'The words']], [...TICKS(), ...(adult ? [marked()] : [])],
          (K, get) => ({ words: [title, ['p', own(about)], ...listed(K, adult && !get('adult') ? every.filter(row => row[7] !== 1) : every, show(get, true)), ['small', GUIDE]] }));
      });

      /* ---------- the dictionary, in both versions ---------- */
      const ALL = WORDBOOK.flatMap(([number, , title, shelf, , rows]) => rows.map(row => row.concat([title, number, shelf]))).sort(byName);
      const less = row => row[6] >= 5 || row[7] || row[10] === 'E', first = row => row[0].normalize('NFD').replace(/[^A-Za-z]/g, '').charAt(0).toUpperCase();
      const LETTERS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].filter(letter => ALL.some(row => first(row) === letter));
      const letterSel = () => pSel('letter', 'First letter', 'A', LETTERS.map(letter => [letter, letter]).concat([['all', 'A to Z (many pages)']])), partSel = () => pSel('part', 'Only words with this word part', '', [['', 'All words']].concat(WORDPART_SEARCH.parts.filter(part => ALL.some(row => !row[7] && WORDPART_SEARCH.has(row[0], part))).map(part => [part, part]))), whichSel = () => pSel('which', 'Words', 'less', [['less', 'Lost, old and less used words'], ['all', 'Everyday words too']]);
      function dictionary(K, get, full) {
        const part = get('part') || '', about = part && WORDPART_SEARCH.about(part), to = full ? 'all' : get('grade'), from = ALL.filter(row => (part ? WORDPART_SEARCH.has(row[0], part) : get('which') === 'all' || less(row)) && (row[7] === 1 ? full && get('adult') : row[7] ? full : to === 'all' || row[6] <= +to)), letter = get('letter'), list = part ? from.filter((row, at) => from.findIndex(other => other[0] === row[0]) === at) : letter === 'all' ? from : from.filter(row => first(row) === letter), o = Object.assign(show(get, full), { where: true });
        const look = text => { const q = text.toLowerCase().replace(/'/g, '’'), piece = /^-\p{L}+$|^\p{L}+-$/u.test(q), hit = from.filter(row => (piece ? WORDPART_SEARCH.has(row[0], q) : row[0].toLowerCase().includes(q))), more = piece ? [] : from.filter(row => !hit.includes(row) && row[3].toLowerCase().includes(q)); hit.sort((one, two) => !one[0].toLowerCase().startsWith(q) - !two[0].toLowerCase().startsWith(q)); return [hit.length + more.length, wordTable(K, hit.concat(more).slice(0, 60), o)]; };
        return { words: [full ? 'Dictionary of lost, old and less used words' : 'Dictionary of lost, old and less used words (K to 12)', ...(K.say ? [] : [['find', look], ['pick', 'part', part], ...(part ? [] : [['letters', LETTERS, letter]])]), ...(about ? [['h', own(part)], ['p', own(`**${about[1]}** (${about[2]}${about[3] ? ': ' + about[3] : ''})`)], ['small', TX('How this part works: sheet {1}.', about[5])]] : [['h', letter === 'all' ? 'A to Z' : own(letter)]]), ...(list.length ? listed(K, list, o) : [['p', 'No words for this letter and grade.']]), ['small', GUIDE]] };
      }
      REF11.make(1177, 'words-dictionary', 'Dictionary of lost, old and less used words (K to 12)',
        'An English dictionary for school, sorted by grade level: forgotten, rare and unusual words, each with its meaning, a sentence, how to say it and where it comes from. Type a word to find it, or choose a letter and a grade.',
        { group: 'wordsDictionary', tags: 'class', grades: 'K3 46 79 1012', web: true }, [['words', 'The words']], [letterSel(), partSel(), pSel('grade', 'Words for', 'all', UP_TO), whichSel(), ...TICKS()], (K, get) => dictionary(K, get, false));
      REF11.make(1177 + FULL, 'words-full-dictionary', 'Dictionary of lost, old and less used words',
        'The full English dictionary for everyone, A to Z: forgotten, rare and unusual words, each with its meaning, a sentence, how to say it and where it comes from. Type a word to find it, or choose a letter. Words that are probably not for the classroom are marked.',
        { group: 'fullDictionary', grades: 'K3 46 79 1012', web: true }, [['words', 'The words']], [letterSel(), partSel(), whichSel(), ...TICKS(), marked()], (K, get) => dictionary(K, get, true));
      return { ALL, LETTERS, practice, less, first };
    })();
