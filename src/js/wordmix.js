    /**
     * A mix of words for every sheet that takes a word list (Dave, 27 December 2026: "allow them to use the full dictionary/glossaries in
     * whatever combo people makign the puzzles wants"). The word list "A mix" takes any collections and any letters of the dictionary
     * (wordbook.js), leaves out what is not for the readers chosen, and picks as many words as asked; the shuffle seed picks others.
     * Kept in the settings as text: P.mix = 'castle, farm, A, Q' (a collection by its id, a letter of the dictionary as a capital).
     */
    const WORDMIX = (() => {
      const FOR = [['k12', 'School, K to 12: all grades'], ['2', 'School: kindergarten to grade 2'], ['4', 'School: up to grade 4'], ['6', 'School: up to grade 6'], ['8', 'School: up to grade 8'], ['full', 'Everyone: the full version, also words that are probably not for the classroom']];
      const parts = P => String(P.mix || '').split(/[,\s]+/).filter(Boolean);
      const suits = (row, to) => (to === 'full' ? true : !row[7] && !NOT_TO_PLAY.has(row[0]) && (to === 'k12' || row[6] <= +to));
      const letters = count => [...String(count[0])].filter(sign => /\p{L}/u.test(sign)).length;
      let last = '', kept = [], place = null;
      // every word of the parts chosen, once: [word, meaning, collection]
      function pool(P) {
        const key = [P.mix, P.mixFor, P.mixLong].join('|'); if (key === last) return kept;
        const chosen = new Set(parts(P)), seen = new Set(), out = [], to = P.mixFor || 'k12', most = +P.mixLong || 99;
        const add = (row, id) => { const name = row[0].toLocaleLowerCase(); if (seen.has(name) || !suits(row, to) || letters(row) > most) return; seen.add(name); out.push([row[0], row[3], id]); };
        WORDBOOK.forEach(([, id, , , , rows]) => { if (chosen.has(id)) rows.forEach(row => add(row, id)); });
        const ids = new Map(WORDBOOK.map(([number, id]) => [number, id]));
        WORDPAGES.ALL.forEach(row => { if (WORDPAGES.less(row) && chosen.has(WORDPAGES.first(row))) add(row, ids.get(row[9])); });
        last = key; kept = out; return out;
      }
      function picked(P) {
        const list = pool(P).slice(), many = +P.mixMany || 0; if (!many || many >= list.length) return list;
        const luck = makeRng((P.wseed || 1) * 131 + 11); for (let at = list.length - 1; at > 0; at--) { const other = Math.floor(luck() * (at + 1)); [list[at], list[other]] = [list[other], list[at]]; }
        return list.slice(0, many);
      }
      const words = P => picked(P).map(one => one[0]).sort(langCompare), found = (P, word) => pool(P).find(one => one[0] === word);
      return {
        FOR, parts, pool, words,
        def: (P, word) => (found(P, word) || [])[1] || '',
        list: (P, word) => (found(P, word) ? `wc-${found(P, word)[2]}-all` : ''),   // the ready-made list the word is in: some name the people a word came from
        // the settings, shown only when the word list is "A mix"
        params: [
          { k: 'mix', label: 'Choose the collections and letters of the dictionary', type: 'wordmix', def: 'lost-words', show: P => P.list === 'mix' },
          Object.assign(pSel('mixFor', 'Words for', 'k12', FOR), { show: P => P.list === 'mix', rebuild: true }),
          Object.assign(pInt('mixMany', 'How many words (0 = all)', 12, 0, 1000), { show: P => P.list === 'mix' }),
          Object.assign(pInt('mixLong', 'Longest word, in letters', 12, 3, 60), { show: P => P.list === 'mix' })
        ],
        control(wrap, tpl, p, P) {
          const now = new Set(parts(P)), many = document.createElement('div'), row = document.createElement('div'), box = document.createElement('div'), abc = document.createElement('div'), ticks = [];
          const tell = () => { many.textContent = TX('{1} words to choose from', pool(getPaperParams(tpl)).length); };
          const save = () => { paperChange(tpl, p.k, ticks.filter(([, tick]) => tick.checked).map(([id]) => id).join(', '), true); };
          const tickOf = (id, label, into) => { const line = document.createElement('label'), tick = document.createElement('input'), name = document.createElement('span'); line.style.cssText = 'display:flex;gap:4px;align-items:baseline;min-width:0'; tick.type = 'checkbox'; tick.checked = now.has(id); name.textContent = label; line.append(tick, name); tick.addEventListener('change', () => { place = { id, top: box.scrollTop }; save(); }); ticks.push([id, tick]); into.append(line); };
          const frame = 'overflow:auto;gap:1px 8px;font-size:12px;border:1px solid rgba(128,128,128,.35);border-radius:4px;padding:4px;display:grid;';
          wrap.innerHTML = `<div class="pp-label"><span>${escapeXML(p.label)}</span></div>`;
          many.style.cssText = 'font-size:11px;opacity:.8;margin:2px 0'; many.setAttribute('role', 'status'); row.style.cssText = 'display:flex;gap:6px;margin:2px 0 4px;flex-wrap:wrap';
          box.style.cssText = frame + 'max-height:13rem;grid-template-columns:minmax(0,1fr)'; box.dataset.notr = '';
          WORDBOOK.map(([, id, title]) => [id, title]).sort((one, two) => one[1].localeCompare(two[1])).forEach(([id, title]) => tickOf(id, title, box));
          abc.style.cssText = frame + 'grid-template-columns:repeat(auto-fill,minmax(2.6rem,1fr))'; abc.dataset.notr = '';
          WORDPAGES.LETTERS.forEach(letter => tickOf(letter, letter, abc));
          const isLetter = id => id.length === 1;
          [['All collections', false, true], ['The whole dictionary', true, true], ['None', null, false]].forEach(([label, ofLetters, on]) => { const button = document.createElement('button'); button.type = 'button'; button.className = 'pp-btn'; button.textContent = TX(label); button.style.cssText = 'font-size:11px;padding:1px 8px;border:1px solid rgba(128,128,128,.5);border-radius:4px'; button.addEventListener('click', () => { ticks.forEach(([id, tick]) => { if (ofLetters === null || isLetter(id) === ofLetters) tick.checked = on; }); save(); }); row.append(button); });
          const head = document.createElement('div'); head.style.cssText = 'font-size:12px;font-weight:600;margin:6px 0 2px'; head.textContent = TX('Dictionary of lost, old and less used words, by first letter');
          wrap.append(row, box, head, abc, many); tell();
          if (place) { const back = place; place = null; requestAnimationFrame(() => { box.scrollTop = back.top; const tick = (ticks.find(([id]) => id === back.id) || [])[1]; if (tick) tick.focus({ preventScroll: true }); }); }
        }
      };
    })();
