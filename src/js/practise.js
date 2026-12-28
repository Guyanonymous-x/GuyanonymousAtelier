    /**
     * V11.8: practise words on screen (idea 7 of 27 December 2026): flash cards to turn over and four kinds of quiz, with the words of any word
     * collection, the dictionary, a mix, or your own. A box above the page; no sound, no clock, and no result is kept.
     * Sheet 1671 is the same as a printed quiz.
     */
    const PRACTISE = (() => {
      const WAYS = [['cards', 'Flash cards to turn over'], ['means', 'Quiz: what does the word mean?'], ['word', 'Quiz: which word is it?'], ['gap', 'Quiz: which word is missing?'], ['type', 'Quiz: type the word']], MANY = [['10', '10 words'], ['20', '20 words'], ['40', '40 words'], ['all', 'All the words']];
      const mixed = list => { const out = list.slice(); for (let at = out.length - 1; at > 0; at--) { const other = Math.floor(Math.random() * (at + 1)); [out[at], out[other]] = [out[other], out[at]]; } return out; };
      // i18n-skip-start
      const same = text => String(text).normalize('NFC').replace(/[’‘`´]/g, '\'').replace(/\s+/g, ' ').trim().toLocaleLowerCase(), bare = text => same(text).normalize('NFD').replace(/\p{M}/gu, '');
      const plain = text => String(text || '').replace(/\*\*|\u2060/g, '');
      const hidden = (text, word) => plain(text).replace(new RegExp(`(^|[^\\p{L}])${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}])`, 'giu'), '$1_____');
      const FULL = /^words-full-/, SCHOOL = /^words-/, once = list => { const seen = new Set(); return list.filter(one => one.word && one.def && !seen.has(same(one.word)) && seen.add(same(one.word))); };
      const card = row => ({ word: row[0], def: plain(row[3]), line: plain(row[4]) }), suits = (row, full, P) => !NOT_TO_PLAY.has(row[0]) && (row[7] === 1 ? full && !!P.adult : row[7] ? full : full || !P.grade || P.grade === 'all' || row[6] <= +P.grade);
      const has = tpl => !!tpl && (tpl.id === 'word-quiz' || tpl.id === MY_WORDS.ID || SCHOOL.test(tpl.id));
      let lines = null; const lineOf = word => { if (!lines) { lines = new Map(); WORDBOOK.forEach(list => list[5].forEach(row => { if (!lines.has(row[0])) lines.set(row[0], plain(row[4])); })); } return lines.get(word) || ''; };
      // the words of the page that is open, as cards
      function cardsOf(tpl, P) {
        if (tpl.id === MY_WORDS.ID) return once(MY_WORDS.cards(P));
        if (tpl.id === 'word-quiz') return once(wordsFor(P).map(word => ({ word: plain(word), def: plain(wordCollDef(P, plain(word))), line: /^my:/.test(P.list) ? '' : lineOf(plain(word)) })));
        const full = FULL.test(tpl.id), id = tpl.id.replace(full ? FULL : SCHOOL, ''), list = WORDBOOK.find(one => one[1] === id); if (list) return once(list[5].filter(row => suits(row, full, P)).map(card));
        if (id !== 'dictionary') return [];
        return once(WORDPAGES.ALL.filter(row => suits(row, full, P) && (P.part ? WORDPART_SEARCH.has(row[0], P.part) : (P.which === 'all' || WORDPAGES.less(row)) && (P.letter === 'all' || WORDPAGES.first(row) === P.letter))).map(card));
      }
      const fits = { gap: one => !!one.line && hidden(one.line, one.word) !== one.line };
      // i18n-skip-end
      const make = (tag, words, name) => { const el = document.createElement(tag); if (words) el.textContent = TX(words); if (name) el.className = name; return el; }, said = (tag, text, name) => { const el = make(tag, '', name); el.textContent = I18N.mark(String(text)); return el; };
      const button = (words, go, name) => { const one = make('button', words, name || 'sw-tool'); one.type = 'button'; one.addEventListener('click', go); return one; };
      let box = null, deck = [], mark = '', way = 'cards', many = '10';
      const signOf = (tpl, P) => tpl.id + '|' + I18N.menu + '|' + JSON.stringify(P), stage = (...kids) => box.querySelector('.pr-stage').replaceChildren(...kids);
      function close() { if (box) box.remove(); box = null; }
      function open(page, tpl) {
        close(); const P = getPaperParams(tpl); deck = cardsOf(tpl, P); mark = signOf(tpl, P); box = make('div', '', 'of-box pr-box'); box.append(make('b', 'Practise these words'), make('div', '', 'pr-stage')); page.insertBefore(box, page.querySelector('article')); choose();
      }
      function choose(focus) {
        if (deck.length < 2) { stage(make('p', 'There have to be at least two words with a meaning. Choose other words or a higher grade.', 'of-tip'), button('Close', close)); return; }
        const row = make('div', '', 'pr-ask'), pick = (label, options, now, set) => {
          const one = make('label', '', 'cf-label'), list = make('select'); options.forEach(([value, name]) => { const option = make('option', name); option.value = value; option.selected = value === now; list.append(option); }); list.addEventListener('change', () => set(list.value)); one.append(make('span', label), list); return one;
        };
        const ways = WAYS.filter(([id]) => !fits[id] || deck.filter(fits[id]).length > 1); if (!ways.some(([id]) => id === way)) way = 'cards';
        row.append(pick('How?', ways, way, value => { way = value; }), pick('How many?', MANY.filter(([id]) => id === 'all' || +id < deck.length), +many < deck.length ? many : 'all', value => { many = value; }));
        const go = button('Start', () => start(mixed(deck.filter(fits[way] || (() => true))).slice(0, many === 'all' ? 9999 : +many))), foot = make('div', '', 'of-add'); foot.append(go, button('Close', close));
        stage(said('p', TX('{1} words are ready. Nothing is timed, and no result is kept.', deck.length), 'of-tip'), row, foot); if (focus) go.focus();
      }
      function start(list) {
        let at = 0, right = 0; const missed = [], total = list.length, head = () => said('p', TX('{1} of {2}', at + 1, total), 'pr-count');
        const foot = (...kids) => { const el = make('div', '', 'of-add'); el.append(...kids, button('Stop', () => (at ? finish() : choose(true)))); return el; };
        const next = good => { if (good) right++; else missed.push(list[at]); at++; if (at < total) show(); else finish(); };
        // the answer is said in words, not only in a colour
        const answer = (good, one, note) => {
          const el = make('div', '', 'pr-told ' + (good ? 'pr-good' : 'pr-bad')); el.setAttribute('role', 'status'); el.append(make('b', good ? 'Right!' : 'Not this time.'), said('span', ` ${one.word}: ${one.def}`)); if (note) el.append(make('p', note)); if (one.line) el.append(said('i', one.line)); return el;
        };
        function showCard(one) {
          const under = make('div', '', 'pr-under'), face = button('', () => { back = !back; paint(); if (!under.childNodes.length) under.append(foot(button('I knew it', () => next(true)), button('Not yet', () => next(false)))); }, 'pr-card'); let back = false;
          const paint = () => { face.replaceChildren(...(back ? [said('span', one.def, 'pr-def'), ...(one.line ? [said('i', one.line)] : [])] : [said('span', one.word, 'pr-word')]), make('small', back ? 'Press to see the word' : 'Press to turn it over')); face.classList.toggle('pr-back', back); };
          face.setAttribute('aria-live', 'polite'); paint(); stage(head(), face, under); face.focus({ preventScroll: true });
        }
        function show() {
          const one = list[at]; if (way === 'cards') { showCard(one); return; }
          const ask = make('p', { means: 'What does this word mean?', word: 'Which word means this?', gap: 'Which word is missing?', type: 'Type the word that means this.' }[way], 'pr-line'), main = said('p', way === 'means' ? one.word : hidden(way === 'gap' ? one.line : one.def, one.word), way === 'means' ? 'pr-word' : 'pr-def'), under = make('div', '', 'pr-under');
          const on = (good, note) => { const go = button(at + 1 < total ? 'Next' : 'See how it went', () => next(good)); under.replaceChildren(answer(good, one, note), foot(go)); go.focus({ preventScroll: true }); go.scrollIntoView({ block: 'nearest' }); };
          under.append(foot());
          if (way === 'type') {
            const form = make('form', '', 'pr-type'), field = make('input'), check = make('button', 'Check', 'sw-tool'); field.type = 'text'; field.autocomplete = 'off'; field.spellcheck = false; field.setAttribute('autocorrect', 'off'); field.setAttribute('autocapitalize', 'none'); field.setAttribute('aria-label', TX('Your answer')); check.type = 'submit';
            form.append(field, check, said('span', TX('It begins with “{1}”.', [...one.word][0]), 'of-tip'));
            form.addEventListener('submit', event => { event.preventDefault(); if (!field.value.trim() || field.disabled) return; const good = bare(field.value) === bare(one.word), exact = same(field.value) === same(one.word); field.disabled = check.disabled = true; on(good, good && !exact ? 'Look at the accents once more.' : ''); });
            stage(head(), ask, main, form, under); field.focus({ preventScroll: true }); return;
          }
          const others = mixed(deck.filter(other => same(other.word) !== same(one.word) && same(other.def) !== same(one.def))).slice(0, 3), group = make('div', '', 'pr-choices' + (way === 'means' ? ' pr-long' : ''));
          mixed([one, ...others]).forEach(other => {
            const choice = button('', () => { [...group.children].forEach(el => { el.disabled = true; if (el.right) { el.classList.add('pr-yes'); el.prepend('✓ '); } else if (el === choice) { el.classList.add('pr-no'); el.prepend('✗ '); } }); on(other === one); }, 'pr-choice');
            choice.right = other === one; choice.append(I18N.mark(way === 'means' ? hidden(other.def, other.word) : other.word)); group.append(choice);
          });
          stage(head(), ask, main, group, under); group.firstChild.focus({ preventScroll: true });
        }
        function finish() {
          const told = said('p', TX('{1} of {2} right.', right, at), 'pr-word'), kids = [told]; told.setAttribute('role', 'status');
          if (missed.length) { const again = make('ul', '', 'pr-list'); missed.forEach(one => { const row = make('li'); row.append(said('b', one.word), said('span', ': ' + one.def)); again.append(row); }); kids.push(make('p', 'Look at these once more:'), again); } else kids.push(make('p', 'You knew all of them.'));
          const under = make('div', '', 'of-add'), more = button('Practise more', () => choose(true)), first = missed.length ? button('Practise these again', () => start(mixed(missed))) : more; under.append(...new Set([first, more]), button('Close', close)); stage(...kids, under); first.focus({ preventScroll: true });
        }
        show();
      }
      // called whenever the page on screen is made again: other words, another sheet or another language begin anew
      function mount(page, tpl) {
        if (!has(tpl)) { close(); return; } const now = signOf(tpl, getPaperParams(tpl)); if (mark === now) return; // closed by the person: it stays closed
        const was = !!box; close(); mark = ''; if (was || tpl.id === 'word-quiz') open(page, tpl);
      }
      return { has, cardsOf, open, close, mount, mixed, hidden, button: make2 => make2('Practise on screen', () => { open(document.getElementById('sheet-web'), currentTemplate()); box.scrollIntoView({ block: 'start' }); }) };
    })();

    /* ----- sheet 1671: the same as a printed quiz ----- */
    (() => {
      const LISTS = [['mix', 'A mix: word collections and dictionary (choose below)']].concat(WORD_COLL.map(one => [one[0], one[1]])), PER = 10, { tw } = KIT;
      const params = WORD_PARAMS.filter(one => one.k !== 'words').map(one => (one.k === 'list' ? Object.assign(pSel('list', 'Word list', 'mix', LISTS), { dyn: 'words' }) : one.k === 'mix' ? Object.assign({}, one, { def: 'space' }) : one));
      const quizOf = P => PRACTISE.cardsOf({ id: 'word-quiz' }, P), partsOf = P => Math.max(1, Math.ceil(quizOf(P).length / PER)), own = text => I18N.mark(String(text)), typed = { free: true };
      const wrap = (text, size, room) => { const out = []; let line = ''; text.split(' ').forEach(word => { const more = line ? line + ' ' + word : word; if (line && tw(more, size) > room) { out.push(line); line = word; } else line = more; }); out.push(line); return out; };
      function top(g, P, A, key) {
        let y = A.y; const title = P.sheetTitle ? TX(P.sheetTitle) + (key ? ' ' + TX('(answer key)') : '') : '', right = A.x + A.w, mid = A.x + A.w * 0.62;
        if (title) { g.text(title, A.x, y + 5.5, Object.assign({ size: Math.min(6, 6 * A.w / tw(title, 6, true)), bold: true }, typed)); y += 11; }
        if (P.nameLine && !key) [['Name:', A.x, mid - 4], ['Date:', mid, right]].forEach(([name, from, to]) => { g.text(name, from, y + 5, { size: 3.6, bold: true }); g.line(from + tw(TX(name), 3.6, true) + 2, y + 5.6, to, y + 5.6, { c: P.ink2, w: 0.3 }); });
        return y + (P.nameLine && !key ? 11 : 0);
      }
      function answers(g, A, y, mine, first) {
        mine.forEach((one, at) => { g.text(own(`${first + at}. ${one.word}`), A.x, y + 5, Object.assign({ size: Math.min(4.4, 4.4 * A.w * 0.35 / tw(`${first + at}. ${one.word}`, 4.4, true)), bold: true }, typed)); const lines = wrap(one.def, 3.6, A.w * 0.61); lines.forEach((line, nth) => g.text(own(line), A.x + A.w * 0.38, y + 5 + nth * 4.8, Object.assign({ size: 3.6 }, typed))); y += Math.max(9, lines.length * 4.8 + 4); });
      }
      function questions(g, P, A, y, mine, first) {
        if (P.bank) {
          const lines = [[]]; let used = 0; mine.map(one => one.word).sort(langCompare).forEach(word => { const need = tw(word, 4.2, true) + 8; if (used + need > A.w - 6 && used) { lines.push([]); used = 0; } lines[lines.length - 1].push([word, used]); used += need; });
          const tall = lines.length * 7.4 + 3.4; g.rect(A.x, y, A.w, tall, { c: P.ink2, w: 0.4 }); lines.forEach((line, nth) => line.forEach(([word, x]) => g.text(own(word), A.x + 5 + x, y + 6.8 + nth * 7.4, Object.assign({ size: 4.2, bold: true }, typed)))); y += tall + 4;
        }
        g.text('Write the word that goes with each meaning.', A.x, y + 4, { size: 4 }); y += 8; const step = Math.min(22, (A.y + A.h - y) / Math.max(mine.length, 6)), left = A.x + A.w * 0.38, room = A.w * 0.61;
        mine.forEach((one, at) => {
          const text = PRACTISE.hidden(one.def, one.word); let size = 4.2, lines = wrap(text, size, room); while (lines.length * size * 1.25 > step - 3 && size > 2.6) { size -= 0.2; lines = wrap(text, size, room); }
          const base = y + step * 0.55; g.text(own(`${first + at}.`), A.x, base, Object.assign({ size: 4.2, bold: true }, typed)); g.line(A.x + 10, base + 1, left - 4, base + 1, { c: P.ink2, w: 0.3 }); lines.forEach((line, nth) => g.text(own(line), left, base + (nth - (lines.length - 1) / 2) * size * 1.25, Object.assign({ size }, typed))); y += step;
        });
      }
      defTemplate(1671, 'word-quiz', 'Practise words: flash cards and quizzes', 'Spelling & word work', 'Practise words on screen: turn over flash cards, choose the meaning, find the missing word or type the word. The words come from any word collection, the dictionary or your own list. On paper it is a quiz, with an answer page.',
        params.concat([pText('sheetTitle', 'Title', 'Word quiz'), pBool('nameLine', 'Name and date line', true), pBool('bank', 'The words in a box at the top', true), pBool('key', 'Add an answer-key page', true)]),
        (g, P, A, page) => {
          const parts = partsOf(P), key = P.key && page >= parts, now = (key ? page - parts : page) || 0, mine = quizOf(P).slice(now * PER, now * PER + PER);
          g.layer('Quiz', () => { const y = top(g, P, A, key); if (!mine.length) g.text('Choose words that have a meaning.', A.x, y + 6, { size: 4.4 }); else if (key) answers(g, A, y, mine, now * PER + 1); else questions(g, P, A, y, mine, now * PER + 1); });
          return 'Words from the word collections, or your own.';
        }, { noHeader: true, pages: P => partsOf(P) * (P.key ? 2 : 1) });
    })();
