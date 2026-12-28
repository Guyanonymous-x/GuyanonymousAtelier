    // V10.1, reference sheet 18 of 50: ways to group students quickly. Every page here was opened on 2026-12-22: citl.indiana.edu (Group Work: size, selection, roles), uwaterloo.ca Centre for Teaching Excellence (Implementing Group Work in the Classroom; Types of Small Groups), poorvucenter.yale.edu (Group Work: group agreement, roles), jigsaw.org (Jigsaw in 10 easy steps), serc.carleton.edu (Jigsaw steps), learn.k20center.ou.edu/strategy/124 (Appointment Clocks), readingrockets.org (Think-Pair-Share), cultofpedagogy.com (speaking and listening techniques), teachingenglishwithoxford.oup.com (25 ways of grouping students). The class-size table and the card scheme are worked out here, not taken from a source.
    REF11.make(1126, 'ref-grouping', 'Ways to group students quickly',
      'Quick ways to make pairs and groups, how big a group should be, ways for groups to talk, role cards, an appointment clock and grouping cards to cut out.',
      { web: 'drawn', group: 'children', tags: 'class', grades: 'K3 46 79 1012' },
      [['quick', 'Quick ways to make groups'], ['size', 'Group size and planning'], ['talk', 'Ways for groups to talk and work'], ['roles', 'Role cards for groups of four'], ['clock', 'Appointment clock'], ['cards', 'Grouping cards to cut out']],
      [],
      (K) => {
        const { num, say, said, line, round, draw1, INK } = K, dot = (spotX, spotY, radius) => round(spotX, spotY, radius, INK, 0);
        // i18n-skip-start
        const LETTERS = 'ABCDEFGHIJKLMNOP', FIRST_FOUR = [0, 2, 5, 7], TIMES = ['12:00', '3:00', '6:00', '9:00'];
        // i18n-skip-end
        // a class split into groups of about one size, nobody alone: "7 × 2 + 1 × 3" means 7 pairs and one group of three
        const split = (students, size) => {
          let best = null;
          for (const groups of [Math.floor(students / size), Math.ceil(students / size)]) {
            if (groups < 1) continue;
            const small = Math.floor(students / groups), bigCount = students % groups, smallCount = groups - bigCount, big = small + 1;
            if (small < 2) continue;
            // a group one bigger costs 1, a group one smaller costs 2: better a four among threes than a pair
            const cost = members => (members >= size ? (members - size) ** 2 : 2 * (size - members)), off = smallCount * cost(small) + (bigCount ? bigCount * cost(big) : 0);
            if (!best || off < best.off) best = { off, parts: [[smallCount, small], [bigCount, big]].filter(part => part[0] > 0) };
          }
          return best.parts.map(part => part[0] + ' × ' + part[1]).join(' + ');
        };
        const sizes = [];
        for (let students = 16; students <= 33; students++) sizes.push(['' + students, split(students, 2), split(students, 3), split(students, 4), split(students, 5), split(students, 6)]);

        // the four shapes of the teams
        const shape = (kind, middleX, middleY, radius) => {
          if (kind === 0) return round(middleX, middleY, radius, 'none', 0.7);
          if (kind === 1) return `<rect x="${num(middleX - radius * 0.88)}" y="${num(middleY - radius * 0.88)}" width="${num(radius * 1.76)}" height="${num(radius * 1.76)}" fill="none" stroke="${INK}" stroke-width=".7"/>`;
          const corners = kind === 2 ? 3 : 10, points = [];
          for (let corner = 0; corner < corners; corner++) {
            const angle = -Math.PI / 2 + corner * 2 * Math.PI / corners, reach = kind === 3 && corner % 2 ? radius * 0.45 : radius * (kind === 2 ? 1.1 : 1.05);
            points.push(num(middleX + reach * Math.cos(angle)) + ' ' + num(middleY + (kind === 2 ? radius * 0.15 : 0) + reach * Math.sin(angle)));
          }
          return draw1('M' + points.join('L') + 'Z', 0.7);
        };
        // one page of 16 cards; card numbers from the first one
        // one card: letter for pairs, number for fours, shape for four teams, dots for six groups, its own number in the corner
        const oneCard = (card, left, top, cardWide, cardTall) => {
          const block = Math.floor(card / 8), place = card % 8, unit = Math.min(cardWide, cardTall) / 10;
          const letter = LETTERS[block * 4 + Math.floor(place / 2)], four = block * 2 + (FIRST_FOUR.includes(place) ? 1 : 2), dots = card % 6 + 1;
          let out = said(letter, left + unit * 0.9, top + unit * 2.6, unit * 2.4, 700);
          out += round(left + cardWide - unit * 2.1, top + unit * 1.9, unit * 1.35, 'none', 0.5) + said('' + four, left + cardWide - unit * 2.1, top + unit * 2.55, unit * 1.8, 700, 'middle');
          out += shape(place % 4, left + cardWide / 2, top + cardTall * 0.5, unit * 1.9);
          for (let spot = 0; spot < dots; spot++) out += dot(left + cardWide / 2 + (spot - (dots - 1) / 2) * unit * 1.25, top + cardTall - unit * 1.9, unit * 0.42);
          return out + said('' + (card + 1), left + cardWide - unit * 0.7, top + cardTall - unit * 0.6, unit * 0.9, 400, 'end');
        };
        // a card drawn large, with what each mark is for
        const example = (x, y, wide, tall) => {
          const cardTall = tall - 4, cardWide = cardTall * 0.86, left = x + 6, top = y + 2, unit = cardTall / 10, textX = left + cardWide + 16;
          let out = `<rect x="${num(left)}" y="${num(top)}" width="${num(cardWide)}" height="${num(cardTall)}" fill="none" stroke="${INK}" stroke-width=".5" stroke-dasharray="2 1.5"/>` + oneCard(3, left, top, cardWide, cardTall);
          const marks = [[left + unit * 1.9, top + unit * 0.3,'Letter B: find the other B. Pairs.'], [left + cardWide - unit * 1.2, top + unit * 1.9, 'Number 2: find the other three 2s. Groups of four.'],
            [left + cardWide / 2 + unit * 1.9, top + cardTall * 0.5, 'Star: all the stars together. Four teams.'], [left + cardWide / 2 + unit * 2.6, top + cardTall - unit * 1.9, 'Four dots: all cards with four dots. Six groups.'], [left + cardWide - unit * 0.4, top + cardTall - unit * 0.9, 'Card 4: hand out the cards in order.']];
          marks.forEach((mark, index) => {
            const rowY = top + 2.4 + index * (cardTall - 6) / 4;
            out += line(mark[0], mark[1], textX - 3, rowY - 1.4, 0.3) + dot(mark[0], mark[1], 0.7) + say(mark[2], textX, rowY, K.fitSize(mark[2], 4.2, x + wide - textX, 400));
          });
          return out;
        };
        const cardPage = first => (x, y, wide, tall) => {
          const across = 4, down = 4, cardWide = wide / across, cardTall = tall / down;
          let out = '';
          for (let row = 0; row < down; row++) for (let column = 0; column < across; column++) out += oneCard(first + row * across + column, x + column * cardWide, y + row * cardTall, cardWide, cardTall);
          for (let column = 0; column <= across; column++) out += line(x + column * cardWide, y, x + column * cardWide, y + tall, 0.3, INK, '2 1.5');
          for (let row = 0; row <= down; row++) out += line(x, y + row * cardTall, x + wide, y + row * cardTall, 0.3, INK, '2 1.5');
          return out;
        };
        // two appointment clocks side by side, each with four times to fill in
        // two clocks, one above the other: a clock face on the left, the four appointments on the right
        const clocks = (x, y, wide, tall) => {
          let out = '';
          for (let half = 0; half < 2; half++) {
            const top = y + half * tall / 2, halfTall = tall / 2, radius = Math.min(halfTall / 2 - 7, wide / 5), middleX = x + 4 + radius, middleY = top + halfTall / 2 + 3;
            out += round(middleX, middleY, radius, 'none', 0.8);
            for (let hour = 1; hour <= 12; hour++) {
              const angle = -Math.PI / 2 + hour * Math.PI / 6, outer = radius - 0.8, inner = radius - (hour % 3 ? 2.5 : 4.5), ring = radius - 8.5;
              out += line(middleX + inner * Math.cos(angle), middleY + inner * Math.sin(angle), middleX + outer * Math.cos(angle), middleY + outer * Math.sin(angle), hour % 3 ? 0.4 : 0.9);
              out += said('' + hour, middleX + ring * Math.cos(angle), middleY + ring * Math.sin(angle) + 1.7, hour % 3 ? 4.2 : 5.2, 700, 'middle');
            }
            out += dot(middleX, middleY, 1);
            // the name of the owner, then a partner's name for 12, 3, 6 and 9 o'clock
            const listX = middleX + radius + 12, listEnd = x + wide, step = (halfTall - 14) / 5;
            out += say('My name:', listX, top + 8 + step * 0.6, 4.4, 700) + line(listX + 28, top + 9 + step * 0.6, listEnd, top + 9 + step * 0.6, 0.35);
            TIMES.forEach((time, index) => {
              const rowY = top + 8 + step * (index + 1.6);
              out += said(time, listX, rowY, 4.4, 700) + line(listX + 16, rowY + 0.8, listEnd, rowY + 0.8, 0.35);
            });
            if (!half) out += line(x, y + tall / 2, x + wide, y + tall / 2, 0.3, INK, '2 1.5');
          }
          return out;
        };

        return {
          quick: ['Quick ways to make groups',
            ['p', 'A way that is the same for everybody feels fair, saves time and mixes students who would not choose each other. Make the groups first, then explain the task: until they know who they are with, students do not listen to the instructions.'],
            ['table', ['Way', 'How it works', 'Makes'], [3, 7, 2], [
              ['Line up', 'Students line up by birthday (month and day) or by first name, A to Z. Then cut the line into pairs or groups.', 'Pairs or any size'],
              ['Pieces of string', 'One piece of string for every two students. Hold the bunch in the middle; every student takes one end. Let go: the two people on one string are partners.', 'Pairs'],
              ['Letters or colours', 'Give each student a slip with a letter (A, B, C…) or a coloured paper. Students with the same letter or colour work together.', 'Groups of any size'],
              ['Picture pieces', 'Cut pictures into as many pieces as there are people in a group. Each student takes one piece and finds the others of the same picture.', 'Groups of any size'],
              ['Sentence halves', 'Cut sentences from the lesson in half. Each student finds the other half of their sentence and reads it aloud to check.', 'Pairs, and a review'],
              ['Appointment clock', 'Each student makes four appointments with four classmates, at 12, 3, 6 and 9 o’clock. Later, call a time and students meet that partner. See the clock page.', 'Pairs, again and again'],
              ['Grouping cards', 'The cards on the last pages give pairs, groups of four, four teams or six groups from one deal.', 'Four ways at once'],
            ], { shade: true, size: 0.94 }],
            ['h', 'Good habits'],
            ['dots', ['Change the groups often, so that everybody works with everybody.','For a long project, make the groups yourself before class, with a mix of strengths in each.', 'A student who needs a certain partner or a quiet spot: place that student first, then let chance do the rest.', 'End with the whole class: each group says one thing it found. Students want to know that their group work counted.']],
          ],
          size: ['How big a group should be',
            ['table', ['Students in a group', 'Works well for'], [3, 8], [
              ['2 or 3', 'Short, simple tasks where the group must agree quickly. Everybody has to speak.'],
              ['4', 'Tasks with roles: one student for each of the four role cards.'],
              ['4, 5 or 6', 'Bigger tasks where more ideas make a better result. Jigsaw groups are usually 5 or 6.'],
            ]],
            ['p', 'The smaller the group, the more each student talks. In a big group, a few students may do all the work while others watch.'],
            ['h', 'Your class in groups, nobody alone'],
            ['p', 'Find the number of students. **7 × 2 + 1 × 3** means 7 pairs and one group of three.'],
            ['table', ['Students', 'In pairs', 'In threes', 'In fours', 'In fives', 'In sixes'], [2, 3, 3, 3, 3, 3], sizes, { size: 0.92, shade: true }],
          ],
          talk: ['Ways for groups to talk and work',
            ['table', ['Way', 'How it goes', 'Time'], [3, 8, 2], [
              ['Think, pair, share', 'Ask a question. Students think alone, talk it over with a partner, then some pairs tell the class. Shy students try out their answer first.', '5 to 10 minutes'],
              ['Buzz groups', 'Pairs or fours talk at their desks about one question or problem, then you gather a few answers.', '3 to 10 minutes'],
              ['Snowball', 'Students work alone, then in pairs, then two pairs join to make four, and so on. Each time the group agrees on its best ideas.', '15 to 20 minutes'],
              ['Inner and outer circle', 'Two circles, the inner one facing out. Each student talks with the person in front. At a signal, one circle moves one place and a new pair talks.', 'Your choice'],
              ['Gallery walk', 'Questions or tasks are set out on posters or tables around the room. Small groups move from one station to the next and answer at each one.', 'Your choice'],
              ['Fishbowl', 'A small group in the middle talks about a topic; the others sit around them, listen and take notes. Then they change places.', '15 minutes or more'],
            ], { shade: true, size: 0.94 }],
            ['h', 'The jigsaw, step by step'],
            ['steps', ['Make groups of 5 or 6, each with a mix of students. These are the home groups. Name a leader in each one.',
              'Cut the lesson into as many parts as there are students in a group.',
              'Give each student one part, and only that one. Let them read it twice.',
              'Students with the same part meet in “expert groups”: they agree on the main points and practise telling them.',
              'Everybody goes back to the home group. Each one teaches their part, and the others ask questions.',
              'Walk from group to group and help. End with a short quiz on all the parts.']],
            ['small', 'The jigsaw was worked out by Elliot Aronson and his students in the early 1970s.'],
          ],
          roles: ['Role cards for groups of four',
            ['p', 'Cut out the cards and give one to each member of the group. Change the roles every time, so that each student tries each one.'],
            ['cards', 2, [
              ['Leader', ['You keep the group on the task and on time. You make sure everybody speaks.', '**You might say:** “Let us hear from everybody first.” “We have five minutes left.”']],
              ['Note-taker', ['You write down the names, the main ideas and what the group decides.', '**You might say:** “Wait, I want to write that down.” “So what did we decide?”']],
              ['Speaker', ['You tell the class what your group found, from the note-taker’s notes. You check with the group first.', '**You might say:** “Our group thinks that…” “We were not sure about…”']],
              ['Checker', ['You help the group agree, and check that everybody understands. At the end, you say what went well and what to do better.', '**You might say:** “Does everybody agree?” “Next time, let us…”']],
            ]],
            ['small', 'Print one page for each group. With five in a group, two students share the note-taker’s job; with three, the leader is also the checker.'],
            ['h', 'Our group agreement'],
            ['p', 'For a project that lasts more than one day, the group fills this in together before starting.'],
            ['fields', 2, ['Leader:', 'Note-taker:', 'Speaker:', 'Checker:']],
            ['fields', 1, ['We decide by:', 'If somebody is away, we:', 'We meet or finish by:']],
          ],
          clock: ['Appointment clock',
            ['steps', ['Give each student a clock (cut this page in half).',
              'Students walk around the room and make four appointments, one each at 12:00, 3:00, 6:00 and 9:00, with four different classmates.',
              'Both partners write each other’s name next to the time they agreed on. Nobody may have two people at the same time.',
              'Ask a question and give some thinking time. Then call a time: “Meet your 3:00 partner.” Pairs talk, then go back to their seats.',
              'Keep the clocks in a folder: they give quick pairs for the rest of the term.']],
            ['draw', 150, clocks],
          ],
          cards: ['Grouping cards to cut out',
            ['p', 'Print the two card pages, on card stock if you can, and cut along the dotted lines. Shuffle the cards you need and give one to each student. One deal gives four kinds of group: call out the one you want.'],
            ['table', ['On the card', 'Find everybody with', 'Makes'], [3, 5, 4], [
              ['The big letter', 'the same letter', 'Pairs'],
              ['The number in the circle', 'the same number', 'Groups of four'],
              ['The shape', 'the same shape: circle, square, triangle or star', 'Four teams'],
              ['The dots', 'the same number of dots', 'Six groups'],
            ]],
            ['h', 'How many cards to use'],
            ['dots', ['Each card has a small number in its corner. Give out the cards from number 1 up to the number of students, so that the groups come out even.',
              'With 8, 16, 24 or 32 students, every pair and every group of four is complete.',
              'With another number, one pair or group may be short: add its members to other groups.',
              'Partners with the same letter are never in the same group of four, so the class mixes twice.']],
            ['small', 'More than 32 students: print the pages twice, and use the second set for groups only.'],
            ['h', 'One card, read'],
            ['draw', 62, example],
            ['page'],
            ['draw', 214, cardPage(0)],
            ['page'],
            ['draw', 214, cardPage(16)],
          ],
        };
      });
