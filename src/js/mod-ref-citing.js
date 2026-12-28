    // V10.1, reference sheet 30 of 50: citing sources in MLA, APA and Chicago. Every page here was opened on 2026-12-22: owl.purdue.edu, MLA 9th edition (MLA Formatting and Style Guide with the core elements, Works Cited Page: Basic Format, In-Text Citations: The Basics, Works Cited: Electronic Sources, Books, Periodicals); owl.purdue.edu, APA 7th edition (General Format, Reference List: Basic Rules, Author/Authors, Electronic Sources, Books, Articles in Periodicals, In-Text Citations: The Basics, Author/Authors); owl.purdue.edu, Chicago 18th edition (General Format, Books, Periodicals, Web Sources); libguides.tru.ca/chicago (Thompson Rivers University, Chicago 18th edition, shortened notes); library.ulethbridge.ca/chicagostyle; style.mla.org (Works Cited: A Quick Guide, core elements and containers); chicagomanualofstyle.org (Citation Quick Guide: notes and bibliography, author-date). The sources cited on the sheet are made up for practice; example.org is an address kept for examples.
    REF11.make(1138, 'ref-citing', 'Citing sources: MLA, APA and Chicago',
      'Why and when to cite, how MLA, APA and Chicago write a book, an article and a web page, the list of sources at the end, a card for taking notes, and practice with answers.',
      { web: 'drawn', group: 'language', tags: 'class', grades: '79 1012' },
      [['why', 'Why, when and which style'], ['mla', 'MLA style'], ['apa', 'APA style'], ['chicago', 'Chicago style'], ['side', 'One source in three styles', false], ['list', 'The list at the end of the paper'], ['card', 'Source card for taking notes', false], ['practice', 'Practice page', false], ['answers', 'Practice answers', false]],
      [],
      (K, get) => {
        const { INK, GREY, PALE, WIDE, num, safe, wideOf, say, line, box, fitSize } = K;
        const size = { small: 3.7, normal: 4.2, large: 5.3 }[get('printSize')], lead = 1.38, hang = 6;
        // An example citation is drawn as it is, in English, in every language: a word between *stars* is in italics. Every line after the first is
        // indented (a hanging indent), as in the list of sources.
        // i18n-skip-start
        const piece = (s, x, y, z, slant) => `<text x="${num(x)}" y="${num(y)}" font-size="${num(z)}" font-weight="400"${slant ? ' font-style="italic"' : ''} fill="${INK}" data-flow="1">${safe(s)}</text>`;
        // i18n-skip-end
        const rowsOf = (s, wide, z, indent) => {
          let slant = false; const space = wideOf('n n', z) - wideOf('nn', z), rows = [[]]; let used = 0;
          // a web address too long for the line is broken after a slash or a period, with no hyphen
          const words = []; s.split(' ').filter(Boolean).forEach(word => { if (!word.includes('*') && /[/.]\w/.test(word) && wideOf(word, z) > wide - indent) word.replace(/([/.])(?=\w)/g, '$1\n').split('\n').forEach((bit, at) => words.push({ word: bit, glued: at > 0 })); else words.push({ word, glued: false }); });
          words.forEach(({ word, glued }) => {
            const parts = word.split('*').map((p, at) => { if (at) slant = !slant; return { s: p, slant }; }).filter(p => p.s), w = parts.reduce((t, p) => t + wideOf(p.s, z), 0), gap = glued ? 0 : space;
            const room = rows.length > 1 ? wide - indent : wide;
            if (used && used + gap + w > room + 0.01) { rows.push([]); used = 0; }
            const room2 = rows.length > 1 ? indent : 0; let here = room2 + (used ? used + gap : 0); parts.forEach(p => { rows[rows.length - 1].push(Object.assign({ at: here }, p)); here += wideOf(p.s, z); }); used = here - room2;
          });
          return rows;
        };
        const drawn = (s, x, y, wide, z, indent) => rowsOf(s, wide, z, indent).map((row, i) => row.map(p => piece(p.s, x + p.at, y + z * 0.98 + i * z * lead, z, p.slant)).join('')).join('');
        const tallOf = (s, wide, z, indent) => rowsOf(s, wide, z, indent).length * z * lead;
        // a citation in a table cell: shares are the table's column widths, at the column it stands in
        const cell = (s, shares, at, indent) => { const wide = WIDE * shares[at] / shares.reduce((t, v) => t + v, 0) - 3.8, h = indent == null ? hang : indent; return { pic: (x, y, w) => drawn(s, x, y, w, size, h), tall: tallOf(s, wide, size, h) }; };
        // a list of citations across the page, one under the other
        const listOf = list => { const gap = size * 0.7, tall = list.reduce((t, s) => t + tallOf(s, WIDE - 4, size, hang) + gap, 0); return ['draw', tall, (x, y) => { let at = y; return list.map(s => { const b = drawn(s, x + 2, at, WIDE - 4, size, hang); at += tallOf(s, WIDE - 4, size, hang) + gap; return b; }).join(''); }]; };

        // the made-up sources of this sheet, in each style
        // i18n-skip-start
        const URL = 'www.example.org/flood-ready', DOI = 'https://doi.org/10.1234/cjsh.2022.045';
        // i18n-skip-end
        const MLA = {
          book: 'Tremblay, Marie. *Rivers of the North: A History of the Canoe.* Maple Leaf Press, 2019.',
          two: 'Okafor, Daniel, and Sarah Lin. *Clean Water for Every Town.* Northern Lights Books, 2021.',
          article: `Singh, Priya, et al. “Sleep and Learning in Teenagers.” *Canadian Journal of School Health,* vol. 12, no. 3, 2022, pp. 45–58, ${DOI}.`,
          web: `Chen, Lucy. “How to Get Ready for a Flood.” *Prairie Weather Service,* 14 May 2023, ${URL}. Accessed 3 Feb. 2025.`,
          chapter: 'Moreau, Luc. “Winter Roads.” *Stories of the Far North,* edited by Grace Akiwenzie, Birch Bay Press, 2020, pp. 88–102.',
        };
        const APA = {
          book: 'Tremblay, M. (2019). *Rivers of the north: A history of the canoe.* Maple Leaf Press.',
          two: 'Okafor, D., & Lin, S. (2021). *Clean water for every town.* Northern Lights Books.',
          article: `Singh, P., Beaulieu, T., & Ruiz, A. (2022). Sleep and learning in teenagers. *Canadian Journal of School Health, 12*(3), 45–58. ${DOI}`,
          web: `Chen, L. (2023, May 14). *How to get ready for a flood.* Prairie Weather Service. https://${URL}`,
          nodate: `Prairie Weather Service. (n.d.). *Flood maps for your town.* Retrieved February 3, 2025, from https://www.example.org/flood-maps`,
        };
        const CHI = {
          bookNote: '1. Marie Tremblay, *Rivers of the North: A History of the Canoe* (Maple Leaf Press, 2019), 52.',
          bookShort: '2. Tremblay, *Rivers of the North,* 60.',
          book: 'Tremblay, Marie. *Rivers of the North: A History of the Canoe.* Maple Leaf Press, 2019.',
          twoNote: '3. Daniel Okafor and Sarah Lin, *Clean Water for Every Town* (Northern Lights Books, 2021), 17.',
          two: 'Okafor, Daniel, and Sarah Lin. *Clean Water for Every Town.* Northern Lights Books, 2021.',
          articleNote: `4. Priya Singh et al., “Sleep and Learning in Teenagers,” *Canadian Journal of School Health* 12, no. 3 (2022): 50, ${DOI}.`,
          article: `Singh, Priya, Tom Beaulieu, and Ana Ruiz. “Sleep and Learning in Teenagers.” *Canadian Journal of School Health* 12, no. 3 (2022): 45–58. ${DOI}.`,
          webNote: `5. Lucy Chen, “How to Get Ready for a Flood,” Prairie Weather Service, May 14, 2023, https://${URL}.`,
          web: `Chen, Lucy. “How to Get Ready for a Flood.” Prairie Weather Service, May 14, 2023. https://${URL}.`,
          dateList: 'Tremblay, Marie. 2019. *Rivers of the North: A History of the Canoe.* Maple Leaf Press.',
        };

        // a small page with a list of sources on it, and what to notice
        const pageOf = (x, y, wide, tall) => {
          const high = tall - 4, across = high * 8.5 / 11, left = x + 2, top = y + 2, m = across / 8.5, z = 2.4;
          let out = box(left, top, across, high, '#fff', 0.6) + `<text x="${num(left + across - m)}" y="${num(top + m * 0.6)}" font-size="2" text-anchor="end" fill="${INK}">Tremblay 8</text>`;
          out += `<text x="${num(left + across / 2)}" y="${num(top + m * 1.3)}" font-size="${z}" text-anchor="middle" fill="${INK}">Works Cited</text>`;
          const rows = [[1, 0.95], [0, 0.6], [1, 0.9], [0, 0.75], [0, 0.4], [1, 0.85], [0, 0.5], [1, 0.95], [0, 0.8], [1, 0.7], [0, 0.3]];
          rows.forEach(([first, long], i) => { const yy = top + m * 1.85 + i * m * 0.5, x0 = left + m + (first ? 0 : m * 0.5); out += line(x0, yy, x0 + (across - 2 * m - (first ? 0 : m * 0.5)) * long, yy, 0.7, GREY); });
          out += `<rect x="${num(left)}" y="${num(top)}" width="${num(m)}" height="${num(high)}" fill="${PALE}" opacity=".55"/>`;
          const label = (yy, s, fromX, fromY) => { const at = left + across + 8; return `<circle cx="${num(fromX)}" cy="${num(fromY)}" r="0.55" fill="${INK}"/>` + line(fromX, fromY, at - 1, yy - 1.2, 0.3) + say(s, at, yy, fitSize(s, size * 0.95, x + wide - at, 400), 400); };
          out += label(top + 5, 'Your last name and the page number, at the top right', left + across - m + 1, top + m * 0.6 - 0.7);
          out += label(top + 15, 'The title centred, in plain letters', left + across / 2 + 8, top + m * 1.2);
          out += label(top + 27, 'The first line of each source starts at the margin', left + m + 1, top + m * 1.85);
          out += label(top + 38, 'The next lines are indented half an inch (1.27 cm)', left + m * 1.5 + 1, top + m * 2.35);
          out += label(top + 49, 'Sources in alphabetical order of the first word', left + m * 3, top + m * 3.35);
          out += label(top + 60, 'Double-spaced, with no extra space between sources', left + m * 4, top + m * 4.35);
          out += label(top + 71, 'Margins of one inch (2.5 cm) all around', left + m * 0.5, top + high * 0.8);
          return out;
        };
        const twoCols = [5, 9], chiCols = [3, 11], ex = s => cell(s, [6, 3, 6], 2, 0), look = s => cell(s, [4, 5, 5, 5], 1, 0);

        return {
          why: ['Why, when and which style',
            ['p', 'To cite a source is to say where an idea, a fact, a picture or a quotation came from. Readers can then find the source and check it, the people who did the work get the credit, and your own ideas stand out from the ideas you borrowed.'],
            ['h', 'When to cite'],
            ['table', ['Cite a source when you…', 'No citation is needed for…'], [1, 1], [
              ['Quote the exact words of somebody else, between quotation marks', 'Your own ideas, opinions and conclusions'],
              ['Put an idea of somebody else in your own words (a paraphrase or a summary)', 'Facts most people know or can find in many places: Ottawa is the capital of Canada'],
              ['Use a number, a date or a fact that is not widely known', 'Results of your own survey or experiment (but say how you got them)'],
              ['Use a picture, a chart, a map, a video or a song', 'Sayings that everybody knows'],
            ], { bold: false }],
            ['note', 'Not sure? Cite it. Using somebody else’s words or ideas without saying so is plagiarism, even when it happens by mistake. Ask your teacher whether you may use an AI tool, and how to show that you used it.'],
            ['h', 'Which style?'],
            ['p', 'Your teacher, school or the journal you write for tells you which style to use. The three most common ones:'],
            ['table', ['', 'MLA', 'APA', 'Chicago'], [4, 5, 5, 5], [
              ['Used mostly in', 'Literature, languages, arts', 'Psychology, education, sciences, nursing', 'History, the arts, publishing'],
              ['The book that sets the rules', 'MLA Handbook, 9th edition (2021)', 'Publication Manual of the American Psychological Association, 7th edition (2020)', 'The Chicago Manual of Style, 18th edition (2024)'],
              ['In the text', 'Author and page: (Tremblay 52)', 'Author, year and page: (Tremblay, 2019, p. 52)', 'A small number that leads to a note, or author, year and page: (Tremblay 2019, 52)'],
              ['The list at the end', look('Works Cited'), look('References'), 'Bibliography (with notes) or References (author-date)'],
              ['Capital letters in the title of a book', 'On every main word', 'On the first word and on names only', 'On every main word'],
            ], { shade: true }],
            ['h', 'Every style needs the same facts'],
            ['dots', ['**Who** wrote or made it: a person, several people or a group', '**When** it was published', '**What** it is called: the title of the work, and of the book, journal or website that holds it', '**Where** to find it: the publisher, the pages, a web address or a DOI'], 2],
            ['h', 'Quoting, paraphrasing and summarizing'],
            ['table', ['', 'What you do', 'What to cite'], [3, 7, 5], [
              ['**Quotation**', 'Copy the exact words, between quotation marks. Keep quotations short and few.', 'The source and the page'],
              ['**Paraphrase**', 'Say one idea again in your own words and your own sentence shape, not by changing a few words.', 'The source, and the page if there is one'],
              ['**Summary**', 'Give the main ideas of a long passage or a whole work in a few sentences.', 'The source'],
            ], { shade: true }],
            ['small', 'A DOI is a code that stays with an article for good, even when its web address changes. It starts with https://doi.org/ and is often printed on the first page of a journal article.'],
          ],
          mla: ['MLA style (9th edition)',
            ['p', 'MLA builds every entry from the same core elements, always in this order. Leave out any element your source does not have.'],
            ['table', ['Core element', 'Ends with', 'Example'], [6, 3, 6], [
              ['1. Author', 'A period', ex('Tremblay, Marie.')],
              ['2. Title of the source', 'A period', 'The title of a book or an article'],
              ['3. Title of the container: the book, journal, website or series that holds the source', 'A comma', ex('*Canadian Journal of School Health,*')],
              ['4. Other contributors: editors, translators', 'A comma', ex('edited by Grace Akiwenzie,')],
              ['5. Version: an edition', 'A comma', ex('2nd ed.,')],
              ['6. Number: volume and issue', 'A comma', ex('vol. 12, no. 3,')],
              ['7. Publisher', 'A comma', ex('Maple Leaf Press,')],
              ['8. Publication date', 'A comma', ex('14 May 2023,')],
              ['9. Location: pages, a DOI or a web address', 'A period', ex('pp. 45–58.')],
            ]],
            ['dots', ['Book titles and containers in italics; the titles of articles, chapters, web pages and poems between quotation marks', 'The main words of every title start with a capital letter', 'One author: last name, first name. Two: the second name in normal order. Three or more: the first name and et al. (“and others”)', 'Web addresses without https://, but a DOI with https://doi.org/', 'The date you looked at a web page (Accessed …) is not required, but it helps when the page has no date'], 1],
            ['h', 'Examples for the Works Cited list'],
            ['table', ['Source', 'Works Cited entry'], twoCols, [
              ['Book, one author', cell(MLA.book, twoCols, 1)],
              ['Book, two authors', cell(MLA.two, twoCols, 1)],
              ['Journal article, three or more authors', cell(MLA.article, twoCols, 1)],
              ['Web page', cell(MLA.web, twoCols, 1)],
              ['Chapter in a book with an editor', cell(MLA.chapter, twoCols, 1)],
            ]],
            ['h', 'In the text'],
            ['table', ['Case', 'Example in the text'], twoCols, [
              ['Name in the sentence', cell('Tremblay calls the canoe “the first highway of the North” (52).', twoCols, 1, 0)],
              ['Name between the brackets', cell('The canoe carried furs and news alike (Tremblay 52).', twoCols, 1, 0)],
              ['Two authors', cell('(Okafor and Lin 17)', twoCols, 1, 0)],
              ['Three or more authors', cell('(Singh et al. 50)', twoCols, 1, 0)],
              ['No page numbers, as on a web page', cell('(Chen)', twoCols, 1, 0)],
              ['No author: a short form of the title', cell('(“Flood Maps”)', twoCols, 1, 0)],
            ]],
          ],
          apa: ['APA style (7th edition)',
            ['p', 'APA puts the year right after the author, because in the sciences how recent a study is matters. Every reference answers who, when, what and where, in that order.'],
            ['dots', ['Authors: last name and initials. Up to 20 authors are all written out, with an ampersand (&) before the last one', 'The year between brackets, followed by a period. No date: (n.d.)', 'Titles of books, reports and web pages in italics; titles of articles and chapters in plain letters, without quotation marks', 'In those titles, a capital letter only for the first word, the first word after a colon, and names', 'Titles of journals in italics with capital letters on the main words; the volume in italics too, the issue between brackets in plain letters', 'A DOI or web address at the end, written as a full link, with no period after it', 'A retrieval date only for a page that is meant to change, such as a dictionary entry or a map'], 1],
            ['h', 'Examples for the References list'],
            ['table', ['Source', 'Reference entry'], twoCols, [
              ['Book, one author', cell(APA.book, twoCols, 1)],
              ['Book, two authors', cell(APA.two, twoCols, 1)],
              ['Journal article, three authors', cell(APA.article, twoCols, 1)],
              ['Web page with a date', cell(APA.web, twoCols, 1)],
              ['Web page with no date, a group as author', cell(APA.nodate, twoCols, 1)],
            ]],
            ['h', 'In the text'],
            ['table', ['Case', 'Example in the text'], twoCols, [
              ['Name in the sentence', cell('Tremblay (2019) shows that the canoe shaped trade routes.', twoCols, 1, 0)],
              ['Name between the brackets', cell('The canoe shaped trade routes (Tremblay, 2019).', twoCols, 1, 0)],
              ['A quotation: add the page', cell('(Tremblay, 2019, p. 52)', twoCols, 1, 0)],
              ['Two authors: and in the sentence, & between the brackets', cell('Okafor and Lin (2021) … (Okafor & Lin, 2021)', twoCols, 1, 0)],
              ['Three or more authors, every time', cell('(Singh et al., 2022)', twoCols, 1, 0)],
              ['No date', cell('(Prairie Weather Service, n.d.)', twoCols, 1, 0)],
            ]],
          ],
          chicago: ['Chicago style (18th edition)',
            ['p', 'Chicago has two systems. **Notes and bibliography**, used in history and the arts: a small raised number in the text leads to a note at the foot of the page (a footnote) or at the end (an endnote), and the sources are listed in a bibliography. **Author-date**, used in the sciences: the author and year stand between brackets in the text, as in APA.'],
            ['h', 'Notes and bibliography'],
            ['dots', ['The first note on a source is complete: the name in normal order, then commas, with the publisher and year between brackets', 'Later notes on the same source are short: last name, short title, page', 'Use a short note rather than “ibid.”', 'The bibliography: last name first, the parts separated by periods, in alphabetical order', 'Notes: three or more authors become the first one and et al. The bibliography names up to six authors', 'Books no longer need the city of the publisher'], 1],
            ['h', 'A book, one author'],
            ['table', null, chiCols, [['**First note**', cell(CHI.bookNote, chiCols, 1)], ['**Later note**', cell(CHI.bookShort, chiCols, 1)], ['**Bibliography**', cell(CHI.book, chiCols, 1)]]],
            ['h', 'A book, two authors'],
            ['table', null, chiCols, [['**Note**', cell(CHI.twoNote, chiCols, 1)], ['**Bibliography**', cell(CHI.two, chiCols, 1)]]],
            ['h', 'A journal article'],
            ['table', null, chiCols, [['**Note**', cell(CHI.articleNote, chiCols, 1)], ['**Bibliography**', cell(CHI.article, chiCols, 1)]]],
            ['h', 'A web page'],
            ['table', null, chiCols, [['**Note**', cell(CHI.webNote, chiCols, 1)], ['**Bibliography**', cell(CHI.web, chiCols, 1)]]],
            ['h', 'Author-date'],
            ['p', 'The list is called References. The year comes right after the author:'],
            listOf([CHI.dateList]),
            ['p', 'In the text: (Tremblay 2019, 52), with no comma between the name and the year.'],
          ],
          side: ['One source in three styles',
            ['p', 'Look at the order of the parts, the punctuation, the capital letters and the italics. The facts are the same; only the way they are written changes.'],
            ['h', 'A book'],
            ['table', null, [2, 11], [['**MLA**', cell(MLA.book, [2, 11], 1)], ['**APA**', cell(APA.book, [2, 11], 1)], ['**Chicago**', cell(CHI.book, [2, 11], 1)]]],
            ['h', 'A journal article'],
            ['table', null, [2, 11], [['**MLA**', cell(MLA.article, [2, 11], 1)], ['**APA**', cell(APA.article, [2, 11], 1)], ['**Chicago**', cell(CHI.article, [2, 11], 1)]]],
            ['h', 'A web page'],
            ['table', null, [2, 11], [['**MLA**', cell(MLA.web, [2, 11], 1)], ['**APA**', cell(APA.web, [2, 11], 1)], ['**Chicago**', cell(CHI.web, [2, 11], 1)]]],
            ['h', 'What to look at'],
            ['table', ['', 'MLA', 'APA', 'Chicago'], [4, 5, 5, 5], [
              ['First names', 'Written in full', 'Initials', 'Written in full'],
              ['The year', 'Near the end', 'Right after the author', 'Near the end (notes) or after the author (author-date)'],
              ['Before the last author', look('and'), look('&'), look('and')],
              ['Volume and issue', look('vol. 12, no. 3'), look('*12*(3)'), look('12, no. 3')],
              ['Pages', look('pp. 45–58'), look('45–58'), look('45–58')],
            ], { shade: true }],
            ['h', 'Common mistakes'],
            ['table', ['Mistake', 'Do this instead'], [1, 1], [
              ['Citing Google, a database or a search page', 'Cite the article or page you actually read'],
              ['Copying the long address from a library database', 'Give the DOI, or the address of the journal’s own page'],
              ['Writing et. al or et al without its period', 'Write et al. (al. is short for alii, “others”)'],
              ['Mixing two styles in one paper', 'Follow one style from the first page to the list at the end'],
              ['A quotation with no page number', 'Add the page, or a paragraph or section number if there are no pages'],
              ['A source in the list that the paper never mentions', 'Take it out of the list, or cite it in the text'],
            ], { bold: false }],
          ],
          list: ['The list at the end of the paper',
            ['draw', 86, pageOf],
            ['h', 'An MLA Works Cited list'],
            listOf([MLA.web, MLA.chapter, MLA.two, MLA.article, MLA.book]),
            ['h', 'Before you hand in your paper'],
            ['ticks', ['Every source in the text is in the list, and every source in the list is in the text', 'The names are spelled the same in the text and in the list', 'Each quotation has its page number', 'Titles in italics or between quotation marks, as the style asks', 'The list is in alphabetical order', 'The web addresses and DOIs still work'], 1],
          ],
          card: ['Source card',
            ['p', 'Fill in one card for each source while you read. Writing everything down now saves hours of searching later.'],
            ['h', 'Source 1'],
            ['fields', 2, ['Author or group:', 'Date published:', 'Title:', 'Pages:']],
            ['fields', 1, ['Book, journal or website that holds it:', 'Publisher, volume and issue:', 'Web address or DOI:', 'Date I looked at it:']],
            ['lines', 3, 'Notes and quotations, with the page of each one:'],
            ['rule'],
            ['h', 'Source 2'],
            ['fields', 2, ['Author or group:', 'Date published:', 'Title:', 'Pages:']],
            ['fields', 1, ['Book, journal or website that holds it:', 'Publisher, volume and issue:', 'Web address or DOI:', 'Date I looked at it:']],
            ['lines', 3, 'Notes and quotations, with the page of each one:'],
          ],
          practice: ['Practice: citing sources',
            ['h', '1. Write the entry'],
            ['p', 'A book by Amina Yusuf called The Bees of the Prairies: How Pollinators Feed Us, published by Wheatfield Press in 2022.'],
            ['lines', 2, 'MLA:'], ['lines', 2, 'APA:'],
            ['h', '2. Write the entry'],
            ['p', 'An article by Kevin Park and Elena Garcia called Screen Time and Sleep, in the Journal of Youth Studies, volume 8, issue 2, 2020, pages 15 to 29.'],
            ['lines', 2, 'MLA:'], ['lines', 2, 'APA:'],
            ['h', '3. Find the mistake'],
            ['p', 'Each entry is meant to be in APA style. Circle the mistake and write the correct form.'],
            ['table', null, [1, 12], [
              ['a.', cell('Tremblay, Marie. (2019). *Rivers of the north: A history of the canoe.* Maple Leaf Press.', [1, 12], 1)],
              ['b.', cell('Okafor, D., and Lin, S. (2021). *Clean water for every town.* Northern Lights Books.', [1, 12], 1)],
              ['c.', cell('Chen, L. (2023, May 14). “How to get ready for a flood.” Prairie Weather Service. https://www.example.org/flood-ready', [1, 12], 1)],
            ]],
            ['h', '4. In the text'],
            ['p', 'You quote page 21 of the article by Park and Garcia. Write the citation in the text:'],
            ['fields', 2, ['MLA:', 'APA:']],
          ],
          answers: ['Practice answers',
            ['h', '1. A book'],
            ['table', null, [2, 11], [['**MLA**', cell('Yusuf, Amina. *The Bees of the Prairies: How Pollinators Feed Us.* Wheatfield Press, 2022.', [2, 11], 1)], ['**APA**', cell('Yusuf, A. (2022). *The bees of the prairies: How pollinators feed us.* Wheatfield Press.', [2, 11], 1)]]],
            ['h', '2. An article'],
            ['table', null, [2, 11], [['**MLA**', cell('Park, Kevin, and Elena Garcia. “Screen Time and Sleep.” *Journal of Youth Studies,* vol. 8, no. 2, 2020, pp. 15–29.', [2, 11], 1)], ['**APA**', cell('Park, K., & Garcia, E. (2020). Screen time and sleep. *Journal of Youth Studies, 8*(2), 15–29.', [2, 11], 1)]]],
            ['h', '3. The mistakes'],
            ['table', null, [1, 12], [
              ['a.', ['APA writes initials, not first names:', cell('Tremblay, M. (2019).', [1, 12], 1, 0)]],
              ['b.', ['APA writes an ampersand, not “and”:', cell('Okafor, D., & Lin, S. (2021).', [1, 12], 1, 0)]],
              ['c.', ['The title of a web page is in italics, without quotation marks:', cell('*How to get ready for a flood.*', [1, 12], 1, 0)]],
            ]],
            ['h', '4. In the text'],
            ['table', null, [2, 11], [['**MLA**', cell('(Park and Garcia 21)', [2, 11], 1, 0)], ['**APA**', cell('(Park & Garcia, 2020, p. 21)', [2, 11], 1, 0)]]],
          ],
        };
      });
