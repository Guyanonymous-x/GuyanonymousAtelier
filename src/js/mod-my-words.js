    /**
     * V11.8, sheet 1670: your own word collection (idea 8 of 27 December 2026): type words and what they mean, and get a list and a poster in the
     * style of the word collections. Kept as a word list, the words also work in every word puzzle, on flash cards and in the practice on screen.
     * One word on each line: "word: what it means". In the settings it is one text, P.collection.
     */
    const MY_WORDS = (() => {
      // i18n-skip-start
      const BOX = 'of-box mw-box';
      // i18n-skip-end
      const ID = 'my-words', START = 'kind: friendly and ready to help\nbrave: ready to do something even when you are afraid\ncurious: wanting to find out more\ngenerous: happy to share what you have\npatient: able to wait without getting cross\nhonest: telling the truth';
      const { en } = PUNCT, own = text => en(String(text)), TITLE = 'My words', T = WORDART.TONES.words;
      const PICTURES = [['star', 'Star'], ['sun', 'Sun'], ['heart', 'Heart'], ['book', 'Book'], ['pencil', 'Pencil'], ['bulb', 'Light bulb'], ['rocket', 'Rocket'], ['globe', 'Globe'], ['leaf', 'Leaf'], ['apple', 'Apple'], ['owl', 'Owl'], ['cat', 'Cat'], ['fish', 'Fish'], ['dino', 'Dinosaur'], ['castle', 'Castle'], ['note', 'Music note'], ['palette', 'Paint palette'], ['house', 'House'], ['tree', 'Tree'], ['flower', 'Flower']];
      const COLOURS = T.map((_, at) => [String(at), String(at + 1)]);
      // the words of a text: [{ word, def }], each word once
      function read(text) {
        const seen = new Set(), out = [];
        String(text || '').replace(/\u2060/g, '').split(/\n+/).forEach(line => {
          const found = /^\s*(.+?)\s*(?:[:：=\t]|\s[–-]\s)\s*(.*)$/.exec(line), word = (found ? found[1] : line).trim().slice(0, 80), def = found ? found[2].trim().slice(0, 400) : '', key = word.toLocaleLowerCase();
          if (!word || seen.has(key)) return; seen.add(key); out.push({ word, def });
        });
        return out.slice(0, 400);
      }
      const textOf = P => (P.collection === START ? I18N.asTyped(START) : String(P.collection || '')), titleOf = P => (P.sheetTitle === TITLE ? TX(TITLE) : String(P.sheetTitle || '').trim() || TX(TITLE)), cards = P => read(textOf(P));
      // a long title in two rows, cut at the space nearest to its middle
      const rows = title => {
        if (title.length < 15 || !title.includes(' ')) return [title, ''];
        const cut = [...title.matchAll(/ /g)].map(one => one.index).sort((one, two) => Math.abs(one - title.length / 2) - Math.abs(two - title.length / 2))[0]; return [title.slice(0, cut), title.slice(cut + 1)];
      };
      REF11.make(1670, ID, 'Make your own word collection', 'Type your own words and what they mean, and get a list and a colourful poster. Keep the words, and they also work in the word search, the crossword, bingo, flash cards and the practice on screen.',
        { group: 'myWords', tags: 'class', grades: 'K3 46 79 1012', web: true, tall: ['poster'] }, [['poster', 'The poster'], ['list', 'The words and what they mean']],
        [pText('sheetTitle', 'Title', TITLE), Object.assign(pText('collection', 'One word on each line, then a colon and what it means', START), { multi: true }), pSel('picture', 'Picture on the poster', 'star', PICTURES), pSel('tone', 'Colours of the poster', '0', COLOURS), pSel('look', 'Look', 'colour', [['colour', 'In colour'], ['plain', 'Black and white, to colour in']])],
        (K, get) => {
          const P = { sheetTitle: get('sheetTitle'), collection: get('collection') }, all = cards(P), title = titleOf(P); if (!all.length) return { list: [own(title), ['p', 'Type your words first.']] };
          const table = ['table', ['Word', 'Meaning'], [3, 8], all.map(one => [`**${own(one.word)}**`, own(one.def)]), { bold: false }], out = { list: [own(title), all.some(one => one.def) ? table : ['dots', all.map(one => own(one.word))]] };
          if (K.say) {
            const kit = { say: (words, ...rest) => K.say(own(words), ...rest), wideOf: (words, ...rest) => K.wideOf(own(words), ...rest) };
            out.poster = ['', ['draw', 224, () => WORDART.drawn(get('look') === 'plain', () => WORDART.collection(kit, rows(title), get('picture'), all.slice(0, 120).map(one => one.word), T[+get('tone')] || T[0], 0, all.length <= 20 ? 2 : 5))]];
          }
          return out;
        });

      /* ----- the box above the list on screen ----- */
      let box = null, shown = '', timer = 0;
      const make = (tag, words, name) => { const el = document.createElement(tag); if (words) el.textContent = TX(words); if (name) el.className = name; return el; };
      const change = (key, value) => paperChange(TEMPLATES.find(one => one.id === ID), key, value, true);
      // the words as a stored word list, so that the puzzles find them; the same title is the same list
      function keep(P) {
        const all = cards(P), name = titleOf(P).slice(0, 80); if (!all.length) return null;
        let list = STORED_LISTS.words.find(one => one.own && one.name === name); if (!list) { list = { id: newListId(), name, items: [], own: true }; STORED_LISTS.words.push(list); }
        list.items = all.map(one => one.word); list.defs = Object.fromEntries(all.filter(one => one.def).map(one => [one.word, one.def])); saveStoredLists(); return list;
      }
      const USES = [['Word search', 'word-search', {}], ['Crossword', 'crossword-maker', { cwSource: 'defs' }], ['Word bingo', 'word-bingo', {}], ['Flash cards to print', 'word-flash-cards', { wfBack: 'defs' }], ['Quiz to print', 'word-quiz', {}]];
      function use(id, more) {
        const list = keep(getPaperParams(currentTemplate())), tpl = TEMPLATES.find(one => one.id === id); if (!list) { showToast('Type your words first.'); return; }
        selectTemplate(id); setPaperParam(tpl, 'list', 'my:' + list.id); Object.entries(more).forEach(([key, value]) => setPaperParam(tpl, key, value)); setPaperParam(tpl, 'skip', '');
        if (tpl.params.some(one => one.k === 'sheetTitle')) setPaperParam(tpl, 'sheetTitle', list.name); buildPaperControls(); updateHUD(); requestRedraw();
      }
      function mount(page, tpl) {
        const old = page.querySelector('.mw-box'); if (!tpl || tpl.id !== ID) { if (old) old.remove(); box = null; return; }
        const P = getPaperParams(tpl), now = [textOf(P), titleOf(P), I18N.menu, STORED_LISTS.words.length].join('|'), busy = box && box.contains(document.activeElement) && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName);
        if (old && old === box && (now === shown || busy)) { shown = now; return; }
        const open = box ? box.open : true; if (old) old.remove(); shown = now; box = make('details', '', BOX); box.open = open;
        const title = make('input'), area = make('textarea'), told = make('p', '', 'of-tip'), row = make('div', '', 'of-add'), more = make('select'), mine = make('select'), labelled = (words, el) => { const label = make('label', '', 'cf-label'); label.append(make('span', words), el); return label; };
        const count = () => { const all = read(area.value); told.textContent = TX('{1} words, {2} of them with a meaning', all.length, all.filter(one => one.def).length); };
        title.type = 'text'; title.autocomplete = area.autocomplete = 'off'; title.value = titleOf(P); area.rows = 8; area.value = textOf(P).replace(/\u2060/g, ''); told.setAttribute('role', 'status'); count();
        const both = () => { clearTimeout(timer); change('sheetTitle', title.value); change('collection', area.value); };
        title.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(both, 600); }); area.addEventListener('input', () => { count(); clearTimeout(timer); timer = setTimeout(both, 600); });
        more.append(make('option', 'Choose a collection'));
        WORDBOOK.map(([, id, name]) => [id, name]).sort((one, two) => one[1].localeCompare(two[1])).forEach(([id, name]) => { const option = make('option'); option.value = id; option.textContent = I18N.mark(name); more.append(option); });
        more.addEventListener('change', () => {
          const list = WORDBOOK.find(one => one[1] === more.value); if (!list) return;
          const have = new Set(read(area.value).map(one => one.word.toLocaleLowerCase())), add = PRACTISE.mixed(list[5].filter(one => !one[7] && !NOT_TO_PLAY.has(one[0]) && !have.has(one[0].toLocaleLowerCase()))).slice(0, 10);
          area.value = (area.value.trim() ? area.value.trim() + '\n' : '') + add.map(one => `${one[0]}: ${one[3]}`).join('\n'); more.selectedIndex = 0; both();
        });
        box.append(make('summary', 'Your words'), make('p', 'Type one word on each line, then a colon and what it means. The meaning may be left out.', 'of-tip'), labelled('Title', title), labelled('Words and meanings', area), told, labelled('Add ten words from a collection', more));
        const kept = STORED_LISTS.words.filter(one => one.own);
        if (kept.length) {
          mine.append(make('option', 'Choose one of your collections')); kept.forEach(one => { const option = make('option'); option.value = one.id; option.textContent = I18N.mark(`${one.name} (${one.items.length})`); mine.append(option); });
          mine.addEventListener('change', () => { const list = storedList('words', mine.value); if (!list) return; title.value = list.name; area.value = list.items.map(word => (list.defs && list.defs[word] ? `${word}: ${list.defs[word]}` : word)).join('\n'); count(); both(); }); box.append(labelled('Open a collection that you kept', mine));
        }
        const button = (words, go) => { const one = make('button', words, 'sw-tool'); one.type = 'button'; one.addEventListener('click', go); return one; };
        row.append(button('Keep this collection', () => { both(); const list = keep(getPaperParams(tpl)); showToast(list ? TX('Kept “{1}” with your word lists. “Stored here” says for how long.', list.name) : 'Type your words first.'); }), button('See the poster', () => { both(); SHEET_BAR.drawn.add(ID); requestRedraw(); }), make('b', 'Use these words in:'), ...USES.map(([name, id, how]) => button(name, () => { both(); use(id, how); })));
        box.append(row); page.insertBefore(box, page.querySelector('article'));
      }
      return { mount, read, cards, keep, use, titleOf, ID };
    })();
