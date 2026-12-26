    /**
     * V5.0: French (Quebec) and Spanish (Latin American) versions of the templates whose contents belong to one
     * language: handwriting letters, word lists and word games, long division and counting coins.
     * Each English template gets "(English)" in its name and always draws in English, whatever language the app is in.
     * Its French and Spanish copies draw in their own language (drawPaperPage runs them in I18N.withLang(tpl.lang)),
     * and the shared code picks the language's word lists, alphabet (Spanish ñ), accented letters, sort order,
     * picture words, number words, coins and long-division layout from langNow().
     * In the template list each category's English versions come first, then the French ones, then the Spanish ones.
     * The braille sheets are in the language of the app, and their braille in the language of the setting "Braille of" (tpl-braille-lang.js); only the sheets about the English
     * contractions and the Nemeth code (maths in English braille) stay English. No official Quebec or Latin American handwriting model is claimed: the letters are
     * the same printing and cursive methods, with accents and ñ added.
     */
    (() => {
      const IDS = ['print-tracing', 'print-stroke-chart', 'cursive-tracing', 'cursive-stroke-chart', 'word-list', 'word-tracing', 'spelling-definitions', 'copywork',
        'alphabet-strip', 'name-desk-strip', 'print-cursive-chart',
        'look-cover-write', 'spelling-test', 'word-search', 'scrambled-words', 'abc-order', 'missing-letters', 'word-sort', 'word-bingo', 'spelling-sentences', 'letter-boxes',
        'take-home-spelling', 'crossword-maker', 'frayer-cards', 'word-flash-cards', 'sound-boxes', 'spelling-choice-board', 'wacky-stories',
        'long-division', 'coin-counting'];
      const TAG = { en: 'English', fr: 'français', es: 'español' };
      // Defaults written for each language (the others are the English defaults translated)
      // i18n-skip-start
      const DEFS = {
        fr: {
          'cat, dog, sun, fish, tree': 'chat, chien, soleil, poisson, arbre',
          'because, friend, said, people, their, could, would, again, thought, through, enough, laugh': 'beaucoup, toujours, maintenant, aujourd’hui, pourquoi, quelque, ensemble, longtemps, souvent, jamais, déjà, demain',
          'enormous, gentle, curious, vanish, harvest, journey, brave, whisper': 'énorme, doux, curieux, disparaître, récolte, voyage, courageux, chuchoter',
          'sh-i-p, c-a-t, f-i-sh, ch-o-p, s-t-o-p, b-e-d, d-u-ck, t-r-ee': 'ch-a-t, l-ou-p, b-a-t-eau, m-ai-s-on, l-a-p-in, v-é-l-o, r-ou-ge, f-ée',
          'friend: A person you like and trust\npeople: More than one person\nbecause: For the reason that\nthought: An idea in your head\nlaugh: What you do when something is funny\nagain: One more time\nenough: As much as you need\nthrough: In one side and out the other':
            'ami: Une personne que tu aimes et en qui tu as confiance\nfamille: Les parents et les enfants\nécole: L’endroit où tu apprends\nsoleil: Il brille dans le ciel le jour\nrire: Ce que tu fais quand quelque chose est drôle\nencore: Une fois de plus\nassez: Autant qu’il en faut\nmaison: L’endroit où tu habites',
          'friend: a person you like and trust\nlaugh: the sound you make when something is funny': 'ami: une personne que tu aimes et en qui tu as confiance\nrire: le son que tu fais quand quelque chose est drôle',
          'short a, long a, other': 'son « an », son « on », autres',
          'Mon, Tue, Wed, Thu': 'lun., mar., mer., jeu.',
          'aAbB': 'éèàç',
        },
        es: {
          'cat, dog, sun, fish, tree': 'gato, perro, sol, pez, árbol',
          'because, friend, said, people, their, could, would, again, thought, through, enough, laugh': 'porque, también, después, siempre, ahora, mañana, hermano, escuela, juntos, nunca, ayer, mientras',
          'enormous, gentle, curious, vanish, harvest, journey, brave, whisper': 'enorme, suave, curioso, desaparecer, cosecha, viaje, valiente, susurrar',
          'sh-i-p, c-a-t, f-i-sh, ch-o-p, s-t-o-p, b-e-d, d-u-ck, t-r-ee': 's-o-l, m-e-s-a, p-a-t-o, ch-i-c-o, ll-a-v-e, p-e-rr-o, qu-e-s-o, g-a-t-o',
          'friend: A person you like and trust\npeople: More than one person\nbecause: For the reason that\nthought: An idea in your head\nlaugh: What you do when something is funny\nagain: One more time\nenough: As much as you need\nthrough: In one side and out the other':
            'amigo: Una persona que quieres y en quien confías\nfamilia: Los padres y los hijos\nescuela: El lugar donde aprendes\nsol: Brilla en el cielo de día\nreír: Lo que haces cuando algo es gracioso\notra: Una vez más\nbastante: Tanto como necesitas\ncasa: El lugar donde vives',
          'friend: a person you like and trust\nlaugh: the sound you make when something is funny': 'amigo: una persona que quieres y en quien confías\nreír: lo que haces cuando algo es gracioso',
          'short a, long a, other': 'una sílaba, dos sílabas, tres o más',
          'Mon, Tue, Wed, Thu': 'lun., mar., mié., jue.',
          'aAbB': 'ñÑ¿¡',
        },
      };
      // i18n-skip-end
      // English text written for the copies where the English template's own text names English-only things
      const DESC = {
        'wacky-stories': 'The French and Spanish versions of Wacky Word Stories: the same 100 stories for each grade as the English version, retold so the grammar and the jokes work in each language. A fill-in-the-blank word game for kindergarten to grade 6. First collect a word for each numbered line (a noun, a verb, an adjective or an adverb, sometimes with a hint such as “a food”), from a partner or your own ideas, without reading the story. Then copy the words into the story’s numbered blanks and read the wacky result aloud. Kindergarten stories are short and simple, for a teacher to read with the class. Choose a grade, then a kind of writing, then a story number; print the numbered list of titles to choose from. Each blank asks for the form its sentence needs: a masculine or feminine noun, an adjective in the masculine or feminine, singular or plural, or a verb in the infinitive or the past (and in Spanish, the gerund); comparisons with more … than and the most … take the place of English adjectives ending in -er and -est. Print one story or every story of a grade, on one page with a fold line, on two pages, or as the story alone to fill in directly.',
        'word-list': 'Prints a word list (high-frequency words or your own) in columns with tick boxes, or as cut-apart flash cards, in a classroom printing style.',
        'sound-boxes': 'A box for each sound in each word, with a counter dot under each box: push a counter into a box for each sound, then write the letters. Letters that spell one sound share a box; type the word with hyphens to set the boxes yourself.',
      };
      const DESC_FR = { 'long-division': 'Division frames as taught in Quebec (the divisor to the right of the bar, the quotient under it), with the dividend written in and squares for the working. Choose the digits; answers can be exact or have remainders.' };
      const LABEL = { words: { 'My own words (hyphens split the sounds: sh-i-p)': 'My own words (hyphens split the sounds)' }, picWords: { 'Picture word under each letter (apple, ball…)': 'Picture word under each letter' } };
      const ACCENTS = { fr: 'Accented letters (é, è, à, ç …)', es: 'Letters with accents, and ñ' };
      const tr = (l, s) => I18N.withLang(l, () => TX(s));
      function param(p, l) {
        let q = p;
        if (p.k === 'list' && p.type === 'sel') q = Object.assign({}, p, { def: p.def === 'custom' ? 'custom' : l + '-1', options: wordListOpts(l) });
        else if (p.type === 'text' && p.def) q = Object.assign({}, p, { def: DEFS[l][p.def] != null ? DEFS[l][p.def] : tr(l, p.def) });
        else if (p.k === 'which' && p.type === 'sel') q = Object.assign({}, p, { options: p.options.concat([['accents', ACCENTS[l]]]) });
        else if (p.k === 'cpr' && l === 'es') q = Object.assign({}, p, { def: '14', options: [['14', '14 (two rows: a–n, ñ–z)'], ['27', '27 (one long row)'], ['9', '9 (three rows)'], ['7', '7 (four rows)']] });
        else if (p.k === 'coinSet') q = Object.assign({}, p, { def: l === 'fr' ? 'CA' : 'MX' });
        const lab = LABEL[p.k] && LABEL[p.k][p.label];
        return lab ? Object.assign({}, q, { label: lab }) : q;
      }
      let next = Math.max(...TEMPLATES.map(t => t.n)) + 1;
      const made = { en: [], fr: [], es: [] };
      IDS.forEach(id => {
        const t = TEMPLATES.find(x => x.id === id); if (!t) return;
        const base = t.name;
        t.lang = 'en'; t.name = `${base} (${TAG.en})`; made.en.push(t);
        ['fr', 'es'].forEach(l => {
          const nm = tr(l, base);
          const c = Object.assign({}, t, { n: next++, id: `${id}-${l}`, lang: l, name: `${nm.charAt(0).toLocaleUpperCase()}${nm.slice(1)} (${TAG[l]})`,
            desc: (l === 'fr' && DESC_FR[id]) || DESC[id] || t.desc, params: t.params.map(p => param(p, l)) });
          made[l].push(c);
        });
      });
      // These braille sheets are about English braille: they always draw in English
      const braille = TEMPLATES.filter(t => ['braille-contractions', 'tactile-contractions', 'nemeth-chart'].includes(t.id)); braille.forEach(t => { t.lang = 'en'; });
      I18N.keep(made.fr.concat(made.es).map(t => t.name));
      I18N.keep(made.en.concat(braille).map(t => t.name), true); // English names: not translated, but they take the English spelling chosen
      // the list: in each category, the English versions together, then the French, then the Spanish, where the first English one was
      const isLang = new Set(made.en), out = [];
      TEMPLATES.forEach(t => {
        if (!isLang.has(t)) { out.push(t); return; }
        if (made.en.find(x => x.cat === t.cat) !== t) return;
        ['en', 'fr', 'es'].forEach(l => made[l].filter(x => x.cat === t.cat).forEach(x => out.push(x)));
      });
      TEMPLATES.length = 0; out.forEach(t => TEMPLATES.push(t));
    })();
