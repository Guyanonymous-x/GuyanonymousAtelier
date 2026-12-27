    /**
     * The bar of output types (Dave, 27 December 2026: "if they aren't valid for the current template, indicate as such by greying them out"):
     * every button keeps its place; one that cannot work with what is open is grey, says why when it is pointed at, and says it again when it is clicked.
     */
    const OUTPUTS = (() => {
      const paper = () => state.mode === 'paper', plate = () => state.mode === 'guided' || state.mode === 'practice';
      const stepsNow = () => { try { return getActiveExportContext().steps.length; } catch (e) { return 0; } };
      // for each button: why it cannot be used now, or nothing
      const WHY = {
        'btn-export-lesson-pdf': () => (!paper() && !stepsNow() ? 'This drawing has no lesson with steps.' : ''),
        'btn-step-sheets': () => (plate() ? '' : 'Step sheets are made from the plate lessons: open a plate first.'),
        'btn-colouring': () => (plate() ? '' : 'Colouring pages are made from the plates: open a plate first.'),
        'btn-make': () => (paper() && !p3dThing() ? 'This sheet cannot be made as a 3D object. Make works with plates, generators and sheets that can be printed in 3D.' : ''),
        'btn-braille': () => (paper() ? '' : 'Braille files are made from the sheets of the library: open a sheet first.')
      };
      // on a sheet these two do something else than on a drawing, so they say so
      const OTHER = {
        'btn-export-pattern-pdf': ['Save PDF', 'Download every page of this sheet as a PDF'],
        'btn-export-lesson-pdf': ['Booklet PDF', 'Download a booklet: the first page of every sheet in this group of the library'],
        'btn-worksheet': [null, 'Download this sheet as a PDF, ready to print']
      };
      const own = new Map(); let last = '';
      function put(btn, words, title) {
        if (words !== null && btn.firstElementChild === null && btn.textContent.trim() !== words) btn.textContent = words;
        if (btn.title !== title) btn.title = title;
      }
      function sync() {
        if (typeof document === 'undefined' || !document.getElementById) return;
        const key = [state.mode, paper() ? currentTemplate().id : state.mode === 'generators' ? state.generators.activeId : state.patternIndex, I18N.menu].join('|'); if (key === last) return; last = key;
        Object.keys(Object.assign({}, WHY, OTHER)).forEach(id => {
          const btn = document.getElementById(id); if (!btn || !btn.setAttribute) return;
          if (!own.has(id)) own.set(id, OWN[id]);
          const [words, title] = paper() && OTHER[id] ? OTHER[id] : own.get(id), why = WHY[id] ? WHY[id]() : '';
          put(btn, words === null ? null : TX(words), TX(why || title));
          if (why) btn.setAttribute('aria-disabled', 'true'); else btn.removeAttribute('aria-disabled');
        });
      }
      const OWN = {
        'btn-export-pattern-pdf': ['Pattern PDF', 'Download Pattern Sheet PDF'], 'btn-export-lesson-pdf': ['Lesson PDF', 'Download Step-by-Step Lesson PDF'],
        'btn-worksheet': [null, 'Download a practice sheet PDF: the construction in light grey to trace over'],
        'btn-step-sheets': [null, 'Download the lesson as a workbook: numbered step diagrams with their instructions, six to a page'], 'btn-colouring': [null, 'Download colouring-book pages: the pattern lines only, A4 or US Letter'],
        'btn-make': [null, 'Make real things from this drawing, such as a tile that repeats without a seam'], 'btn-braille': [null, 'Save braille files: print PDF, BRF and PEF for embossers, or tactile graphics for swell paper']
      };
      function start() {
        document.getElementById('tool-row')?.addEventListener('click', e => {
          const btn = e.target && e.target.closest && e.target.closest('[aria-disabled="true"]'); if (!btn) return;
          e.stopPropagation(); e.preventDefault(); const why = WHY[btn.id] && WHY[btn.id](); if (why) showToast(TX(why));
        }, true);
        last = ''; sync();
      }
      return { sync, start, WHY };
    })();
