    // V11.8: a classroom escape room, sheets 1794 and 1795. The story, the questions and the way the codes work are our own.
    // How a card works: the large ring has the signs in their usual order, the small ring has them in a secret order. One letter of the answer is the key. It is
    // turned to the arrow, and the sign on the card then stands beside the code letter. With N signs, the key at place k of the small ring, the arrow at place a and
    // the code letter at place c of the large ring, the sign is the one at place k + c - a (counted round) of the small ring. So every answer can open every letter,
    // and another key at the arrow always gives another letter. The arrow stands at a letter that is not in the word. ESCAPE.plan decodes each card again.
    // i18n-skip-start
    const ESCAPE = (() => {
      const LETTERS = Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ'), DIGITS = Array.from('0123456789'), MOST = 26;
      const dice = seed => { let now = seed * 2654435761 >>> 0; return () => { now = now + 0x6D2B79F5 >>> 0; let mix = Math.imul(now ^ now >>> 15, 1 | now); mix = mix + Math.imul(mix ^ mix >>> 7, 61 | mix) ^ mix; return ((mix ^ mix >>> 14) >>> 0) / 4294967296; }; };
      const mixed = (list, luck) => { const all = list.slice(); for (let at = all.length - 1; at > 0; at--) { const to = Math.floor(luck() * (at + 1)); [all[at], all[to]] = [all[to], all[at]]; } return all; };
      // capital letters without accents; everything else stays as it is
      const plain = text => String(text || '').replace(/\u2060/g, '').replace(/œ/gi, 'oe').replace(/æ/gi, 'ae').replace(/ß/g, 'ss').replace(/ø/gi, 'o').replace(/ł/gi, 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/\s+/g, ' ').trim();
      const good = sign => /[A-Z0-9]/.test(sign), foreign = text => Array.from(text).some(sign => !good(sign) && /[\p{L}\p{N}]/u.test(sign));
      // the lines "question | answer"
      function read(text) {
        return String(text || '').split('\n').map(row => row.trim()).filter(Boolean).map((row, at) => {
          const cut = row.lastIndexOf('|'), question = (cut < 0 ? row : row.slice(0, cut)).trim().slice(0, 260), answer = cut < 0 ? '' : row.slice(cut + 1).trim(), signs = plain(answer);
          return { nth: at + 1, question, answer, signs, fault: !answer || !question ? 'half' : foreign(signs) || !Array.from(signs).some(good) ? 'signs' : signs.length > MOST ? 'long' : '' };
        });
      }
      function plan(text, typedWord, seed) {
        const rows = read(text), word = plain(typedWord).slice(0, 16).trim(), places = Array.from(word).filter(good), fit = rows.filter(row => !row.fault), used = fit.slice(0, Math.min(8, places.length)), luck = dice(seed);
        const digits = places.some(sign => DIGITS.includes(sign)) || used.some(row => !/[A-Z]/.test(row.signs)), outer = digits ? [...LETTERS, ...DIGITS] : LETTERS, many = outer.length, inner = mixed(outer, luck);
        const free = mixed(LETTERS.filter(sign => !places.includes(sign)), luck), arrow = free[0], from = outer.indexOf(arrow);
        const signFor = (key, code) => inner[(inner.indexOf(key) + outer.indexOf(code) - from + many) % many], codeFor = (key, sign) => outer[(inner.indexOf(sign) - inner.indexOf(key) + from + many) % many];
        const cards = used.map((row, at) => {
          // the key is a letter where there is one, and the sign on the card is not the code letter itself where that can be had
          const all = Array.from(row.signs), spots = mixed(all.map((sign, spot) => ({ sign, spot })).filter(one => good(one.sign)), luck), letters = spots.filter(one => LETTERS.includes(one.sign)), from1 = letters.length ? letters : spots, code = places[at];
          const pick = from1.find(one => signFor(one.sign, code) !== code) || from1[0]; return Object.assign({ at: at + 1, all, spot: pick.spot, key: pick.sign, code, sign: signFor(pick.sign, code) }, row);
        });
        const right = cards.filter(card => codeFor(card.key, card.sign) === card.code && outer.every(key => key === card.key || codeFor(key, card.sign) !== card.code)).length;
        const keys = cards.map(card => card.key), tryKey = free.find(sign => sign !== arrow && !keys.includes(sign)) || free[1], tryCode = free.find(sign => sign !== arrow && sign !== tryKey);
        return { rows, word, places, cards, outer, inner, arrow, from, right, codeFor, left: fit.slice(used.length), given: places.slice(cards.length), sample: { key: tryKey, code: tryCode, sign: signFor(tryKey, tryCode) } };
      }
      return { plan, good, DIGITS };
    })();
    // i18n-skip-end
    const ESCAPE_START = { questions: 'What do plants give off in sunlight that we need to breathe? | oxygen\nWhich planet is closest to the Sun? | Mercury\nWhat do you call a shape with six sides? | hexagon\nWhat is half of twenty-four? Write it in letters. | twelve\nWhich ocean lies between Canada and Europe? | Atlantic\nWhat is a young frog called while it still has a tail and no legs? | tadpole\nWhat do you call a word that means the opposite of another word? | antonym\nWhich instrument usually has 88 keys? | piano', word: 'DISCOVER' };

    // ---- 1794: the maker ----
    REF11.make(1794, 'escape-maker', 'Escape room maker',
      'Type up to eight questions with their answers and a final word. You get a story, puzzle cards, a code wheel or a code square, a lock sheet, a certificate and a plan with all the answers.',
      { web: 'drawn', group: 'escape', tags: ['class', 'cut', 'answers'].join(' '), grades: '46 79 1012' },
      [['teacher', 'Teacher’s plan, with the answers'], ['story', 'The story and the rules'], ['cards', 'Puzzle cards'], ['wheel', 'Code wheel or code square'], ['lock', 'Lock sheet'], ['prize', 'Certificate']],
      [Object.assign(pText('questions', 'Questions, one on each line: question | answer', ESCAPE_START.questions), { multi: true }), pText('word', 'The final word or number', ESCAPE_START.word), pNum('set', 'Number of the secret alphabet (another number: another alphabet)', 1, 1, 9999), pSel('tool', 'What the teams use', 'wheel', [['wheel', 'Code wheel to cut out'], ['square', 'Code square, nothing to cut']]), pSel('tale', 'Story', 'chest', [['chest', 'The clockmaker’s chest'], ['station', 'The sleeping space station'], ['book', 'The locked book'], ['own', 'My own story']]), Object.assign(pText('ownTale', 'My own story: the first line is the title', ''), { multi: true }), pNum('minutes', 'Time in minutes', 40, 5, 180)],
      (K, get) => {
        const tell = K.TX || TX, was = key => (get(key) === ESCAPE_START[key] ? I18N.asTyped(ESCAPE_START[key]) : String(get(key) || '')), minutes = Math.max(5, Math.min(180, Math.round(+get('minutes')) || 40)), square = get('tool') === 'square', set = Math.max(1, Math.min(9999, Math.round(+get('set')) || 1));
        const made = ESCAPE.plan(was('questions'), was('word'), set), { cards, outer, inner, from, places, sample } = made, own = text => PUNCT.en(String(text).replace(/[*{~]/g, sign => sign + '\u2060'));
        const SAYS = ['Look for this sign:', 'My key', 'My code letter', 'a digit', 'a letter', 'Large ring', 'Small ring', 'Cut out both circles. The top of every letter points outward.', 'Put the small one on the large one and push a paper fastener through both middles.', 'Answer:'];
        const faults = [
          ...made.rows.filter(row => row.fault === 'half').map(row => tell('Line {1} was left out: it needs a question, the sign | and an answer.', row.nth)),
          ...made.rows.filter(row => row.fault === 'signs').map(row => tell('Line {1} was left out: the answer may have only letters from A to Z, with or without accents, and digits.', row.nth)),
          ...made.rows.filter(row => row.fault === 'long').map(row => tell('Line {1} was left out: the answer is longer than 26 signs.', row.nth)),
          ...(made.left.length ? [tell('Questions not used: {1}. There is one card for each letter of the word, and at most eight.', made.left.length)] : []),
          ...(made.given.length && cards.length ? [tell('The word is longer than the number of cards. The last letters are printed on the lock already: {1}', own(made.given.join(' ')))] : []),
        ];
        if (!cards.length) return { teacher: ['Teacher’s plan', ['warn', places.length ? 'Type at least one question with its answer.' : 'Type a final word with letters from A to Z or digits.'], ...(faults.length ? [['dots', faults]] : [])] };
        // i18n-skip-start
        const { num, say, line, box, round, place, flow, fitSize } = K, one = (sign, x, y, size, weight, fill) => say({ typed: sign }, x, y, size, weight || 700, 'middle', fill), isDigit = sign => ESCAPE.DIGITS.includes(sign), YELLOW = '#fbe38e';
        const thick = (x, y, wide, tall, fill) => `<rect x="${num(x)}" y="${num(y)}" width="${num(wide)}" height="${num(tall)}" fill="${fill}" stroke="${K.INK}" stroke-width="1.1"/>`;
        // the boxes for an answer, in one row or in two; the box of the key is thick and yellow
        const boxes = (card, x, y, wide) => {
          const half = card.all.length > 13 ? Math.ceil(card.all.length / 2) : card.all.length, cell = Math.min(8, wide / half), at = spot => [x + (spot % half) * cell, y + Math.floor(spot / half) * (cell + 2)];
          return card.all.map((sign, spot) => { const [left, top] = at(spot); return spot === card.spot || sign === ' ' ? '' : ESCAPE.good(sign) ? box(left, top, cell, cell, '#fff', 0) : one(sign, left + cell / 2, top + cell * 0.75, 5); }).join('') + thick(...at(card.spot), cell, cell, YELLOW);
        };
        const askSize = (words, wide, tall) => { let size = 5.2; while (size > 3 && flow({ typed: words }, 0, 0, wide, size, 600, 1.35).rows * size * 1.35 > tall) size -= 0.2; return size; };
        const card = (mine, x, y) => { const words = own(mine.question), size = askSize(words, 78, 38); return box(x, y, 88, 108, '#fff', 3) + round(x + 11, y + 11, 6.5, '#d5e3f4', 0.5) + one(String(mine.at), x + 11, y + 13.6, 7.5) + flow({ typed: words }, x + 5, y + 25, 78, size, 600, 1.35).body
          + say(SAYS[9], x + 5, y + 63, 4) + boxes(mine, x + 5, y + 65, 78) + line(x + 5, y + 81, x + 83, y + 81, 0.3, K.GREY)
          + flow(SAYS[0], x + 5, y + 90, 24, 3.6, 400, 1.3).body + round(x + 37, y + 93, 7.5, '#fff', 0.8) + one(mine.sign, x + 37, y + 96.2, 9) + say(SAYS[isDigit(mine.sign) ? 3 : 4], x + 37, y + 104.6, 2.6, 400, 'middle', '#55627a')
          + [1, 2].map(nth => box(x + 49 + (nth - 1) * 19, y + 91.5, 11, 11, nth === 1 ? YELLOW : '#fff', 1) + flow(SAYS[nth], x + 48 + (nth - 1) * 18, nth === 1 ? y + 89 : y + 86, 18, 2.9, 400, 1.1).body).join(''); };
        const four = start => (x, y) => cards.slice(start, start + 4).map((mine, i) => card(mine, x + (i % 2) * 92, y + Math.floor(i / 2) * 112)).join('');
        // a ring: a sector for every sign; the arrow is at the inner edge of the large one
        const ring = (cx, cy, far, near, signs, size, marked) => {
          const turn = 360 / signs.length, half = turn * Math.PI / 360, across = Math.sin(half), up = Math.cos(half), edge = `M${num(-near * across)} ${num(-near * up)}L${num(-far * across)} ${num(-far * up)}A${far} ${far} 0 0 1 ${num(far * across)} ${num(-far * up)}L${num(near * across)} ${num(-near * up)}A${near} ${near} 0 0 0 ${num(-near * across)} ${num(-near * up)}Z`;
          return round(cx, cy, far, '#fff', 0.6) + signs.map((sign, i) => place(cx, cy, `<path d="${edge}" fill="${i === marked ? YELLOW : isDigit(sign) ? '#dfe6f1' : '#fff'}" stroke="${K.INK}" stroke-width=".3"/>` + one(sign, 0, -(marked < 0 ? (far + near) / 2 : far - size * 0.75) + size * 0.36, size) + (i === marked ? `<path d="M0 ${num(-near - 0.4)}l-2.800 -5h5.600z" fill="${K.INK}"/>` : ''), 1, i * turn)).join('') + round(cx, cy, 1.2, '#fff', 0.4) + line(cx - 3, cy, cx + 3, cy, 0.2) + line(cx, cy - 3, cx, cy + 3, 0.2);
        };
        const tight = outer.length > 26, wheel = (x, y) => ring(x + 90, y + 62, 62, 46, outer, tight ? 6.5 : 8, from) + say(SAYS[5], x + 90, y + 80, 4.4, 600, 'middle') + ring(x + 90, y + 172, 45, 33, inner, tight ? 4.8 : 6.5, -1) + say(SAYS[6], x + 90, y + 188, 4.4, 600, 'middle') + flow(SAYS[7], x, y + 142, 40, 4, 600, 1.35).body + flow(SAYS[8], x, y + 197, 42, 4, 400, 1.35).body;
        const code = (x, y) => {
          const many = outer.length, cell = 180 / (many + 1), size = cell * 0.66, lay = (sign, col, row, weight) => one(sign, x + (col + 0.5) * cell, y + (row + 0.5) * cell + size * 0.36, size, weight), bar = (left, top, wide, tall, fill) => `<rect x="${num(x + left)}" y="${num(y + top)}" width="${num(wide)}" height="${num(tall)}" fill="${fill}"/>`;
          return bar(0, 0, 180, cell, '#d5e3f4') + bar(0, cell, cell, 180 - cell, YELLOW) + outer.map((_, row) => (row % 2 ? bar(cell, (row + 1) * cell, 180 - cell, cell, '#f1f3f8') : '')).join('') + outer.map((sign, i) => lay(sign, i + 1, 0, 700) + lay(sign, 0, i + 1, 700)).join('')
            + outer.map((key, row) => outer.map((_, col) => lay(inner[(inner.indexOf(key) + col - from + many) % many], col + 1, row + 1, 400)).join('')).join('') + Array.from({ length: many + 2 }, (_, i) => line(x + i * cell, y, x + i * cell, y + 180, 0.15) + line(x, y + i * cell, x + 180, y + i * cell, 0.15)).join('');
        };
        const hasp = (x, y, open) => { const way = open ? 'M-22 -4V-20A22 22 0 0 1 22 -20V8' : 'M-22 6V-14A22 22 0 0 1 22 -14V6'; return `<g transform="translate(${num(x)} ${num(y)})" fill="none"><path d="${way}" stroke="${K.INK}" stroke-width="9.500"/><path d="${way}" stroke="#c9d2e0" stroke-width="8"/>${open ? `<path d="M-26.700 -4h9.400" stroke="${K.INK}" stroke-width=".8"/>` : ''}</g>`; };
        const lock = (x, y) => { const signs = Array.from(made.word), cell = Math.min(20, 158 / signs.length), left = x + 90 - signs.length * cell / 2; let nth = 0; return hasp(x + 90, y + 42) + box(x + 6, y + 44, 168, 56, '#f6d98a', 6) + signs.map((sign, i) => { const mid = left + (i + 0.5) * cell; if (!ESCAPE.good(sign)) return sign === ' ' ? '' : one(sign, mid, y + 72, 10); nth++; const given = nth > cards.length; return box(left + i * cell + 0.8, y + 57, cell - 1.6, 22, given ? '#e6ebf4' : '#fff', 1) + (given ? one(sign, mid, y + 72, Math.min(12, cell * 0.68)) : one(String(nth), mid, y + 88, 5.5)); }).join(''); };
        const star = (x, y, far) => `<path d="${Array.from({ length: 10 }, (_, i) => { const turn = i * Math.PI / 5 - Math.PI / 2, out = i % 2 ? far * 0.42 : far; return `${i ? 'L' : 'M'}${num(x + out * Math.cos(turn))} ${num(y + out * Math.sin(turn))}`; }).join('')}Z" fill="${YELLOW}" stroke="${K.INK}" stroke-width=".5" stroke-linejoin="round"/>`;
        const medal = (x, y) => hasp(x + 90, y + 48, true) + box(x + 54, y + 50, 72, 44, '#f6d98a', 6) + `<path d="M${num(x + 87)} ${num(y + 70)}h6l2 13h-10z" fill="${K.INK}"/>` + round(x + 90, y + 67, 5, K.INK) + star(x + 24, y + 66, 13) + star(x + 156, y + 66, 13) + star(x + 40, y + 30, 7) + star(x + 143, y + 30, 7);
        // i18n-skip-end
        const TALES = {
          chest: ['The clockmaker’s chest', ['p', 'A clockmaker left a chest to our school. It has a lock but no keyhole, and nobody has ever opened it.'], ['p', tell('Beside it lie {1} cards, a secret alphabet and a note: “My chest opens for people who think together. Answer my questions, and the alphabet will give you a word. Say it aloud.”', cards.length)], ['p', tell('In {1} minutes the chest goes to the museum. Will you open it before then?', minutes)]],
          station: ['The sleeping space station', ['p', 'The space station Aurora has fallen asleep. Air, heat and light are working, but the computer does not listen to anybody.'], ['p', tell('It wakes up when it hears the start word. The first crew hid the word behind {1} questions and a secret alphabet, so that only a good team can find it.', cards.length)], ['p', tell('The next ship arrives in {1} minutes and needs a signal to land. Find the word in time.', minutes)]],
          book: ['The locked book', ['p', 'In the library lies a book with a lock. Nobody has read it for a hundred years.'], ['p', tell('The person who wrote it loved riddles. A letter in the cover says that {1} questions and a secret alphabet lead to the word that opens the book.', cards.length)], ['p', tell('The library closes in {1} minutes. Read well, think together, and let nobody work alone.', minutes)]],
        };
        const typed = String(get('ownTale') || '').split('\n').map(row => row.trim()).filter(Boolean), tale = get('tale') === 'own' && typed.length ? [own(typed[0].slice(0, 60)), ...typed.slice(1, 30).map(row => ['p', own(row)])] : TALES[get('tale')] || TALES.chest;
        return {
          teacher: ['Teacher’s plan',
            ['p', tell('The final word is **{1}**. Secret alphabet number {2}. Keep this page to yourself.', own(made.word), set)],
            ['table', ['Card', 'Question', 'Answer', 'Key letter', 'Sign', 'Opens'], [1.5, 6.2, 3, 1.3, 1.4, 1.7], cards.map(mine => [String(mine.at), own(mine.question), own(mine.answer), own(mine.key), own(mine.sign), `**${own(mine.code)}**`]), { size: 0.95 }],
            ['small', tell('Checked by calculation: {1} of {2} cards lead to the right letter with the right answer, and to another letter with any other key.', made.right, cards.length)],
            ...(faults.length ? [['h', 'Please look at this'], ['dots', faults]] : []),
            ['h', 'For each team'],
            ['ticks', ['The story with the rules', 'All puzzle cards, cut apart', square ? 'The code square' : 'The code wheel, with a paper fastener', 'The lock sheet and a pencil', 'A certificate for the end'], 2],
            ['h', 'Hints you can give'],
            ['steps', ['Ask what the question is about, and where one could look it up.', 'Give the first letter of the answer.', 'Show once more how the secret alphabet works, with the example on the page with the rules.', 'Give the answer. The team still has to find the code letter.']],
            ['small', 'Another number for the secret alphabet changes all keys and signs. The word stays the same: change it too if another class has played already. Sheet 1795 tells you how to run the game.'],
          ],
          story: [...tale,
            ['h', 'How to open the lock'],
            ['steps', ['Answer the question on a card. Write the answer in the boxes, one letter or digit in each. Accents do not count: É is E.', 'The letter in the thick yellow box is your key.', square ? 'In the code square, find your key in the yellow column on the left. That is your row.' : 'Turn the small ring until your key stands at the arrow of the large ring.', square ? 'Go along the row to the sign of your card. At the top of that column stands your code letter.' : 'Find the sign of your card on the small ring. Beside it, on the large ring, stands your code letter.', 'Write the code letter on the lock sheet, in the box with the number of your card.', 'Is the word complete? Say it to your teacher. If it makes no sense, check the answers again.']],
            ['note', tell('Try it first: with the key **{1}** and the sign **{2}** you find **{3}**.', own(sample.key), own(sample.sign), own(sample.code))],
            ['h', 'Fair play'],
            ['dots', ['Everybody in the team solves something. Share the cards.', 'Read a card aloud before you answer it.', 'If you are stuck for three minutes, change cards or ask for a hint.', 'Do not tell other teams what you found.']],
          ],
          cards: ['Puzzle cards', ['draw', cards.length > 2 ? 220 : 108, four(0)], ...(cards.length > 4 ? [['page'], ['draw', cards.length > 6 ? 220 : 108, four(4)]] : [])],
          wheel: square ? ['Code square', ['p', 'Your key is on the left, in the yellow column. Go along its row to the sign of your card. The code letter is at the top of that column, in the blue row.'], ['draw', 180, code]] : ['Code wheel', ['draw', 218, wheel]],
          lock: ['The lock',
            ['fields', 2, ['Our team:', 'We began at:']],
            ['draw', 101, lock],
            ['table', ['Card', 'Our answer', 'Our key', 'Our code letter'], [1.5, 6, 2, 3], cards.map(mine => [String(mine.at), '', '', '']), { high: 9 }],
            ['fields', 2, ['We were done at:', 'Hints we asked for:']],
          ],
          prize: ['Certificate',
            ['draw', 96, medal],
            ['h', 'This team has opened the lock.'],
            ['fields', 1, ['Team:']],
            ['lines', 2, 'Names:'],
            ['fields', 2, ['Time we needed:', 'Date:', 'Hints we used:', 'Teacher:']],
            ['lines', 2, 'What our team did especially well:'],
          ],
        };
      });

    // ---- 1795: how to run it ----
    REF11.make(1795, 'escape-run', 'How to run a classroom escape room',
      'Set-up, teams, the course of the game with times, hints, how it works for everybody, how to write good puzzles, and a plan to fill in.',
      { web: true, group: 'escape', tags: 'class', grades: '46 79 1012' },
      [['course', 'Set-up and course'], ['teams', 'Teams and hints'], ['all', 'So that it works for everybody'], ['write', 'Write your own puzzles'], ['mine', 'My plan, to fill in']],
      [pNum('students', 'How many students', 24, 6, 60), pNum('minutes', 'Playing time in minutes', 40, 5, 180)],
      (K, get) => {
        const tell = K.TX || TX, students = Math.max(6, Math.min(60, Math.round(+get('students')) || 24)), minutes = Math.max(5, Math.min(180, Math.round(+get('minutes')) || 40)), mins = count => tell('{1} min', count);
        // teams of 4, and as many teams of 3 as it takes: from 6 students on this always works out
        const teams = Math.ceil(students / 4), three = teams * 4 - students, four = teams - three;
        return {
          course: ['How to run it',
            ['p', 'In a classroom escape room, teams solve puzzles that open a lock together. Sheet 1794 makes the puzzles, the code and the lock. This sheet tells you what to do with them.'],
            ['h', 'Before the day'],
            ['ticks', ['Choose questions that the class can answer, some easy and some hard.', 'Print the pages for each team, and one plan with the answers for you.', 'Cut out the cards and the wheels, or let the students do it the day before.', 'Play the whole game through yourself, with the printed pages.', 'Fill a box or an envelope for the end: a certificate, a note, something to share.', 'Think of two hints for each card (last page).']],
            ['h', 'The course'],
            ['table', ['Time', 'What happens'], [2, 11], [
              [mins(5), 'Read the story aloud, make the teams and give out the pages.'],
              [mins(5), 'All teams try the example on the page with the rules. Go on when everybody has found the letter.'],
              [mins(minutes), 'The teams solve the cards. You walk around, listen and give hints. Say aloud when half the time is over, and again five minutes before the end.'],
              [mins(10), 'Open the box together. Talk about it: which card was the hardest, and what helped you?'],
            ]],
            ['p', tell('That makes {1} minutes in all.', minutes + 20)],
            ['h', 'The room'],
            ['dots', ['Give each team a table of its own, with some space to the next one.', 'Place the locked box where everybody can see it.', 'Put books, maps or a tablet on one table, if the teams may look things up.']],
            ['warn', 'Only the box is locked, never the door. Everybody can leave the room at any time.'],
          ],
          teams: ['Teams and hints',
            ['h', 'How many teams'],
            ['p', three === 0 ? tell('For {1} students: {2} teams of 4.', students, four) : four === 0 ? tell('For {1} students: {2} teams of 3.', students, three) : tell('For {1} students, make {2} teams: {3} with 4 students and {4} with 3.', students, teams, four, three)],
            ['dots', [tell('Print {1} copies of the story, the cards, the wheel or square, and the lock sheet.', teams), 'With more than four in a team, somebody only watches.', 'Mix the teams yourself: a good reader, somebody who likes to try things, somebody who keeps calm.', 'Give each person a job as well: reading aloud, turning the wheel, writing, watching the time. Change jobs after every two cards.']],
            ['h', 'Hints'],
            ['p', 'Give every team three buttons or paper clips at the start. One hint costs one of them. When they are used up, help all the same: the aim is that every team opens the lock.'],
            ['table', ['What you see', 'What you can do'], [5, 8], [
              ['A team is stuck for three minutes.', 'Ask a question back: “What do you know already?” Then give the first hint for that card.'],
              ['The answer is right, but the letter is wrong.', 'Let the team do the example once more. Often the key and the sign were mixed up.'],
              ['The answer does not fit in the boxes.', 'Say that there is another word for it, and count the boxes together.'],
              ['One person does everything.', 'Deal out the cards again, so that each person holds some.'],
              ['A team guesses the word early.', 'Good thinking. Ask them to prove it with the cards that are left.'],
              ['A team is done long before the others.', 'Let them write a new card for the next class, or give hints without telling answers.'],
              ['Time is nearly up.', 'Give each team one hint for free, or let all teams put their letters together.'],
            ], { bold: false }],
          ],
          all: ['So that it works for everybody',
            ['p', 'Ask students beforehand, in private, what would help them. Most of these changes make the game better for the whole class.'],
            ['table', ['If somebody', 'This can help'], [4, 9], [
              ['reads slowly or is learning the language', 'One person in the team reads every card aloud. Allow a dictionary, and pictures on the cards.'],
              ['sees little', 'Enlarge the cards and the code when you copy them. A partner reads the signs aloud.'],
              ['finds cutting or turning hard', 'Choose the code square in the settings of sheet 1794. There is nothing to cut or to turn.'],
              ['hears little', 'Give the story in writing, face the class when you speak, and show the time on the board.'],
              ['finds noise hard', 'Let the team work in a quiet corner or in the hallway.'],
              ['is worried by a clock', 'Play without a time limit, and tell the class so.'],
              ['uses a wheelchair or crutches', 'Keep all material on tables, with wide ways between them. Hide nothing up high or on the floor.'],
              ['does not want to compete', 'Make one lock for the whole class: each team solves two cards.'],
            ]],
            ['h', 'A game, not a test'],
            ['dots', ['Do not give marks for it.', 'Compare a team with itself, not with the others.', 'If the lock stays shut, open it together. The last letters can be a job for the whole class.']],
          ],
          write: ['Write your own puzzles',
            ['h', 'Good questions'],
            ['dots', ['There is one right answer, and one way to write it. “Name an animal” does not work.', 'The answer has 4 to 12 letters. Numbers work too.', 'The question uses what the class has done lately.', 'Two easy cards, four middle ones and two hard ones make a good set of eight.', 'Somebody else has tried every card before the class gets it.']],
            ['h', 'More than questions'],
            ['p', 'A card can send the team to look for the answer. Write the task as the question, and the word they will find as the answer.'],
            ['table', ['Kind of puzzle', 'An example'], [4, 9], [
              ['Look it up', 'Find the third word on page 20 of our reader.'],
              ['Use a map', 'Which city lies where the two rivers meet?'],
              ['Measure something', 'How many centimetres long is the windowsill?'],
              ['Calculate', 'Solve the problem on the board. The result is your answer.'],
              ['Mix up the letters', 'Put these letters in order: L A P E N T. You can stand on it.'],
              ['Finish the sentence', 'Water turns to ice when it…'],
              ['Look very closely', 'What is missing in the picture on the door?'],
            ]],
            ['h', 'The final word'],
            ['dots', ['A word of eight letters needs eight cards, a word of five letters needs five.', 'Take a word that nobody guesses after three letters. A number is the hardest to guess.', 'The word can also name the place where the box is hidden.']],
          ],
          mine: ['My plan',
            ['fields', 2, ['Class:', 'Day and time:', 'Topic:', 'Final word:', 'Number of the secret alphabet:', 'What is in the box:']],
            ['h', 'My hints'],
            ['table', ['Card', 'First hint', 'Second hint'], [1.4, 6, 6], ['1', '2', '3', '4', '5', '6', '7', '8'].map(name => [name, '', '']), { high: 14 }],
            ['lines', 2, 'What worked well:'],
            ['lines', 2, 'What I will change next time:'],
          ],
        };
      });
