    // Sources opened 2026-12-23: canada.ca (Annual vacations and general holidays, federally regulated employers; CRA Public holidays 2026; Victoria Day; National Day for Truth and Reconciliation), rcaanc-cirnac.gc.ca (National Indigenous Peoples Day), opm.gov (Federal holidays), law.cornell.edu (5 U.S. Code 6103), usccb.org (Easter; Lent), chabad.org (The Jewish Day; What Is Rosh Hashanah; What Is Yom Kippur; What Is Passover; What Is Hanukkah), ing.org (Islamic Networks Group, Calendar of important Islamic dates), hinduamerican.org (Diwali), sikhiwiki.org (Vaisakhi), buddhanet.net (Buddhist festivals).
    // i18n-skip-start
    const HOL_ART = (() => {
      const fix = v => +(+v).toFixed(2), DARK = '#111', SOFT = '#dfe6f2';
      const fit = (wideU, tallU, x, y, wide, tall) => { const s = Math.min(wide / wideU, tall / tallU); return { s, ox: x + (wide - wideU * s) / 2, oy: y + (tall - tallU * s) / 2 }; };
      const at = (f, u, v) => [fix(f.ox + u * f.s), fix(f.oy + v * f.s)];
      const box = (f, u, v, w, h, fill, line) => { const [px, py] = at(f, u, v); return `<rect x="${px}" y="${py}" width="${fix(w * f.s)}" height="${fix(h * f.s)}" fill="${fill || 'none'}" stroke="${DARK}" stroke-width="${line || 0.3}"/>`; };
      const ring = (f, u, v, r, fill, line) => { const [px, py] = at(f, u, v); return `<circle cx="${px}" cy="${py}" r="${fix(r * f.s)}" fill="${fill || 'none'}" stroke="${DARK}" stroke-width="${line || 0.3}"/>`; };
      const say = (f, words, u, v, size, weight, anchor, put) => { const [px, py] = at(f, u, v); return put(words, px, py, size, weight, anchor); };
      // a month: days in it, weekday of the 1st (0 = Sunday), the day to mark, and the words
      const month = (x, y, wide, tall, put, title, heads, days, first, mark, label) => {
        const rows = Math.ceil((first + days) / 7), cell = 10, row = 7, top = 14, wideU = 160, tallU = top + rows * row + 2;
        const f = fit(wideU, tallU, x, y, wide, tall);
        let out = say(f, title, 35, 6, 4, 700, 'middle', put);
        heads.forEach((head, place) => { out += say(f, head, place * cell + 5, 12, 2.8, 700, 'middle', put); });
        let markU = 0, markV = 0;
        for (let day = 1; day <= days; day++) {
          const place = first + day - 1, col = place % 7, line = Math.floor(place / 7), u = col * cell, v = top + line * row;
          out += box(f, u, v, cell, row, col === 1 ? SOFT : '#fff');
          out += say(f, String(day), u + cell / 2, v + 4.8, 2.8, day === mark ? 700 : 400, 'middle', put);
          if (day === mark) { out += ring(f, u + cell / 2, v + row / 2, 3.2, 'none', 0.6); markU = u + cell / 2 + 3.4; markV = v + row / 2; }
        }
        const [ax, ay] = at(f, markU, markV), [bx, by] = at(f, 78, markV), [cx] = at(f, 7 * cell + 1, markV);
        out += `<path d="M${bx} ${by}L${cx} ${ay}" stroke="${DARK}" stroke-width="0.35" fill="none"/>`;
        out += say(f, label, 80, markV + 1.3, 3.4, 700, 'start', put);
        return out;
      };
      // a sun year against twelve moon months
      const years = (x, y, wide, tall, put, sunWords, moonWords, gapWords) => {
        const k = 0.44, f = fit(175, 40, x, y, wide, tall);
        let out = say(f, sunWords, 0, 5, 3.4, 700, 'start', put) + box(f, 0, 7, 365 * k, 7, SOFT, 0.35);
        out += say(f, moonWords, 0, 22, 3.4, 700, 'start', put);
        const moonDays = 354.37 / 12;
        for (let count = 0; count < 12; count++) {
          out += box(f, count * moonDays * k, 24, moonDays * k, 7, '#fff', 0.35);
          out += ring(f, (count + 0.5) * moonDays * k, 27.5, 2, '#fff', 0.35);
        }
        const [gx1, gy] = at(f, 354.37 * k, 35), [gx2] = at(f, 365 * k, 35), [, gy2] = at(f, 0, 32);
        out += `<path d="M${gx1} ${gy2}V${gy}H${gx2}V${gy2}" stroke="${DARK}" stroke-width="0.35" fill="none"/>`;
        out += say(f, gapWords, 365 * k, 39.5, 3.2, 700, 'end', put);
        return out;
      };
      const frame = (x, y, wide, tall) => `<rect x="${fix(x)}" y="${fix(y)}" width="${fix(wide)}" height="${fix(tall)}" rx="3" fill="none" stroke="${DARK}" stroke-width="0.4"/>`;
      return { month, years, frame };
    })();
    // i18n-skip-end

    REF11.make(1153, 'ref-holidays', 'Holidays and holy days through the year',
      'Public holidays in Canada or the United States and how their dates are set, faith and cultural holidays described from each tradition’s own sources, why some dates move each year, planning school and work around them, and a classroom page.',
      { web: 'drawn', group: 'world', tags: 'world class', grades: 'K3 46 79 1012' },
      [['public', 'Public holidays'], ['faiths', 'Faith and cultural holidays'], ['planning', 'Planning around holidays'], ['class', 'Classroom page: holidays in my family']],
      [pSel('country', 'Public holidays of', 'canada', [['canada', 'Canada'], ['states', 'United States']])],
      (K, get) => {
        const ART = HOL_ART, canada = get('country') === 'canada';
        const heads = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const calendar = canada
          ? (x, y, wide, tall) => ART.month(x, y, wide, tall, K.say, 'October 2026', heads, 31, 4, 12, 'Thanksgiving Day: a Monday')
          : (x, y, wide, tall) => ART.month(x, y, wide, tall, K.say, 'January 2026', heads, 31, 4, 19, 'Martin Luther King Jr. Day: third Monday');
        const yearBars = (x, y, wide, tall) => ART.years(x, y, wide, tall, K.say, 'A year by the sun: 365 days', 'Twelve months by the moon: about 354 days', 'About 11 days short');
        return {
          public: [canada ? 'Public holidays in Canada' : 'Public holidays in the United States',
            ['p', canada
              ? 'Workers in federally regulated workplaces have 10 general holidays with pay. Each province and territory sets the list for other workplaces and for schools, so check your own.'
              : 'The law lists 11 legal public holidays for federal employees. Each state, school board and employer decides which of them it closes for, and some add their own.'],
            ['table', ['Holiday', canada ? 'In 2026' : 'When', 'Same date every year?'], [6, 4, 4], canada ? [
              ['New Year’s Day', 'Thursday, January 1', 'Yes'],
              ['Good Friday', 'Friday, April 3', 'No: it follows Easter'],
              ['Victoria Day', 'Monday, May 18', 'No: a Monday in May'],
              ['Canada Day', 'Wednesday, July 1', 'Yes'],
              ['Labour Day', 'Monday, September 7', 'No: a Monday in September'],
              ['National Day for Truth and Reconciliation', 'Wednesday, September 30', 'Yes'],
              ['Thanksgiving Day', 'Monday, October 12', 'No: a Monday in October'],
              ['Remembrance Day', 'Wednesday, November 11', 'Yes'],
              ['Christmas Day', 'Friday, December 25', 'Yes'],
              ['Boxing Day', 'Saturday, December 26', 'Yes'],
            ] : [
              ['New Year’s Day', 'January 1', 'Yes'],
              ['Birthday of Martin Luther King, Jr.', 'Third Monday in January', 'No'],
              ['Washington’s Birthday', 'Third Monday in February', 'No'],
              ['Memorial Day', 'Last Monday in May', 'No'],
              ['Juneteenth National Independence Day', 'June 19', 'Yes'],
              ['Independence Day', 'July 4', 'Yes'],
              ['Labor Day', 'First Monday in September', 'No'],
              ['Columbus Day', 'Second Monday in October', 'No'],
              ['Veterans Day', 'November 11', 'Yes'],
              ['Thanksgiving Day', 'Fourth Thursday in November', 'No'],
              ['Christmas Day', 'December 25', 'Yes'],
            ], { shade: true, bold: true }],
            ['small', canada
              ? 'Other days the Canada Revenue Agency lists for 2026: Easter Monday (April 6), Saint-Jean-Baptiste Day (June 24, Quebec only) and the Civic Holiday (August 3, not in Quebec).'
              : 'Every four years, federal employees in the Washington, DC, area also have Inauguration Day off, on the day a President is sworn in.'],
            ['h', 'How a moving holiday is found'],
            ['p', canada
              ? 'Many holidays are set on a weekday, not a date, so that they make a long weekend. In 2026 Thanksgiving Day falls on Monday, October 12.'
              : 'Many holidays are set on a weekday, not a date, so that they make a long weekend. Count the Mondays: in January 2026 the third one is the 19th.'],
            ['draw', 44, calendar],
          ],
          faiths: ['Faith and cultural holidays',
            ['p', 'Each holiday below is described from the tradition’s own sources. Customs differ between families, countries and branches of the same faith: when in doubt, ask.'],
            ['h', 'Why some dates move'],
            ['p', 'Calendars that follow the moon have months of about 29 or 30 days. Twelve of them make a shorter year than the sun’s, so a holiday set by the moon falls on a different date each year.'],
            ['draw', 34, yearBars],
            ['dots', [
              'The Islamic calendar follows the moon only, so its holidays come 10 to 11 days earlier each year and pass through every season.',
              'The Hebrew calendar follows the moon but adds a month in some years, so its holidays stay in the same season.',
              'In the Jewish and the Islamic calendars a day begins at sunset. A holiday starts on the evening before the date shown on most calendars.',
            ]],
            ['table', ['Holiday', 'When', 'What it marks and how'], [4, 4, 8], [
              ['Lent and Easter (Christian)', 'Easter is the first Sunday after the first full moon on or after March 21, so between March 22 and April 25', 'Easter celebrates the resurrection of Jesus. Lent, 40 days of prayer, fasting and giving to the poor, comes before it and starts on Ash Wednesday.'],
              ['Christmas (Christian)', 'December 25', 'The birth of Jesus.'],
              ['Rosh Hashanah (Jewish)', 'September or October; two days, from sundown', 'The Jewish New Year. The ram’s horn (shofar) is sounded, and bread is dipped in honey for a sweet year.'],
              ['Yom Kippur (Jewish)', 'Soon after Rosh Hashanah', 'The Day of Atonement, the holiest day of the year: nearly 26 hours with no food or drink.'],
              ['Passover (Jewish)', 'Early spring; 8 days (7 in Israel)', 'Freedom from slavery in Egypt. The Seder meals retell the story, with matzah (flat bread) and bitter herbs.'],
              ['Hanukkah (Jewish)', 'Usually December; 8 days', 'The festival of lights: a menorah is lit each night, for the oil that lasted eight days in the Temple. Fried foods are eaten.'],
              ['Ramadan (Muslim)', 'The 9th month of the Islamic calendar; moves each year', 'Muslims fast each day from dawn to sunset.'],
              ['Eid ul-Fitr (Muslim)', 'At the end of Ramadan; three days', 'The completion of the fast, with sweets, presents for children and community celebrations.'],
              ['Eid ul-Adha (Muslim)', 'During the Hajj (pilgrimage to Mecca); four days', 'Abraham and his family’s submission to God. Meat is shared with friends, relatives and people in need.'],
              ['Diwali or Deepavali (Hindu)', 'Autumn; usually five days', 'The festival of lights: rows of clay lamps (diyas) for good over evil and knowledge over ignorance. Families clean, make rangoli patterns and share sweets.'],
              ['Vaisakhi (Sikh)', 'April 14', 'The day Guru Gobind Singh began the Khalsa in 1699.'],
              ['Vesak, or Buddha Day (Buddhist)', 'The full moon in May', 'The birth, enlightenment and death of the Buddha.'],
              ['Lunar New Year (Chinese, Korean, Vietnamese)', 'Late January or early February, by the moon', 'The start of the new year in the moon calendar. Tibetans usually celebrate about a month later.'],
            ], { shade: true, bold: true }],
            canada ? ['h', 'Two days to remember in Canada'] : ['gap', 1],
            canada ? ['dots', [
              'June 21 is National Indigenous Peoples Day, on the summer solstice, the longest day of the year. First Nations, Inuit and Métis communities have long celebrated at this time of year.',
              'September 30, the National Day for Truth and Reconciliation, is also Orange Shirt Day: Every Child Matters. It honours Residential School Survivors, their families, and the children who never came home.',
            ]] : ['gap', 1],
          ],
          planning: ['Planning around holidays',
            ['p', 'A school or workplace that knows the dates can plan around them, so that nobody must choose between their faith and a test or a deadline.'],
            ['h', 'Before the year starts'],
            ['ticks', [
              'Find this year’s dates in a calendar of the faiths and cultures of your group. Moving dates change every year.',
              'Remember that Jewish and Muslim holidays begin at sunset on the evening before.',
              'Keep tests, deadlines, trips and big events off the main holy days.',
              'Ask families and staff which days matter to them, instead of guessing.',
            ]],
            ['h', 'During the year'],
            ['ticks', [
              'Someone who is fasting may be tired by the afternoon. Offer a quiet place at lunch and avoid planning food at those times.',
              'Not everyone celebrates the same holidays, and some people celebrate none. Make taking part a choice.',
              'At class parties, ask about food rules (no pork, kosher, halal, vegetarian) and allergies first.',
              'Treat a day away for a holy day fairly: give a way to catch up on what was missed.',
            ]],
            ['h', 'This year’s dates'],
            ['table', ['Holiday', 'Date this year', 'Starts the evening before?', 'What we plan'], [5, 3, 3, 5], Array.from({ length: 8 }, () => [{ pic: () => '', tall: 6.5 }, '', '', ''])],
          ],
          class: ['Holidays in my family',
            ['p', 'Families mark many different days. Some are holy days, some remember history, and some are simply a time to be together.'],
            ['fields', 2, ['My name', 'A holiday my family marks']],
            ['fields', 2, ['When it comes', 'Does the date move?']],
            ['h', 'What we do'],
            ['lines', 3],
            ['h', 'What we eat'],
            ['lines', 2],
            ['h', 'Draw it'],
            ['draw', 62, (x, y, wide, tall) => ART.frame(x, y, wide, tall)],
            ['h', 'Did you know?'],
            ['dots', [
              'Diwali and Hanukkah are both called festivals of light.',
              'The date of Easter depends on the moon.',
              'In the Islamic calendar a holiday comes about 11 days earlier each year.',
              'Some holidays begin when the sun goes down, the evening before.',
            ], 2],
          ],
        };
      });
