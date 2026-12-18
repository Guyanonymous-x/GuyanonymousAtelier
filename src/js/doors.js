    /**
     * V8: the doors (Dave, 18 December 2026). The home page offers four doors: "I teach", "I make art",
     * "Paper, Templates, and more" and "Everything". A door shows some of the studio's tools and some of the template
     * groups. A template is behind every door that lists its own group or a group it is also in (alsoIn), so one sheet
     * can be behind several doors. The Everything door is the whole app, as it was before v8.
     * The I teach door has grade chips (K-3, 4-6, 7-9, 10-12), from TEMPLATE_GRADES in grades.js.
     * Search always looks through every template, the ones behind this door first.
     */
    const DOOR_KEY = 'atelier-door', GRADE_KEY = 'atelier-grades';
    const GRADE_BANDS = [['K3', 'K–3'], ['46', '4–6'], ['79', '7–9'], ['1012', '10–12']];
    // the Teaching groups by their short names (the I teach door lists them without "Teaching:")
    // (the name is taken from the group's translation, "Enseignement : lecture et écriture", less its first part)
    const teachShort = c => { const s = TX(c).replace(/^[^:]+:\s*/, ''); return s.charAt(0).toUpperCase() + s.slice(1); };
    const DOORS = [
      { id: 'teach', icon: '🍎', name: 'I teach', desc: 'Worksheets, classroom tools and forms, by subject and grade',
        modes: ['guided', 'practice', 'perspective', 'paper'], start: 'paper', grades: true,
        groups: () => [[null, TEMPLATE_CATS.filter(c => /^Teaching\b/.test(c))]] },
      { id: 'art', icon: '🎨', name: 'I make art', desc: 'Plates, perspective, pattern generators, drawing, colouring and crafts',
        modes: ['guided', 'practice', 'perspective', 'generators', 'lissajous', 'paper'], start: 'guided', figure: true,
        groups: () => [
          ['Patterns', ['World & nature patterns', 'Maths & drawing patterns', 'Mandala', 'Mosaic']],
          ['Colouring and illusions', ['Colouring sheets', 'Optical illusions']],
          ['Drawing', ['Art & design', 'Figure drawing', 'Geometric & drawing grids']],
          ['Lettering', ['Calligraphy']],
          ['Crafts', ['Crafts & textiles', 'Weaving', 'Bracelets & beading', 'Paper models & nets']],
          ['Worldbuilding', ['Maps & worldbuilding']]] },
      { id: 'paper', icon: '📄', name: 'Paper, Templates, and more', desc: 'Graph and lined paper, music paper, planners, maps, braille and more',
        modes: ['paper'], start: 'paper',
        groups: () => [[null, ['General grids', 'Geometric & drawing grids', 'Lined writing', 'Calligraphy', 'Music', 'Planning & organising',
          'Building & home', 'Maps & geography', 'Paper models & nets', 'Games & puzzles', 'Braille']]] },
      { id: 'all', icon: '✦', name: 'Everything', desc: 'Every tool and every template in the atelier', modes: null, figure: true, groups: null }
    ];
    // the template groups that the Pattern Generators list shows too (V8, Dave: "that list should include all the pattern generators available")
    const PATTERN_TEMPLATE_GROUPS = ['World & nature patterns', 'Maths & drawing patterns', 'Mandala', 'Mosaic'];
    let DOOR = null, GRADES_ON = [];
    try { DOOR = localStorage.getItem(DOOR_KEY); } catch (e) { /* ignore */ }
    if (!DOORS.some(d => d.id === DOOR)) DOOR = null;
    try { const g = JSON.parse(localStorage.getItem(GRADE_KEY) || '[]'); if (Array.isArray(g)) GRADES_ON = g.filter(b => GRADE_BANDS.some(x => x[0] === b)); } catch (e) { /* ignore */ }

    // the door in force (Everything until one is chosen)
    function door() { return DOORS.find(d => d.id === (DOOR || 'all')); }
    // the template groups behind a door, or null for every group
    function doorCats(d) { d = d || door(); return d.groups ? d.groups().reduce((a, g) => a.concat(g[1]), []) : null; }
    function inDoor(t, d) { const cs = doorCats(d); return !cs || cs.some(c => inCat(t, c)); }
    function doorAllows(mode, d) { d = d || door(); return !d.modes || d.modes.includes(mode); }
    function doorCount(d) { return TEMPLATES.filter(t => inDoor(t, d)).length; }
    // a template's grade bands (the French and Spanish copies share their English one's)
    function templateGrades(t) { return (typeof TEMPLATE_GRADES !== 'undefined' && TEMPLATE_GRADES[t.id.replace(/-(fr|es)$/, '')]) || null; }
    function gradeOk(t) {
      if (!door().grades || !GRADES_ON.length) return true;
      const g = templateGrades(t);
      return !g || g.some(b => GRADES_ON.includes(b));
    }
    // V8 (Dave): the language sheets (handwriting, spelling, word games...) come in English, French and Spanish; the language
    // chips show the languages a teacher teaches in. Until chips are chosen, only the app's own language is shown.
    const TLANG_KEY = 'atelier-teach-langs', TEACH_LANGS = [['en', 'English'], ['fr', 'Français'], ['es', 'Español']];
    let TLANGS_SET = null;
    try { const g = JSON.parse(localStorage.getItem(TLANG_KEY) || 'null'); if (Array.isArray(g)) TLANGS_SET = g.filter(l => TEACH_LANGS.some(x => x[0] === l)); } catch (e) { /* ignore */ }
    function teachLangs() { return TLANGS_SET && TLANGS_SET.length ? TLANGS_SET : [(typeof I18N !== 'undefined' && I18N.cur) || 'en']; }
    function langOk(t) { return !t.lang || teachLangs().includes(t.lang); }
    // the templates of one entry of the category menu: 'all' is everything behind the door
    function inSection(t, c) { return c === 'all' ? inDoor(t) : inCat(t, c); }
