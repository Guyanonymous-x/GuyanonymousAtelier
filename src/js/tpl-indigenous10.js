    /**
     * V10: words from many Indigenous languages of the Americas (919). For each of the 80 words of the word collection: its meaning,
     * the people whose word it was first and their home territory, and how sure the dictionaries are. Made from reference books in
     * December 2026; no speaker of these languages has checked it yet, and the sheet says so.
     */
    const INDIG = (() => {
      // the peoples: name, home territory, true where it was their home in the past, region
      const HOME = {
        abenaki: ['Abenaki', 'Maine, New Hampshire, Vermont and southern Quebec', false, 'north'],
        algonquin: ['Algonquin', 'the Ottawa River valley, in Ontario and Quebec', false, 'north'],
        aymara: ['Aymara', 'the high Andes of Bolivia, Peru, Chile and Argentina', false, 'south'],
        chehalis: ['Lower Chehalis', 'the coast of southwest Washington', false, 'north'],
        cree: ['Cree (nêhiyawak)', 'a wide area of Canada, from Alberta to Quebec', false, 'north'],
        gwichin: ['Gwich’in', 'northern Yukon, the Northwest Territories and Alaska', false, 'north'],
        inuit: ['Inuit', 'the Arctic, from Alaska across northern Canada to Greenland', false, 'north'],
        kalaallit: ['Kalaallit (Greenland Inuit)', 'Greenland, mostly the west coast', false, 'north'],
        kalina: ['Kalina', 'the north coast of South America, from Venezuela to Brazil', false, 'south'],
        lakota: ['Lakota and Dakota', 'the northern Great Plains and Minnesota', false, 'north'],
        mapuche: ['Mapuche', 'south-central Chile and southwest Argentina', false, 'south'],
        massachusett: ['Massachusett and Wampanoag', 'eastern Massachusetts and nearby islands', false, 'north'],
        miami: ['Miami and Illinois', 'Illinois, Indiana and nearby lands south of the Great Lakes', true, 'north'],
        mikmaq: ['Mi’kmaq', 'Mi’kma’ki: the Atlantic provinces and the Gaspé, in Quebec', false, 'north'],
        mississauga: ['Mississaugas (Anishinaabe)', 'southern Ontario', false, 'north'],
        mohawk: ['Mohawk (Kanien’kehá:ka)', 'the Mohawk Valley of New York, north to the St. Lawrence River', false, 'north'],
        nahua: ['Nahua', 'central Mexico', false, 'middle'],
        narragansett: ['Narragansett', 'Rhode Island', false, 'north'],
        nuuchahnulth: ['Nuu-chah-nulth', 'the west coast of Vancouver Island, British Columbia', false, 'north'],
        ojibwe: ['Ojibwe (Anishinaabe)', 'the lands around the Great Lakes, and west to the plains', false, 'north'],
        powhatan: ['Powhatan peoples', 'Tsenacommacah: the coast of Virginia', false, 'north'],
        quechua: ['Quechua', 'the Andes of Peru, Ecuador and Bolivia', false, 'south'],
        lawrence: ['St. Lawrence Iroquoians', 'the shores of the St. Lawrence River, in Quebec and Ontario', true, 'north'],
        stsailes: ['Sts’ailes', 'the Harrison River, in southwest British Columbia', false, 'north'],
        syilx: ['Syilx (Okanagan)', 'the Okanagan, in British Columbia and Washington', false, 'north'],
        taino: ['Taíno', 'the Caribbean islands: Cuba, Hispaniola, Puerto Rico and Jamaica', false, 'middle'],
        tupi: ['Tupi', 'the Atlantic coast of Brazil', false, 'south'],
        wendat: ['Wendat (Huron)', 'the lands south of Georgian Bay, in Ontario', true, 'north'],
        yupik: ['Yup’ik', 'western and southwestern Alaska', false, 'north'],
      };
      // i18n-skip-start
      // word, level, how sure the origin is, the peoples, 1 = about ceremony, leadership or important beings
      const WHAT = [
        ['moose', 1, 'likely', 'abenaki narragansett'], ['caribou', 1, 'sure', 'mikmaq'], ['chipmunk', 1, 'sure', 'ojibwe'], ['skunk', 1, 'likely', 'abenaki massachusett'],
        ['woodchuck', 1, 'unsure', 'narragansett cree'], ['raccoon', 1, 'sure', 'powhatan'], ['kayak', 1, 'sure', 'inuit'], ['igloo', 1, 'sure', 'inuit'],
        ['toboggan', 1, 'likely', 'mikmaq abenaki'], ['moccasin', 1, 'likely', 'powhatan'], ['canoe', 1, 'sure', 'taino'], ['hammock', 1, 'sure', 'taino'],
        ['chocolate', 1, 'likely', 'nahua'], ['tomato', 1, 'sure', 'nahua'], ['avocado', 1, 'sure', 'nahua'], ['potato', 1, 'sure', 'taino'],
        ['barbecue', 1, 'sure', 'taino'], ['llama', 1, 'sure', 'quechua'], ['jaguar', 1, 'sure', 'tupi'], ['coyote', 1, 'sure', 'nahua'],
        ['muskrat', 2, 'unsure', 'massachusett abenaki'], ['mukluk', 2, 'sure', 'yupik'], ['anorak', 2, 'sure', 'kalaallit'], ['tipi', 2, 'sure', 'lakota'],
        ['wigwam', 2, 'sure', 'abenaki'], ['pemmican', 2, 'sure', 'cree'], ['saskatoon', 2, 'sure', 'cree'], ['tamarack', 2, 'unsure', ''],
        ['hickory', 2, 'sure', 'powhatan'], ['succotash', 2, 'sure', 'narragansett'], ['chili', 2, 'sure', 'nahua'], ['guacamole', 2, 'sure', 'nahua'],
        ['maize', 2, 'sure', 'taino'], ['hurricane', 2, 'sure', 'taino'], ['iguana', 2, 'likely', 'taino'], ['toucan', 2, 'sure', 'tupi'],
        ['piranha', 2, 'sure', 'tupi'], ['condor', 2, 'sure', 'quechua'], ['puma', 2, 'sure', 'quechua'], ['alpaca', 2, 'likely', 'aymara quechua'],
        ['quinoa', 2, 'sure', 'quechua'], ['muskeg', 3, 'sure', 'cree'], ['totem', 3, 'sure', 'ojibwe', 1], ['potlatch', 3, 'likely', 'nuuchahnulth', 1],
        ['powwow', 3, 'likely', 'narragansett massachusett', 1], ['sachem', 3, 'sure', 'narragansett', 1], ['inuksuk', 3, 'sure', 'inuit', 1], ['ulu', 3, 'sure', 'inuit'],
        ['chinook', 3, 'sure', 'chehalis'], ['skookum', 3, 'sure', 'chehalis'], ['sasquatch', 3, 'sure', 'stsailes', 1], ['terrapin', 3, 'likely', 'powhatan'],
        ['persimmon', 3, 'sure', 'powhatan'], ['manatee', 3, 'unsure', 'kalina taino'], ['savanna', 3, 'likely', 'taino'], ['capybara', 3, 'sure', 'tupi'],
        ['tapir', 3, 'sure', 'tupi'], ['axolotl', 3, 'sure', 'nahua'], ['ocelot', 3, 'sure', 'nahua'], ['jerky', 3, 'sure', 'quechua'],
        ['poncho', 3, 'unsure', 'quechua mapuche'], ['guano', 3, 'sure', 'quechua'], ['Canada', 4, 'sure', 'lawrence'], ['Quebec', 4, 'likely', 'algonquin mikmaq'],
        ['Ontario', 4, 'likely', 'wendat'], ['Toronto', 4, 'likely', 'mohawk'], ['Manitoba', 4, 'likely', 'cree ojibwe'], ['Saskatchewan', 4, 'sure', 'cree'],
        ['Yukon', 4, 'sure', 'gwichin'], ['Nunavut', 4, 'sure', 'inuit'], ['Mississauga', 4, 'sure', 'mississauga'], ['Kelowna', 4, 'sure', 'syilx'],
        ['wampum', 4, 'sure', 'massachusett', 1], ['sagamore', 4, 'sure', 'abenaki', 1], ['quahog', 4, 'sure', 'narragansett'], ['mugwump', 4, 'sure', 'massachusett'],
        ['caucus', 4, 'unsure', ''], ['pecan', 4, 'likely', 'miami'], ['tapioca', 4, 'sure', 'tupi'], ['kinkajou', 4, 'likely', 'algonquin ojibwe'],
      ];
      // i18n-skip-end
      const MEANING = [
        'The largest deer, with wide, flat antlers.',
        'A deer of the North. Males and females both grow antlers.',
        'A small, striped squirrel that carries food in its cheeks.',
        'A black and white animal that can spray a very bad smell.',
        'A plump animal that digs burrows. It is also called a groundhog.',
        'A furry animal with a black mask and a ringed tail.',
        'A narrow, covered boat moved with a double paddle.',
        'A dome-shaped shelter made of snow blocks.',
        'A long, flat sled that curls up at the front.',
        'A soft leather shoe.',
        'A long, narrow boat with pointed ends, moved with a paddle.',
        'A hanging bed made of cloth or net.',
        'A sweet food made from cacao beans.',
        'A juicy fruit, often red, eaten in salads and sauces.',
        'A green fruit with soft flesh and one large pit.',
        'A vegetable that grows underground.',
        'A grill for cooking outdoors, or a meal cooked on one.',
        'A woolly animal with a long neck, used to carry loads.',
        'A large, spotted wild cat.',
        'A wild animal of the dog family, smaller than a wolf.',
        'A brown water animal with a long, flat tail.',
        'A tall, soft winter boot, often made of sealskin.',
        'A jacket with a hood that keeps out wind and rain.',
        'A cone-shaped home made of poles covered with hides or canvas.',
        'A rounded home made of poles covered with bark or mats.',
        'Dried meat pounded with fat, and sometimes berries. It keeps for a long time.',
        'A sweet, purple berry that grows on a bush.',
        'A tree with needles that turn gold and fall off in autumn.',
        'A tree with hard wood and nuts that can be eaten.',
        'A dish of corn and beans cooked together.',
        'A hot-tasting pepper, or a spicy stew made with it.',
        'A dip made from mashed avocado.',
        'Another word for corn.',
        'A huge storm with very strong winds that forms over warm seas.',
        'A large lizard with spines along its back.',
        'A tropical bird with a very large, bright beak.',
        'A river fish of South America with sharp teeth.',
        'A very large vulture that lives in high mountains.',
        'A large wild cat. It is also called a cougar or mountain lion.',
        'An animal like a small llama, raised for its soft wool.',
        'Small seeds that are cooked and eaten like rice.',
        'Wet, mossy ground in the North.',
        'An animal or other natural thing that stands for a family or clan.',
        'A ceremony of Northwest Coast nations, with feasting and the giving of gifts.',
        'A gathering with dancing, drumming and singing.',
        'A chief or leader among some nations of the Northeast.',
        'A stone figure that Inuit build as a guide or a marker.',
        'A knife with a curved blade, traditionally used by Inuit women.',
        'A warm, dry wind that blows down from the Rocky Mountains in winter.',
        'In British Columbia, strong, big or excellent.',
        'A large, hairy being said to live in the forests of the West Coast.',
        'A turtle that lives in fresh or slightly salty water.',
        'An orange fruit that is sweet when it is soft and ripe.',
        'A large, slow sea animal that eats water plants.',
        'A grassy plain with few trees, in a warm part of the world.',
        'The largest rodent in the world. It lives near water in South America.',
        'A heavy animal with a short, bendy trunk.',
        'A salamander from Mexico that keeps its feathery gills all its life.',
        'A spotted wild cat, smaller than a jaguar.',
        'Meat cut into strips and dried.',
        'A cloak like a blanket, with a hole for the head.',
        'Droppings of seabirds or bats, used to feed soil.',
        'The country that stretches from the Atlantic to the Pacific and north to the Arctic.',
        'A province of Canada, and its capital city.',
        'The province between Quebec and Manitoba.',
        'The capital of Ontario, and the largest city in Canada.',
        'The province between Ontario and Saskatchewan.',
        'The province between Manitoba and Alberta.',
        'A territory in the far northwest of Canada.',
        'The largest territory in Canada. It was created in 1999.',
        'A city in Ontario, beside Lake Ontario.',
        'A city in the Okanagan Valley of British Columbia.',
        'Beads made from shells. Belts of them record agreements and history.',
        'A chief or leader among some nations of the Northeast.',
        'A clam with a thick, hard shell, from the Atlantic coast.',
        'A person who will not take a side, most often in politics.',
        'A meeting of the members of a political party.',
        'A sweet nut from a tall tree.',
        'Small, chewy pearls or flour made from cassava root.',
        'A tree animal of Central and South America that can grip with its tail.',
      ];
      const NOTE = [
        'Nearby nations had very similar words.',
        'The word tells how it shovels snow to find food. It came through French.',
        'The word is about a squirrel that comes down a tree head first.',
        'Nearby nations had similar words.',
        'English speakers changed the sound to “wood” and “chuck”. It has nothing to do with wood.',
        'The word may mean that it scratches with its hands.',
        'The word first named a hunter’s boat.',
        'In Inuktitut, the word means a house of any kind.',
        'It came through French.',
        'Many related languages have a similar word.',
        'It came through Spanish. Many other nations make canoes and have their own words for them.',
        'It came through Spanish.',
        'It came through Spanish. The first part of the word is still a puzzle.',
        'The Nahuatl word is tomatl. It came through Spanish.',
        'The Nahuatl word is ahuacatl. It came through Spanish.',
        'The word first meant a sweet potato. It came through Spanish.',
        'The word first meant a frame made of sticks. It came through Spanish.',
        'It came through Spanish.',
        'It came through Portuguese.',
        'The Nahuatl word is coyotl. It came through Spanish.',
        'English speakers may have changed an older word, musquash.',
        'The word first meant a bearded seal.',
        '',
        'The word means a house.',
        'The word means a house.',
        'The word comes from the Cree word for grease or fat.',
        'The city in Saskatchewan has the same name.',
        'It is thought to come from an Algonquian language, but no one knows which one.',
        'The word first named a milky drink made from the nuts.',
        'The word first meant boiled corn.',
        'It came through Spanish.',
        'The word means avocado sauce. It came through Spanish.',
        'It came through Spanish.',
        'It came through Spanish.',
        'It came through Spanish.',
        'It came through Portuguese and French.',
        'It came through Portuguese.',
        'The Quechua word is kuntur. It came through Spanish.',
        'It came through Spanish.',
        'It came through Spanish.',
        'The Quechua word is kinwa. It came through Spanish.',
        'The Cree word means a swamp.',
        'The Ojibwe word is about a person’s clan.',
        'It came through Chinook Jargon, a trade language. Each nation has its own name for its ceremony.',
        'The word first meant a spiritual leader. Today, many nations hold powwows.',
        'Sagamore, in Treasure, comes from a related word.',
        'More than one are called inuksuit.',
        '',
        'It was their name for a village of the Chinook people, who live by the lower Columbia River.',
        'It came through Chinook Jargon, a trade language. The older word meant a powerful spirit.',
        'The word is from Halkomelem, their language. For the Sts’ailes, Sasq’ets is an important being.',
        '',
        '',
        'It came through Spanish.',
        'It came through Spanish.',
        'The word means one who eats grass.',
        'It came through French.',
        '',
        'The Nahuatl word, ocelotl, meant a jaguar.',
        'The Quechua word is ch’arki. It came through Spanish.',
        'It came through Spanish.',
        'It came through Spanish.',
        'The word, kanata, means a village.',
        'The word means a place where the river gets narrow.',
        'The word means a great lake. The lake had the name first.',
        'The word means where trees stand in the water. It first named a place near Lake Simcoe.',
        'The words mean the narrows of the Spirit, on Lake Manitoba. Some people think the name is Assiniboine, for a lake of the prairie.',
        'The word means a river that flows fast. The river had the name first.',
        'The word means white water river. The river had the name first.',
        'The word means our land.',
        'The word is about the mouth of a large river, or a river with many mouths.',
        'The word means a grizzly bear.',
        'The word is short for one that means strings of white beads. Many nations of the Northeast make wampum.',
        'Sachem, in Expert, comes from a related word.',
        '',
        'The word first meant a war leader.',
        'It may come from an Algonquian word for a person who gives advice. Experts do not agree.',
        'The word means a nut. It came through French.',
        'It came through Portuguese.',
        'The word first meant a wolverine. It was given to the wrong animal by mistake.',
      ];
      const PEOPLE = Object.keys(HOME), ALL80 = WHAT.map(([word, level, sure, from, ask], i) => ({ word, level, sure, from: from ? from.split(' ') : [], ask: !!ask, meaning: MEANING[i], note: NOTE[i] }));
      const REGIONS = [['north', 'Canada, the United States and Greenland'], ['middle', 'Mexico and the Caribbean'], ['south', 'South America']], LEVELS = ['', 'Starter words', 'Stretch words', 'Expert words', 'Treasure words'];
      const inEnglish = (s, ...v) => s.replace(/\{(\d)\}/g, (m, n) => v[n - 1]), bold = s => '**' + s + '**', { raw, say, line, LEFT, RIGHT, WIDE, GREY, Page, flow, fitSize } = SK;
      // "From the Tupi, whose home is the Atlantic coast of Brazil." T is TX, or inEnglish for the sheets whose words are English
      function origin(e, T, strong) {
        if (!e.from.length) return T('Not certain.');
        const each = e.from.map(k => { const [name, home, past] = HOME[k]; return past ? T('the {1}, whose home was {2}', strong(T(name)), T(home)) : T('the {1}, whose home is {2}', strong(T(name)), T(home)); });
        const all = each.length > 1 ? T('{1}; or from {2}', each[0], each[1]) : each[0];
        return e.sure === 'sure' ? T('From {1}.', all) : e.sure === 'likely' ? T('Probably from {1}.', all) : T('Not certain. Perhaps from {1}.', all);
      }
      // i18n-skip-start
      const same = s => s, find = w => ALL80.find(e => e.word === w), isList = id => /^wc-words-from-indigenous-languages-/.test(id);
      // what follows a word's meaning on a flash card or in a crossword; hide: a clue must not name its own answer
      const after = (id, w, hide) => { const e = isList(id) && find(w); return e ? ' ' + origin(e, inEnglish, n => (hide && n.toLowerCase().includes(w.toLowerCase()) ? 'Anishinaabe' : n)) : ''; };
      // i18n-skip-end
      const inRegion = (e, r) => r === 'all' || e.from.some(k => HOME[k][3] === r);
      const chosen = P => { const list = ALL80.filter(e => (P.level === '0' || e.level === +P.level) && inRegion(e, P.region) && (P.ask || !e.ask)); return P.order === 'abc' ? list.slice().sort((a, b) => a.word.localeCompare(b.word, 'en', { sensitivity: 'base' })) : list; };
      const sorted = keys => keys.slice().sort((a, b) => TX(HOME[a][0]).localeCompare(TX(HOME[b][0]))), joined = list => (list.length < 2 ? list.join('') : TX('{1} and {2}', list.slice(0, -1).join(', '), list[list.length - 1]));

      function intro(list, part, big) { // part 0 has the whole text, or the first half in large print
        const page = new Page(part ? 'How a word travels' : 'Many nations, many languages', { size: big ? 6 : 5.2, name: !part });
        if (!part) {
          page.text('Many English words were first spoken by Indigenous peoples. They come from **many different languages**, not from one.').text('“Indigenous” is not the name of one people or one language. It is a word for the first peoples of a place. There are hundreds of Indigenous nations in the Americas. Each has its own name, language, history and home territory.').text('Two of these languages can be as different from each other as English and Chinese.', { after: 4 });
          page.head('Whose words are these?').text('Here are the peoples named on these pages:');
          REGIONS.forEach(([r, name]) => { const keys = sorted(PEOPLE.filter(k => HOME[k][3] === r && list.some(e => e.from.includes(k)))); if (keys.length) page.dot(raw(TX('**{1}:** {2}.', TX(name), joined(keys.map(k => TX(HOME[k][0])))))); });
          if (big) return page; page.gap(2).head('How a word travels');
        }
        return page.text('When people met and traded, they learned each other’s words. Many words went into Spanish, French or Portuguese first, and then into English. Their sound, and sometimes their meaning, changed on the way.').head('These peoples are here today').text('Many of these nations still live in their home territories. Some were forced to leave them. Many people are working hard to keep their languages strong and to teach them to children.');
      }
      // one word: the word at the left (above, in large print), its meaning, then the people and their home
      function entry(e, top, big) {
        const s = big ? 1.25 : 1, x = big ? LEFT : LEFT + 39, start = big ? top + 7.6 : top, a = flow(e.meaning, x, start, RIGHT - x, 4.8 * s), note = e.note ? ' ' + TX(e.note) : '', b = flow(raw(origin(e, TX, bold) + note), x, a.end + 0.4, RIGHT - x, 4 * s, 400, 1.36);
        return { body: say(raw(e.word), LEFT, top, fitSize(raw(e.word), 5.6 * s, big ? 120 : 36), 700) + a.body + b.body, end: b.end };
      }
      function home(k, list, top, big) {
        const s = big ? 1.25 : 1, [name, land, past] = HOME[k], own = list.filter(e => e.from.includes(k)), pick = sure => own.filter(e => (e.sure === 'sure') === sure).map(e => e.word).join(', '), a = flow(raw(bold(TX(name))), LEFT, top, WIDE, 5 * s), where = TX(land);
        const b = flow(raw(where[0].toUpperCase() + where.slice(1) + '.' + (past ? ' ' + TX('This was their home in the past.') : '')), LEFT + 4, a.end - 0.4, WIDE - 4, 4.5 * s), c = flow(raw([pick(true) && TX('**Words:** {1}.', pick(true)), pick(false) && TX('**Perhaps:** {1}.', pick(false))].filter(Boolean).join(' ')), LEFT + 4, b.end, WIDE - 4, 4.5 * s);
        return { body: a.body + b.body + c.body, end: c.end };
      }
      // shares items among pages: each item is [heading or '', draw(top) -> { body, end }]
      function shared(items, title, lead, gap, ruled) {
        const pages = [[]], from = first => (first ? 39 + (lead ? flow(lead, LEFT, 0, WIDE, 4.6).end + 4 : 0) : 22); let y = from(true);
        items.forEach(it => { const tall = it[1](0).end + (it[0] ? 12 : 0); if (y + tall > 265 && pages[pages.length - 1].length) { pages.push([]); y = from(false); } pages[pages.length - 1].push(it); y += tall + gap; });
        return pages.map((list, n) => () => {
          const page = new Page(n ? '' : title, { name: false }); page.y = n ? 22 : 39; if (n) page.add(say(title, LEFT, 14, 4, 400, 'start', '#55627a')); else if (lead) page.text(lead, { size: 4.6, after: 4 });
          list.forEach(([head, make]) => { if (head) { page.add(say(head, LEFT, page.y + 2.5, fitSize(head, 6.3, WIDE), 700)); page.y += 12; } const part = make(page.y); page.add(part.body); if (ruled) page.add(line(LEFT, part.end - 1.4, RIGHT, part.end - 1.4, 0.2, GREY)); page.y = part.end + gap; }); page.y -= gap; return page;
        });
      }
      function work() {
        const page = new Page('Find out more about a word', { size: 5 }); page.text('Choose one word from the list. Find out about the people it came from. Use a website or book made by that nation, if you can.').gap(2);
        [['My word, and what it means:', 2], ['The people whose word it was first:', 1], ['Their name for themselves, in their own language:', 1], ['Their home territory:', 2], ['Where they live today:', 1], ['One more word in their language, and what it means:', 2], ['Where I found this:', 2]].forEach(([s, n]) => { page.text(s, { after: 0, weight: 700 }).rows(n, 9); page.y -= 1; }); return page;
      }
      function teacher(list) {
        const many = sure => list.filter(e => e.sure === sure).length, page = new Page('Notes for the teacher', { name: false, size: 4.6 });
        page.head('One idea to teach first').text('These words come from many languages and many nations. Please name the people each time: “a Cree word”, not “an Indigenous word”.');
        page.head('How sure are we?').text(raw(TX('Of the {1} words here, {2} have a well-supported origin in the sources below. For {3}, the page says “probably”, and for {4}, “not certain”. Dictionaries sometimes name a different, related language.', list.length, many('sure'), many('likely'), many('unsure'))));
        page.head('Please check with the communities').text('This list was made from dictionaries and reference books. **No speaker of these languages has checked it yet.** If one of these nations is near your school, ask its language or education office about the words, the names and how to say them. They may ask you to change something, or to leave a word out.').text('Some words are about ceremony, leadership or important beings: potlatch, powwow, totem, wampum, sachem, sagamore, inuksuk and sasquatch. Ask first how they should be taught. One setting leaves them out.');
        page.head('Home territories').text('A few words cannot show a whole territory. Territories overlap, and they do not follow the borders of provinces, states or countries. Some nations were forced to leave: many Miami and Illinois people, for example, now live in Oklahoma, and the Wendat Nation is now at Wendake, near Quebec City.').text('The St. Lawrence Iroquoians left their villages before 1600. The names of peoples are the ones most used in English today, with the people’s own name in some places.');
        page.head('Sources, checked in December 2026').text('Merriam-Webster; Wiktionary; Wikipedia, for the peoples and their territories; The Canadian Encyclopedia; the Government of Manitoba; BC Geographical Names; the City of Mississauga.'); return page;
      }
      let kept = { key: '', pages: [] };
      function pagesOf(P) {
        const key = JSON.stringify([I18N.lang, P.level, P.order, P.region, P.big, P.ask, P.intro, P.words, P.lands, P.work, P.teacher]); if (kept.key === key) return kept.pages;
        const list = chosen(P), big = P.big, pages = []; let level = 0, region = '';
        if (list.length && P.intro) { pages.push(() => intro(list, 0, big)); if (big) pages.push(() => intro(list, 1, big)); }
        if (list.length && P.words) pages.push(...shared(list.map(e => { const head = P.order === 'list' && e.level !== level ? LEVELS[level = e.level] : ''; return [head, top => entry(e, top, big)]; }), 'Words, meanings and peoples', 'These words come from many different languages. Under each meaning, find the people whose word it was first, and their home territory.', big ? 5 : 3.7, true));
        const keys = [].concat(...REGIONS.map(([r]) => sorted(PEOPLE.filter(k => HOME[k][3] === r && list.some(e => e.from.includes(k))))));
        if (keys.length && P.lands) pages.push(...shared(keys.map(k => { const r = HOME[k][3], head = r !== region ? REGIONS.find(q => q[0] === r)[1] : ''; region = r; return [head, top => home(k, list, top, big)]; }), 'Peoples and their home territories', '', big ? 1.8 : 1.4, false));
        if (P.work) pages.push(work); if (P.teacher && list.length) pages.push(() => teacher(list));
        if (!pages.length) pages.push(work); kept = { key, pages }; return pages;
      }
      defTemplate(919, 'indigenous-words', 'Words from many Indigenous languages of the Americas', 'Organizers, planning & forms',
        'Eighty English words that began with Indigenous peoples of the Americas, such as moose, kayak, tomato and Saskatchewan: what each word means, the people whose word it was first, and their home territory. With a page about the many nations and languages, a list of the peoples, a student page and notes for the teacher. No speaker of these languages has checked the list yet.',
        [pSel('level', 'Words', '0', [['0', 'All 80 words'], ['1', 'Starter, kindergarten to grade 2'], ['2', 'Stretch, grades 3 to 6'], ['3', 'Expert, grades 7 to 12'], ['4', 'Treasure, place names and rare words']]), pSel('region', 'Home territories in', 'all', [['all', 'All of the Americas']].concat(REGIONS)), pSel('order', 'Order', 'list', [['list', 'As listed'], ['abc', 'Alphabetical']]),
          pBool('ask', 'Include words about ceremony and leadership', true), pBool('big', 'Large print', false), pBool('intro', 'Page: many nations, many languages', true), pBool('words', 'Pages: words, meanings and peoples', true), pBool('lands', 'Pages: peoples and their home territories', true), pBool('work', 'Student page: find out more about a word', true), pBool('teacher', 'Notes for the teacher', true)],
        (g, P, A, pageIdx) => { const pages = pagesOf(P); SK.show(g, A, pages[pageIdx] || pages[0], pageIdx + 1); return TX('Page {1} of {2}: {3} words.', pageIdx + 1, pages.length, chosen(P).length); },
        { page: SK.PAGE, pages: P => pagesOf(P).length });
      return { after };
    })();
