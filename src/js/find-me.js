    /**
     * V11.8: "Find me something" (idea 6 of 27 December 2026), at the top of the library: say who it is for, what about, how long and what sort,
     * and get six things to do. How long something takes is a guess from what kind of thing it is, and the page says so.
     */
    const FIND_ME = (() => {
      const TOPICS = [['any', 'Anything'], ['maths', 'Maths & science'], ['language', 'Reading, writing & languages'], ['words', 'Words and word play'], ['geography', 'Maps, history & the world'], ['drawing', 'Drawing and lettering'], ['colouring', 'Colouring and illusions'], ['crafts', 'Crafts'], ['patterns', 'Patterns and geometry'], ['music', 'Music'], ['games', 'Games and puzzles'], ['feelings', 'Health and getting along']];
      const TIMES = [['any', 'As long as it takes'], ['short', 'About 10 to 15 minutes'], ['middle', 'About half an hour'], ['long', 'An hour or more']];
      const SORTS = [['any', 'Any sort'], ['paper', 'To do with a pencil'], ['make', 'To make or cut out'], ['colour', 'To colour in'], ['play', 'To play or solve'], ['draw', 'To draw step by step'], ['wall', 'For the wall']];
      // i18n-skip-start
      const pick = { grade: 'any', topic: 'any', time: 'any', sort: 'any' }; let shown = [], gone = new Set(), near = false, open = false;
      const topicOf = it => {
        const place = it.section.name, group = it.group.name; if (/^Music/.test(place)) return 'music'; if (/^Games/.test(place) || /^(Word puzzles$|Word games)/.test(group)) return 'games'; if (/getting along/.test(group)) return 'feelings';
        if (/^Math/.test(place)) return 'maths'; if (/^Reading/.test(place)) return 'language'; if (/^(Word|Dictionary|Posters)/.test(place)) return 'words'; if (/^Maps/.test(place)) return 'geography'; if (/^Drawing/.test(place)) return 'drawing'; if (/^Colouring/.test(place)) return 'colouring'; if (/^Crafts/.test(place)) return 'crafts';
        return it.section.shelf === 'patterns' || it.shelf === 'patterns' || /^(Pattern|Islamic|Sacred|Harmonics)/.test(place) ? 'patterns' : '';
      };
      const SLOW = /^(Learn a craft|Sewing|Weaving|Knitting|Quilt|Solids|Mosaic|Figure Studio|Perspective|Illusions and moving|Plays|Novels|Board, dice)/, QUICK = /^(Mazes|Alphabet|Punctuation|Illusions to look|Spelling|Word puzzles|Pictures, boards|Marking|Number and|Measuring|Cut-out)/;
      const timesOf = it => { const group = it.group.name, kind = it.kind; if (SLOW.test(group)) return ['long', 'middle']; if (QUICK.test(group)) return ['short', 'middle']; return { step: ['middle', 'long'], maker: ['middle', 'long'], picture: ['middle', 'long'], make: ['middle', 'long'], game: ['short', 'middle'], work: ['short', 'middle'], chart: ['short'] }[kind] || ['middle']; };
      const fitsSort = (it, sort) => { const kind = it.kind; return { any: kind !== 'chart', paper: kind === 'work', make: kind === 'make' || it.tags.has('use:cut'), colour: it.tags.has('use:colour') || kind === 'picture', play: kind === 'game', draw: kind === 'step', wall: kind === 'chart' }[sort]; };
      const ADULT = /not for the classroom/, IDLE = new Set(['blank', 'form', 'guide']);
      // everything that can be suggested for these answers; relax leaves the time out, then the sort
      function found(relax) {
        const seen = new Set(); return LIB.items.filter(it => {
          if (!ARRANGE.shown(it) || IDLE.has(it.kind) || ADULT.test(it.group.name) || !libLangOk(it)) return false; if (pick.grade !== 'any' && !it.tags.has('grade:' + pick.grade) && !it.tags.has('grade:any') && (it.type === 'sheet' || pick.grade === 'K3')) return false; // the drawing plates and pattern makers have no grade: from grade 4
          if (pick.topic !== 'any' && topicOf(it) !== pick.topic) return false;
          if (relax < 2 && !fitsSort(it, pick.sort)) return false; if (relax < 1 && pick.time !== 'any' && !timesOf(it).includes(pick.time)) return false; if (seen.has(it.src)) return false; seen.add(it.src); return true;
        });
      }
      // i18n-skip-end
      const mixed = list => { const out = list.slice(); for (let at = out.length - 1; at > 0; at--) { const other = Math.floor(Math.random() * (at + 1)); [out[at], out[other]] = [out[other], out[at]]; } return out; };
      function look() {
        let relax = 0, all = found(0); while (!all.length && relax < 2) all = found(++relax); near = relax > 0; let fresh = all.filter(it => !gone.has(it.key)); if (fresh.length < Math.min(6, all.length)) { gone = new Set(); fresh = all; }
        // six from as many groups as there are
        const groups = new Map(); mixed(fresh).forEach(it => { if (!groups.has(it.group)) groups.set(it.group, []); groups.get(it.group).push(it); }); shown = []; for (let turn = 0; shown.length < 6 && turn < 6; turn++) for (const list of groups.values()) if (list[turn] && shown.length < 6) shown.push(list[turn]);
        shown.forEach(it => gone.add(it.key)); return shown;
      }
      function box() {
        const host = libEl('details', 'find-me'), ask = libEl('div', 'find-me-ask'), out = libEl('div', 'find-me-out'); host.open = open; host.addEventListener('toggle', () => { open = host.open; }); host.append(libEl('summary', '', 'Find me something to do'));
        const choose = (key, label, options) => { const one = libEl('label', ''), list = document.createElement('select'); list.className = 'pp-select'; options.forEach(([value, name]) => { const option = libEl('option', '', name); option.value = value; option.selected = pick[key] === value; list.append(option); }); list.addEventListener('change', () => { pick[key] = list.value; gone = new Set(); shown = []; out.innerHTML = ''; }); one.append(libEl('span', '', label), list); ask.append(one); };
        choose('grade', 'Who is it for?', [['any', 'Any age']].concat(TAG_GROUPS.find(group => group[0] === 'grade')[2].filter(one => one[0] !== 'any').map(([value, name]) => [value, TX('Grades {1}', name)]))); choose('topic', 'What about?', TOPICS); choose('time', 'How long?', TIMES); choose('sort', 'What sort?', SORTS);
        const show = () => { out.innerHTML = ''; if (!shown.length) return; if (near) out.append(libEl('p', 'find-me-note', 'Nothing fits all of that, so these are close to it.')); const grid = libEl('div', 'lib-grid'); shown.forEach(it => grid.append(libCard(it, true))); out.append(grid, libEl('p', 'find-me-note', 'The times are a guess. You know best how long your group needs.')); go.textContent = TX('Show me others'); };
        const go = libEl('button', 'brass-btn find-me-go', 'Find something'); go.type = 'button'; go.addEventListener('click', () => { look(); if (!shown.length) out.replaceChildren(libEl('p', 'find-me-note', 'Nothing fits. Try another answer.')); else show(); }); ask.append(go); host.append(ask, out); show(); return host;
      }
      return { box, look, pick, found, TOPICS, TIMES, SORTS, isNear: () => near };
    })();
