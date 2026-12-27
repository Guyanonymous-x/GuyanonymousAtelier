    /* The ready-made lists of the word collections (V6.1, Dave, 17 December 2026), since V11.6 taken from the dictionary's own words (WORDBOOK),
     * without the words marked "Probably Not for the Classroom". Each collection gives one list per step (Starter K to 2, Stretch 3 to 6,
     * Expert 7 to 12, and the rare and old words) and one with all of them. The ids are those of V6.1, so that saved settings and links still open.
     * WORD_COLL_DEFS holds each word's meaning, used as crossword clues and on the back of flash cards. */
    const WORD_COLL = [], WORD_COLL_DEFS = {};
    // in the school lists and dictionary, but never picked for a school puzzle or game: these are not words to play with
    // i18n-skip-start
    const NOT_TO_PLAY = new Set(['residential school', 'genocide', 'terrorism']);
    // i18n-skip-end
    (() => {
      const STEPS = [['starter', 'Starter (K to grade 2)', 0, 2], ['stretch', 'Stretch (grades 3 to 6)', 3, 6], ['expert', 'Expert (grades 7 to 12)', 7, 12], ['treasure', 'Treasure (rare and old words)', 0, 12], ['all', 'all tiers', 0, 12]];
      WORDBOOK.forEach(([, id, title, , , rows, rareAt]) => {
        const rare = new Set(rareAt), safe = rows.map((row, at) => ({ word: row[0], def: row[3], grade: row[6], rare: rare.has(at), adult: row[7] })).filter(one => !one.adult && !NOT_TO_PLAY.has(one.word));
        STEPS.forEach(([step, name, from, to]) => {
          // Expert: the common words of grades 7 to 12; where there are fewer than eight, the rare ones of those grades too
          let some = safe.filter(one => one.grade >= from && one.grade <= to && (step === 'all' || one.rare === (step === 'treasure')));
          if (some.length < 8) some = safe.filter(one => one.grade >= from && one.grade <= to);
          if (!some.length) return;
          const key = `wc-${id}-${step}`, words = [...new Set(some.map(one => one.word))];
          WORD_COLL.push([key, `Word collection: ${title}, ${name}, ${words.length} words`, words]);
          WORD_COLL_DEFS[key] = Object.fromEntries(some.map(one => [one.word, one.def]));
        });
      });
    })();
