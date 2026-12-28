    /**
     * V8, V10: the doors (Dave, 18 December 2026). The home page offers four doors: "I teach", "I make art",
     * "Paper, Templates, and more" and "Everything". Since v10 a door is a filter on the one library (library.js): it shows
     * the items that suit it, its own shelves first, and an item can be behind several doors. Everything is the whole library.
     * Search always looks through every item, the ones behind this door first.
     */
    const DOOR_KEY = 'atelier-door';
    const HOME_WORDS = 'For home, not school';   // the topic of word lists that are not for a classroom
    const DOORS = [
      { id: 'teach', icon: '🍎', name: 'I teach', desc: 'Worksheets, classroom tools and forms, by subject and grade', first: ['teach', 'room'], grades: true,
        has: it => ['teach', 'room', 'look'].includes(it.shelf.id) || (it.shelf.id === 'words' && it.group.name !== HOME_WORDS) || it.tags.has('use:class') },
      { id: 'art', icon: '🎨', name: 'I make art', desc: 'Drawing, colouring, crafts, patterns and sacred geometry', first: ['draw', 'make', 'patterns'],
        has: it => ['draw', 'make', 'patterns'].includes(it.shelf.id) },
      { id: 'paper', icon: '📄', name: 'Paper, Templates, and more', desc: 'Graph and lined paper, music paper, planners, maps, braille and more', first: ['paper', 'home', 'games'],
        has: it => ['paper', 'home', 'games'].includes(it.shelf.id) || ['maps', 'music'].includes(it.section.id) || /^(Braille|Sheets to feel|Escape room)$/.test(it.group.name) || (it.type === 'sheet' && (it.kind === 'blank' || it.kind === 'form')) },
      { id: 'words', icon: '📖', name: 'Words', desc: 'A dictionary of lost, old and less used words, word collections, word puzzles and games', first: ['words'],
        has: it => it.places.some(g => g.section.shelf.id === 'words') },
      { id: 'all', icon: '✦', name: 'Everything', desc: 'Every tool and every template in the atelier', first: [], has: () => true }
    ];
    let DOOR = null;
    try { DOOR = localStorage.getItem(DOOR_KEY); } catch (e) { /* ignore */ }
    if (!DOORS.some(d => d.id === DOOR)) DOOR = null;

    // the door in force (Everything until one is chosen)
    function door() { return DOORS.find(d => d.id === (DOOR || 'all')); }
    function inDoor(it, d) { return (d || door()).has(it); }
    // how many items are behind a door (a sheet in three languages counts once)
    function doorCount(d) { return LIB.items.filter(it => !it.copyOf && ARRANGE.shown(it) && inDoor(it, d)).length; }
    // the shelves behind the door, its own first
    function doorShelves() {
      const d = door(), has = ARRANGE.list().filter(s => ARRANGE.list(s).some(x => libCount(ARRANGE.itemsOf(x))));
      return has.filter(s => d.first.includes(s.id)).concat(has.filter(s => !d.first.includes(s.id)));
    }
    // V8 (Dave): the language sheets (handwriting, spelling, word games...) come in English, French and Spanish; the language
    // chips show the languages a teacher teaches in. Until chips are chosen, only the app's own language is shown.
    const TLANG_KEY = 'atelier-teach-langs', TEACH_LANGS = [['en', 'English'], ['fr', 'Français'], ['es', 'Español']];
    let TLANGS_SET = null;
    try { const g = JSON.parse(localStorage.getItem(TLANG_KEY) || 'null'); if (Array.isArray(g)) TLANGS_SET = g.filter(l => TEACH_LANGS.some(x => x[0] === l)); } catch (e) { /* ignore */ }
    function teachLangs() { return TLANGS_SET && TLANGS_SET.length ? TLANGS_SET : [(typeof I18N !== 'undefined' && I18N.cur) || 'en']; }
    function langOk(t) { return !t.lang || teachLangs().includes(t.lang); }
