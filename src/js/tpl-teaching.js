    /**
     * V6.1: the Teaching area. Teaching tools from every part of the app are listed again here, by subject, so a
     * teacher finds them in one place; each template also stays in its own category. Loaded after tpl-lang.js so the
     * French and Spanish copies of the language templates are filed with their English ones.
     */
    (() => {
      const AREA = [
        ['Teaching: maths manipulatives', ['number-rods', 'counters-tokens', 'fraction-strips', 'fraction-circles', 'ten-frames', 'tangram-pentomino',
          'dice-nets', 'platonic-nets', 'solid-nets-2', 'box-nets', 'paper-compass', 'math-flash-cards', 'place-value', 'percent-circle',
          'base-ten-blocks', 'pattern-blocks', 'algebra-tiles', 'spinners', 'geoboard-dots', 'clock-to-make', 'benchmark-cards', 'protractors',
          'play-money-ca', 'play-money-us']],
        ['Teaching: maths sheets and charts', ['square-grid', 'millimetre', 'dot-grid', 'axes-graph', 'isometric', 'iso-hex-dots', 'coordinate-grid', 'four-quadrant',
          'number-line', 'times-table', 'place-value', 'tally-bar', 'unit-circle', 'polar', 'semi-log', 'log-log', 'number-bonds', 'column-grid', 'long-division',
          'word-problem', 'function-tables', 'math-practice', 'angle-practice', 'number-strip', 'number-tracing', 'compass-guide', 'venn',
          'tape-diagrams', 'factors-primes', 'hundred-grids', 'stats-graphs', 'formula-sheet', 'benchmark-cards', 'geoboard-dots']],
        ['Teaching: measurement, time and money', ['metric-info', 'metric-practice', 'metric-tools', 'us-units-info', 'us-units-practice', 'us-units-tools', 'us-units-info-es', 'us-units-practice-es', 'us-units-tools-es', 'printable-rulers', 'paper-compass', 'clock-protractor',
          'clock-times', 'coin-counting', 'number-rods', 'room-measure', 'protractors', 'clock-to-make', 'benchmark-cards', 'scale-maps',
          'play-money-ca', 'play-money-us']],
        ['Teaching: reading and writing', ['primary-lines', 'wide-ruled', 'college-ruled', 'narrow-ruled', 'story-paper', 'primary-journal', 'split-page',
          'print-tracing', 'print-stroke-chart', 'cursive-tracing', 'cursive-stroke-chart', 'print-cursive-chart', 'word-list', 'word-tracing', 'spelling-definitions',
          'copywork', 'alphabet-strip', 'picture-desk-strip', 'name-tracing', 'pre-writing', 'shape-tracing', 'look-cover-write', 'spelling-test', 'word-search', 'scrambled-words',
          'abc-order', 'missing-letters', 'word-sort', 'word-bingo', 'spelling-sentences', 'letter-boxes', 'take-home-spelling', 'crossword-maker', 'frayer-cards',
          'word-flash-cards', 'sound-boxes', 'spelling-choice-board', 'wacky-stories', 'poetry-frames', 'haiku', 'hamburger-paragraph', 'oreo-opinion',
          'essay-outline', 'story-map', 'beginning-middle-end', 'character-traits', 'character-profile', 'somebody-wanted', 'story-wheel', 'reading-log',
          'bookmarks', 'comic-panels', 'storyboard', 'bordered-letter']],
        ['Teaching: organizers and study skills', ['cornell', 'venn', 't-chart', 'kwl-chart', 'concept-web', 'cause-effect', 'main-idea-table', 'sequencing',
          'flowchart', 'cycle-diagram', 'mind-map', 'timeline', 'exit-tickets', 'homework-agenda', 'checklist', 'index-cards', 'claim-evidence-reasoning',
          'task-cards', 'i-can-checklist', 'stars-and-wish', 'rubric', 'single-point-rubric', 'bubble-sheet', 'goal-tracker', 'habit-tracker', 'word-problem']],
        ['Teaching: science and technology', ['lab-notebook', 'lab-report', 'observation-journal', 'weather-log', 'microscope-fields', 'periodic-table',
          'punnett-squares', 'moon-log', 'star-chart', 'planisphere', 'sundial', 'schematic', 'wireframes', 'field-book', 'engineering', 'cycle-diagram',
          'claim-evidence-reasoning', 'flowchart', 'axes-graph', 'tally-bar', 'stats-graphs']],
        ['Teaching: arts, music and health', ['colour-wheel', 'value-scale', 'colour-mixing', 'loomis-heads', 'figure-proportion', 'perspective-grid', 'thumbnails',
          'staff-paper', 'grand-staff', 'guitar-tab', 'chord-charts', 'piano-keys', 'practice-log', 'snowflake-cut', 'meal-planner', 'recipe-card', 'expressions']],
        ['Teaching: social studies and languages', ['world-map', 'country-map', 'canada-us-map', 'canada-labelling', 'us-labelling', 'province-labelling',
          'projection-compare', 'canada-population', 'canada-waterways', 'night-map', 'road-map', 'compass-roses', 'world-graticule', 'globe-gores',
          'map-projections', 'family-tree', 'timeline', 'source-analysis', 'biography-organizer', 'coordinate-grid', 'scale-maps', 'stamps', 'envelopes']],
        ['Teaching: games and early finishers', ['paper-games', 'game-boards', 'dot-to-dot', 'maze-generator', 'bingo-cards', 'crossword-grid', 'sudoku-grids',
          'word-search', 'scrambled-words', 'tangram-pentomino', 'snowflake-cut', 'spinners']],
        ['Teaching: classroom management and forms', ['attendance-month', 'attendance-week', 'sign-in-out', 'form-checklist', 'gradebook', 'skills-checklist',
          'seating-chart', 'notes-grid', 'name-plates', 'class-roster', 'random-groups', 'conference-schedule', 'contact-log', 'group-planner', 'station-rotation',
          'job-chart', 'sticker-chart', 'communication-book', 'name-labels', 'reading-log-tracker', 'weekly-lesson-plan', 'daily-lesson-plan', 'permission-slip', 'student-info-form',
          'positive-notes', 'award-certificate', 'sub-plan', 'visual-schedule', 'all-about-me', 'timetable', 'calendar', 'name-desk-strip', 'picture-desk-strip', 'body-map']]
      ];
      // the French and Spanish copies of a language template go where the English one goes
      const withLang = ids => ids.concat(...ids.map(id => [id + '-fr', id + '-es']));
      AREA.forEach(([cat, ids]) => alsoIn(cat, withLang(ids)));
      // V8 (the I teach door): the spelling book, Seyès paper, and the new pattern, colouring and illusion groups, under the subjects they serve
      const ofCat = c => TEMPLATES.filter(t => t.cat === c).map(t => t.id);
      alsoIn('Teaching: reading and writing', withLang(['my-spelling-book']));
      alsoIn('Teaching: social studies and languages', ['seyes'].concat(ofCat('World & nature patterns')));
      alsoIn('Teaching: arts, music and health', ofCat('Colouring sheets').concat(ofCat('Optical illusions'), ofCat('World & nature patterns'), ofCat('Learn a craft')));
      alsoIn('Teaching: games and early finishers', ofCat('Colouring sheets'));
      alsoIn('Teaching: science and technology', ofCat('Optical illusions'));
      alsoIn('Teaching: maths sheets and charts', ofCat('Maths & drawing patterns'));
    })();
