    /**
     * Posters of English idioms (Dave, 27 December 2026: "collecting and adding English idioms (for now) with explanations of what they actually mean,
     * again adjusted for grade levels k-12 ... so fun posters", and "explanations of how they came to be and their original use context"). One sheet for each
     * theme: the poster (a picture of what the words say, and what they mean), how each one came to be, a page to match, one to draw on, and the answers.
     * The words and pictures are ours (IDIOMS, idioms.js) and stay English.
     */
    (() => {
      const { en } = PUNCT, own = text => (text === '' || I18N.cur === 'en' ? text : en(text)), gradeOf = grade => (grade ? grade + '+' : 'K+');
      const UP_TO = [['all', 'All grades'], ['2', 'Kindergarten to grade 2'], ['4', 'Up to grade 4'], ['6', 'Up to grade 6'], ['8', 'Up to grade 8']];
      const HUES = ['#0b5d7a', '#8a3b12', '#1f6b3a', '#5b2a86', '#9a1f4b', '#6b5200'], INK = '#17233b', SOFT = '#44506a';
      // i18n-skip-start
      const SURE = { known: 'We have good evidence for this.', likely: 'This is the likely story. It is not proved.', unknown: 'Nobody knows for sure.' }, CAREFUL = '**Careful!** ', FIRST = 'Oldest use we know of: ', ALSO = 'You can also say: ', QUOTE = '“', LETTERS = 'ABCDEFGH';
      const framed = pic => `<svg viewBox="0 0 120 90" aria-hidden="true" focusable="false">${pic}</svg>`;
      const placed = (pic, x, y, wide) => `<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${(wide / 120).toFixed(4)})">${pic}</g>`;
      // i18n-skip-end
      const storyOf = one => [one.origin, [/^Nobody (knows|is sure|can)/.test(one.origin) ? '' : SURE[one.sure], one.since ? FIRST + one.since + '.' : ''].filter(Boolean).join(' '), one.myth ? CAREFUL + one.myth : ''].filter(Boolean);
      const put = (K, text, x, y, room, size, weight) => { const got = K.flow(own(text), x, y, room, size, weight || 400, 1.26); return { rows: got.rows, body: got.body }; };
      // the largest size at which words fill at most so many rows and no word is wider than the room
      const fit = (K, text, room, rows, most, weight) => { let size = most; const words = own(text).split(/\s+/), broad = () => Math.max(...words.map(word => K.wideOf(word, size, weight || 400))) > room; while (size > 2.5 && (broad() || put(K, text, 0, 0, room, size, weight).rows > rows)) size -= 0.15; return size; };
      // eight on a page: the idiom, its picture and what it means
      function eight(K, list, from, o) {
        const { say, LEFT, WIDE, wideOf } = K, gap = 4, wide = (WIDE - gap) / 2, tall = 53;
        return ['draw', 224, (left, top) => list.map((one, at) => {
          const x = LEFT + (at % 2) * (wide + gap), y = top + Math.floor(at / 2) * (tall + gap), ink = o.colour ? HUES[(from + at) % 6] : INK, tag = o.tags ? 9 : 0, head = Math.min(6.4, 6.4 * (wide - 8 - tag) / Math.max(1, wideOf(own(one.i), 6.4, 700))), size = fit(K, one.means, wide - 55, 6, 4.9, 600);
          const words = put(K, one.means, x + 51, 0, wide - 55, size, 600), start = y + 11 + (tall - 11 - words.rows * size * 1.26) / 2 + size * 0.95;
          return `<rect x="${x}" y="${y}" width="${wide}" height="${tall}" rx="3" fill="#fff" stroke="${ink}" stroke-width=".7"/>`
            + (o.colour ? `<path d="M${x} ${y + 11} v-8 a3 3 0 0 1 3 -3 h${wide - 6} a3 3 0 0 1 3 3 v8 z" fill="${ink}"/>` : `<path d="M${x} ${y + 11} h${wide}" stroke="${ink}" stroke-width=".6"/>`)
            + say(own(one.i), x + 4, y + 5.6 + head * 0.36, head, 700, 'start', o.colour ? '#fff' : INK) + (tag ? say(own(gradeOf(one.g)), x + wide - 3.5, y + 6.8, 3.4, 400, 'end', o.colour ? '#fff' : SOFT) : '')
            + placed(one.pic, x + 2, y + 13, 47) + put(K, one.means, x + 51, start, wide - 55, size, 600).body;
        }).join('')];
      }
      // one on a page: to hang up
      function large(K, one, at, o) {
        const { say, LEFT, WIDE } = K, ink = o.colour ? HUES[at % 6] : INK;
        return ['draw', 224, (left, top) => {
          const head = fit(K, one.i, WIDE - 18, 2, 17, 700), high = put(K, one.i, LEFT, 0, WIDE - 18, head, 700).rows * head * 1.26 + 6; let y = top + high;
          let out = `<rect x="${LEFT}" y="${top}" width="${WIDE}" height="${high.toFixed(2)}" rx="3" fill="#fff" stroke="${ink}" stroke-width="1.2"/>` + put(K, one.i, LEFT + 6, top + 3 + head * 0.98, WIDE - 18, head, 700).body;
          const means = fit(K, one.means, WIDE, 2, 9, 700), first = put(K, one.means, LEFT, 0, WIDE, means, 700), sentence = put(K, one.ex, LEFT, 0, WIDE, 5.4), story = storyOf(one).map(text => put(K, text, LEFT + 4, 0, WIDE - 8, 3.9)), storyTall = story.reduce((sum, part) => sum + part.rows * 4.92 + 1.4, 0) + 4;
          const below = first.rows * means * 1.26 + sentence.rows * 6.8 + storyTall + 9, wide = Math.min(WIDE * 0.86, (222 - high - below - 3) / 0.75); y += 2;
          out += placed(one.pic, LEFT + (WIDE - wide) / 2, y, wide); y += wide * 0.75 + 1;
          out += put(K, one.means, LEFT, y + means * 0.98, WIDE, means, 700).body; y += first.rows * means * 1.26 + 2.5;
          out += put(K, one.ex, LEFT, y + 5.2, WIDE, 5.4).body; y += sentence.rows * 6.8 + 3;
          out += `<rect x="${LEFT}" y="${y.toFixed(2)}" width="${WIDE}" height="${storyTall.toFixed(2)}" rx="2.5" fill="${o.colour ? '#eef3f9' : '#fff'}" stroke="${ink}" stroke-width=".4"/>`; y += 2.4;
          storyOf(one).forEach((text, spot) => { out += put(K, text, LEFT + 4, y + 3.9, WIDE - 8, 3.9).body; y += story[spot].rows * 4.92 + 1.4; });
          return out + (o.tags ? say(own(gradeOf(one.g)), LEFT + WIDE - 3, top + 5.4, 4, 400, 'end', SOFT) : '');
        }];
      }
      const shared = (one, two) => (two ? shared(two, one % two) : one);
      IDIOMS.forEach(([number, id, title, intro, every]) => {
        const all = every.map(([i, g, means, ex, origin, sure, since, myth, also, pic]) => ({ i, g, means, ex, origin, sure, since, myth, also, pic }));
        REF11.make(number, 'idioms-' + id, title, 'A fun poster of English sayings: a picture of what the words say, what they really mean, and how they came to be, with the grade level of each. With a page to match, a page to draw on, and answers.',
          { group: 'idioms', tags: 'class', grades: 'K3 46 79 1012', web: true },
          [['poster', 'The poster'], ['stories', 'How they came to be'], ['match', 'Match them (practice)', false], ['sketch', 'Draw one yourself', false], ['answers', 'Answers to the practice page', false]],
          [pSel('grade', 'Sayings for', 'all', UP_TO), pSel('layout', 'On each printed page', 'eight', [['eight', 'Eight sayings'], ['one', 'One large saying, with its story']]), pBool('tags', 'Grade beside each saying', true), pBool('colour', 'Coloured frames', true)],
          (K, get) => {
            const to = get('grade') === 'all' ? 12 : +get('grade'), list = all.filter(one => one.g <= to), o = { tags: get('tags'), colour: get('colour') }, one = get('layout') === 'one', groups = []; for (let at = 0; at < list.length; at += 8) groups.push(list.slice(at, at + 8));
            // the meanings in another order: the same each time
            const mixed = group => { const many = group.length; let step = many > 3 ? 3 : 1; while (shared(step, many) > 1) step++; return group.map((_, at) => (at * step + 1) % many); };
            const drawn = K.say && (one ? list.map((saying, at) => large(K, saying, at, o)) : groups.map((group, at) => eight(K, group, at * 8, o))).flatMap((block, at) => (at ? [['page'], block] : [block]));
            const cards = () => list.map((saying, at) => ({ name: own(saying.i), grade: o.tags ? own(gradeOf(saying.g)) : '', ink: o.colour ? HUES[at % 6] : INK, svg: framed(saying.pic), means: own(saying.means), example: own(saying.ex), story: [...storyOf(saying), saying.also ? ALSO + (saying.also.startsWith(QUOTE) ? saying.also : `“${saying.also}”`) + '.' : ''].filter(Boolean).map(own) }));
            const frame = title => ['draw', 84, (x, y, wide, tall) => K.box(x, y, wide, tall, '#fff', 3) + K.say(title, x + 4, y + 7, 4.6, 700)];
            return {
              poster: [title, ...(drawn || [['p', own(intro)], ['sayings', cards()]])],
              stories: K.say && !one && ['How they came to be', ['p', own(intro)], ['cards', 2, list.map(saying => [own(saying.i), [saying.ex, ...storyOf(saying)].map(own)])]],
              match: ['Match them', ['p', 'What does each saying mean? Write the right letter beside it.'], ...groups.map(group => { const order = mixed(group); return ['table', ['Saying', 'Right letter', 'Meanings'], [5, 1.6, 7], group.map((saying, at) => [own(saying.i), '', own(`${LETTERS[at]}. ${group[order[at]].means}`)])]; })],
              sketch: ['Draw one yourself', ['p', 'Choose a saying. In the first box, draw what the words say. In the second box, draw what they really mean.'], ['fields', 1, ['The saying']], ...(K.say ? [frame('What the words say'), frame('What it really means')] : [['small', '**Print this page:** the drawing on it is done with a pencil, on paper.']])],
              answers: ['Answers', ...groups.map(group => { const order = mixed(group); return ['table', ['Saying', 'Right letter', 'Meaning'], [5, 1.6, 7], group.map((saying, at) => [own(saying.i), own(LETTERS[order.indexOf(at)]), own(saying.means)])]; })]
            };
          });
      });
    })();
