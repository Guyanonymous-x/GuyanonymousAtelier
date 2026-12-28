    /**
     * V11.9: hide and reorder the library (Dave, 28 December 2026: "a way for users to hide (and save that as a setting) and unhide certain templates or
     * subcollections of templates as needed. And to reorganize the order of the menu items under School, Art & Craft, etc. also saving those settings if
     * they want", "an easy way to unhide things one by one, by group, or unhide all").
     * The library itself (library.js) never changes: this file says what is hidden and in what order, and the list, the menus, the counts and the search
     * ask here. A hidden sheet still opens from a favourite, a link, a file or What's new.
     * Names: h:<shelf> s:<section> g:<group> i:<item>. order: for '' (the shelves) or one of these names, the names under it as the person put them.
     */
    const ARRANGE = (() => {
      const ROW = 'arr-row', EYE = 'arr-eye', KEY = 'atelier-arrange', KEPT = STORE_ARRANGE_KEY, at = new Map(LIB.items.map((it, n) => [it, n]));
      const own = it => { const one = it.copyOf || it; return one.lead || one; }, idOf = one => (one.groups ? 's:' + one.id : one.sections ? 'h:' + one.id : one.places ? 'i:' + own(one).key : 'g:' + one.name);
      const raw = one => (!one ? LIB.shelves : one.sections || one.groups || one.items.filter(it => !it.copyOf && !it.lead).sort((a, b) => at.get(a) - at.get(b)));
      let hidden = new Set(), order = {}, ranks = null, rev = 0, peek = null;

      /* ---------- kept or not ---------- */
      const read = (store, key) => { try { return JSON.parse(store.getItem(key) || 'null'); } catch (e) { return null; } };
      const kept = () => { try { return !!REAL_STORE && REAL_STORE.getItem(KEPT) !== null; } catch (e) { return false; } };
      // i18n-skip-start
      // the places of v11.9 by their new names: what someone had hidden stays hidden. Old orders of menus and sections are let go, as those are new; the order inside a topic stays
      const TOPIC_NOW = {"Handwriting and tracing":"Printing and cursive","Punctuation, step by step":"Punctuation","Lessons, Kindergarten to grade 12":"Word parts: lessons","Posters of the word parts":"Word parts: posters","Reading":"Reading skills and passages","Pictures, boards and new learners":"Picture cards and new learners","Writing: planning and editing":"Plan and edit writing","Novels, scripts, comics and poetry":"Stories, comics and poems","A debate in class":"Class debates","Number and calculation":"Numbers and calculation","Geometry and angles":"Shapes and angles","Cut-out counters, blocks and spinners":"Counters, blocks and spinners","Science and technology":"Lab and field sheets","Science experiments, step by step":"Experiments","Posters: science and math":"Science and math posters","Maps to print and label":"Maps","Map making and projections":"Map making","Flags to print and colour":"Flags","Reading and writing braille":"Braille","Tactile sheets":"Sheets to feel","Charts, rhythm and practice":"Notes, rhythm and practice","Songs to play":"Songs","Labels, jobs, charts and rewards":"Labels, jobs, charts and awards","A classroom escape room":"Escape room","Letters and forms for home":"Letters and forms","Health conditions and support":"Health conditions","LGBTQ+ students: support and safety":"LGBTQ+ students","Many ways to say one word":"100 ways to say…","Describing words":"Instead of… describing words","Feelings":"Instead of… feelings","Doing words":"Instead of… doing words","Talking and joining":"Instead of… talking and joining","Many overused words on one poster":"Many tired words on one poster","English idioms: what they mean and where they come from":"English idioms","Word lists from A to Z":"Words from A to Z","A story for each letter":"Words from A to Z","Word cards and word makers":"Make your own","Word puzzles":"Word puzzles and games","Word games to play":"Word puzzles and games","Stories, rhymes and poems to make":"Word puzzles and games","Figure Studio: heads, bodies, hands and feet":"People: heads, bodies and hands","Perspective: lessons and grids":"Perspective","Colour, composition and sketch sheets":"Colour and sketch sheets","Colouring for children":"For children","Colouring for teens and adults":"For teens and adults","Illusions to look at":"To look at","Illusions and moving toys to build":"To build","Learn a craft":"Step-by-step lessons","Paper craft, boxes and envelopes":"Boxes, cards and envelopes","Knitting, crochet and stitching charts":"Knitting, crochet and stitching","Beading and bracelets":"Charts and planners","Mosaic and stained glass":"Design sheets","Buildings, floors and design styles":"Buildings and design styles","Maths and fractals":"Math and fractals","Rosettes, by number of points":"Rosettes","Star patterns on tilings":"Star patterns","Girih, Penrose and other tilings that never repeat":"Girih and Penrose","Solids: plates, nets and domes":"Solids and domes","Lissajous and drawing machines":"Drawing machines","Roses, spirals and curves":"Roses and spirals","Games and hunts for the way":"Car and bus games","Puzzles":"Number, logic and picture puzzles","Large-print puzzles and pastimes":"Large-print puzzles","Isometric, hexagon, triangle and circle":"Isometric, hexagon and circle","Technical and scientific graph paper":"Technical and scientific","Work and careers":"Work, money and careers","Cooking, step by step":"Cooking lessons","Food and fitness":"Meals and fitness","House and garden":"House and garden sheets","Home and repairs":"Repairs and housekeeping","Planning a trip":"Plan a trip","Planning a party":"Plan a party","Party games and things to make":"Party games and favours","Looking after a pet":"Care and cost","Pet records and notes":"Records and notes","A first home of your own":"Renting a first home","Moving, bills and records":"Moving and bills","How everyday things work":"New to Canada","Forms and words to practise":"New to Canada","Being polite, and why":"Politeness and unspoken rules","Practice and thinking about others":"Politeness and unspoken rules","About me, memories and daily life":"Memories and daily life","First aid, health and safety":"First aid and health"};
      const OLD_SECTIONS = {"reading":["g:Printing and cursive","g:Alphabet and desk strips","g:Spelling and word work","g:Punctuation","g:Reading skills and passages","g:Picture cards and new learners","g:Plan and edit writing","g:Stories, comics and poems","g:Plays and acting","g:Other languages"],"wordparts":["g:Word parts: lessons","g:Word parts: posters"],"music":["g:Class debates","g:Staff, tab and chord paper","g:Notes, rhythm and practice","g:Songs"],"maths":["g:Numbers and calculation","g:Fractions, algebra and graphs","g:Shapes and angles","g:Measuring, time and money","g:Counters, blocks and spinners","g:Lab and field sheets","g:Experiments","g:Coding and computers","g:Science and math posters","g:Escape room"],"reference":["g:Nature and sky","g:Flags","g:Behaviour and life skills","g:Games and team building","g:Children, teaching and meetings","g:Health conditions","g:LGBTQ+ students","g:Repairs and housekeeping","g:First aid and health","g:Units, formulas and methods","g:Language and letters","g:Rights, money and the world"],"maps":["g:Maps","g:Map making","g:History and families","g:Government and news"],"braille":["g:Braille","g:Sheets to feel"],"classroom":["g:Health and getting along","g:Lesson plans and timetables","g:Labels, jobs, charts and awards","g:Attendance, lists and records","g:Organizers and study skills","g:Marking and feedback","g:Letters and forms"],"saywell":["g:100 ways to say…","g:Instead of… describing words","g:Instead of… feelings","g:Instead of… doing words","g:Instead of… talking and joining","g:Many tired words on one poster","g:Everyday phrases","g:English idioms","g:Words from A to Z","g:Words from A to Z"],"wordplay":["g:Make your own","g:Word puzzles and games","g:Word puzzles and games","g:Word puzzles and games"],"drawing":["g:People: heads, bodies and hands","g:Perspective","g:Art lessons and projects","g:Colour and sketch sheets","g:Design and layout","g:Calligraphy and scripts"],"colouring":["g:For children","g:For teens and adults","g:To look at","g:To build"],"crafts":["g:Step-by-step lessons","g:Boxes, cards and envelopes","g:Knitting, crochet and stitching","g:Sewing and quilting","g:Weaving","g:Charts and planners","g:Design sheets"],"patlib":["g:Borders and frames","g:Cloth","g:Animals and nature","g:Around the world","g:Buildings and design styles","g:Math and fractals"],"islamic":["g:Rosettes","g:Star patterns","g:Girih and Penrose","g:Tilings and symmetry"],"sacred":["g:Circles, seeds and yantras","g:Proportion and polygons","g:Solids and domes","g:Mandalas","g:Knots, Gothic and labyrinths"],"harmonics":["g:Drawing machines","g:Roses and spirals","g:Sound and waves"],"games":["g:Board, dice and pencil games","g:Number, logic and picture puzzles","g:Mazes"],"trips":["g:Car and bus games","g:Plan a trip"],"older":["g:Large-print puzzles","g:Memories and daily life"],"graph":["g:Square, dot and coordinate","g:Isometric, hexagon and circle","g:Technical and scientific","g:Lined and note paper"],"home":["g:Calendars, goals and lists","g:Work, money and careers","g:Meals and fitness","g:House and garden sheets"],"cooking":["g:Cooking lessons"],"parties":["g:Plan a party","g:Party games and favours"],"pets":["g:Care and cost","g:Records and notes"],"living":["g:Renting a first home","g:Moving and bills"],"arriving":["g:New to Canada","g:New to Canada"],"manners":["g:Politeness and unspoken rules","g:Politeness and unspoken rules"]};
      const OLD_MENUS = { school: ['h:teach', 'h:room', 'h:look'], art: ['h:draw', 'h:make'], paper: ['h:paper', 'h:home', 'h:games'] };
      const nowId = id => (id.startsWith('g:') ? 'g:' + (TOPIC_NOW[id.slice(2)] || id.slice(2)) : id);
      function renew(from) {
        const list = (from && from.hidden) || [], places = from && from.order; if (!from || !Array.isArray(list) || from.v || !(list.some(id => typeof id === 'string') || places)) return from;
        const sections = OLD_SECTIONS, hidden = list.filter(id => typeof id === 'string').flatMap(id => (id.startsWith('s:') && sections[id.slice(2)]) || (id.startsWith('h:') && OLD_MENUS[id.slice(2)]) || [nowId(id)]);
        const order = {}; Object.entries(places || {}).forEach(([id, ids]) => { if (id.startsWith('g:')) order[nowId(id)] = ids; }); return { v: 2, hidden, order };
      }
      // i18n-skip-end
      function take(from) {
        from = renew(from);
        const words = list => (Array.isArray(list) ? list.filter(id => typeof id === 'string') : []);
        hidden = new Set(words(from && from.hidden)); order = {}; Object.entries((from && from.order) || {}).forEach(([id, list]) => { if (words(list).length) order[id] = words(list); });
      }
      function save(keep) {
        const text = JSON.stringify({ v: 2, hidden: [...hidden], order });
        try { if (hidden.size || Object.keys(order).length) localStorage.setItem(KEY, text); else localStorage.removeItem(KEY); } catch (e) { /* full or blocked */ }
        try { if (keep === false) REAL_STORE.removeItem(KEPT); else if (keep || kept()) REAL_STORE.setItem(KEPT, text); } catch (e) { if (keep) showToast('The browser would not let the atelier change what it keeps.'); }
      }
      take((REAL_STORE && read(REAL_STORE, KEPT)) || read(localStorage, KEY));

      /* ---------- what the library asks ---------- */
      const placeOn = group => !hidden.size || !(hidden.has(idOf(group)) || hidden.has(idOf(group.section)) || hidden.has(idOf(group.section.shelf)));
      const shown = it => !hidden.size || (!hidden.has(idOf(it)) && it.places.some(placeOn));
      // a new sheet or section of a later version, which the kept order does not know, comes after the one it follows in the library
      function all(parent) {
        const list = raw(parent), saved = order[parent ? idOf(parent) : '']; if (!saved) return list;
        const by = new Map(list.map(one => [idOf(one), one])), out = saved.map(id => by.get(id)).filter(Boolean);
        list.forEach((one, n) => { if (!out.includes(one)) out.splice(n ? out.indexOf(list[n - 1]) + 1 : 0, 0, one); });
        return out;
      }
      const list = parent => (hidden.size ? all(parent).filter(one => !hidden.has(idOf(one))) : all(parent));
      const itemsOf = section => (hidden.size ? [...new Set(section.groups.filter(placeOn).flatMap(group => group.items))] : section.items);
      function sort(items, groupOf) {
        if (!Object.keys(order).length) return items;
        if (!ranks) { ranks = new Map(); let n = 0; all().forEach(shelf => all(shelf).forEach(section => all(section).forEach(group => { const inside = new Map(all(group).map((it, k) => [it, k])); ranks.set(group, [n++, inside]); }))); }
        const rank = it => { const place = ranks.get(groupOf(it) || it.group); return place[0] * 1e5 + (place[1].get(own(it)) || 0); };
        return items.map(it => [rank(it), it]).sort((a, b) => a[0] - b[0]).map(one => one[1]);
      }

      /* ---------- changing it ---------- */
      function changed(keep) { ranks = null; rev++; save(keep); shelfButtons(); LIB_UI.sig = ''; renderCatalogList(); }
      function hide(ids, on) { ids.forEach(id => { if (on) hidden.add(id); else hidden.delete(id); }); changed(); }
      function move(parent, one, by) {
        const now = all(parent), from = now.indexOf(one), to = by === 'top' ? 0 : from + by; if (to < 0 || to >= now.length) return;
        const id = parent ? idOf(parent) : '', next = now.map(idOf); next.splice(to, 0, next.splice(from, 1)[0]); order[id] = next;
        if (raw(parent).map(idOf).join('\n') === order[id].join('\n')) delete order[id];
        changed();
      }
      function shelfButtons() { const row = document.querySelector('.shelf-row'); if (!row) return; const spots = [...row.querySelectorAll('[data-shelf]')]; const marks = spots.map(b => { const mark = document.createComment(''); b.replaceWith(mark); return mark; }); all().forEach((shelf, n) => { const b = spots.find(one => one.dataset.shelf === shelf.id); if (b && marks[n]) marks[n].replaceWith(b); }); }

      /* ---------- the window ---------- */
      const open = new Set(); let words = '';
      const page = () => document.getElementById('arrange-home'), nameOf = one => TX(one.places ? cardName(one) : one.name), button = (cls, text, does, go) => { const b = libEl('button', cls, text); b.dataset.does = does; b.addEventListener('click', go); return b; };
      const find = id => (id[0] === 'h' ? LIB.shelves : id[0] === 's' ? LIB.sections : id[0] === 'g' ? LIB.groups : LIB.items).find(one => idOf(one) === id);
      const pathOf = one => (one.places ? [one.group.section, one.group] : one.items && !one.groups ? [one.section.shelf, one.section] : one.shelf ? [one.shelf] : []).map(nameOf).join(' › ');
      function eye(one) { const id = idOf(one), off = hidden.has(id), b = button('arr-eye' + (off ? ' off' : ''), TX(off ? 'Show again' : 'Hide'), 'eye ' + id, () => { hide([id], !off); draw(); }); b.setAttribute('aria-label', `${b.textContent}: ${nameOf(one)}`); return b; }
      function nameBox(one, path) { const box = libEl('span', 'arr-name'); if (one.places) box.append(libEl('span', 'news-num', libNumber(one))); box.append(libEl('span', '', nameOf(one))); if (path && pathOf(one)) box.append(libEl('span', 'arr-path', pathOf(one))); return box; }
      function row(one, parent, first, last) {
        const id = idOf(one), out = open.has(id), line = libEl('div', 'arr-row' + (hidden.has(id) ? ' off' : '')), step = (text, by, name, no) => { const b = button('arr-step', text, `${by} ${id}`, () => { move(parent, one, by); draw(); }); b.disabled = no; b.title = TX(name); b.setAttribute('aria-label', `${TX(name)}: ${nameOf(one)}`); return b; };
        if (one.places) line.append(libEl('span', 'arr-gap')); else { const fold = button('arr-fold', out ? '▾' : '▸', 'fold ' + id, () => { if (out) open.delete(id); else open.add(id); draw(); }); fold.setAttribute('aria-expanded', String(out)); fold.setAttribute('aria-label', nameOf(one)); line.append(fold); }
        line.append(nameBox(one), step('⤒', 'top', 'To the top', first), step('↑', -1, 'Move up', first), step('↓', 1, 'Move down', last), eye(one)); return line;
      }
      function tree(host, parent, depth) { const kids = all(parent); kids.forEach((one, n) => { const box = libEl('div', 'arr-node'); box.classList.add(`depth-${depth}`); box.append(row(one, parent, n === 0, n === kids.length - 1)); if (!one.places && open.has(idOf(one))) tree(box, one, depth + 1); host.append(box); }); }
      function hiddenBox(host) {
        const gone = [...hidden].filter(find), box = libEl('details', 'arr-hidden'); if (!gone.length) { host.append(libEl('p', 'arr-none', 'Nothing is hidden.')); return; }
        box.open = !open.has('hidden shut'); box.addEventListener('toggle', () => { if (box.open) open.delete('hidden shut'); else open.add('hidden shut'); });
        const head = libEl('summary', '', TX('Hidden now: {1}', gone.length)); box.append(head, button('brass-btn arr-all', TX('Show everything again'), 'all', () => { hidden.clear(); changed(); draw(); }));
        const groups = new Map(); gone.map(find).forEach(one => { const home = one.places ? one.group : null; if (!groups.has(home)) groups.set(home, []); groups.get(home).push(one); });
        [...groups].sort((a, b) => (a[0] ? 1 : 0) - (b[0] ? 1 : 0)).forEach(([home, list]) => {
          if (home) { const top = libEl('div', `${ROW} arr-of`); top.append(libEl('span', 'arr-name', nameOf(home))); if (list.length > 1) top.append(button(`${EYE} off`, TX('Show all {1} again', list.length), `group ${idOf(home)}`, () => { hide(list.map(idOf), false); draw(); })); box.append(top); }
          list.forEach(one => { const line = libEl('div', 'arr-row'); line.append(nameBox(one, !home), eye(one)); box.append(line); });
        });
        host.append(box);
      }
      function results(host) {
        const parts = libFold(words.trim()).split(/\s+/).filter(Boolean), hit = [...LIB.shelves, ...LIB.sections, ...LIB.groups, ...LIB.items.filter(it => !it.copyOf && !it.lead)].filter(one => { const text = libFold(`${one.places ? libNumber(one) + ' ' + libName(one) : one.name} ${nameOf(one)}`); return parts.every(part => text.includes(part)); }), MOST = 60;
        hit.slice(0, MOST).forEach(one => { const line = libEl('div', 'arr-row' + (hidden.has(idOf(one)) ? ' off' : '')); line.append(nameBox(one, true), eye(one)); host.append(line); });
        if (!hit.length) host.append(libEl('p', 'arr-none', 'Nothing here matches.')); else if (hit.length > MOST) host.append(libEl('p', 'arr-none', TX('The first {1} of {2}. Type more to narrow it down.', MOST, hit.length)));
      }
      function draw() {
        const host = document.getElementById('arrange-body'), top = page().scrollTop, active = document.activeElement && document.activeElement.dataset.does; host.replaceChildren();
        const tick = document.getElementById('arrange-keep'); tick.checked = kept(); document.getElementById('arrange-keep-state').textContent = TX(kept() ? 'On: this device shows the library like this each time.' : STORE_FORGET ? 'Off: the library is as before when you close or reload the app.' : 'Off, but this browser keeps everything you do, so this too.');
        const now = libCurrent(); if (now && LIB_UI.opened && !words) { const line = libEl('div', `${ROW} arr-now` + (hidden.has(idOf(now)) ? ' off' : '')); line.append(libEl('span', 'arr-label', 'On screen now'), nameBox(now), eye(now)); host.append(line); }
        if (words.trim()) results(host); else { hiddenBox(host); const box = libEl('div', 'arr-tree'); tree(box, null, 0); host.append(box); if (Object.keys(order).length) host.append(button('brass-btn arr-all', TX('Put everything back in its first order'), 'order', () => { order = {}; changed(); draw(); })); }
        page().scrollTop = top; if (active) { const [by, ...rest] = active.split(' '), same = [...host.querySelectorAll('[data-does]')], turn = does => same.find(b => b.dataset.does === does && !b.disabled); (turn(active) || turn({ top: '1', '-1': '1', 1: '-1' }[by] + ' ' + rest.join(' ')) || document.getElementById('arrange-close')).focus({ preventScroll: true }); }
      }
      function openWindow() { words = ''; document.getElementById('arrange-find').value = ''; draw(); page().classList.remove('hidden'); page().scrollTop = 0; document.getElementById('arrange-close').focus({ preventScroll: true }); }
      function close() { page().classList.add('hidden'); (document.querySelector('#lib-page .lib-arrange:last-of-type') || document.getElementById('lib-home-btn')).focus(); }
      function start() {
        shelfButtons(); document.getElementById('arrange-close').addEventListener('click', close); page().addEventListener('click', event => { if (event.target === page()) close(); });
        page().addEventListener('keydown', event => { if (event.key === 'Escape') { event.stopPropagation(); close(); } });
        document.getElementById('arrange-find').addEventListener('input', event => { words = event.target.value; draw(); event.target.focus(); });
        document.getElementById('arrange-keep').addEventListener('change', event => { save(event.target.checked); draw(); });
      }
      // in a search: how many hidden ones match too, with a button that shows them for this search
      function searchNote(host, q) { const more = LIB.items.filter(it => !shown(it) && tagsOk(it) && libLangOk(it) && libScore(it, libQuery())).length; if (!more || peek === q) return; const b = button('brass-btn lib-clear-btn', TX('Show hidden matches too ({1})', more), 'peek', () => { peek = q; LIB_UI.sig = ''; renderCatalogList(); }); host.append(b); }
      function headButton(host) { const b = libEl('button', 'brass-btn lib-back lib-arrange', 'Hide or reorder'); b.title = 'Hide what you do not need, and put the rest in the order you like'; b.addEventListener('click', openWindow); const news = libEl('button', 'brass-btn lib-back lib-arrange', 'What’s new'); news.title = 'What is new in each version, with links that open it'; news.addEventListener('click', WHATS_NEW.open); host.append(' ', news, ' ', b); }
      function foot(host) { const many = [...hidden].filter(find).length; if (!many) return; const line = libEl('p', 'lib-none', TX('Hidden from this library: {1}.', many) + ' '), b = libEl('button', 'lib-also-btn', 'See what is hidden'); b.addEventListener('click', openWindow); line.append(b); host.append(line); }
      return { shown, placeOn, list, itemsOf, sort, start, open: openWindow, close, headButton, foot, searchNote, seen: it => shown(it) || (peek !== null && peek === state.lib.q), get rev() { return rev; }, get peek() { return peek; }, hide, move, take: from => { take(from); changed(); }, now: () => ({ v: 2, hidden: [...hidden], order }), kept, find };
    })();
