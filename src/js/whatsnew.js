    /**
     * V11.9: What's new (Dave, 28 December 2026: "for each new release, add a menu option to see what's new, and it would then show lists of each new
     * template, or updated template, section, feature, with links to relevant templates, pages"). The newest version comes first, back to version 7.
     *
     * FOR EACH RELEASE: put a new entry at the top of NEWS: [version, date, [what, ...]]. The build stops when the version of the app is not the first one.
     * what = [kind, title, a sentence or two, the sheets and pattern makers, places in the app ...]
     *   kind: section (a new part of the library), sheet (new templates), tool (a new feature), better (updated or put right)
     *   sheets: numbers and ranges as in the library, '1700-1707 1764 G.panel'. Their names come from the library, in the language of the app.
     *   places: store, favourites, make, library, find, screen, or section-<id of a section of the library>
     */
    const NEWS = [
      ['12.3', '2026-12-29', [
        ['sheet', 'Repeating line patterns', 'Nineteen repeating patterns in black lines, from honeycomb and Cairo tiling to star patterns, flowers, fish scales and waves. Each fills one page.', '1840', 'section-islamic'],
      ]],
      ['12.2', '2026-12-28', [
        ['tool', 'Update now', 'When a newer version of the app is online, a yellow “Update now” button appears at the top. One press brings the new version, also when you keep the app on your device, and opens your page again. If something is not saved yet, it asks first.', '', 'store'],
      ]],
      ['12.1', '2026-12-28', [
        ['tool', 'One Output button', 'Printing, saving, sharing and making are behind one green button. Point at it to see what works with the page that is open. Click it for a window with a picture of the page and a line about each choice. It stays open until you close it.', '', 'output'],
        ['better', 'Print all the pages, or only one', 'Print… sends the pages straight to your printer, sharp and at true size. In the window you can choose all the pages or only the one you see, for printing and for the PDF. The keys Ctrl+P open it.', ''],
        ['better', 'A calmer top', 'The buttons for drawing, settings and language are quieter, so the menus stand out.', ''],
      ]],
      ['12.0', '2026-12-28', [
        ['section', 'Ten menus, sorted by what you want to do', 'The library is sorted by what you want to do: Teach a subject, Run a classroom, Words and posters, Draw and colour, Make and craft, Patterns and geometry, Games and puzzles, Blank paper, Home and life, and Look it up. The sheets keep their numbers, and your favourites and links still work.', '', 'library'],
        ['better', 'A picture on every card', 'In the library, every sheet, pattern, lesson and maker shows a small picture of its page, so you can see which graph paper or poster it is before you open it.', '1-10'],
        ['tool', 'See what is inside', 'A card says how many designs, maps, masks, passages or pages it holds. Tap it to see them all as small pictures, and tap one to open it. Each word subject is now one card, with its school list, full list and poster inside.', '76 966 388 403 420 935 1005 1766'],
        ['section', 'Weird and wonderful words', 'The odd, old and funny words in one place, under Words and posters: exclamations and insults, words that are fun to say, lost words, odd names, fears and crazes. Each list has its poster beside it. In the search, “weird”, “funny” or “rare” finds them too.', '', 'section-weird'],
        ['sheet', 'One subject on each list', 'Five lists that held two subjects are now ten, each with its own name and poster: Old Exclamations, Polite Insults, Tiny Amounts, Noise and Fuss, Name Words, Fans of Things, -ology and -vore, Animal Adjectives, Blended Words, and Words from Places.', '1187 1188 1211 1215 1218 1262-1266 1827-1831'],
      ]],
      ['11.9', '2026-12-28', [
        ['tool', 'What’s new', 'This page: what is new in each version, with links that open it. It is in the menu at the top.', ''],
        ['tool', 'Hide and reorder the library', 'Hide templates, groups or whole sections that you do not need, put the menus in your own order, and bring things back one by one, by group or all at once.', '', 'arrange'],
        ['sheet', 'Five new word collections', 'Verbs, describing words, tools and household things, talking and silence, and people and their pastimes. Each has a K to 12 version, a full version and a poster.', '1257-1261 1380-1384 1822-1826', 'section-wordlists', 'section-wordlists'],
        ['better', 'Word posters with meanings', 'Choose “A brief meaning under each word” to put a short definition under every large word: all on one page in small print, or in larger print on more pages. Without it, the posters are as before.', '1500-1538 1564-1568 1570-1610 1612-1639 1641-1644 1646 1648 1822-1826'],
        ['better', 'Word posters fill larger paper', 'On taller paper, such as 11 × 17 inches or A3, the word posters now use the whole sheet, so their words and meanings are larger. Choose the paper under “Page & margins”.', ''],
        ['better', 'Works on older iPads', 'The app stayed blank in Safari 15, which many older iPads have. That is mended. It has not been tried on such an iPad yet.', ''],
        ['better', 'French and Spanish read a second time', 'All the French and Spanish that was new in version 11.8 was read again line by line, and about 280 lines were corrected.', ''],
        ['better', 'School cards in many languages', 'In French and Spanish, some cards had the wrong language on their English side.', '976'],
        ['better', 'Safety and rules', 'Corrected or completed: a rent increase in Quebec, emergency numbers in Nunavut, smoke and carbon monoxide alarms, safe drinking water outdoors, bears, power banks on a plane, babies and insect repellent, goldfish, and cannabis and pets.', '1701 1700 1702 1720 1730 1731 1735'],
      ]],
      ['11.8', '2026-12-28', [
        ['section', 'Politeness and unspoken rules', 'With examples, sentences to practise, the reasons, questions to think about, and how to set a table.', '1770-1779', 'section-manners'],
        ['section', 'New to Canada', 'The first weeks, documents, everyday words, phone calls, health care, school, money and winter.', '1740-1747', 'section-newstart'],
        ['section', 'On your own', 'Viewing a home, moving, bills, a lease and cleaning.', '1730-1737', 'section-newstart'],
        ['section', 'Pets', 'Care, a daily chart, a record for the vet, notes for a sitter, costs and a lost pet poster.', '1720-1726', 'section-pets'],
        ['section', 'For older adults, in large print', 'A memory book, word searches, sayings to finish, medicines and appointments, a day plan and a phone list.', '1750-1757', 'section-older'],
        ['section', 'Trips and camping', 'Packing lists, a trip planner, campfires, games for the car, scavenger hunts and a journal.', '1700-1707', 'section-events'],
        ['section', 'Parties', 'A planner, guest list, flags with your own words, games, seating, favours to fold, a treasure hunt, and how much food to buy.', '1710-1717', 'section-events'],
        ['section', 'Cooking', 'Science in the kitchen, with recipes.', '1682-1689', 'section-food'],
        ['sheet', 'Flags to print', 'The world, the United States, Canada, Mexico, and pride flags. One on a page or many, in colour or as a blackline master.', '1765-1769'],
        ['sheet', 'A photo becomes something to make', 'A colouring page, colouring by number, a pixel picture, crosshatching, dots, a silhouette, cross-stitch or a mosaic. And a stencil maker.', '1760 1761'],
        ['sheet', 'Bingo with a hopper on screen', 'It spins and draws a ball at random. Print up to 100 different cards, with numbers, letters or your own words.', '1762'],
        ['sheet', 'A secret gift exchange', 'Everybody draws a person to give a gift to, and nobody gets their own name.', '1763'],
        ['sheet', 'A schedule maker', 'Type the people, the days and the rules, and it makes a fair schedule for staff or students.', '1764'],
        ['sheet', 'Songs to play', 'Seventeen songs for recorder, ukulele and piano, with a button to hear them.', '1690'],
        ['sheet', 'Science at home', 'Experiments with everyday things.', '1672-1681'],
        ['sheet', 'Science and math posters', 'In colour or to colour in.', '1800-1815'],
        ['sheet', 'A debate in class, and a classroom escape room', '', '1790-1795'],
        ['sheet', 'A story for each letter of the alphabet', '', '1820 1821'],
        ['sheet', 'Make your own form', 'Headings, lines, tick boxes and tables. One form can be printed for each student of a class.', '1669'],
        ['sheet', 'Your own words', 'Make a word collection of your own, and practise any collection on screen.', '1670 1671'],
        ['tool', 'Find me something to do', 'At the top of the library: say who it is for, what about and how long.', '', 'find'],
        ['tool', 'Long answers on forms', 'An answer that does not fit goes on by itself on an extra page. You can also draw and sign on a form.', ''],
        ['tool', 'Larger posters', 'Any sheet prints at up to 400% over many pages, with marks to line them up.', ''],
        ['tool', 'On a phone, and without internet', 'A slimmer view on a phone, and the app can be kept on the device.', '', 'store'],
      ]],
      ['11.7', '2026-12-27', [
        ['section', 'Big word posters', '139 sheets of posters: 100 ways to say an overused word, everyday phrases, lists from A to Z, and one for most word collections.', '1500-1538 1540-1542 1545-1550 1555-1568 1570-1610 1612-1639 1641-1648', 'section-sayit', 'section-wordlists'],
        ['section', 'Word parts, step by step', 'Nine lessons on prefixes, suffixes and roots, from Kindergarten to grade 12, and a poster for each.', '1650-1658 1660-1668', 'section-spelling'],
        ['tool', 'Sheets that you fill in on screen', 'About 350 forms, checklists and planners open as a page you can type in. Save the filled-in form and open it again later.', ''],
        ['tool', 'Find words by a word part', 'The dictionary shows all the words with one part, such as -graph or geo-.', '1177 1300'],
        ['better', 'One overused word on each sheet', 'The long lists for said, walked, big, small, good, nice and went are seven lists now.', '1306 1375 1330 1376-1379 1183 1252 1207 1253-1256'],
        ['better', 'The reference sheets are web pages on screen', 'Large text that is easy to read on a phone and to copy.', '1109-1138 1140-1158'],
        ['better', 'Help lines put right', 'How to write to Childhelp by text in the United States.', '1149 1162'],
      ]],
      ['11.6', '2026-12-27', [
        ['section', 'Words, a shelf of its own', 'A dictionary of lost, old and less used words, and 74 word collections, in a full version for everyone.', '1300-1374', 'section-wordlists'],
        ['section', 'Words, K to 12', 'The same collections for school, sorted by grade, with practice pages.', '1177-1247', 'section-wordlists'],
        ['sheet', 'Say what you really mean', 'Posters for tired words and phrases, with clearer words to use instead.', '1430-1468', 'section-sayit'],
        ['sheet', 'English idioms', 'Twelve posters with 192 sayings, what they mean and how they began.', '1480-1491'],
        ['sheet', 'Punctuation, from the period to marks that nobody uses any more', 'Lessons and practice pages with answers.', '1165-1176'],
        ['tool', 'Mix word lists', 'For any word puzzle, tick collections and letters of the dictionary in any mix.', '', 'section-dictionary'],
        ['better', 'Output types that cannot work are grey', 'And they say why.', ''],
      ]],
      ['11.5', '2026-12-26', [
        ['tool', 'The app forgets what you type', 'From the start, lists, notes and settings are gone when you close the app. You can switch this off.', '', 'store'],
        ['tool', 'Save to a folder that you choose', 'By itself, for one page or a whole section. In Chrome and Edge on a computer.', '', 'store'],
        ['better', 'The LGBTQ+ sheets are web pages on screen', 'Read, copy, type in the blanks, and open links in a new tab.', '1159-1164'],
        ['better', 'French and Spanish', 'French says tu to students and vous to adults. Spanish decimals have a point on every sheet.', ''],
      ]],
      ['11.4', '2026-12-26', [
        ['sheet', 'SOGI 123: links to its guides and teacher resources', '', '1164'],
      ]],
      ['11.3', '2026-12-26', [
        ['sheet', 'Supporting LGBTQ+ students', 'Five sheets for teachers.', '1159-1163'],
      ]],
      ['11.2', '2026-12-26', [
        ['better', 'French and Spanish braille', 'The braille and tactile sheets, the braille files and the 3D prints can be in French or Spanish braille.', '', 'section-languages'],
      ]],
      ['11.1', '2026-12-26', [
        ['tool', '3D printing', 'Almost any drawing, and 76 sheets, as a file for a 3D printer.', '', 'make'],
        ['tool', 'Celtic Knot Designer', 'Draw and pull knots by hand, as flat bands or as 3D rope.', 'G.celtic-designer'],
      ]],
      ['11.0', '2026-12-25', [
        ['tool', 'Draw your own patterns', '', 'G.draw-motif G.draw-sym G.own-tile G.build-tiling'],
        ['tool', 'Islamic pattern makers', '', 'G.girih-table G.girih-two G.rosette G.mixed-stars G.curved-strapwork G.regional-styles G.zellij G.lattice-screen G.square-kufic G.star-drift G.muqarnas G.vault-dome'],
        ['tool', 'Borders, buildings and knots', '', 'G.arabesque G.panel G.arches G.rose-window G.knot-shapes G.labyrinth-designer'],
        ['tool', 'Circles and solids', '', 'G.flower-builder G.mandala-builder G.yantra-designer G.solids'],
        ['tool', 'Effects for any drawing', 'Palettes, textures, woven bands, layers, bending and fitting a shape. They are in the settings, under Effects.', ''],
        ['tool', 'Make real things', 'Repeating tiles, stained glass, laser cutting, quilts, cross-stitch, mosaics and paper models from any drawing.', '', 'make'],
        ['tool', 'Help with every setting', 'Undo and redo, earlier versions, Surprise me, variations, and points on the drawing to drag.', ''],
      ]],
      ['10.1', '2026-12-23', [
        ['section', 'Reference', '49 pages to look things up: health and safety, children and school, writing, home, rights and money, nature and the sky.', '1109-1138 1140-1158', 'section-safety'],
        ['better', 'Maps', 'Every capital is named, the names of lakes and rivers fit, and Newfoundland is all on the page.', '388-392 396 405'],
        ['better', 'Help lines and conversion tables', '', '1032 1035 1040'],
      ]],
      ['10.0', '2026-12-22', [
        ['tool', 'One library', 'Shelves for everything, one search by word or number, tags, and links to related groups.', '', 'library'],
        ['tool', 'Ready packs, and one PDF from a folder of favourites', '', '', 'favourites'],
        ['sheet', 'Before school begins, and the first weeks', 'Consent lessons, class rules, feelings, a grid maker, matching puzzles, a calendar to build and more.', '905-919'],
        ['sheet', 'Hack Your Brain', 'A course on thoughts, feelings and habits.', '1032'],
        ['sheet', 'Conversions, formulas, health, behaviour, life skills and games', '', '1034-1048'],
        ['sheet', 'All subjects', 'Reading and languages, maths and science, social studies, art, music and drama, work and home, games, crafts and seasons.', '920-1031 1033'],
        ['better', 'Certificates and seating chart', '16 ready certificates with new borders and seals, and desks and tables of 24 kinds.', '372 306'],
        ['better', 'Merged with others', 'Nothing was lost: the weaving draft, Loomis heads, the paper snowflake, Chladni figures, phyllotaxis and the kaleidoscope each do more now.', '282 607 709 G.chladni-lab G.phyllo-lab G.kaleido-studio'],
      ]],
      ['9.3', '2026-12-22', [
        ['sheet', 'Picture alphabet desk strips', 'Something every child knows under each letter, in English, French and Spanish.', '904'],
      ]],
      ['9.2', '2026-12-21', [
        ['sheet', 'Home and school communication book', 'A page a day between school and home.', '903'],
      ]],
      ['9.1', '2026-12-21', [
        ['better', 'Learn a craft', 'Every step was checked against real instructions and corrected.', '878-902'],
      ]],
      ['9.0', '2026-12-21', [
        ['section', 'Learn a craft', '25 picture sheets that teach a craft from scratch, from knitting to paper planes.', '878-902', 'section-crafts'],
      ]],
      ['8.1', '2026-12-18', [
        ['tool', 'Notes on templates', 'A pen, a highlighter, shapes and text on a layer of its own over any sheet.', ''],
        ['tool', 'Stored here', 'See what the app keeps, and clear it.', '', 'store'],
      ]],
      ['8.0', '2026-12-18', [
        ['tool', 'Favourites', 'Keep the sheets you use most, with their settings, in folders if you like.', '', 'favourites'],
        ['tool', 'Second screen', 'Show the sheet, plate or puzzle on a projector with nothing else around it.', '', 'screen'],
        ['tool', 'Grade chips', 'Choose one or more grade groups to see the sheets for them.', '', 'library'],
      ]],
      ['7.0', '2026-12-18', [
        ['section', 'World and nature patterns', 'Textiles, nature, Japan and China, around the world, and buildings and design.', '600-667', 'section-patlib'],
        ['section', 'Maths and drawing patterns', 'Cells, fractals, hatching, doilies, paper weaving and Penrose tilings.', '680-721'],
        ['section', 'Colouring sheets', 'From big simple shapes to fine lines for teens and adults.', '730-757', 'section-colouring'],
        ['section', 'Optical illusions', '58 of them, to look at, to make and to build.', '760-817'],
        ['sheet', 'Logic grid puzzles and sudoku', '', '510 511'],
        ['tool', 'Play on screen', 'Logic puzzles, sudoku, word searches, crosswords and mazes.', '510 511 315 335 387'],
        ['sheet', 'Metric system and US customary units', '', '407-409 480-485'],
        ['sheet', 'Literacy and study skills', '', '441-455'],
        ['sheet', 'Science, arts and health', '', '460-473'],
        ['sheet', 'Other ways to calculate, languages, fallacies and a spelling book', '', '490-498'],
        ['sheet', 'Envelopes and postage stamps', '', '419 420'],
      ]],
    ];
    const WHATS_NEW = (() => {
      const KINDS = [['section', 'New sections'], ['sheet', 'New templates'], ['tool', 'New features'], ['better', 'Updated and put right']], MANY = 12, el = (tag, cls, words) => { const node = document.createElement(tag); if (cls) node.className = cls; if (words) node.textContent = words; if (tag === 'button') node.type = 'button'; return node; };
      // '1700-1702 1764 G.panel' as items of the library
      const itemsOf = where => where.split(' ').filter(Boolean).flatMap(part => { const [from, to] = part.split('-').map(Number); return part[1] === '.' ? [part] : Array.from({ length: (to || from) - from + 1 }, (_, at) => String(from + at)); });
      const places = {
        store: ['Stored here', () => openStoreWindow()], favourites: ['Favourites', () => setTimeout(() => document.getElementById('fav-btn').click(), 0)], make: ['Make…', () => openMakeDialog()], output: ['Output', () => setTimeout(() => OUTPUTS.open(), 0)], screen: ['Second screen', () => document.getElementById('screen-btn').click()],
        library: ['Library', () => openLibrary()], arrange: ['Hide or reorder', () => { openLibrary(); ARRANGE.open(); }], find: ['Find me something to do', () => { openLibrary(); setTimeout(() => { const box = document.querySelector('#lib-page .find-me'); if (box) { box.open = true; box.scrollIntoView({ block: 'center' }); } }, 60); }],
      };
      const placeOf = name => { if (!name.startsWith('section-')) return places[name]; const section = LIB.sections.find(one => one.id === name.slice(8)); return section && [section.name, () => { openLibrary(); libGo({ shelf: section.shelf.id, section: section.id }); }]; };
      // for the test: every sheet and place that is named here must exist
      const faults = () => NEWS.flatMap(([version, , list]) => list.flatMap(([kind, title, , where, ...more]) => [...(KINDS.some(one => one[0] === kind) ? [] : [`${version} ${title}: ${kind}`]), ...itemsOf(where).filter(key => !LIB.byKey.has(key)).map(key => `${version} ${title}: ${key}`), ...more.filter(name => !placeOf(name)).map(name => `${version} ${title}: ${name}`)]));
      const link = (words, go, number) => { const node = el('button', 'news-link'); if (number) node.append(el('span', 'news-num', number)); node.append(el('span', '', words)); node.addEventListener('click', () => { close(true); go(); }); return node; };
      const linkTo = key => { const item = LIB.byKey.get(key); return item && link(TX(item.src.name), () => openLibItem(key), item.type === 'sheet' ? key : ''); };
      function entry([, title, about, where, ...more]) {
        const node = el('li', 'news-item'), keys = itemsOf(where), links = el('div', 'news-links'); node.append(el('b', '', TX(title))); if (about) node.append(el('p', '', TX(about)));
        more.forEach(name => { const [words, go] = placeOf(name), one = link(TX(words), go); one.classList.add('news-place'); links.append(one); });
        if (keys.length > MANY) { const all = el('details', 'news-all'), list = el('div', 'news-links'); all.append(el('summary', '', TX('Show all {1}', keys.length)), list); all.addEventListener('toggle', () => { if (all.open && !list.firstChild) list.append(...keys.map(linkTo).filter(Boolean)); }); if (links.firstChild) node.append(links); node.append(all); }
        else { links.append(...keys.map(linkTo).filter(Boolean)); if (links.firstChild) node.append(links); }
        return node;
      }
      function versionBox([version, date, list], open) {
        const box = el('details', 'news-version'), head = el('summary'), body = el('div', 'news-body'), day = new Date(date + 'T12:00:00').toLocaleDateString({ fr: 'fr-CA', es: 'es-MX' }[I18N.cur] || 'en-CA', { year: 'numeric', month: 'long', day: 'numeric' }); head.append(el('span', 'news-v', 'v' + version), el('span', 'news-day', day)); box.append(head, body);
        const fill = () => { if (!body.firstChild) KINDS.forEach(([kind, name]) => { const some = list.filter(one => one[0] === kind); if (!some.length) return; const items = el('ul', 'news-list'); items.append(...some.map(entry)); body.append(el('h4', '', TX(name)), items); }); };
        box.addEventListener('toggle', () => { if (box.open) fill(); }); if (open) { fill(); box.open = true; } return box;
      }
      function render() {
        const host = document.getElementById('news-list'); host.replaceChildren(); let before = '';
        NEWS.forEach((one, at) => { const whole = one[0].split('.')[0]; if (whole !== before) host.append(el('h3', '', TX('Version {1}', whole))); before = whole; host.append(versionBox(one, at === 0)); });
      }
      const page = () => document.getElementById('news-home');
      function open() { render(); page().classList.remove('hidden'); page().scrollTop = 0; document.getElementById('news-close').focus({ preventScroll: true }); }
      function close(quiet) { page().classList.add('hidden'); if (quiet !== true) document.getElementById('news-btn').focus(); }
      function start() {
        document.getElementById('news-btn').addEventListener('click', open); document.getElementById('news-close').addEventListener('click', close);
        page().addEventListener('click', event => { if (event.target === page()) close(); }); page().addEventListener('keydown', event => { if (event.key === 'Escape') { event.stopPropagation(); close(); } });
      }
      return { start, open, close, faults, itemsOf };
    })();
